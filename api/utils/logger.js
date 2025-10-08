const winston = require('winston');
const chalk = require('chalk');

// Custom format for colored console output
const coloredFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ level, message, timestamp, stack, ...meta }) => {
    let coloredLevel;
    let coloredMessage = message;

    // Colorize log levels
    switch (level) {
      case 'error':
        coloredLevel = chalk.red.bold(`[${level.toUpperCase()}]`);
        coloredMessage = chalk.red(message);
        break;
      case 'warn':
        coloredLevel = chalk.yellow.bold(`[${level.toUpperCase()}]`);
        coloredMessage = chalk.yellow(message);
        break;
      case 'info':
        coloredLevel = chalk.blue.bold(`[${level.toUpperCase()}]`);
        coloredMessage = chalk.blue(message);
        break;
      case 'debug':
        coloredLevel = chalk.gray.bold(`[${level.toUpperCase()}]`);
        coloredMessage = chalk.gray(message);
        break;
      default:
        coloredLevel = `[${level.toUpperCase()}]`;
    }

    // Add stack trace for errors
    if (stack) {
      coloredMessage += '\n' + chalk.red(stack);
    }

    // Add metadata if present
    if (Object.keys(meta).length > 0) {
      coloredMessage += '\n' + chalk.gray(JSON.stringify(meta, null, 2));
    }

    return `${chalk.gray(timestamp)} ${coloredLevel} ${coloredMessage}`;
  })
);

// Create logger instance
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'vibewallpaper-api' },
  transports: [
    // Console transport with colors
    new winston.transports.Console({
      format: coloredFormat
    }),
    
    // File transport for errors
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
      )
    }),
    
    // File transport for all logs
    new winston.transports.File({
      filename: 'logs/combined.log',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
      )
    })
  ],
});

