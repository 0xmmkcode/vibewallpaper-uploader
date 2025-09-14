const axios = require('axios');
const fs = require('fs-extra');
const path = require('path');

class UnsplashService {
  constructor(accessKey) {
    this.accessKey = accessKey;
    this.baseURL = 'https://api.unsplash.com';
    this.headers = {
      'Authorization': `Client-ID ${this.accessKey}`,
      'User-Agent': 'ImageDownloader/1.0'
    };
  }

  /**
   * Search for images on Unsplash
   * @param {string} query - Search keyword
   * @param {number} perPage - Number of images per page (max 30)
   * @param {number} page - Page number
   * @returns {Promise<Object>} API response with photos
   */
  async searchPhotos(query, perPage = 10, page = 1) {
    try {
      const response = await axios.get(`${this.baseURL}/search/photos`, {
        headers: this.headers,
        params: {
          query,
          per_page: Math.min(perPage, 30),
          page
        }
      });

      return response.data;
    } catch (error) {
      console.error('Unsplash API Error:', error.response?.data || error.message);
      throw new Error(`Failed to search Unsplash: ${error.message}`);
    }
  }

  /**
   * Download an image from Unsplash
   * @param {Object} photo - Photo object from Unsplash API
   * @param {string} downloadDir - Directory to save the image
   * @returns {Promise<string>} Path to downloaded file
   */
  async downloadPhoto(photo, downloadDir) {
    try {
      // Use regular size (1080px) if available, otherwise small (400px)
      const imageUrl = photo.urls?.regular || photo.urls?.small;
      
      if (!imageUrl) {
        throw new Error('No suitable image URL found');
      }

      // Create filename with photo ID and extension
      const extension = path.extname(imageUrl.split('?')[0]) || '.jpg';
      const filename = `unsplash_${photo.id}${extension}`;
      const filepath = path.join(downloadDir, filename);

      // Download the image
      const response = await axios.get(imageUrl, {
        responseType: 'stream',
        headers: {
          'User-Agent': 'ImageDownloader/1.0'
        }
      });

      // Ensure directory exists
      await fs.ensureDir(downloadDir);

      // Save file
      const writer = fs.createWriteStream(filepath);
      response.data.pipe(writer);

      return new Promise((resolve, reject) => {
        writer.on('finish', () => {
          console.log(`Downloaded Unsplash image: ${filename}`);
          resolve(filepath);
        });
        writer.on('error', reject);
      });

    } catch (error) {
      console.error(`Failed to download Unsplash photo ${photo.id}:`, error.message);
      throw error;
    }
  }

  /**
   * Get photo metadata for Firebase storage
   * @param {Object} photo - Photo object from Unsplash API
   * @returns {Object} Metadata object
   */
  getPhotoMetadata(photo) {
    return {
      source: 'unsplash',
      id: photo.id,
      photographer: photo.user?.name || 'Unknown',
      photographerUrl: photo.user?.links?.html || '',
      photographerUsername: photo.user?.username || '',
      originalUrl: photo.links?.html || '',
      width: photo.width,
      height: photo.height,
      color: photo.color,
      alt: photo.alt_description || photo.description || '',
      description: photo.description || '',
      likes: photo.likes,
      downloads: photo.downloads,
      downloadedAt: new Date().toISOString()
    };
  }
}

module.exports = UnsplashService;
