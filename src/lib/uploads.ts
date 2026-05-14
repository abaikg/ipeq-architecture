import path from 'path';
import { unlink } from 'fs/promises';

/**
 * Returns the absolute filesystem path for an uploaded asset URL
 * like "/uploads/123-abc.jpg". Returns null if the URL is not a managed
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
 * Silently ignores: missing files, external URLs, default `/images/*` assets.
 */
export async function deleteUploadedFile(url: string | null | undefined): Promise<void> {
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
