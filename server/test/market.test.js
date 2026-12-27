import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import { unlink } from 'node:fs/promises';
import mongoose from 'mongoose';

test('accounts survive restart and students can complete a sale', async t => {
  const port = 5189;
  process.env.NO_PROXY = 'localhost,127.0.0.1';
  const uri = 'mongodb://127.0.0.1:27017/campus_test_' + randomUUID();
  const secret = randomUUID();
  let server;
  let image;
  async function start() {
    server = spawn(process.execPath, ['server.js'], {
      env: { ...process.env, PORT: port, JWT_SECRET: secret, MONGO_URI: uri, NODE_ENV: 'test' },
      stdio: ['ignore', 'inherit', 'inherit']
    });
    for (let i = 0; i < 450; i++) {
      if (server.exitCode !== null) throw new Error('API exited early');
      const res = await fetch('http://127.0.0.1:' + port + '/api/health').catch(() => null);
      if (res?.ok) return;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    throw new Error('API did not become ready');
  }
  async function stop() {
    if (server?.exitCode === null && server.signalCode === null) {
      const exited = once(server, 'exit');
      server.kill();
      await exited;
    }
  }
  t.after(async () => {
    await stop();
    if (image) await unlink('.' + image);
    const db = await mongoose.createConnection(uri, { serverSelectionTimeoutMS: 2500 }).asPromise();
    await db.dropDatabase();
    await db.close();
  });
  function student() {
    let cookie = '';
    return async (path, method = 'GET', body) => {
      const multipart = body instanceof FormData;
      const res = await fetch('http://127.0.0.1:' + port + '/api/' + path, {
        method, headers: { cookie, ...(!multipart && { 'Content-Type': 'application/json' }) },
        body: multipart ? body : JSON.stringify(body)
      });
      const data = await res.json();
      assert.ok(res.ok && data.success, path + ': ' + data.message);
      if (res.headers.has('set-cookie')) cookie = res.headers.get('set-cookie').split(';')[0];
      return data;
    };
  }
  await start();
  const seller = student();
  const buyer = student();
  const account = { fullName: 'Test Student', email: 'seller@example.org', password: randomUUID(),
    college: 'Campus', branch: 'CS', mobileNumber: '9000000000', year: '1', rollNumber: 'S1' };
  const { user } = await seller('auth/register', 'POST', account);
  await seller('users/profile', 'PUT', { fullName: 'Campus Seller' });
  await stop();
  await start();
  assert.equal((await seller('auth/me')).user.fullName, 'Campus Seller');
  await seller('auth/login', 'POST', account);
  await buyer('auth/register', 'POST', { ...account, email: 'buyer@example.org' });
  const form = new FormData();
  const listing = { title: 'Calculus textbook', description: 'First year mathematics book',
    category: 'Books', originalPrice: '500', sellingPrice: '220', condition: 'Good', location: 'Library' };
  for (const [key, value] of Object.entries(listing)) form.set(key, value);
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');
  form.set('images', new Blob([png], { type: 'image/png' }), 'book.png');
  const { product } = await seller('products', 'POST', form);
  image = product.images[0];
  const id = product._id;
  await seller('products/' + id, 'PUT', { sellingPrice: 200 });
  assert.equal((await buyer('products?search=calculus')).products[0].sellingPrice, 200);
  assert.equal((await buyer('products/' + id)).product.seller.fullName, 'Campus Seller');
  await buyer('wishlist/' + id, 'POST');
  assert.equal((await buyer('wishlist')).wishlist.length, 1);
  await buyer('chat/send', 'POST', { receiverId: user._id, productId: id, message: 'Still available?' });
  assert.equal((await seller('chat')).chats.length, 1);
  const [notice] = (await seller('notifications')).notifications;
  await seller('notifications/' + notice._id + '/read', 'PATCH');
  assert.equal((await seller('notifications/unread-count')).unreadCount, 0);
  await seller('products/' + id + '/sold', 'PATCH');
  await buyer('reviews', 'POST', { sellerId: user._id, productId: id, rating: 5, comment: 'Helpful seller' });
  assert.equal((await seller('reviews/seller/' + user._id)).reviews.length, 1);
  await seller('products/' + id, 'DELETE');
});
