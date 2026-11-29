import User from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signToken as tokenFor } from '../utils/token.js';

const publicUser = (u) => ({
  id: u._id.toString(),
  name: u.name,
  email: u.email,
  role: u.role,
  avatar: u.avatar || '',
});
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.validated.body;
  const clean = email.toLowerCase().trim();
  if (await User.exists({ email: clean })) throw new ApiError(409, 'Email already registered');
  const user = await User.create({ name: name.trim(), email: clean, password, role: 'user' });
  res.status(201).json({ success: true, token: tokenFor(user), user: publicUser(user) });
});
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validated.body;
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password)))
    throw new ApiError(401, 'Incorrect email or password');
  res.json({ success: true, token: tokenFor(user), user: publicUser(user) });
});
export const me = asyncHandler(async (req, res) =>
  res.json({ success: true, user: publicUser(req.user) })
);
