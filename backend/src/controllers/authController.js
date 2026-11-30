import User from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signToken } from '../utils/token.js';
const publicUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  avatar: u.avatar,
});
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.validated.body;
  if (await User.findOne({ email }))
    throw new ApiError(409, 'Email already registered');
  const user = await User.create({ name, email, password });
  res.status(201).json({
    success: true,
    token: signToken(user._id, user.role),
    user: publicUser(user),
  });
});
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validated.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password)))
    throw new ApiError(401, 'Incorrect email or password');
  res.json({
    success: true,
    token: signToken(user._id, user.role),
    user: publicUser(user),
  });
});
export const me = asyncHandler(async (req, res) =>
  res.json({ success: true, user: publicUser(req.user) }),
);
