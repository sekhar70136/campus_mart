/**
 * Async Handler wrapper to eliminate the need for try-catch blocks in Express controllers.
 * It catches any rejected promises and forwards them to the global error middleware.
 * 
 * @param {Function} fn - The asynchronous middleware function to wrap.
 * @returns {Function} Express middleware wrapper.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
