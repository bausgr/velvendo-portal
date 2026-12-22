import { copyFile, mkdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { put } from '@vercel/blob'

/** Puts one photo where the site can serve it and returns its URL. */
export type Store = (absPath: string, fileName: string) => Promise<string>

/** Development: copy into public/photos (gitignored). */
export function localStore(directory = join(process.cwd(), 'public/photos')): Store {
  return async (absPath, fileName) => {
    await mkdir(directory, { recursive: true })
    await copyFile(absPath, join(directory, fileName))
    return `/photos/${encodeURIComponent(fileName)}`
  }
}

/** Preview and Production: upload to Vercel Blob (needs BLOB_READ_WRITE_TOKEN). */
export const blobStore: Store = async (absPath, fileName) => {
  const contentType = fileName.toLowerCase().endsWith('.gif') ? 'image/gif' : 'image/jpeg'
  const blob = await put(`photos/${fileName}`, await readFile(absPath), { access: 'public', addRandomSuffix: true, contentType })
  return blob.url
}
