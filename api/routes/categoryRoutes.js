/**
 * Category Routes
 * Handles category endpoints
 */

const express = require('express');
const router = express.Router();
const CategoryController = require('../controllers/categoryController');
const categoryController = new CategoryController();
const { validateRequest, schemas } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');

// GET /api/v1/categories - Get all categories
router.get('/',
  validateRequest(schemas.getCategories),
  categoryController.getCategories
);

// GET /api/v1/categories/stats - Get category statistics
router.get('/stats',
  categoryController.getCategoryStats
);

// POST /api/v1/categories - Create new category
router.post('/',
  authenticateToken,
  categoryController.createCategory
);

// GET /api/v1/categories/:id - Get category by ID
router.get('/:id',
  categoryController.getCategoryById
);

// GET /api/v1/categories/:id/wallpapers - Get category wallpapers
router.get('/:id/wallpapers',
  validateRequest(schemas.getWallpapers),
  categoryController.getCategoryWallpapers
);

// PUT /api/v1/categories/:id - Update category
router.put('/:id',
  authenticateToken,
  categoryController.updateCategory
);

module.exports = router;
