import 'dotenv/config';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { test } from 'node:test';
import mongoose from 'mongoose';
import sharp from 'sharp';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = randomUUID();

const { default: app } = await import('../src/app.js');
const { default: Bookmark } = await import('../src/models/Bookmark.js');
const { default: Post } = await import('../src/models/Post.js');
const { default: User } = await import('../src/models/User.js');

test('admin publishing, cover upload and account-specific reading lists', async () => {
  const uri = process.env.TEST_MONGODB_URI || process.env.MONGODB_URI;
  assert.ok(uri, 'Set TEST_MONGODB_URI or MONGODB_URI to a MongoDB server');
  const dbName = `insighthub_test_${randomUUID().replaceAll('-', '')}`;
  let server;

  try {
    await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 8000 });
    await Promise.all([User.init(), Post.init(), Bookmark.init()]);
    const credentials = {
      email: 'admin@example.test',
      password: 'AdminSuite123!',
    };
    await User.create({ ...credentials, name: 'Admin', role: 'admin' });
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const base = `http://127.0.0.1:${server.address().port}/api`;

    async function request(path, status, { method = 'GET', token, body } = {}) {
      const response = await fetch(base + path, {
        method,
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
          ...(body && { 'Content-Type': 'application/json' }),
        },
        body: body && JSON.stringify(body),
      });
      const data = await response.json();
      assert.equal(
        response.status,
        status,
        `${method} ${path}: ${JSON.stringify(data)}`,
      );
      return data;
    }

    const { token: admin } = await request('/auth/login', 200, {
      method: 'POST',
      body: credentials,
    });
    const register = (email) =>
      request('/auth/register', 201, {
        method: 'POST',
        body: { name: 'Reader', email, password: 'ReaderSuite123!' },
      });
    const { token: reader } = await register('first@example.test');
    const { token: other } = await register('second@example.test');
    await request('/bookmarks', 401);

    const png = await sharp({
      create: { width: 48, height: 24, channels: 3, background: '#45316e' },
    })
      .png()
      .toBuffer();
    const image = { image: png.toString('base64') };
    await request('/media/covers', 403, {
      method: 'POST',
      token: reader,
      body: image,
    });
    const cover = await request('/media/covers', 201, {
      method: 'POST',
      token: admin,
      body: image,
    });
    const served = await fetch(base + cover.path);
    assert.equal(served.headers.get('content-type'), 'image/webp');
    assert.equal(
      (await sharp(Buffer.from(await served.arrayBuffer())).metadata()).width,
      48,
    );

    const article = {
      title: 'Publishing integration test',
      excerpt: 'An article created for the integration suite.',
      content:
        '## Example\n\nThis Markdown article has enough content to publish.',
      category: 'Backend',
      coverImage: cover.path,
    };
    await request('/posts', 403, {
      method: 'POST',
      token: reader,
      body: article,
    });
    const { data: post } = await request('/posts', 201, {
      method: 'POST',
      token: admin,
      body: article,
    });
    const bookmark = `/bookmarks/${post._id}`;
    await request(`/posts/${post.slug}`, 404);
    await request(bookmark, 404, { method: 'PUT', token: reader });
    await request(`/posts/${post._id}`, 200, {
      method: 'PATCH',
      token: admin,
      body: { status: 'published' },
    });
    await request(`/posts/${post.slug}`, 200);
    await Promise.all([
      request(bookmark, 200, { method: 'PUT', token: reader }),
      request(bookmark, 200, { method: 'PUT', token: reader }),
    ]);
    assert.equal(
      (await request('/bookmarks', 200, { token: reader })).pagination.total,
      1,
    );
    assert.equal(
      (await request('/bookmarks', 200, { token: other })).pagination.total,
      0,
    );
    await request(`/posts/${post._id}`, 200, {
      method: 'PATCH',
      token: admin,
      body: { status: 'draft' },
    });
    assert.equal(
      (await request('/bookmarks', 200, { token: reader })).pagination.total,
      0,
    );
    await request(bookmark, 200, { method: 'DELETE', token: reader });
    assert.equal(
      (await request(bookmark, 200, { token: reader })).saved,
      false,
    );
  } finally {
    server?.close();
    if (
      mongoose.connection.readyState === 1 &&
      mongoose.connection.name === dbName
    ) {
      await mongoose.connection.dropDatabase();
    }
    await mongoose.disconnect();
  }
});
