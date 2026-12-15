const assert = require('node:assert/strict');
const http = require('node:http');
const { once } = require('node:events');
const { after, before, test } = require('node:test');

const { app, io, server } = require('../index.js');
const router = require('../router.js');

let port;

before(async () => {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  port = server.address().port;
});

after(async () => {
  io.close();
  if (server.listening) {
    await new Promise(resolve => server.close(resolve));
  }
});

const request = (options = {}) => new Promise((resolve, reject) => {
  const { method = 'GET', path = '/', headers = {} } = options;
  const req = http.request({ host: '127.0.0.1', port, method, path, headers }, response => {
    let body = '';
    response.setEncoding('utf8');
    response.on('data', chunk => { body += chunk; });
    response.on('end', () => resolve({
      statusCode: response.statusCode,
      headers: response.headers,
      body
    }));
  });
  req.on('error', reject);
  req.end();
});

test('health route responds with the expected body', async () => {
  const response = await request();

  assert.equal(response.statusCode, 200);
  assert.match(response.body, /server is up and running/);
  assert.match(response.headers['content-type'], /text\/html/);
});

test('HTTP CORS headers are applied to route responses', async () => {
  const response = await request({ headers: { Origin: 'https://lets-chat.example' } });

  assert.equal(response.statusCode, 200);
  assert.equal(response.headers['access-control-allow-origin'], '*');
});

test('HTTP CORS preflight requests are answered', async () => {
  const response = await request({
    method: 'OPTIONS',
    headers: {
      Origin: 'https://lets-chat.example',
      'Access-Control-Request-Method': 'GET'
    }
  });

  assert.equal(response.statusCode, 204);
  assert.equal(response.headers['access-control-allow-origin'], '*');
});

test('the api router is mounted exactly once', () => {
  const layers = app.router.stack.filter(layer => layer.handle === router);
  assert.equal(layers.length, 1, 'router should be mounted exactly once');
});

test('CORS middleware runs before the router', () => {
  const stack = app.router.stack;
  const corsIndex = stack.findIndex(layer => layer.name === 'corsMiddleware');
  const routerIndex = stack.findIndex(layer => layer.handle === router);

  assert.notEqual(corsIndex, -1, 'CORS middleware should be registered');
  assert.notEqual(routerIndex, -1, 'router should be registered');
  assert.ok(corsIndex < routerIndex, 'CORS middleware should run before the router');
});

test('unknown routes return 404', async () => {
  const response = await request({ path: '/does-not-exist' });

  assert.equal(response.statusCode, 404);
});
