/**
 * Wallpaper Controller
 * Handles regular wallpaper operations
 */

const FirebaseService = require('../../services/firebaseService');
const { apiLogger } = require('../utils/logger');

class WallpaperController {
  constructor() {
    this.firebaseService = new FirebaseService(
      process.env.FIREBASE_PROJECT_ID,
      process.env.FIREBASE_PRIVATE_KEY,
      process.env.FIREBASE_CLIENT_EMAIL,
      process.env.FIREBASE_STORAGE_BUCKET
    );
    
    // Bind methods to ensure 'this' context is preserved
    this.getWallpapers = this.getWallpapers.bind(this);
    this.getWallpaperById = this.getWallpaperById.bind(this);
    this.searchWallpapers = this.searchWallpapers.bind(this);
    this.getFeaturedWallpapers = this.getFeaturedWallpapers.bind(this);
    this.downloadWallpapers = this.downloadWallpapers.bind(this);
  }

  /**
   * Get wallpapers from categories
   */
  async getWallpapers(req, res, next) {
    try {
      const { category, limit, offset, source, featured } = req.query;
      
      // Log the request
      apiLogger.wallpapers.get({ category, limit, offset, source, featured }, req.user);

      let wallpapers = [];

      if (category) {
        // Get wallpapers from specific category
        wallpapers = await this.firebaseService.getCategoryWallpapers(
          category, 
          limit, 
          offset, 
          source, 
          featured
        );
      } else {
        // Get wallpapers from all categories
        wallpapers = await this.firebaseService.getAllWallpapers(
          limit, 
          offset, 
          source, 
          featured
        );
      }

      res.json({
        success: true,
        data: {
          wallpapers,
          pagination: {
            limit: parseInt(limit),
            offset: parseInt(offset),
            total: wallpapers.length,
            hasMore: wallpapers.length === parseInt(limit)
          },
          filters: {
            category: category || 'all',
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
   * Get wallpaper by ID
   */
  async getWallpaperById(req, res, next) {
    try {
      const { id } = req.params;
      
      // Log the request
      apiLogger.wallpapers.getById(id, req.user);

      const wallpaper = await this.firebaseService.getWallpaperById(id);

      if (!wallpaper) {
        return res.status(404).json({
          success: false,
          error: 'Wallpaper not found',
          message: `No wallpaper found with ID: ${id}`
        });
      }

      res.json({
        success: true,
        data: { wallpaper },
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Search wallpapers
   */
  async searchWallpapers(req, res, next) {
    try {
      const { q, limit, offset, source } = req.query;
      
      // Log the request
      apiLogger.wallpapers.search(q, { limit, offset, source }, req.user);

      if (!q) {
        return res.status(400).json({
          success: false,
          error: 'Search query required',
          message: 'Please provide a search query parameter "q"'
        });
      }

      const wallpapers = await this.firebaseService.searchWallpapers(
        q, 
        limit, 
        offset, 
        source
      );

      res.json({
        success: true,
        data: {
          wallpapers,
          query: q,
          pagination: {
            limit: parseInt(limit),
            offset: parseInt(offset),
            total: wallpapers.length,
            hasMore: wallpapers.length === parseInt(limit)
          },
          filters: {
            source: source || 'all'
          }
        },
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Get featured wallpapers
   */
  async getFeaturedWallpapers(req, res, next) {
    try {
      const { limit, offset, source } = req.query;
      
      // Log the request
      apiLogger.wallpapers.getFeatured({ limit, offset, source }, req.user);

      const wallpapers = await this.firebaseService.getFeaturedWallpapers(
        limit, 
        offset, 
        source
      );

      res.json({
        success: true,
        data: {
          wallpapers,
          pagination: {
            limit: parseInt(limit),
            offset: parseInt(offset),
            total: wallpapers.length,
            hasMore: wallpapers.length === parseInt(limit)
          },
          filters: {
            featured: true,
            source: source || 'all'
          }
        },
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Download and add new wallpapers
   */
  async downloadWallpapers(req, res, next) {
    try {
      const { category, keyword, maxImages, source } = req.body;
      
      // Log the download request
      apiLogger.wallpapers.download({ category, keyword, maxImages, source }, req.user);

      if (!category && !keyword) {
        return res.status(400).json({
          success: false,
          error: 'Category or keyword required',
          message: 'Please provide either a category or keyword to download wallpapers'
        });
      }

      // Import the main downloader
      const ImageDownloaderUploader = require('../../index');
      const downloader = new ImageDownloaderUploader();

      const searchQuery = keyword || category;
      const options = {
        category: category || 'general',
        thumbnailSizes: ['small', 'medium'],
        maxImagesPerSource: parseInt(maxImages) || 10
      };

      // Download images
      const results = await downloader.downloadAndUploadImages(searchQuery, options);

      // Log successful download
      apiLogger.wallpapers.downloadSuccess(results, req.user);

      res.json({
        success: true,
        data: {
          message: 'Wallpapers downloaded and uploaded successfully',
          results: {
            total: results.summary.total,
            successful: results.summary.successful,
            failed: results.summary.failed,
            skipped: results.summary.skipped
          },
          wallpapers: results.successful.map(w => ({
            id: w.photoId,
            fileName: w.fileName,
            category: w.category,
            source: w.metadata.source,
            photographer: w.metadata.photographer,
            downloadUrl: w.mainImage.url,
            thumbnailUrl: w.thumbnails.find(t => t.size === 'small')?.url
          }))
        },
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      // Log download error
      apiLogger.wallpapers.downloadError(error, { category, keyword, maxImages, source }, req.user);
      next(error);
    }
  }
}

module.exports = WallpaperController;
