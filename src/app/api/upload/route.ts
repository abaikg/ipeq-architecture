import { NextResponse } from 'next/server';
import path from 'path';
import sharp from 'sharp';
import { getSessionFromRequest } from '@/lib/auth';
import { rateLimit, clientIdentifier } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_DIMENSION = 2400;
const WEBP_QUALITY = 82;

// ─── Supabase Storage (primary, production) ───────────────────────────────────
// Set SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY + SUPABASE_STORAGE_BUCKET in env
// to enable cloud storage. Falls back to local filesystem when not configured.
const SUPABASE_URL = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const SUPABASE_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || 'uploads';

function useSupabase(): boolean {
  return !!(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);
}

async function saveToSupabase(buffer: Buffer, filename: string, mimeType: string): Promise<string> {
  const uploadUrl = `${SUPABASE_URL}/storage/v1/object/${SUPABASE_BUCKET}/${filename}`;

  const res = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      'Content-Type': mimeType,
      'x-upsert': 'true',
    },
    // Node.js fetch accepts Buffer as BodyInit
    body: buffer as unknown as BodyInit,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => 'unknown error');
    throw new Error(`Supabase Storage error (${res.status}): ${errText}`);
  }

  // Public URL — requires the bucket to have public read enabled
  return `${SUPABASE_URL}/storage/v1/object/public/${SUPABASE_BUCKET}/${filename}`;
}

async function saveToLocal(buffer: Buffer, filename: string): Promise<string> {
  const { writeFile, mkdir } = await import('fs/promises');
  const uploadDir = path.join(process.cwd(), 'public', 'uploads');
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, filename), buffer);
  return `/uploads/${filename}`;
}

// ─── POST /api/upload ─────────────────────────────────────────────────────────
export async function POST(request: Request) {
  // Auth
  const session = await getSessionFromRequest(
    request as Parameters<typeof getSessionFromRequest>[0]
  );
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  // Rate limit: 10 uploads burst, 1 every 5 s sustained
  const ident = clientIdentifier(request);
  const rl = rateLimit(`upload:${ident}`, 10, 0.2);
  if (!rl.ok) {
    return NextResponse.json(
      { success: false, error: 'Too many uploads. Please slow down.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } }
    );
  }

  try {
    const data = await request.formData();
    const file = data.get('file') as unknown as File | null;

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file uploaded' }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { success: false, error: 'Invalid file type. Only JPEG, PNG, WebP and GIF are allowed.' },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return NextResponse.json({ success: false, error: 'Invalid file extension.' }, { status: 400 });
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, error: `File too large. Maximum size is ${MAX_SIZE_BYTES / 1024 / 1024} MB.` },
        { status: 400 }
      );
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());

    let outBuffer: Buffer;
    let outExt: string;
    let outMime: string;

    if (file.type === 'image/gif') {
      // Preserve GIFs as-is (sharp can't re-encode animated GIFs losslessly)
      outBuffer = inputBuffer;
      outExt = '.gif';
      outMime = 'image/gif';
    } else {
      // Resize + transcode to WebP for everything else
      try {
        outBuffer = await sharp(inputBuffer, { failOn: 'none' })
          .rotate() // honour EXIF orientation
          .resize({
            width: MAX_DIMENSION,
            height: MAX_DIMENSION,
            fit: 'inside',
            withoutEnlargement: true,
          })
          .webp({ quality: WEBP_QUALITY, effort: 4 })
          .toBuffer();
        outExt = '.webp';
        outMime = 'image/webp';
      } catch (err) {
        console.error('Sharp processing failed, falling back to original:', err);
        outBuffer = inputBuffer;
        outExt = ext;
        outMime = file.type;
      }
    }

    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}${outExt}`;

    // ── Save: Supabase Storage (production) or local filesystem (development) ─
    let publicUrl: string;
    if (useSupabase()) {
      publicUrl = await saveToSupabase(outBuffer, filename, outMime);
    } else {
      publicUrl = await saveToLocal(outBuffer, filename);
    }

    return NextResponse.json({
      success: true,
      url: publicUrl,
      bytes: outBuffer.length,
      originalBytes: file.size,
      storage: useSupabase() ? 'supabase' : 'local',
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ success: false, error: 'Upload failed' }, { status: 500 });
  }
}

// ─── DELETE /api/upload?url=… ─────────────────────────────────────────────────
export async function DELETE(request: Request) {
  const session = await getSessionFromRequest(
    request as Parameters<typeof getSessionFromRequest>[0]
  );
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const ident = clientIdentifier(request);
  const rl = rateLimit(`upload-del:${ident}`, 20, 0.5);
  if (!rl.ok) {
    return NextResponse.json(
      { success: false, error: 'Too many requests' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const url = searchParams.get('url');
    if (!url) {
      return NextResponse.json({ success: false, error: 'Missing url parameter' }, { status: 400 });
    }

    const { deleteUploadedFile } = await import('@/lib/uploads');
    await deleteUploadedFile(url);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json({ success: false, error: 'Delete failed' }, { status: 500 });
  }
}
