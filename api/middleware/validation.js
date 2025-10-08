/**
 * Validation middleware using Joi
 */

const Joi = require('joi');

const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.query);
    
    if (error) {
      const validationError = new Error('Validation error');
      validationError.isJoi = true;
      validationError.details = error.details;
      return next(validationError);
    }
    
    next();
  };
};

// Validation schemas
const schemas = {
  getWallpapers: Joi.object({
    category: Joi.string().optional(),
    limit: Joi.number().integer().min(1).max(100).default(20),
    offset: Joi.number().integer().min(0).default(0),
    source: Joi.string().valid('pexels', 'pixabay', 'all').default('all'),
    featured: Joi.boolean().optional(),
    q: Joi.string().optional()
  }),

  getDynamicWallpapers: Joi.object({
    timePeriod: Joi.number().integer().min(1).max(4).optional(),
    limit: Joi.number().integer().min(1).max(100).default(20),
    offset: Joi.number().integer().min(0).default(0),
    source: Joi.string().valid('pexels', 'pixabay', 'all').default('all'),
    keyword: Joi.string().optional()
  }),

  getCategories: Joi.object({
    limit: Joi.number().integer().min(1).max(100).default(20),
    offset: Joi.number().integer().min(0).default(0),
    featured: Joi.boolean().optional()
  }),

  downloadWallpapers: Joi.object({
    timePeriod: Joi.number().integer().min(1).max(4).optional(),
    category: Joi.string().optional(),
    keyword: Joi.string().optional(),
    maxImages: Joi.number().integer().min(1).max(50).default(10),
    source: Joi.string().valid('pexels', 'pixabay', 'both').default('both')
  })
};

module.exports = {
  validateRequest,
  schemas
};
