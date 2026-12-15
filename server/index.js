// creating the server
// declaring the const variables
const express = require("express");
const socketio = require("socket.io");
const http = require("http");
const cors = require('cors');

const { addUser, removeUser, getUser, getUsersInRoom } = require("./users.js");

// declare the port
const PORT = process.env.PORT || 5000;

// part 2, we need to require the router that we created
const router = require("./router");

// Origins allowed to open Socket.IO connections. Override with a comma
// separated CLIENT_ORIGINS environment variable when deploying elsewhere.
const DEFAULT_CLIENT_ORIGINS = [
  "https://mfsiat-rchat.netlify.com",
  "https://mfsiat-rchat.netlify.app",
  "http://localhost:5173",
  "http://127.0.0.1:5173"
];

const clientOrigins = (process.env.CLIENT_ORIGINS || DEFAULT_CLIENT_ORIGINS.join(","))
  .split(",")
  .map(origin => origin.trim())
  .filter(Boolean);

const isAllowedOrigin = origin => clientOrigins.includes(origin);

const app = express();

// init server
const server = http.createServer(app);
// Socket.IO CORS is configured separately from the HTTP CORS middleware below.
const io = socketio(server, {
  cors: {
    origin: clientOrigins,
    methods: ["GET", "POST"]
  },
  // CORS headers only cover HTTP long-polling, so reject disallowed browser
  // origins at the handshake as well (WebSocket upgrades bypass CORS).
  allowRequest: (req, callback) => {
    const origin = req.headers.origin;

    // Non-browser clients (tests, health probes) do not send an Origin header.
    callback(null, !origin || isAllowedOrigin(origin));
  }
});

// HTTP CORS has to be mounted before the router so every route response
// (including the health check) carries the CORS headers.
app.use(cors());
app.use(router);

// creating jus a simple connection
// socket.id will gen auto id and rest will be given by user to addUser()
io.on("connection", socket => {
  socket.on("join", ({ name, room }, callback) => {
    const { error, user } = addUser({ id: socket.id, name, room });

    if (error) return callback(error);

    // for admin messages or welcome the user with the room name
    socket.emit("message", {
      user: "admin",
      text: `${user.name}, welcome to the room ${user.room}`
    });
    // telling everyone else that someone user.name hase joined
    socket.broadcast
      .to(user.room)
      .emit("message", { user: "admin", text: `${user.name}, has joined!` });

    socket.join(user.room);

    io.to(user.room).emit('roomData', { room: user.room, users: getUsersInRoom(user.room) } )

    callback();
  });
  // user generated message
  // emit happens on front end and after this sendMessage we are 
  // emitting those front end events
  socket.on('sendMessage', (message, callback) => {
    const user = getUser(socket.id);

    // we are emitting message and our payload is the message and username
    io.to(user.room).emit('message', {user: user.name, text: message});
    io.to(user.room).emit('roomData', {room: user.room, users: getUsersInRoom(user.room)});

    // for after the message send 
    callback();
  });

  socket.on("disconnect", () => {
    const user = removeUser(socket.id);

    if(user){
      io.to(user.room).emit('message', { user: 'admin', text: `${user.name} has left.` })
    }
  });
});

// The router is mounted once above; mounting it a second time would run every
// route handler twice and break the response.

// run the server when this file is the entry point (keeps the app importable in tests)
if (require.main === module) {
  server.listen(PORT, () => console.log(`Server has started on port ${PORT}`));
}

module.exports = { app, server, io };
