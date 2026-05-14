import { writeFile, mkdir } from 'fs/promises';
import { NextResponse } from 'next/server';
import path from 'path';
import sharp from 'sharp';
import { getSessionFromRequest } from '@/lib/auth';
import { deleteUploadedFile } from '@/lib/uploads';
import { rateLimit, clientIdentifier } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_DIMENSION = 2400; // largest side after resize (preserves aspect)
const WEBP_QUALITY = 82;

export async function POST(request: Request) {
  // Auth
  const session = await getSessionFromRequest(
    request as Parameters<typeof getSessionFromRequest>[0]
  );
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  // Rate limit (per IP): 10 uploads burst, 1 every 5 s sustained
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

    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadDir, { recursive: true });

    let outBuffer: Buffer;
    let outExt: string;

    if (file.type === 'image/gif') {
      // Preserve GIFs as-is (sharp can't re-encode animated GIFs to webp losslessly here)
      outBuffer = inputBuffer;
      outExt = '.gif';
    } else {
      // Resize + transcode to WebP for everything else
      try {
        const pipeline = sharp(inputBuffer, { failOn: 'none' })
          .rotate() // honour EXIF orientation
          .resize({
            width: MAX_DIMENSION,
            height: MAX_DIMENSION,
            fit: 'inside',
            withoutEnlargement: true,
          })
          .webp({ quality: WEBP_QUALITY, effort: 4 });

        outBuffer = await pipeline.toBuffer();
        outExt = '.webp';
      } catch (err) {
        console.error('Sharp processing failed, falling back to original:', err);
        outBuffer = inputBuffer;
        outExt = ext;
      }
    }

    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}${outExt}`;
    const filepath = path.join(uploadDir, filename);
    await writeFile(filepath, outBuffer);

    return NextResponse.json({
      success: true,
      url: `/uploads/${filename}`,
      bytes: outBuffer.length,
      originalBytes: file.size,
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ success: false, error: 'Upload failed' }, { status: 500 });
  }
}

/**
 * DELETE /api/upload?url=/uploads/xxx.webp
 * Removes an orphaned uploaded file from local disk.
 */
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
    await deleteUploadedFile(url);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json({ success: false, error: 'Delete failed' }, { status: 500 });
  }
}
