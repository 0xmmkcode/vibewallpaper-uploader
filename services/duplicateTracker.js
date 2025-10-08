const fs = require('fs-extra');
const path = require('path');

class DuplicateTracker {
  constructor(dataDir = './data') {
    this.dataDir = dataDir;
    this.processedIdsFile = path.join(dataDir, 'processed_ids.json');
    this.categoryPagesFile = path.join(dataDir, 'category_pages.json');
    this.processedIds = new Set();
    this.categoryPages = new Map(); // Track processed pages per category
    this.initializeTracker();
  }

  /**
   * Initialize the duplicate tracker by loading existing processed IDs and category pages
   */
  async initializeTracker() {
    try {
      await fs.ensureDir(this.dataDir);
      
      // Load processed IDs
      if (await fs.pathExists(this.processedIdsFile)) {
        const data = await fs.readJson(this.processedIdsFile);
        this.processedIds = new Set(data.processedIds || []);
        console.log(`📋 Loaded ${this.processedIds.size} previously processed image IDs`);
      } else {
        console.log('📋 Starting with empty duplicate tracker');
      }

      // Load category pages tracking
      if (await fs.pathExists(this.categoryPagesFile)) {
        const data = await fs.readJson(this.categoryPagesFile);
        this.categoryPages = new Map(data.categoryPages || []);
        console.log(`📄 Loaded page tracking for ${this.categoryPages.size} categories`);
      } else {
        console.log('📄 Starting with empty category page tracker');
      }
    } catch (error) {
      console.warn('⚠️  Failed to load duplicate tracker:', error.message);
      this.processedIds = new Set();
      this.categoryPages = new Map();
    }
  }

  /**
   * Check if an image ID has already been processed
   * @param {string} imageId - The image ID to check
   * @returns {boolean} True if already processed, false otherwise
   */
  isDuplicate(imageId) {
    return this.processedIds.has(imageId);
  }

  /**
   * Mark an image ID as processed
   * @param {string} imageId - The image ID to mark as processed
   */
  markAsProcessed(imageId) {
    this.processedIds.add(imageId);
  }

  /**
   * Get all processed IDs
   * @returns {Set} Set of processed image IDs
   */
  getProcessedIds() {
    return new Set(this.processedIds);
  }

  /**
   * Get count of processed IDs
   * @returns {number} Number of processed IDs
   */
  getProcessedCount() {
    return this.processedIds.size;
  }

  /**
   * Save the current state to disk
   */
  async save() {
    try {
      // Save processed IDs
      const processedData = {
        processedIds: Array.from(this.processedIds),
        lastUpdated: new Date().toISOString(),
        version: '1.0.0'
      };
      
      await fs.writeJson(this.processedIdsFile, processedData, { spaces: 2 });
      console.log(`💾 Saved ${this.processedIds.size} processed IDs to disk`);

      // Save category pages
      const categoryData = {
        categoryPages: Array.from(this.categoryPages.entries()),
        lastUpdated: new Date().toISOString(),
        version: '1.0.0'
      };
      
      await fs.writeJson(this.categoryPagesFile, categoryData, { spaces: 2 });
      console.log(`💾 Saved page tracking for ${this.categoryPages.size} categories to disk`);
    } catch (error) {
      console.error('❌ Failed to save duplicate tracker:', error.message);
      throw error;
    }
  }

  /**
   * Clear all processed IDs (use with caution)
   */
  clear() {
    this.processedIds.clear();
    console.log('🧹 Cleared all processed IDs');
  }

  /**
   * Remove specific IDs from processed list
   * @param {Array<string>} idsToRemove - Array of IDs to remove
   */
  removeIds(idsToRemove) {
    idsToRemove.forEach(id => this.processedIds.delete(id));
    console.log(`🗑️  Removed ${idsToRemove.length} IDs from processed list`);
  }

