import 'dotenv/config';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Post from './models/Post.js';
import slugify from 'slugify';
import mongoose from 'mongoose';
if (
  !process.env.MONGODB_URI ||
  !process.env.ADMIN_EMAIL ||
  !process.env.ADMIN_PASSWORD
) {
  throw new Error(
    'Set MONGODB_URI, ADMIN_EMAIL and ADMIN_PASSWORD before seeding',
  );
}
try {
  await connectDB();
  const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
  let admin = await User.findOne({ email });
  if (!admin)
    admin = await User.create({
      name: process.env.ADMIN_NAME || 'Admin',
      email,
      password: process.env.ADMIN_PASSWORD,
      role: 'admin',
    });
  if (admin.role !== 'admin')
    throw new Error('ADMIN_EMAIL belongs to an existing non-admin user');
  const samples = [
    [
      'Building Production-Ready Node.js APIs',
      'A practical guide to structuring secure and maintainable Express applications.',
      'Backend',
      'Node.js architecture becomes easier when routes, controllers, services and models each have a focused responsibility. This article explains validation, authentication, errors, security middleware and deployment practices for production systems.',
    ],
    [
      'React Performance Patterns That Matter',
      'Simple techniques for making modern React interfaces faster and easier to maintain.',
      'Frontend',
      'React applications benefit from thoughtful component boundaries, stable state, memoization only where useful, and predictable data fetching. Measure first, optimize important paths, and avoid unnecessary complexity.',
    ],
    [
      'MongoDB Indexing for Real Applications',
      'How to design indexes for search, filtering, sorting and pagination.',
      'Database',
      'Indexes should reflect actual query patterns. Compound indexes can support filtering and sorting together, while text indexes help content search. Always inspect execution plans and avoid excessive indexes that slow writes.',
    ],
    [
      'From Draft to Published in InsightHub',
      'Walk through an editorial workflow with drafts, previews and stable article links.',
      'Backend',
      "An editorial workflow has two audiences: readers who browse published work and editors who need space to revise. InsightHub uses a status field to manage when those audiences can see an article.\n\n## Model the transition\n\nAn editor starts with a draft, adds an excerpt and checks the public layout in preview. Publishing sets a date and exposes the article in search and category results. Editing a title keeps the article address stable.\n\n```javascript\nconst article = {\n  title: 'A guide to publishing',\n  status: 'draft',\n  slug: 'a-guide-to-publishing',\n};\n\nfunction publish(article, now) {\n  return {\n    ...article,\n    status: 'published',\n    publishedAt: article.publishedAt ?? now,\n  };\n}\n```\n\n## Verify both audiences\n\nCheck the same link while signed out and while signed in as an editor. Then publish the article and verify that it appears in the public library. This covers the workflow readers and editors actually use.",
    ],
    [
      'Designing a Reading List That Survives Reloads',
      'Build a reading list around account ownership, duplicate prevention and clear UI feedback.',
      'Frontend',
      'A reading list helps a reader return to an article after leaving a tab or signing in on another device. InsightHub stores that relationship in MongoDB and uses the authenticated account to scope every lookup.\n\n## Make the button state clear\n\nThe article page shows whether an article is saved. While a change is in progress, the button displays its pending state. The API response confirms whether the change succeeded.\n\n| Action | Result |\n| --- | --- |\n| Save an article | It appears in your reading list |\n| Save it again | The existing bookmark is retained |\n| Remove it | The list drops that article |\n\n## Check the full journey\n\nSave an article, reload the reading list, and verify that the item remains. Then remove it from the list and verify that the empty state includes a route back to the article library.',
    ],
    [
      'Why Stable Sorting Makes Pagination Predictable',
      'See how a tie-breaker keeps article ordering consistent across paginated API queries.',
      'Database',
      "A paginated query needs a clear order. Sorting by publication date alone can leave articles with equal timestamps in an ambiguous order, especially when a batch import publishes multiple records at once.\n\n## Add a tie-breaker\n\nUse a unique secondary key when multiple documents can share the primary sort value.\n\n```javascript\nconst articles = await Post.find({ status: 'published' })\n  .sort({ publishedAt: -1, _id: 1 })\n  .skip((page - 1) * limit)\n  .limit(limit);\n```\n\nThis produces a deterministic order for a fixed dataset. If new articles arrive between two requests, offset pagination can still shift results. A cursor based on the sort keys is an alternative when continuous writes are common.\n\n## Test tied timestamps\n\nInsert several articles with the same publication date. Read them across two pages, checking that each ID appears once and that a repeat request returns the same sequence.",
    ],
  ];
  for (const [title, excerpt, category, content] of samples) {
    const slug = slugify(title, { lower: true, strict: true });
    await Post.updateOne(
      { slug },
      {
        $setOnInsert: {
          title,
          excerpt,
          content,
          category,
          tags: [category.toLowerCase(), 'engineering'],
          status: 'published',
          featured: title.includes('Production'),
          author: admin._id,
          publishedAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
      { upsert: true, timestamps: false, setDefaultsOnInsert: true },
    );
  }
  console.log(`Seed complete. Admin: ${email}`);
} finally {
  await mongoose.disconnect();
}
