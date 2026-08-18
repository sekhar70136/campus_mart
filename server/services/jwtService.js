import jwt from 'jsonwebtoken';

/**
 * Service to manage JWT creation and verification.
 */
class JwtService {
  /**
   * Generates a JWT token for a specific user ID.
   * 
   * @param {string} userId - User ID to embed in token payload.
   * @returns {string} Signed JWT.
   */
  static generateToken(userId) {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
      expiresIn: '7d', // Session duration matching plan
    });
  }

  /**
   * Verifies and decodes a JWT token.
   * 
   * @param {string} token - Signed token to verify.
   * @returns {object} Decoded token payload.
   */
  static verifyToken(token) {
    return jwt.verify(token, process.env.JWT_SECRET);
  }
}

export default JwtService;
