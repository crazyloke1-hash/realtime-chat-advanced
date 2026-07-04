// routes/upload.js
// Handles file/image uploads for chat

const express = require('express');
const multer = require('multer');
const path = require('path');
const requireAuth = require('../middleware/auth');

const router = express.Router();

// Configure where uploaded files get saved, and how they're named
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'public', 'uploads'));
  },
  filename: (req, file, cb) => {
    // Prefix with timestamp so two people uploading "photo.jpg" don't overwrite each other
    const uniqueName = Date.now() + '-' + file.originalname.replace(/\s+/g, '_');
    cb(null, uniqueName);
  }
});

// Limit file size to 10MB and only allow common file/image types
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp|pdf|txt|zip|docx|mp4|mp3/;
    const isAllowed = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    if (isAllowed) {
      cb(null, true);
    } else {
      cb(new Error('File type not allowed'));
    }
  }
});

// POST /api/upload  (must be logged in, sends multipart/form-data with field name "file")
router.post('/upload', requireAuth, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  // Return a URL the browser can use to access/download the file
  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({ fileUrl, fileName: req.file.originalname });
});

module.exports = router;
