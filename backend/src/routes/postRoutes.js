import { Router } from 'express';
import { z } from 'zod';
import { authorize, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  adminPosts,
  createPost,
  deletePost,
  getPost,
  listPosts,
  stats,
  updatePost,
} from '../controllers/postController.js';
const r = Router();
// Base fields without defaults, so a partial PATCH never resets omitted fields.
const postFields = z.object({
  title: z.string().min(5).max(140),
  excerpt: z.string().min(20).max(320),
  content: z.string().min(50),
  coverImage: z
    .url({ protocol: /^https?$/ })
    .or(z.literal(''))
    .optional(),
  category: z.string().min(2).max(50),
  tags: z.array(z.string().min(1).max(30)).max(10),
  status: z.enum(['draft', 'published']),
  featured: z.boolean(),
});
const createBody = postFields.extend({
  tags: postFields.shape.tags.default([]),
  status: postFields.shape.status.default('draft'),
  featured: postFields.shape.featured.default(false),
});
const updateBody = postFields
  .partial()
  .refine((v) => Object.keys(v).length > 0, 'At least one field is required');
r.get('/', listPosts);
r.get('/admin/stats', protect, authorize('admin'), stats);
r.get('/admin/all', protect, authorize('admin'), adminPosts);
r.get('/:slug', getPost);
r.post(
  '/',
  protect,
  authorize('admin'),
  validate(z.object({ body: createBody, params: z.any(), query: z.any() })),
  createPost
);
r.patch(
  '/:id',
  protect,
  authorize('admin'),
  validate(
    z.object({
      body: updateBody,
      params: z.any(),
      query: z.any(),
    })
  ),
  updatePost
);
r.delete('/:id', protect, authorize('admin'), deletePost);
export default r;
