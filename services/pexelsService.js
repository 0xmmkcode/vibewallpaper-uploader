const axios = require('axios');
const fs = require('fs-extra');
const path = require('path');
const RateLimiter = require('./rateLimiter');

class PexelsService {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseURL = 'https://api.pexels.com/v1';
    this.headers = {
      'Authorization': this.apiKey,
      'User-Agent': 'ImageDownloader/1.0'
    };
    
    // Initialize rate limiter (200 requests per hour, 3 per minute for safety)
    this.rateLimiter = new RateLimiter(200, 3);
  }

  /**
   * Search for images on Pexels
   * @param {string} query - Search keyword
   * @param {number} perPage - Number of images per page (max 80)
   * @param {number} page - Page number
   * @returns {Promise<Object>} API response with photos
   */
  async searchPhotos(query, perPage = 10, page = 1) {
    try {
      const response = await this.rateLimiter.makeRequest(async () => {
        console.log(`🔍 Searching Pexels for: "${query}" (page ${page})`);
        const stats = this.rateLimiter.getStats();
        console.log(`📊 Rate limit: ${stats.hourly.remaining}/${stats.hourly.limit} hourly, ${stats.minute.remaining}/${stats.minute.limit} minute`);
        
        return await axios.get(`${this.baseURL}/search`, {
          headers: this.headers,
          params: {
            query,
            per_page: Math.min(perPage, 80),
            page
          }
        });
      });

      return response.data;
    } catch (error) {
      if (error.response?.status === 429) {
        console.warn('⚠️  Rate limit exceeded. Waiting before retry...');
        await this.rateLimiter.waitForNextSlot();
        return this.searchPhotos(query, perPage, page);
      }
      
      console.error('Pexels API Error:', error.response?.data || error.message);
      throw new Error(`Failed to search Pexels: ${error.message}`);
    }
  }

  /**
   * Download an image from Pexels
   * @param {Object} photo - Photo object from Pexels API
   * @param {string} downloadDir - Directory to save the image
   * @returns {Promise<string>} Path to downloaded file
   */
  async downloadPhoto(photo, downloadDir) {
    try {
      // Use the large size (2048px) if available, otherwise medium (1280px)
      const imageUrl = photo.src?.large2x || photo.src?.large || photo.src?.medium;
      
      if (!imageUrl) {
        throw new Error('No suitable image URL found');
      }

      // Create filename with photo ID and extension
      const extension = path.extname(imageUrl.split('?')[0]) || '.jpg';
      const filename = `pexels_${photo.id}${extension}`;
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
          console.log(`✅ Downloaded Pexels image: ${filename}`);
          resolve(filepath);
        });
        writer.on('error', reject);
      });

    } catch (error) {
      if (error.response?.status === 429) {
        console.warn(`⚠️  Rate limit exceeded while downloading ${photo.id}. Waiting before retry...`);
        await this.rateLimiter.waitForNextSlot();
        return this.downloadPhoto(photo, downloadDir);
      }
      
      console.error(`Failed to download Pexels photo ${photo.id}:`, error.message);
      throw error;
    }
  }

  /**
   * Get photo metadata for Firebase storage
   * @param {Object} photo - Photo object from Pexels API
   * @returns {Object} Metadata object
   */
  getPhotoMetadata(photo) {
    return {
      source: 'pexels',
      id: photo.id,
      photographer: photo.photographer,
      photographerUrl: photo.photographer_url,
      originalUrl: photo.url,
      width: photo.width,
      height: photo.height,
      color: photo.avg_color,
      alt: photo.alt || '',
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
}

module.exports = PexelsService;
