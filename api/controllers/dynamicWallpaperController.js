/**
 * Dynamic Wallpaper Controller
 * Handles time-based wallpaper operations
 */

const FirebaseService = require('../../services/firebaseService');
const { apiLogger } = require('../utils/logger');
const DynamicWallpaperDownloader = require('../../dynamic-wallpaper');

class DynamicWallpaperController {
  constructor() {
    this.firebaseService = new FirebaseService(
      process.env.FIREBASE_PROJECT_ID,
      process.env.FIREBASE_PRIVATE_KEY,
      process.env.FIREBASE_CLIENT_EMAIL,
      process.env.FIREBASE_STORAGE_BUCKET
    );
    // Initialize downloader lazily to avoid circular dependencies
    this._downloader = null;
    
    // Bind methods to ensure 'this' context is preserved
    this.getCurrentTimeWallpapers = this.getCurrentTimeWallpapers.bind(this);
    this.getTimePeriodWallpapers = this.getTimePeriodWallpapers.bind(this);
    this.getAllTimePeriods = this.getAllTimePeriods.bind(this);
    this.downloadTimePeriodWallpapers = this.downloadTimePeriodWallpapers.bind(this);
    this.getTimePeriodInfo = this.getTimePeriodInfo.bind(this);
  }

  getDownloader() {
    if (!this._downloader) {
      this._downloader = new DynamicWallpaperDownloader();
    }
    return this._downloader;
  }

  /**
   * Get current time period wallpapers
   */
  async getCurrentTimeWallpapers(req, res, next) {
    try {
      const { limit, offset, source } = req.query;

      const timePeriod = this.getDownloader().getCurrentTimePeriod();
      const timeInfo = this.getDownloader().getTimePeriodInfo(timePeriod);

      const wallpapers = await this.firebaseService.getDynamicWallpapers(
        timePeriod.toString(),
        limit,
        offset,
        source
      );

      res.json({
        success: true,
        data: {
          wallpapers,
          timeInfo: {
            period: timePeriod,
            name: timeInfo.name,
            description: timeInfo.description,
            keywords: timeInfo.keywords
          },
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
   * Get wallpapers for specific time period
   */
  async getTimePeriodWallpapers(req, res, next) {
    try {
      const { timePeriod } = req.params;
      const { limit, offset, source, keyword } = req.query;
      
      // Log the request
      apiLogger.dynamicWallpapers.get(parseInt(timePeriod), { limit, offset, source, keyword }, req.user);

      const period = parseInt(timePeriod);
      if (period < 1 || period > 4) {
        return res.status(400).json({
          success: false,
          error: 'Invalid time period',
          message: 'Time period must be between 1 and 4'
        });
      }

      const timeInfo = this.getDownloader().getTimePeriodInfo(period);

      let wallpapers = await this.firebaseService.getDynamicWallpapers(
        timePeriod,
        limit,
        offset,
        source
      );

      // Filter by keyword if provided
      if (keyword) {
        wallpapers = wallpapers.filter(w => 
          w.keyword && w.keyword.toLowerCase().includes(keyword.toLowerCase())
        );
      }

      res.json({
        success: true,
        data: {
          wallpapers,
          timeInfo: {
            period: period,
            name: timeInfo.name,
            description: timeInfo.description,
            keywords: timeInfo.keywords
          },
          pagination: {
            limit: parseInt(limit),
            offset: parseInt(offset),
            total: wallpapers.length,
            hasMore: wallpapers.length === parseInt(limit)
          },
          filters: {
            source: source || 'all',
            keyword: keyword || null
          }
        },
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all time periods with wallpapers
   */
  async getAllTimePeriods(req, res, next) {
    try {
      const { limit, offset, source } = req.query;

      const timePeriods = {};

      for (let period = 1; period <= 4; period++) {
        const timeInfo = this.getDownloader().getTimePeriodInfo(period);
        const wallpapers = await this.firebaseService.getDynamicWallpapers(
          period.toString(),
          limit,
          offset,
          source
        );

        timePeriods[period] = {
          timeInfo: {
            period: period,
            name: timeInfo.name,
            description: timeInfo.description,
            keywords: timeInfo.keywords
          },
          wallpapers,
          count: wallpapers.length
        };
      }

      res.json({
        success: true,
        data: {
          timePeriods,
          pagination: {
            limit: parseInt(limit),
            offset: parseInt(offset)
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
   * Download wallpapers for specific time period
   */
  async downloadTimePeriodWallpapers(req, res, next) {
    try {
      const { timePeriod } = req.params;
      const { maxImages, source } = req.body;
      
      // Log the download request
      apiLogger.dynamicWallpapers.download(parseInt(timePeriod), { maxImages, source }, req.user);

      const period = parseInt(timePeriod);
      if (period < 1 || period > 4) {
        return res.status(400).json({
          success: false,
          error: 'Invalid time period',
          message: 'Time period must be between 1 and 4'
        });
      }

      const timeInfo = this.getDownloader().getTimePeriodInfo(period);

      // Set max images if provided
      if (maxImages) {
        this.getDownloader().maxImagesPerSource = parseInt(maxImages);
      }

      // Download wallpapers for the time period
      await this.getDownloader().downloadForTimePeriod(period);

      res.json({
        success: true,
        data: {
          message: `Wallpapers downloaded successfully for ${timeInfo.name}`,
          timeInfo: {
            period: period,
            name: timeInfo.name,
            description: timeInfo.description,
            keywords: timeInfo.keywords
          },
          settings: {
            maxImagesPerSource: this.getDownloader().maxImagesPerSource,
            source: source || 'both'
          }
        },
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Get time period information
   */
  async getTimePeriodInfo(req, res, next) {
    try {
      // Log the request
      apiLogger.dynamicWallpapers.getTimePeriodInfo(req.user);
      
      const timePeriods = {};

      for (let period = 1; period <= 4; period++) {
        const timeInfo = this.getDownloader().getTimePeriodInfo(period);
        timePeriods[period] = {
          period: period,
          name: timeInfo.name,
          description: timeInfo.description,
          keywords: timeInfo.keywords,
          timeRange: this.getTimeRange(period)
        };
      }

      res.json({
        success: true,
        data: {
          timePeriods,
        currentTime: {
          period: this.getDownloader().getCurrentTimePeriod(),
          name: this.getDownloader().getTimePeriodInfo(this.getDownloader().getCurrentTimePeriod()).name
        }
        },
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('Error in getTimePeriodInfo:', error);
      next(error);
    }
  }

  /**
   * Get time range for period
   */
  getTimeRange(period) {
    const ranges = {
      1: '6:00-12:00',
      2: '12:00-18:00',
      3: '18:00-22:00',
      4: '22:00-6:00'
    };
    return ranges[period] || 'Unknown';
  }
}

module.exports = DynamicWallpaperController;
