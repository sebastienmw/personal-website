// Resizes the photos in originals/ and uploads them to the R2 bucket.
// "Harbour Dawn.jpg" becomes harbour-dawn.jpg (full size) and harbour-dawn-thumb.jpg.
// Run from this folder with `npm run photos`.

import { readdir } from "node:fs/promises";
import path from "node:path";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import sharp, { type OutputInfo, type Sharp } from "sharp";

assertExists("account id", process.env.R2_ACCOUNT_ID);
assertExists("access key id", process.env.R2_ACCESS_KEY_ID);
assertExists("access key", process.env.R2_SECRET_ACCESS_KEY);

const BUCKET = "sebastienmw-photos";
const ORIGINALS = path.join(import.meta.dirname, "originals");

const s3 = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
  // R2 doesn't support every checksum newer AWS SDKs send by default.
  requestChecksumCalculation: "WHEN_REQUIRED",
});

const PUBLIC_URL = "https://photos.sebastienmw.co.uk";

const files = (await readdir(ORIGINALS))
  .filter((file: string) => /\.(jpe?g|png|tiff?|webp)$/i.test(file))
  .sort();

const images = files.map((file: string) => {
  const id = path
    .parse(file)
    .name.toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

  return {
    id,
    image: sharp(path.join(ORIGINALS, file)).rotate(),
  };
});

const entries = await Promise.all(
  images.map(async ({ id, image }) => {
    const toResize = resized(image);
    const [fullsize, _] = await Promise.all([
      upload(`${id}.jpg`, toResize(3840)),
      upload(`${id}-thumb.jpg`, toResize(1200)),
    ]);

    return {
      name: id,
      width: fullsize.width,
      height: fullsize.height,
      thumbnailUrl: `${PUBLIC_URL}/${id}-thumb.jpg`,
      fullsizeUrl: `${PUBLIC_URL}/${id}.jpg`,
    };
  }),
);

await put("photos.json", JSON.stringify(entries), "application/json", 60);
console.log(`photos.json → ${entries.length} photos`);

async function upload(
  key: string,
  resizing: Promise<{ data: Buffer; info: OutputInfo }>,
) {
  const { data, info } = await resizing;
  await put(key, data, "image/jpeg", 86400);
  console.log(`uploaded ${key}`);
  return info;
}

function put(
  key: string,
  body: string | Buffer,
  contentType: string,
  maxAge: number,
) {
  return s3.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: `public, max-age=${maxAge}`,
    }),
  );
}

function resized(original: Sharp) {
  return (size: number) => {
    return original
      .clone()
      .resize(size, size, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 85, mozjpeg: true })
      .toBuffer({ resolveWithObject: true });
  };
}

function assertExists<T>(name: string, v: T): asserts v is NonNullable<T> {
  if (v == undefined) {
    throw new Error(`${name} undefined!`);
  }
}
