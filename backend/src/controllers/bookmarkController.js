import Bookmark from '../models/Bookmark.js';
import Post from '../models/Post.js';
import User from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const pageSize = 9;

function bookmarkKey(req) {
  return { user: req.user._id, post: req.validated.params.postId };
}

export const listBookmarks = asyncHandler(async (req, res) => {
  const { page } = req.validated.query;
  const [result] = await Bookmark.aggregate([
    { $match: { user: req.user._id } },
    { $sort: { createdAt: -1, _id: -1 } },
    {
      $lookup: {
        from: Post.collection.name,
        localField: 'post',
        foreignField: '_id',
        as: 'article',
        pipeline: [
          { $match: { status: 'published' } },
          {
            $project: {
              title: 1,
              slug: 1,
              excerpt: 1,
              category: 1,
              coverImage: 1,
              views: 1,
              author: 1,
              publishedAt: 1,
              createdAt: 1,
            },
          },
        ],
      },
    },
    { $unwind: '$article' },
    {
      $facet: {
        posts: [
          { $skip: (page - 1) * pageSize },
          { $limit: pageSize },
          { $replaceWith: '$article' },
        ],
        count: [{ $count: 'total' }],
      },
    },
  ]);
  const total = result.count[0]?.total ?? 0;
  const data = await Post.populate(result.posts, {
    path: 'author',
    select: 'name',
    model: User,
  });
  res.json({
    success: true,
    data,
    pagination: { page, total, pages: Math.ceil(total / pageSize) },
  });
});

export const getBookmark = asyncHandler(async (req, res) => {
  const saved = await Bookmark.exists(bookmarkKey(req));
  res.json({ success: true, saved: Boolean(saved) });
});

export const saveBookmark = asyncHandler(async (req, res) => {
  const key = bookmarkKey(req);
  if (!(await Post.exists({ _id: key.post, status: 'published' }))) {
    throw new ApiError(404, 'Published article not found');
  }
  try {
    await Bookmark.updateOne(key, { $setOnInsert: key }, { upsert: true });
  } catch (error) {
    if (error.code !== 11000) throw error;
  }
  res.json({ success: true, saved: true });
});

export const removeBookmark = asyncHandler(async (req, res) => {
  await Bookmark.deleteOne(bookmarkKey(req));
  res.json({ success: true, saved: false });
});