  /**
   * Get statistics about processed IDs
   * @returns {Object} Statistics object
   */
  getStats() {
    return {
      totalProcessed: this.processedIds.size,
      lastUpdated: this.processedIds.size > 0 ? 'Recently' : 'Never',
      dataFile: this.processedIdsFile
    };
  }

  /**
   * Check if a photo from Pexels API has already been processed
   * @param {Object} photo - Photo object from Pexels API
   * @returns {boolean} True if already processed
   */
  isPhotoDuplicate(photo) {
    const photoId = `pexels_${photo.id}`;
    return this.isDuplicate(photoId);
  }

  /**
   * Mark a Pexels photo as processed
   * @param {Object} photo - Photo object from Pexels API
   */
  markPhotoAsProcessed(photo) {
    const photoId = `pexels_${photo.id}`;
    this.markAsProcessed(photoId);
  }

  /**
   * Check if an image from Pixabay API has already been processed
   * @param {Object} image - Image object from Pixabay API
   * @returns {boolean} True if already processed
   */
  isImageDuplicate(image) {
    const imageId = `pixabay_${image.id}`;
    return this.isDuplicate(imageId);
  }

  /**
   * Mark a Pixabay image as processed
   * @param {Object} image - Image object from Pixabay API
   */
  markImageAsProcessed(image) {
    const imageId = `pixabay_${image.id}`;
    this.markAsProcessed(imageId);
  }

  /**
   * Filter out duplicate photos from a Pexels API response
   * @param {Object} searchResults - Pexels API search results
   * @returns {Object} Filtered search results with duplicates removed
   */
  filterDuplicatePhotos(searchResults) {
    if (!searchResults || !searchResults.photos) {
      return searchResults;
    }

    const originalCount = searchResults.photos.length;
    const uniquePhotos = searchResults.photos.filter(photo => {
      const isDup = this.isPhotoDuplicate(photo);
      if (isDup) {
        console.log(`⏭️  Skipping duplicate photo: pexels_${photo.id}`);
      }
      return !isDup;
    });

    const duplicatesRemoved = originalCount - uniquePhotos.length;
    if (duplicatesRemoved > 0) {
      console.log(`🔄 Filtered out ${duplicatesRemoved} duplicate photos (${uniquePhotos.length} unique remaining)`);
    }

    return {
      ...searchResults,
      photos: uniquePhotos
    };
  }

  /**
   * Filter out duplicate images from a Pixabay API response
   * @param {Object} searchResults - Pixabay API search results
   * @returns {Object} Filtered search results with duplicates removed
   */
  filterDuplicateImages(searchResults) {
    if (!searchResults || !searchResults.hits) {
      return searchResults;
    }

    const originalCount = searchResults.hits.length;
    const uniqueImages = searchResults.hits.filter(image => {
      const isDup = this.isImageDuplicate(image);
      if (isDup) {
        console.log(`⏭️  Skipping duplicate image: pixabay_${image.id}`);
      }
      return !isDup;
    });

    const duplicatesRemoved = originalCount - uniqueImages.length;
    if (duplicatesRemoved > 0) {
      console.log(`🔄 Filtered out ${duplicatesRemoved} duplicate images (${uniqueImages.length} unique remaining)`);
    }

    return {
      ...searchResults,
      hits: uniqueImages
    };
  }

  /**
   * Get the next page number to fetch for a category
   * @param {string} category - Category name
   * @param {string} keyword - Search keyword
   * @returns {number} Next page number to fetch
   */
  getNextPageForCategory(category, keyword) {
    const key = `${category}_${keyword}`;
    const lastPage = this.categoryPages.get(key) || 0;
    return lastPage + 1;
  }

