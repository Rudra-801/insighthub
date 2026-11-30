import express, { Router } from 'express';
import { getCover, uploadCover } from '../controllers/mediaController.js';
import { authorize, protect } from '../middleware/auth.js';

const router = Router();

router.post(
  '/covers',
  protect,
  authorize('admin'),
  express.json({ limit: '6mb' }),
  uploadCover,
);
router.get('/covers/:id', getCover);

export default router;
