import slugify from 'slugify';
import Post from '../models/Post.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
async function uniqueSlug(title) {
  const base =
    slugify(title, { lower: true, strict: true, trim: true }) || 'post';
  let slug = base,
    i = 1;
  while (await Post.exists({ slug })) slug = `${base}-${i++}`;
  return slug;
}
export const listPosts = asyncHandler(async (req, res) => {
  const {
    page,
    limit,
    status,
    category,
    tag,
    search,
    featured,
    sort: sortKey,
  } = req.validated.query;
  const skip = (page - 1) * limit;
  const filter = {};
  if (status === 'draft' && req.user?.role !== 'admin') {
    throw new ApiError(403, 'You do not have permission to list drafts');
  }
  if (status || req.user?.role !== 'admin')
    filter.status = status || 'published';
  if (category) filter.category = category;
  if (featured !== undefined) filter.featured = featured;
  if (tag) filter.tags = tag.toLowerCase();
  if (search) filter.$text = { $search: search };
  const sortMap = {
    newest: '-publishedAt -createdAt',
    oldest: 'publishedAt createdAt',
    popular: '-views',
    title: 'title',
  };
  const sort = sortMap[sortKey] + ' _id';
  const [items, total] = await Promise.all([
    Post.find(filter)
      .populate('author', 'name avatar')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Post.countDocuments(filter),
  ]);
  res.json({
    success: true,
    data: items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});
export const getPost = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const published = await Post.findOneAndUpdate(
    { slug, status: 'published' },
    { $inc: { views: 1 } },
    { new: true, timestamps: false },
  ).populate('author', 'name avatar');
  const post =
    published ??
    (req.user?.role === 'admin'
      ? await Post.findOne({ slug, status: 'draft' }).populate(
          'author',
          'name avatar',
        )
      : null);
  if (!post) throw new ApiError(404, 'Post not found');
  res.json({ success: true, data: post });
});
export const createPost = asyncHandler(async (req, res) => {
  const body = req.validated.body;
  const post = await Post.create({
    ...body,
    slug: await uniqueSlug(body.title),
    author: req.user._id,
    publishedAt: body.status === 'published' ? new Date() : undefined,
  });
  res.status(201).json({ success: true, data: post });
});
export const updatePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw new ApiError(404, 'Post not found');
  const body = req.validated.body;
  if (body.status === 'published' && !post.publishedAt)
    body.publishedAt = new Date();
  Object.assign(post, body);
  await post.save();
  res.json({ success: true, data: post });
});
export const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findByIdAndDelete(req.params.id);
  if (!post) throw new ApiError(404, 'Post not found');
  res.json({ success: true, message: 'Post deleted' });
});
export const stats = asyncHandler(async (req, res) => {
  const [total, published, drafts, views] = await Promise.all([
    Post.countDocuments(),
    Post.countDocuments({ status: 'published' }),
    Post.countDocuments({ status: 'draft' }),
    Post.aggregate([{ $group: { _id: null, total: { $sum: '$views' } } }]),
  ]);
  res.json({
    success: true,
    data: { total, published, drafts, views: views[0]?.total || 0 },
  });
});
