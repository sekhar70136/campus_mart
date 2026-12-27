import { validationResult } from 'express-validator';

/**
 * Request validation middleware.
 * Collates results of express-validator chain validation.
 * If validation fails, returns 400 Bad Request with precise field errors.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

export default validate;
