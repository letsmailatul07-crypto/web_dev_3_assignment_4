const jwt = require('jsonwebtoken');

function extractToken(headers) {
  const auth = headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    return auth.slice(7);
  }

  const cookieHeader = headers.cookie;
  if (cookieHeader) {
    const pair = cookieHeader
      .split(';')
      .map((c) => c.trim())
      .find((c) => c.startsWith('token='));
    if (pair) {
      return decodeURIComponent(pair.slice('token='.length));
    }
  }
  return null;
}

function verifyToken(req, res, next) {
  const token = extractToken(req.headers);
  if (!token) {
    return res.status(403).json({ message: 'No token provided' });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    next();
  };
}

module.exports = { extractToken, verifyToken, authorizeRoles };
