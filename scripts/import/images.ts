export interface Size { width: number; height: number }

/** Reads the pixel size of a JPEG or GIF file. */
export function imageSize(buf: Buffer): Size {
  if (buf.toString('latin1', 0, 3) === 'GIF') return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    for (let i = 2; i + 9 <= buf.length; i += 2 + buf.readUInt16BE(i + 2)) {
      const marker = buf[i + 1]!
      // Start-of-frame markers carry the size
      if (marker >= 0xc0 && marker <= 0xc3) return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) }
    }
  }
  throw new Error('Not a JPEG or GIF with a readable size')
}
