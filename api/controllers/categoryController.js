/**
 * Category Controller
 * Handles category operations
 */

const FirebaseService = require('../../services/firebaseService');
const { apiLogger } = require('../utils/logger');

class CategoryController {
  constructor() {
    this.firebaseService = new FirebaseService(
      process.env.FIREBASE_PROJECT_ID,
      process.env.FIREBASE_PRIVATE_KEY,
      process.env.FIREBASE_CLIENT_EMAIL,
      process.env.FIREBASE_STORAGE_BUCKET
    );
    
    // Bind methods to ensure 'this' context is preserved
    this.getCategories = this.getCategories.bind(this);
    this.getCategoryById = this.getCategoryById.bind(this);
    this.getCategoryWallpapers = this.getCategoryWallpapers.bind(this);
    this.getCategoryStats = this.getCategoryStats.bind(this);
    this.createCategory = this.createCategory.bind(this);
    this.updateCategory = this.updateCategory.bind(this);
  }

  /**
   * Get all categories
   */
  async getCategories(req, res, next) {
    try {
      const { limit, offset, featured } = req.query;
      
      // Log the request
      apiLogger.categories.get(req.user);

      const categories = await this.firebaseService.getAllCategories();

      res.json({
        success: true,
        data: {
          categories,
          pagination: {
            limit: parseInt(limit),
            offset: parseInt(offset),
            total: categories.length,
            hasMore: categories.length === parseInt(limit)
          },
          filters: {
            featured: featured || false
          }
        },
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Get category by ID
   */
  async getCategoryById(req, res, next) {
    try {
      const { id } = req.params;

      const category = await this.firebaseService.getCategoryById(id);

      if (!category) {
        return res.status(404).json({
          success: false,
          error: 'Category not found',
          message: `No category found with ID: ${id}`
        });
      }

      res.json({
        success: true,
        data: { category },
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Get category wallpapers
   */
  async getCategoryWallpapers(req, res, next) {
    try {
      const { id } = req.params;
      const { limit, offset, source, featured } = req.query;

      const category = await this.firebaseService.getCategoryById(id);

      if (!category) {
        return res.status(404).json({
          success: false,
          error: 'Category not found',
          message: `No category found with ID: ${id}`
        });
      }

      const wallpapers = await this.firebaseService.getCategoryWallpapers(
        id,
        limit,
        offset,
        source,
        featured
      );

      res.json({
        success: true,
        data: {
          category: {
            id: category.id,
            name: category.name,
            description: category.description,
            photoCount: category.photoCount,
            color: category.color
          },
          wallpapers,
          pagination: {
            limit: parseInt(limit),
            offset: parseInt(offset),
            total: wallpapers.length,
            hasMore: wallpapers.length === parseInt(limit)
          },
          filters: {
            source: source || 'all',
            featured: featured || false
          }
        },
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Get category statistics
   */
  async getCategoryStats(req, res, next) {
    try {
      const stats = await this.firebaseService.getCategoryStats();

      res.json({
        success: true,
        data: { stats },
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Create new category
   */
  async createCategory(req, res, next) {
    try {
      const { name, description, color } = req.body;
      
      // Log the request
      apiLogger.categories.create({ name, description, color }, req.user);

      if (!name) {
        return res.status(400).json({
          success: false,
          error: 'Name required',
          message: 'Category name is required'
        });
      }

      const categoryData = {
        name: name.trim(),
        description: description?.trim() || '',
        photoCount: 0,
        color: color || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const categoryId = await this.firebaseService.createCategory(categoryData);

      res.status(201).json({
        success: true,
        data: {
          message: 'Category created successfully',
          category: {
            id: categoryId,
            ...categoryData
          }
        },
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Update category
   */
  async updateCategory(req, res, next) {
    try {
      const { id } = req.params;
      const { name, description, color } = req.body;

      const category = await this.firebaseService.getCategoryById(id);

      if (!category) {
        return res.status(404).json({
          success: false,
          error: 'Category not found',
          message: `No category found with ID: ${id}`
        });
      }

      const updateData = {
        updatedAt: new Date().toISOString()
      };

      if (name !== undefined) updateData.name = name.trim();
      if (description !== undefined) updateData.description = description.trim();
      if (color !== undefined) updateData.color = color;

      await this.firebaseService.updateCategory(id, updateData);

      res.json({
        success: true,
        data: {
          message: 'Category updated successfully',
          category: {
            id,
            ...category,
            ...updateData
          }
        },
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      next(error);
    }
  }
}

module.exports = CategoryController;
