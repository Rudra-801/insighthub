import { Router } from 'express';
import { login, me, register } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { loginRequest, registerRequest } from '../validation/authSchemas.js';

const router = Router();

router.post('/register', validate(registerRequest), register);
router.post('/login', validate(loginRequest), login);
router.get('/me', protect, me);

export default router;
