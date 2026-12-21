// Resizes the photos in originals/ and uploads them to the R2 bucket.
// "Harbour Dawn.jpg" becomes harbour-dawn.jpg (full size) and harbour-dawn-thumb.jpg.
// Run from this folder with `npm run photos`.

import { readdir } from 'node:fs/promises'
import path from 'node:path'
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import sharp from 'sharp'

const BUCKET = 'sebastienmw-photos'
const ORIGINALS = path.join(import.meta.dirname, 'originals')

const s3 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
  // R2 doesn't support every checksum newer AWS SDKs send by default.
  requestChecksumCalculation: 'WHEN_REQUIRED',
})

for (const file of await readdir(ORIGINALS)) {
  if (!/\.(jpe?g|png|tiff?|webp)$/i.test(file)) continue
  const id = path
    .parse(file)
    .name.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')

  // rotate() applies the camera's orientation. sharp writes no metadata,
  // so GPS location and other EXIF data are never uploaded.
  const image = sharp(path.join(ORIGINALS, file)).rotate()

  for (const [key, size] of [
    [`${id}.jpg`, 3840],
    [`${id}-thumb.jpg`, 1200],
  ]) {
    const body = await image
      .clone()
      .resize(size, size, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 85, mozjpeg: true })
      .toBuffer()
    await s3.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: body,
        ContentType: 'image/jpeg',
        CacheControl: 'public, max-age=86400',
      }),
    )
    console.log(`${file} → ${key}`)
  }
}