  /**
   * Get alternative keywords for a category to increase variety
   * @param {string} category - Category name
   * @param {string} originalKeyword - Original search keyword
   * @returns {Array} Array of alternative keywords
   */
  getAlternativeKeywords(category, originalKeyword) {
    const alternatives = {
      'nature': ['landscape', 'forest', 'mountain', 'ocean', 'sky', 'trees', 'wildlife', 'outdoor', 'scenic', 'natural'],
      'abstract': ['geometric', 'minimal', 'artistic', 'colorful', 'pattern', 'design', 'modern', 'creative', 'art', 'texture'],
      'city': ['urban', 'architecture', 'building', 'street', 'downtown', 'skyline', 'metropolitan', 'cityscape', 'urban life', 'downtown'],
      'animals': ['wildlife', 'pets', 'birds', 'mammals', 'creatures', 'fauna', 'animal kingdom', 'wild animals', 'domestic animals', 'marine life'],
      'space': ['galaxy', 'stars', 'universe', 'cosmos', 'nebula', 'astronomy', 'planets', 'solar system', 'space exploration', 'astronaut'],
      'technology': ['digital', 'computer', 'electronics', 'innovation', 'futuristic', 'cyber', 'data', 'network', 'software', 'hardware'],
      'food': ['cuisine', 'cooking', 'restaurant', 'gourmet', 'delicious', 'fresh', 'healthy', 'recipe', 'kitchen', 'dining'],
      'travel': ['adventure', 'destination', 'vacation', 'exploration', 'journey', 'tourism', 'wanderlust', 'backpacking', 'road trip', 'getaway']
    };

    const categoryAlternatives = alternatives[category] || [];
    const allAlternatives = [originalKeyword, ...categoryAlternatives];
    
    // Remove duplicates and return up to 5 alternatives
    return [...new Set(allAlternatives)].slice(0, 5);
  }

  /**
   * Get the next search strategy for a category (keyword rotation)
   * @param {string} category - Category name
   * @param {string} originalKeyword - Original search keyword
   * @returns {Object} Next search strategy with keyword and page
   */
  getNextSearchStrategy(category, originalKeyword) {
    const alternatives = this.getAlternativeKeywords(category, originalKeyword);
    const totalPages = this.categoryPages.size;
    
    // Rotate through keywords based on total pages processed
    const keywordIndex = totalPages % alternatives.length;
    const selectedKeyword = alternatives[keywordIndex];
    
    const nextPage = this.getNextPageForCategory(category, selectedKeyword);
    
    return {
      keyword: selectedKeyword,
      page: nextPage,
      isNewKeyword: selectedKeyword !== originalKeyword
    };
  }

  /**
   * Mark a page as processed for a category
   * @param {string} category - Category name
   * @param {string} keyword - Search keyword
   * @param {number} page - Page number that was processed
   */
  markPageAsProcessed(category, keyword, page) {
    const key = `${category}_${keyword}`;
    this.categoryPages.set(key, page);
  }

  /**
   * Get the last processed page for a category
   * @param {string} category - Category name
   * @param {string} keyword - Search keyword
   * @returns {number} Last processed page number
   */
  getLastProcessedPage(category, keyword) {
    const key = `${category}_${keyword}`;
    return this.categoryPages.get(key) || 0;
  }

  /**
   * Reset page tracking for a category (useful for starting fresh)
   * @param {string} category - Category name
   * @param {string} keyword - Search keyword
   */
  resetCategoryPages(category, keyword) {
    const key = `${category}_${keyword}`;
    this.categoryPages.delete(key);
    console.log(`🔄 Reset page tracking for category: ${category} (${keyword})`);
  }

  /**
   * Get all category page tracking data
   * @returns {Map} Map of category pages
   */
  getCategoryPages() {
    return new Map(this.categoryPages);
  }

  /**
   * Get statistics about category page tracking
   * @returns {Object} Statistics object
   */
  getCategoryPageStats() {
    const stats = {};
    for (const [key, page] of this.categoryPages) {
      const [category, keyword] = key.split('_', 2);
      if (!stats[category]) {
        stats[category] = {};
      }
      stats[category][keyword] = page;
    }
    return stats;
  }
}

module.exports = DuplicateTracker;
