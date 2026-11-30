import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
const port = process.env.PORT || 5000;
try {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required');
  if (
    !process.env.JWT_SECRET ||
    process.env.JWT_SECRET === 'replace_with_a_long_random_secret'
  ) {
    throw new Error('Set JWT_SECRET to a random secret');
  }
  await connectDB();
  const server = app.listen(port, () =>
    console.log(`InsightHub API running on port ${port}`),
  );
  const shutdown = (signal) => {
    console.log(`${signal} received`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10000);
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
} catch (e) {
  console.error('Startup failed:', e.message);
  process.exit(1);
}
