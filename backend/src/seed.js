import 'dotenv/config';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Post from './models/Post.js';
const samples = [
  [
    'Designing APIs That Stay Understandable',
    'Backend',
    'A practical framework for designing REST APIs that remain predictable as products grow.',
    'API design is less about clever endpoints and more about predictable contracts. A useful API makes resources, errors and permissions obvious to the people consuming it.\n\nStart with the domain rather than the database schema. Name resources in language your product team already uses, keep HTTP semantics consistent, and return errors in one documented shape.\n\nAs the system grows, version intentionally and keep authorization on the server. Good API architecture reduces coordination cost across the entire engineering team.',
  ],
  [
    'The Frontend Architecture That Scales With Your Team',
    'Frontend',
    'How component boundaries, state ownership and design systems keep interfaces maintainable.',
    'A scalable frontend is not the one with the most abstractions. It is the one where developers can predict where a change belongs.\n\nKeep state close to the component that owns it, promote shared state only when multiple features genuinely depend on it, and separate server data from temporary interface state.\n\nA small design system creates leverage too. Reusable spacing, typography and interaction rules make new screens faster to build without making every page look identical.',
  ],
  [
    'MongoDB Data Modeling Beyond the Basics',
    'Database',
    'Model documents around real access patterns instead of treating MongoDB like a relational database.',
    'MongoDB works best when your document shape reflects how the application reads and writes data. Embedding can remove unnecessary joins, while references are useful when data has an independent lifecycle.\n\nIndexes should follow actual query patterns. Every index speeds some reads but adds write and storage cost, so measure before adding them everywhere.\n\nSchema validation still matters in flexible databases. Mongoose or database-level validation protects long-lived applications from inconsistent data.',
  ],
  [
    'Building AI Features People Can Actually Trust',
    'AI',
    'Useful AI products need more than a model call: context, constraints, feedback and graceful failure matter.',
    'An AI feature becomes a product only when the surrounding system makes the model useful and predictable. Start by defining the exact user decision or task the model should improve.\n\nGround prompts with relevant context, validate structured outputs and design a fallback for timeouts or uncertain answers. Never make the interface imply certainty the model does not have.\n\nThe best AI experiences combine model capability with conventional software engineering: permissions, persistence, observability and clear user controls.',
  ],
  [
    'From Student Projects to Engineering Portfolio',
    'Career',
    'Turn coursework into evidence of engineering ability by showing decisions, tradeoffs and working systems.',
    'Recruiters learn more from one well-explained working project than from a long list of technology names. Show what problem you solved, what you personally implemented and what changed after testing.\n\nA strong case study includes architecture, screenshots, a live link when possible and a repository that another developer can understand.\n\nDo not hide limitations. Explaining what you would improve next demonstrates engineering judgment rather than weakness.',
  ],
  [
    'Authentication Is a System, Not a Login Form',
    'Backend',
    'Passwords, sessions, authorization and rate limits form one security boundary.',
    'A login screen is only the visible edge of authentication. The real system includes password hashing, token or session lifecycle, server-side authorization and safe error handling.\n\nNever trust a role sent by the browser. Resolve identity on the server and enforce permissions again at every protected operation.\n\nRate limiting, secure secrets and input validation reduce common abuse. Security works best as several small defensive layers rather than one complicated mechanism.',
  ],
];
if (
  process.env.NODE_ENV === 'production' &&
  (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD === 'change-this-before-production')
) {
  console.error('Set a strong ADMIN_PASSWORD before seeding in production.');
  process.exit(1);
}
await connectDB();
const email = (process.env.ADMIN_EMAIL || 'admin@insighthub.dev').toLowerCase();
let admin = await User.findOne({ email });
if (!admin)
  admin = await User.create({
    name: process.env.ADMIN_NAME || 'Rudra Sharma',
    email,
    password: process.env.ADMIN_PASSWORD || 'Admin123!',
    role: 'admin',
  });
else if (admin.role !== 'admin') {
  admin.role = 'admin';
  await admin.save();
}
if ((await Post.countDocuments()) === 0) {
  for (const [title, category, excerpt, content] of samples) {
    await Post.create({
      title,
      slug: title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, ''),
      excerpt,
      content,
      category,
      tags: [category.toLowerCase(), 'engineering'],
      status: 'published',
      featured: title.startsWith('Designing'),
      author: admin._id,
      publishedAt: new Date(),
    });
  }
}
console.log('Seed complete:', email);
process.exit(0);
