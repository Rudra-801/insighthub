import { Router } from 'express';
import { z } from 'zod';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  getBookmark,
  listBookmarks,
  removeBookmark,
  saveBookmark,
} from '../controllers/bookmarkController.js';

const router = Router();
const postParams = validate(
  z.object({
    params: z.object({
      postId: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid article ID'),
    }),
  }),
);
const listQuery = validate(
  z.object({
    query: z.object({
      page: z.coerce.number().int().min(1).max(1000000).default(1),
    }),
  }),
);

router.use(protect);
router.get('/', listQuery, listBookmarks);
router.get('/:postId', postParams, getBookmark);
router.put('/:postId', postParams, saveBookmark);
router.delete('/:postId', postParams, removeBookmark);

export default router;
