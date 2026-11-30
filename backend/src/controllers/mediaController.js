import { createHash } from 'node:crypto';
import sharp from 'sharp';
import CoverImage from '../models/CoverImage.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const allowedFormats = new Set(['jpeg', 'png', 'webp']);
const maxBytes = 4 * 1024 * 1024;

export const uploadCover = asyncHandler(async (req, res) => {
  const encoded = req.body?.image;
  if (
    typeof encoded !== 'string' ||
    !encoded ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)
  ) {
    throw new ApiError(400, 'Choose a JPEG, PNG or WebP image');
  }
  const input = Buffer.from(encoded, 'base64');
  if (input.length > maxBytes)
    throw new ApiError(413, 'Cover images can be up to 4 MB');

  let data;
  try {
    const image = sharp(input, { limitInputPixels: 24_000_000 });
    const { format } = await image.metadata();
    if (!allowedFormats.has(format))
      throw new Error('Unsupported image format');
    data = await image
      .autoOrient()
      .resize(1440, 900, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer();
  } catch {
    throw new ApiError(
      400,
      'Upload a valid JPEG, PNG or WebP image under 24 megapixels',
    );
  }

  const id = createHash('sha256').update(data).digest('hex');
  await CoverImage.updateOne(
    { _id: id },
    { $setOnInsert: { data } },
    { upsert: true, timestamps: false },
  );
  res.status(201).json({ success: true, path: `/media/covers/${id}` });
});

export const getCover = asyncHandler(async (req, res) => {
  if (!/^[a-f0-9]{64}$/.test(req.params.id))
    throw new ApiError(404, 'Cover image not found');
  const image = await CoverImage.findById(req.params.id);
  if (!image) throw new ApiError(404, 'Cover image not found');
  res
    .type('image/webp')
    .set('Cache-Control', 'public, max-age=31536000, immutable')
    .send(image.data);
});
