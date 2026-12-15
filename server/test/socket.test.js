const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { once } = require('node:events');
const { after, before, test } = require('node:test');
const { io: createClient } = require('socket.io-client');

const { io, server } = require('../index.js');

const ALLOWED_ORIGIN = 'https://mfsiat-rchat.netlify.com';
const DISALLOWED_ORIGIN = 'https://not-allowed.example';

let port;
const clients = [];

const connect = origin => new Promise((resolve, reject) => {
  const socket = createClient(`http://127.0.0.1:${port}`, {
    transports: ['websocket'],
    extraHeaders: { Origin: origin },
    reconnection: false,
    timeout: 4000
  });

  clients.push(socket);
  socket.once('connect', () => resolve(socket));
  socket.once('connect_error', error => {
    socket.close();
    reject(error);
  });
});

const nextEvent = (socket, event) => new Promise(resolve => socket.once(event, resolve));

const join = (socket, name, room) => new Promise((resolve, reject) => {
  socket.emit('join', { name, room }, error => (error ? reject(new Error(error)) : resolve()));
});

const sendMessage = (socket, message) => new Promise(resolve => {
  socket.emit('sendMessage', message, resolve);
});

before(async () => {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  port = server.address().port;
});

after(async () => {
  for (const client of clients) client.close();
  io.close();
  if (server.listening) {
    await new Promise(resolve => server.close(resolve));
  }
});

test('an allowed origin can connect and join a room', async () => {
  const socket = await connect(ALLOWED_ORIGIN);

  const welcome = nextEvent(socket, 'message');
  const roomData = nextEvent(socket, 'roomData');

  await join(socket, 'Alice', 'allowed-origin-room');

  assert.deepEqual(await welcome, {
    user: 'admin',
    text: 'alice, welcome to the room allowed-origin-room'
  });
  assert.deepEqual((await roomData).users, [
    { id: socket.id, name: 'alice', room: 'allowed-origin-room' }
  ]);
});

test('two clients in the same room exchange messages and room updates', async () => {
  const alice = await connect(ALLOWED_ORIGIN);
  const bob = await connect(ALLOWED_ORIGIN);

  await join(alice, 'Alice', 'shared-room');

  const aliceJoinMessage = nextEvent(alice, 'message');
  const aliceRoomUpdate = nextEvent(alice, 'roomData');
  await join(bob, 'Bob', 'shared-room');

  assert.deepEqual(await aliceJoinMessage, { user: 'admin', text: 'bob, has joined!' });
  assert.deepEqual(
    (await aliceRoomUpdate).users.map(user => user.name),
    ['alice', 'bob']
  );

  const aliceIncoming = nextEvent(alice, 'message');
  const bobIncoming = nextEvent(bob, 'message');
  await sendMessage(bob, 'hello room');

  assert.deepEqual(await aliceIncoming, { user: 'bob', text: 'hello room' });
  assert.deepEqual(await bobIncoming, { user: 'bob', text: 'hello room' });

  const aliceLeft = nextEvent(alice, 'message');
  bob.close();
  assert.deepEqual(await aliceLeft, { user: 'admin', text: 'bob has left.' });
});

test('a disallowed origin is rejected at the handshake', async () => {
  await assert.rejects(connect(DISALLOWED_ORIGIN));
});

test('client and server declare matching Socket.IO 4.x versions', () => {
  const readDependencies = packageDirectory => JSON.parse(
    fs.readFileSync(path.join(__dirname, '..', '..', packageDirectory, 'package.json'), 'utf8')
  ).dependencies;

  const serverRange = readDependencies('server')['socket.io'];
  const clientRange = readDependencies('client')['socket.io-client'];

  assert.match(serverRange, /^\^4\./);
  assert.match(clientRange, /^\^4\./);
});
