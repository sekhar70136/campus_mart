import JwtService from '../services/jwtService.js';
import User from '../models/User.js';

/**
 * Authentication check middleware.
 * Verifies JWT signature from HttpOnly cookies or Bearer Authorization header.
 * Attaches the retrieved database User object to req.user.
 */
const protect = async (req, res, next) => {
  let token = null;

  // Retrieve token from request cookies
  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }
  // Fallback to Bearer token authorization header
  else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, access token missing',
    });
  }

  try {
    const decoded = JwtService.verifyToken(token);

    // Retrieve user from database (excluding the password)
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, user profile not found',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, token validation failed',
    });
  }
};

export default protect;
