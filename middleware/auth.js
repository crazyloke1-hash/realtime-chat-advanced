// middleware/auth.js
// Protects REST API routes - checks that a valid login token (JWT) was sent

const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
  const authHeader = req.headers['authorization']; // expected format: "Bearer <token>"
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.username = decoded.username; // attach the logged-in username to the request
    next();
  });
}

module.exports = requireAuth;
