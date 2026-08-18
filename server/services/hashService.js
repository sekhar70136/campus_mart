import bcrypt from 'bcryptjs';

/**
 * Service to handle secure password hashing and comparison.
 */
class HashService {
  /**
   * Hashes a plain-text password using bcrypt.
   * 
   * @param {string} password - The plain-text password.
   * @returns {Promise<string>} The hashed password.
   */
  static async hashPassword(password) {
    const salt = await bcrypt.genSalt(12); // Work factor set to 12
    return bcrypt.hash(password, salt);
  }

  /**
   * Compares a plain-text password with a hashed password.
   * 
   * @param {string} password - The plain-text password.
   * @param {string} hashed - The hashed password stored in database.
   * @returns {Promise<boolean>} Match result.
   */
  static async comparePassword(password, hashed) {
    return bcrypt.compare(password, hashed);
  }
}

export default HashService;
