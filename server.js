// server.js
// The main entry point - sets up the database, REST API, and real-time (Socket.io) logic

require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const path = require('path');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const uploadRoutes = require('./routes/upload');
const Message = require('./models/Message');
const Room = require('./models/Room');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// ---------- Middleware ----------
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---------- REST API routes ----------
app.use('/api', authRoutes);
app.use('/api', uploadRoutes);

// ---------- Connect to MongoDB ----------
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch((err) => console.error('❌ MongoDB connection error:', err.message));

// Make sure a default "general" room always exists
async function ensureDefaultRoom() {
  const existing = await Room.findOne({ name: 'general' });
  if (!existing) {
    await Room.create({ name: 'general', createdBy: 'system' });
    console.log('Created default "general" room');
  }
}
ensureDefaultRoom();

// ---------- Socket.io: require login before allowing a connection ----------
// This runs BEFORE a socket connection is accepted.
// The client must send its login token when connecting (see index.html).
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error('Authentication required'));
  }
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return next(new Error('Invalid or expired token'));
    }
    socket.username = decoded.username; // attach username to this socket
    next();
  });
});

// Track who is online: { username: socketId }
const onlineUsers = {};

function buildConversationId(userA, userB) {
  // Always sort alphabetically so both users get the same conversation ID
  return [userA, userB].sort().join('_');
}

io.on('connection', (socket) => {
  console.log(`${socket.username} connected`);
  onlineUsers[socket.username] = socket.id;
  io.emit('online-users', Object.keys(onlineUsers));

  // ---------- ROOMS ----------

  // Get the list of all available rooms
  socket.on('get-rooms', async () => {
    const rooms = await Room.find().sort({ createdAt: 1 });
    socket.emit('rooms-list', rooms.map(r => r.name));
  });

  // Create a new room
  socket.on('create-room', async (roomName) => {
    roomName = roomName.trim().toLowerCase();
    if (!roomName) return;
    try {
      const existing = await Room.findOne({ name: roomName });
      if (!existing) {
        await Room.create({ name: roomName, createdBy: socket.username });
      }
      const rooms = await Room.find().sort({ createdAt: 1 });
      io.emit('rooms-list', rooms.map(r => r.name)); // update everyone's room list
    } catch (err) {
      socket.emit('error-message', 'Could not create room');
    }
  });

  // Join a room and load its message history
  socket.on('join-room', async (roomName) => {
    socket.join(roomName);
    const history = await Message.find({ room: roomName })
      .sort({ timestamp: 1 })
      .limit(100); // last 100 messages
    socket.emit('room-history', { room: roomName, messages: history });
  });

  socket.on('leave-room', (roomName) => {
    socket.leave(roomName);
  });

  // Send a message to a room
  socket.on('room-message', async (data) => {
    // data = { room, text, fileUrl, fileName }
    const message = await Message.create({
      room: data.room,
      from: socket.username,
      text: data.text || '',
      fileUrl: data.fileUrl || null,
      fileName: data.fileName || null
    });
    io.to(data.room).emit('room-message', message);
  });

  // ---------- PRIVATE MESSAGES (DMs) ----------

  // Open/load a DM conversation history
  socket.on('join-dm', async (otherUsername) => {
    const conversationId = buildConversationId(socket.username, otherUsername);
    socket.join(conversationId);
    const history = await Message.find({ conversationId })
      .sort({ timestamp: 1 })
      .limit(100);
    socket.emit('dm-history', { withUser: otherUsername, messages: history });
  });

  // Send a private message
  socket.on('dm-message', async (data) => {
    // data = { to, text, fileUrl, fileName }
    const conversationId = buildConversationId(socket.username, data.to);
    const message = await Message.create({
      conversationId,
      from: socket.username,
      to: data.to,
      text: data.text || '',
      fileUrl: data.fileUrl || null,
      fileName: data.fileName || null
    });
    io.to(conversationId).emit('dm-message', message);

    // Make sure the recipient's browser is also "in" this conversation room,
    // so they receive it live even if they haven't opened the DM yet
    const recipientSocketId = onlineUsers[data.to];
    if (recipientSocketId) {
      io.sockets.sockets.get(recipientSocketId)?.join(conversationId);
    }
  });

  // ---------- TYPING INDICATORS (works for both rooms and DMs) ----------
  socket.on('typing', (target) => {
    // target = room name OR the other user's username
    socket.to(target).emit('typing', socket.username);
    // Also handle DM typing where target is a username, not a joined room:
    const recipientSocketId = onlineUsers[target];
    if (recipientSocketId) {
      io.to(recipientSocketId).emit('typing', socket.username);
    }
  });
  socket.on('stop-typing', (target) => {
    socket.to(target).emit('stop-typing');
    const recipientSocketId = onlineUsers[target];
    if (recipientSocketId) {
      io.to(recipientSocketId).emit('stop-typing');
    }
  });

  // ---------- DISCONNECT ----------
  socket.on('disconnect', () => {
    delete onlineUsers[socket.username];
    io.emit('online-users', Object.keys(onlineUsers));
    console.log(`${socket.username} disconnected`);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