// Create logs directory if it doesn't exist
const fs = require('fs');
const path = require('path');
const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// API-specific logging methods
const apiLogger = {
  // Authentication logging
  auth: {
    login: (user) => {
      logger.info('🔐 User login', {
        action: 'LOGIN',
        userId: user.uid,
        email: user.email,
        name: user.name,
        timestamp: new Date().toISOString()
      });
    },
    
    logout: (user) => {
      logger.info('🚪 User logout', {
        action: 'LOGOUT',
        userId: user.uid,
        email: user.email,
        timestamp: new Date().toISOString()
      });
    },
    
    tokenVerified: (user) => {
      logger.debug('✅ Token verified', {
        action: 'TOKEN_VERIFIED',
        userId: user.uid,
        email: user.email,
        timestamp: new Date().toISOString()
      });
    },
    
    tokenExpired: (token) => {
      logger.warn('⏰ Token expired', {
        action: 'TOKEN_EXPIRED',
        token: token.substring(0, 20) + '...',
        timestamp: new Date().toISOString()
      });
    },
    
    invalidToken: (error) => {
      logger.error('❌ Invalid token', {
        action: 'INVALID_TOKEN',
        error: error.message,
        timestamp: new Date().toISOString()
      });
    }
  },

  // Wallpaper operations logging
  wallpapers: {
    get: (params, user) => {
      logger.info('📱 Get wallpapers', {
        action: 'GET_WALLPAPERS',
        params,
        userId: user?.uid,
        timestamp: new Date().toISOString()
      });
    },
    
    getById: (id, user) => {
      logger.info('🔍 Get wallpaper by ID', {
        action: 'GET_WALLPAPER_BY_ID',
        wallpaperId: id,
        userId: user?.uid,
        timestamp: new Date().toISOString()
      });
    },
    
    search: (query, params, user) => {
      logger.info('🔎 Search wallpapers', {
        action: 'SEARCH_WALLPAPERS',
        query,
        params,
        userId: user?.uid,
        timestamp: new Date().toISOString()
      });
    },
    
    getFeatured: (params, user) => {
      logger.info('⭐ Get featured wallpapers', {
        action: 'GET_FEATURED_WALLPAPERS',
        params,
        userId: user?.uid,
        timestamp: new Date().toISOString()
      });
    },
    
    download: (data, user) => {
      logger.info('⬇️ Download wallpapers', {
        action: 'DOWNLOAD_WALLPAPERS',
        category: data.category,
        keyword: data.keyword,
        maxImages: data.maxImages,
        source: data.source,
        userId: user.uid,
        userEmail: user.email,
        timestamp: new Date().toISOString()
      });
    },
    
    downloadSuccess: (results, user) => {
      logger.info('✅ Wallpapers download successful', {
        action: 'DOWNLOAD_WALLPAPERS_SUCCESS',
        results: {
          total: results.total,
          successful: results.successful,
          failed: results.failed,
          skipped: results.skipped
        },
        userId: user.uid,
        timestamp: new Date().toISOString()
      });
    },
    
    downloadError: (error, data, user) => {
      logger.error('❌ Wallpapers download failed', {
        action: 'DOWNLOAD_WALLPAPERS_ERROR',
        error: error.message,
        stack: error.stack,
        data,
        userId: user?.uid,
        timestamp: new Date().toISOString()
      });
    }
  },

  // Dynamic wallpaper operations logging
  dynamicWallpapers: {
    get: (timePeriod, params, user) => {
      logger.info('⏰ Get dynamic wallpapers', {
        action: 'GET_DYNAMIC_WALLPAPERS',
        timePeriod,
        timePeriodName: getTimePeriodName(timePeriod),
        params,
        userId: user?.uid,
        timestamp: new Date().toISOString()
      });
    },
    
    download: (timePeriod, data, user) => {
      logger.info('⬇️ Download dynamic wallpapers', {
        action: 'DOWNLOAD_DYNAMIC_WALLPAPERS',
        timePeriod,
        timePeriodName: getTimePeriodName(timePeriod),
        maxImages: data.maxImages,
        source: data.source,
        userId: user.uid,
        userEmail: user.email,
        timestamp: new Date().toISOString()
      });
    },
    
    downloadSuccess: (timePeriod, results, user) => {
      logger.info('✅ Dynamic wallpapers download successful', {
        action: 'DOWNLOAD_DYNAMIC_WALLPAPERS_SUCCESS',
        timePeriod,
        timePeriodName: getTimePeriodName(timePeriod),
        results: {
          total: results.total,
          successful: results.successful,
          failed: results.failed,
          skipped: results.skipped
        },
        userId: user.uid,
        timestamp: new Date().toISOString()
      });
    },
    
    downloadError: (error, timePeriod, data, user) => {
      logger.error('❌ Dynamic wallpapers download failed', {
        action: 'DOWNLOAD_DYNAMIC_WALLPAPERS_ERROR',
        timePeriod,
        timePeriodName: getTimePeriodName(timePeriod),
        error: error.message,
        stack: error.stack,
        data,
        userId: user?.uid,
        timestamp: new Date().toISOString()
      });
    },
    
    getTimePeriodInfo: (user) => {
      logger.info('ℹ️ Get time period info', {
        action: 'GET_TIME_PERIOD_INFO',
        userId: user?.uid,
        timestamp: new Date().toISOString()
      });
    }
  },

  // Category operations logging
  categories: {
    get: (user) => {
      logger.info('📂 Get categories', {
        action: 'GET_CATEGORIES',
        userId: user?.uid,
        timestamp: new Date().toISOString()
      });
    },
    
    getById: (id, user) => {
      logger.info('🔍 Get category by ID', {
        action: 'GET_CATEGORY_BY_ID',
        categoryId: id,
        userId: user?.uid,
        timestamp: new Date().toISOString()
      });
    },
    
    create: (data, user) => {
      logger.info('➕ Create category', {
        action: 'CREATE_CATEGORY',
        name: data.name,
        description: data.description,
        userId: user.uid,
        userEmail: user.email,
        timestamp: new Date().toISOString()
      });
    },
    
    createSuccess: (category, user) => {
      logger.info('✅ Category created successfully', {
        action: 'CREATE_CATEGORY_SUCCESS',
        categoryId: category.id,
        name: category.name,
        userId: user.uid,
        timestamp: new Date().toISOString()
      });
    },
    
    createError: (error, data, user) => {
      logger.error('❌ Category creation failed', {
        action: 'CREATE_CATEGORY_ERROR',
        error: error.message,
        stack: error.stack,
        data,
        userId: user?.uid,
        timestamp: new Date().toISOString()
      });
    },
    
    update: (id, data, user) => {
      logger.info('✏️ Update category', {
        action: 'UPDATE_CATEGORY',
        categoryId: id,
        updates: data,
        userId: user.uid,
        userEmail: user.email,
        timestamp: new Date().toISOString()
      });
    },
    
    updateSuccess: (category, user) => {
      logger.info('✅ Category updated successfully', {
        action: 'UPDATE_CATEGORY_SUCCESS',
        categoryId: category.id,
        name: category.name,
        userId: user.uid,
        timestamp: new Date().toISOString()
      });
    },
    
    updateError: (error, id, data, user) => {
      logger.error('❌ Category update failed', {
        action: 'UPDATE_CATEGORY_ERROR',
        categoryId: id,
        error: error.message,
        stack: error.stack,
        data,
        userId: user?.uid,
        timestamp: new Date().toISOString()
      });
    },
    
    getStats: (user) => {
      logger.info('📊 Get category stats', {
        action: 'GET_CATEGORY_STATS',
        userId: user?.uid,
        timestamp: new Date().toISOString()
      });
    },
    
    getWallpapers: (categoryId, params, user) => {
      logger.info('🖼️ Get category wallpapers', {
        action: 'GET_CATEGORY_WALLPAPERS',
        categoryId,
        params,
        userId: user?.uid,
        timestamp: new Date().toISOString()
      });
    }
  },

  // System logging
  system: {
    serverStart: (port) => {
      logger.info('🚀 Server started', {
        action: 'SERVER_START',
        port,
        timestamp: new Date().toISOString()
      });
    },
    
    healthCheck: (user) => {
      logger.debug('🏥 Health check', {
        action: 'HEALTH_CHECK',
        userId: user?.uid,
        timestamp: new Date().toISOString()
      });
    },
    
    requestStart: (req) => {
      logger.debug('📥 Request started', {
        action: 'REQUEST_START',
        method: req.method,
        url: req.url,
        userAgent: req.get('User-Agent'),
        ip: req.ip,
        userId: req.user?.uid,
        timestamp: new Date().toISOString()
      });
    },
    
    requestEnd: (req, res, duration) => {
      const level = res.statusCode >= 400 ? 'warn' : 'debug';
      logger[level]('📤 Request completed', {
        action: 'REQUEST_END',
        method: req.method,
        url: req.url,
        statusCode: res.statusCode,
        duration: `${duration}ms`,
        userId: req.user?.uid,
        timestamp: new Date().toISOString()
      });
    },
    
    error: (error, req) => {
      logger.error('💥 API Error', {
        action: 'API_ERROR',
        error: error.message,
        stack: error.stack,
        method: req?.method,
        url: req?.url,
        userId: req?.user?.uid,
        timestamp: new Date().toISOString()
      });
    }
  }
};

// Helper function to get time period name
function getTimePeriodName(timePeriod) {
  const names = {
    1: 'Morning (6:00-12:00)',
    2: 'Afternoon (12:00-18:00)',
    3: 'Evening (18:00-22:00)',
    4: 'Night (22:00-6:00)'
  };
  return names[timePeriod] || 'Unknown';
}

module.exports = {
  logger,
  apiLogger
};
