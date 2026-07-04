// models/Message.js
// Defines a chat "Message" - used for BOTH room messages and private (DM) messages

const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  // If this is a room message, "room" is set (e.g. "general")
  room: {
    type: String,
    default: null
  },
  // If this is a private message, "conversationId" is set.
  // We build it as the two usernames sorted alphabetically and joined,
  // e.g. users "alex" and "sam" DMing => conversationId = "alex_sam"
  // This way both people always land in the SAME conversation regardless of who opens it first.
  conversationId: {
    type: String,
    default: null
  },
  from: {
    type: String,
    required: true
  },
  to: {
    type: String, // only set for private messages
    default: null
  },
  text: {
    type: String,
    default: ''
  },
  fileUrl: {
    type: String,
    default: null
  },
  fileName: {
    type: String,
    default: null
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Message', messageSchema);
