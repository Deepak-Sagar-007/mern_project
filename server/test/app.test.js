const { test, before, after } = require('node:test');
const assert = require('node:assert');
const app = require('../src/app');

// These tests do not need a running database
let server;
let base;

before(() => new Promise((resolve) => {
  server = app.listen(0, () => {
    base = `http://127.0.0.1:${server.address().port}`;
    resolve();
  });
}));
after(() => server.close());

test('health reports 503 without a database', async () => {
  const res = await fetch(`${base}/api/health`);
  assert.strictEqual(res.status, 503);
});

test('invalid todo id returns 400', async () => {
  const res = await fetch(`${base}/api/todos/abc`, { method: 'DELETE' });
  assert.strictEqual(res.status, 400);
});

test('unknown API route returns 404', async () => {
  const res = await fetch(`${base}/api/nope`);
  assert.strictEqual(res.status, 404);
});
