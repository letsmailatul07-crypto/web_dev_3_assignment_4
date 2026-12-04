const EventEmitter = require('events');

const appEvents = new EventEmitter();

appEvents.on('userConnected', (socketId) => {
  console.log(`User connected: ${socketId}`);
});

appEvents.on('userJoinedRoom', (socketId, room) => {
  console.log(`${socketId} joined room ${room}`);
});

appEvents.on('chatMessage', (room, username, message) => {
  console.log(`[${room}] ${username}: ${message}`);
});

appEvents.on('userDisconnected', (socketId) => {
  console.log(`User disconnected: ${socketId}`);
});

module.exports = appEvents;
