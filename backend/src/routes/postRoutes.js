import { Router } from 'express';
import { z } from 'zod';
import { listQuery, postBody } from '../validation/postSchemas.js';
import { authorize, optionalAuth, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createPost,
  deletePost,
  getPost,
  listPosts,
  stats,
  updatePost,
} from '../controllers/postController.js';
const router = Router();
router.get(
  '/',
  optionalAuth,
  validate(z.object({ query: listQuery })),
  listPosts,
);
router.get('/admin/stats', protect, authorize('admin'), stats);
router.get('/:slug', optionalAuth, getPost);
router.post(
  '/',
  protect,
  authorize('admin'),
  validate(z.object({ body: postBody })),
  createPost,
);
router.patch(
  '/:id',
  protect,
  authorize('admin'),
  validate(
    z.object({
      body: postBody
        .partial()
        .refine(
          (v) => Object.keys(v).length > 0,
          'At least one field is required',
        ),
    }),
  ),
  updatePost,
);
router.delete('/:id', protect, authorize('admin'), deletePost);
export default router;
