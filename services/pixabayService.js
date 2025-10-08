const axios = require('axios');
const fs = require('fs-extra');
const path = require('path');
const RateLimiter = require('./rateLimiter');
const DuplicateTracker = require('./duplicateTracker');

class PixabayService {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseURL = 'https://pixabay.com/api';
    this.headers = {
      'User-Agent': 'ImageDownloader/1.0'
    };
    
    // Initialize rate limiter (5000 requests per hour, 20 per minute for Pixabay)
    this.rateLimiter = new RateLimiter(5000, 20);
    
    // Initialize duplicate tracker
    this.duplicateTracker = new DuplicateTracker();
  }

  /**
   * Search for images on Pixabay
   * @param {string} query - Search keyword
   * @param {number} perPage - Number of images per page (max 200)
   * @param {number} page - Page number
   * @returns {Promise<Object>} API response with images
   */
  async searchImages(query, perPage = 10, page = 1) {
    try {
      const response = await this.rateLimiter.makeRequest(async () => {
        console.log(`🔍 Searching Pixabay for: "${query}" (page ${page})`);
        const stats = this.rateLimiter.getStats();
        console.log(`📊 Rate limit: ${stats.hourly.remaining}/${stats.hourly.limit} hourly, ${stats.minute.remaining}/${stats.minute.limit} minute`);
        
        return await axios.get(this.baseURL, {
          headers: this.headers,
          params: {
            key: this.apiKey,
            q: query,
            image_type: 'photo',
            per_page: Math.min(perPage, 200),
            page: page,
            pretty: true,
            safesearch: true
          }
        });
      });

      // Filter out duplicate images before returning
      const filteredResults = this.duplicateTracker.filterDuplicateImages(response.data);
      return filteredResults;
    } catch (error) {
      if (error.response?.status === 429) {
        console.warn('⚠️  Rate limit exceeded. Waiting before retry...');
        await this.rateLimiter.waitForNextSlot();
        return this.searchImages(query, perPage, page);
      }
      
      console.error('Pixabay API Error:', error.response?.data || error.message);
      throw new Error(`Failed to search Pixabay: ${error.message}`);
    }
  }

  /**
   * Search for images on Pixabay with automatic pagination for category
   * @param {string} query - Search keyword
   * @param {string} category - Category name
   * @param {number} perPage - Number of images per page (max 200)
   * @returns {Promise<Object>} API response with images
   */
  async searchImagesForCategory(query, category, perPage = 10) {
    // Get the next search strategy (keyword rotation + pagination)
    const strategy = this.duplicateTracker.getNextSearchStrategy(category, query);
    
    if (strategy.isNewKeyword) {
      console.log(`🔄 Using alternative keyword "${strategy.keyword}" for category "${category}" (original: "${query}")`);
    }
    
    console.log(`📄 Fetching page ${strategy.page} for category "${category}" with keyword "${strategy.keyword}"`);
    
    const results = await this.searchImages(strategy.keyword, perPage, strategy.page);
    
    // Mark this page as processed for this category with the actual keyword used
    this.duplicateTracker.markPageAsProcessed(category, strategy.keyword, strategy.page);
    
    return results;
  }

  /**
   * Download an image from Pixabay
   * @param {Object} image - Image object from Pixabay API
   * @param {string} downloadDir - Directory to save the image
   * @returns {Promise<string>} Path to downloaded file
   */
  async downloadImage(image, downloadDir) {
    try {
      // Mark image as processed to prevent future duplicates
      this.duplicateTracker.markImageAsProcessed(image);
      
      // Use the large image URL (1280px) if available, otherwise webformat (640px)
      const imageUrl = image.largeImageURL || image.webformatURL;
      
      if (!imageUrl) {
        throw new Error('No suitable image URL found');
      }

      // Create filename with image ID and extension
      const extension = path.extname(imageUrl.split('?')[0]) || '.jpg';
      const filename = `pixabay_${image.id}${extension}`;
      const filepath = path.join(downloadDir, filename);

      // Download the image with rate limiting
      const response = await this.rateLimiter.makeRequest(async () => {
        console.log(`📥 Downloading: ${filename}`);
        return await axios.get(imageUrl, {
          responseType: 'stream',
          headers: {
            'User-Agent': 'ImageDownloader/1.0'
          }
        });
      });

      // Ensure directory exists
      await fs.ensureDir(downloadDir);

      // Save file
      const writer = fs.createWriteStream(filepath);
      response.data.pipe(writer);

      return new Promise((resolve, reject) => {
        writer.on('finish', () => {
          console.log(`✅ Downloaded Pixabay image: ${filename}`);
          resolve(filepath);
        });
        writer.on('error', reject);
      });

    } catch (error) {
      if (error.response?.status === 429) {
        console.warn(`⚠️  Rate limit exceeded while downloading ${image.id}. Waiting before retry...`);
        await this.rateLimiter.waitForNextSlot();
        return this.downloadImage(image, downloadDir);
      }
      
      console.error(`Failed to download Pixabay image ${image.id}:`, error.message);
      throw error;
    }
  }

  /**
   * Get image metadata for Firebase storage
   * @param {Object} image - Image object from Pixabay API
   * @returns {Object} Metadata object
   */
  getImageMetadata(image) {
    return {
      source: 'pixabay',
      id: image.id,
      photographer: image.user,
      photographerUrl: image.userURL,
      photographerImageUrl: image.userImageURL,
      originalUrl: image.pageURL,
      width: image.imageWidth,
      height: image.imageHeight,
      tags: image.tags,
      views: image.views,
      downloads: image.downloads,
      likes: image.likes,
      comments: image.comments,
      collections: image.collections,
      isAiGenerated: image.isAiGenerated || false,
      isLowQuality: image.isLowQuality || false,
      downloadedAt: new Date().toISOString()
    };
  }

  /**
   * Get rate limiter statistics
   * @returns {Object} Rate limiter stats
   */
  getRateLimitStats() {
    return this.rateLimiter.getStats();
  }

  /**
   * Reset rate limiter
   */
  resetRateLimit() {
    this.rateLimiter.reset();
  }

  /**
   * Save duplicate tracker state to disk
   */
  async saveDuplicateTracker() {
    await this.duplicateTracker.save();
  }

  /**
   * Get duplicate tracker statistics
   * @returns {Object} Duplicate tracker stats
   */
  getDuplicateStats() {
    return this.duplicateTracker.getStats();
  }

  /**
   * Get count of processed images
   * @returns {number} Number of processed images
   */
  getProcessedImageCount() {
    return this.duplicateTracker.getProcessedCount();
  }

  /**
   * Get category page statistics
   * @returns {Object} Category page statistics
   */
  getCategoryPageStats() {
    return this.duplicateTracker.getCategoryPageStats();
  }
}

module.exports = PixabayService;
