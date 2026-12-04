const jwt = require('jsonwebtoken');
const { extractToken } = require('../middleware/auth');
const appEvents = require('../events/appEvents');

function initChat(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth.token || extractToken(socket.handshake.headers);
    if (!token) {
      return next(new Error('No token provided'));
    }
    try {
      socket.user = jwt.verify(token, process.env.JWT_SECRET);
      next();
    } catch (err) {
      next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    appEvents.emit('userConnected', socket.id);

    socket.on('joinRoom', (room) => {
      socket.join(room);
      appEvents.emit('userJoinedRoom', socket.id, room);
    });

    socket.on('chatMessage', ({ room, message }) => {
      if (!socket.rooms.has(room)) {
        return;
      }
      appEvents.emit('chatMessage', room, socket.user.username, message);
      io.to(room).emit('chatMessage', { room, username: socket.user.username, message });
    });

    socket.on('disconnect', () => {
      appEvents.emit('userDisconnected', socket.id);
    });
  });
}

module.exports = initChat;
