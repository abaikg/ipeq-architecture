import path from 'path';
import { unlink } from 'fs/promises';

// ─── Supabase Storage config (mirrors upload/route.ts) ─────────────────────────
const SUPABASE_URL = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const SUPABASE_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || 'uploads';

/**
 * Returns true when the URL belongs to this project's Supabase Storage bucket.
 */
function isSupabaseStorageUrl(url: string): boolean {
  if (!SUPABASE_URL) return false;
  return url.startsWith(SUPABASE_URL) && url.includes('/storage/v1/object/');
}

/**
 * Extracts the object filename/key from a Supabase public URL.
 * e.g. https://xxx.supabase.co/storage/v1/object/public/uploads/foo.webp → "foo.webp"
 */
function extractSupabaseKey(url: string): string | null {
  const prefix = `${SUPABASE_URL}/storage/v1/object/public/${SUPABASE_BUCKET}/`;
  if (!url.startsWith(prefix)) return null;
  return url.slice(prefix.length);
}

/**
 * Returns the absolute filesystem path for an uploaded asset URL
 * like "/uploads/123-abc.webp". Returns null if the URL is not a managed
 * local upload (external URLs, /images/* defaults, empty, etc.).
 *
 * Path-traversal safe: resolves the candidate and asserts it stays
 * inside <cwd>/public/uploads.
 */
export function resolveUploadPath(url: string | null | undefined): string | null {
  if (!url || typeof url !== 'string') return null;
  if (!url.startsWith('/uploads/')) return null;

  const filename = url.replace(/^\/uploads\//, '');
  if (!filename || filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
    return null;
  }

  const uploadDir = path.join(process.cwd(), 'public', 'uploads');
  const fullPath = path.resolve(uploadDir, filename);

  // Path-traversal guard
  if (!fullPath.startsWith(uploadDir + path.sep) && fullPath !== uploadDir) {
    return null;
  }

  return fullPath;
}

/**
 * Best-effort deletion of an uploaded file by its public URL.
 * Handles both Supabase Storage URLs and local /uploads/* paths.
 * Silently ignores: missing files, external URLs, default /images/* assets.
 */
export async function deleteUploadedFile(url: string | null | undefined): Promise<void> {
  if (!url || typeof url !== 'string') return;

  // ── Supabase Storage ────────────────────────────────────────────────────────
  if (isSupabaseStorageUrl(url)) {
    const key = extractSupabaseKey(url);
    if (!key || !SUPABASE_SERVICE_ROLE_KEY) return;

    try {
      const res = await fetch(
        `${SUPABASE_URL}/storage/v1/object/${SUPABASE_BUCKET}/${key}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}` },
        }
      );
      if (!res.ok) {
        const txt = await res.text().catch(() => '');
        console.warn('[uploads] Supabase delete failed:', res.status, txt);
      }
    } catch (err) {
      console.warn('[uploads] Failed to delete from Supabase:', url, err);
    }
    return;
  }

  // ── Local filesystem ────────────────────────────────────────────────────────
  const filePath = resolveUploadPath(url);
  if (!filePath) return;
  try {
    await unlink(filePath);
  } catch (err: any) {
    if (err?.code !== 'ENOENT') {
      console.warn('[uploads] Failed to delete file:', url, err?.message);
    }
  }
}

/**
 * Delete many uploaded files; never throws.
 */
export async function deleteUploadedFiles(urls: Array<string | null | undefined>): Promise<void> {
  await Promise.all(urls.map((u) => deleteUploadedFile(u)));
}
