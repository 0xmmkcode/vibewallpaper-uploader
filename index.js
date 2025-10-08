require('dotenv').config();
const fs = require('fs-extra');
const path = require('path');

// Import services
const PexelsService = require('./services/pexelsService');
const PixabayService = require('./services/pixabayService');
const FirebaseService = require('./services/firebaseService');
const ImageProcessor = require('./services/imageProcessor');

class ImageDownloaderUploader {
  constructor() {
    this.validateEnvironment();
    this.initializeServices();
    this.downloadDir = process.env.DOWNLOAD_DIR || './downloads';
    this.thumbnailDir = path.join(this.downloadDir, 'thumbnails');
    this.maxImagesPerSource = parseInt(process.env.MAX_IMAGES_PER_SOURCE) || 50;
    this.thumbnailSizes = ['small']; // Default thumbnail sizes
  }

  /**
   * Validate required environment variables
   */
  validateEnvironment() {
    const required = [
      'FIREBASE_PROJECT_ID',
      'FIREBASE_PRIVATE_KEY',
      'FIREBASE_CLIENT_EMAIL',
      'FIREBASE_STORAGE_BUCKET'
    ];

    // Check for at least one image source API key
    const hasPexels = !!process.env.PEXELS_API_KEY;
    const hasPixabay = !!process.env.PIXABAY_API_KEY;
    
    if (!hasPexels && !hasPixabay) {
      throw new Error('At least one image source API key is required: PEXELS_API_KEY or PIXABAY_API_KEY');
    }

    const missing = required.filter(key => !process.env[key]);
    
    if (missing.length > 0) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
  }

  /**
   * Initialize all services
   */
  initializeServices() {
    // Initialize Pexels service if API key is available
    if (process.env.PEXELS_API_KEY) {
      this.pexelsService = new PexelsService(process.env.PEXELS_API_KEY);
    }
    
    // Initialize Pixabay service if API key is available
    if (process.env.PIXABAY_API_KEY) {
      this.pixabayService = new PixabayService(process.env.PIXABAY_API_KEY);
    }
    
    this.firebaseService = new FirebaseService(
      process.env.FIREBASE_PROJECT_ID,
      process.env.FIREBASE_PRIVATE_KEY,
      process.env.FIREBASE_CLIENT_EMAIL,
      process.env.FIREBASE_STORAGE_BUCKET
    );
    this.imageProcessor = new ImageProcessor();
  }

  /**
   * Main function to download and upload images
   * @param {string} keyword - Search keyword
   * @param {Object} options - Additional options
   */
  async downloadAndUploadImages(keyword, options = {}) {
    try {
      const category = options.category || this.generateCategoryFromKeyword(keyword);
      const thumbnailSizes = options.thumbnailSizes || this.thumbnailSizes;
      
      console.log(`\n🚀 Starting image download and upload process`);
      console.log(`🔍 Keyword: "${keyword}"`);
      console.log(`📂 Category: "${category}"`);
      console.log(`📁 Download directory: ${this.downloadDir}`);
      console.log(`📊 Max images from Pexels: ${this.maxImagesPerSource}`);
      console.log(`🖼️  Thumbnail sizes: ${thumbnailSizes.join(', ')}`);
      console.log(`⏱️  Rate limiting: 200 requests/hour, 3 requests/minute\n`);

      // Ensure directories exist
      await fs.ensureDir(this.downloadDir);
      await fs.ensureDir(this.thumbnailDir);

      // Download images from available sources
      const allDownloadResults = [];
      
      // Download from Pexels if available
      if (this.pexelsService) {
        const pexelsResults = await this.downloadFromPexels(keyword, category, thumbnailSizes);
        allDownloadResults.push(...pexelsResults);
        console.log(`✅ Pexels: Downloaded ${pexelsResults.length} images`);
        
        // Show Pexels rate limit stats
        const pexelsRateLimitStats = this.pexelsService.getRateLimitStats();
        console.log(`📊 Pexels rate limit: ${pexelsRateLimitStats.hourly.used}/${pexelsRateLimitStats.hourly.limit} hourly, ${pexelsRateLimitStats.minute.used}/${pexelsRateLimitStats.minute.limit} minute`);
      }
      
      // Download from Pixabay if available
      if (this.pixabayService) {
        const pixabayResults = await this.downloadFromPixabay(keyword, category, thumbnailSizes);
        allDownloadResults.push(...pixabayResults);
        console.log(`✅ Pixabay: Downloaded ${pixabayResults.length} images`);
        
        // Show Pixabay rate limit stats
        const pixabayRateLimitStats = this.pixabayService.getRateLimitStats();
        console.log(`📊 Pixabay rate limit: ${pixabayRateLimitStats.hourly.used}/${pixabayRateLimitStats.hourly.limit} hourly, ${pixabayRateLimitStats.minute.used}/${pixabayRateLimitStats.minute.limit} minute`);
      }

      // Show duplicate prevention stats
      const totalProcessed = (this.pexelsService?.getProcessedImageCount() || 0) + (this.pixabayService?.getProcessedImageCount() || 0);
      console.log(`📋 Duplicate prevention: ${totalProcessed} images previously processed`);
      
      // Show pagination stats
      if (this.pexelsService) {
        const pexelsPageStats = this.pexelsService.getCategoryPageStats();
        if (pexelsPageStats[category]) {
          console.log(`📄 Pexels pagination: Last processed page for "${category}"`);
          Object.entries(pexelsPageStats[category]).forEach(([keyword, page]) => {
            console.log(`   - "${keyword}": page ${page}`);
          });
        }
      }
      
      if (this.pixabayService) {
        const pixabayPageStats = this.pixabayService.getCategoryPageStats();
        if (pixabayPageStats[category]) {
          console.log(`📄 Pixabay pagination: Last processed page for "${category}"`);
          Object.entries(pixabayPageStats[category]).forEach(([keyword, page]) => {
            console.log(`   - "${keyword}": page ${page}`);
          });
        }
      }

      if (allDownloadResults.length === 0) {
        console.log('⚠️  No images were downloaded successfully');
        return;
      }

      console.log(`\n📤 Uploading ${allDownloadResults.length} images to Firebase Storage and Firestore...`);

      // Upload to Firebase Storage and create Firestore documents
      const uploadResults = await this.firebaseService.batchUploadImages(allDownloadResults);

      // Save duplicate tracker state
      if (this.pexelsService) {
        await this.pexelsService.saveDuplicateTracker();
      }
      if (this.pixabayService) {
        await this.pixabayService.saveDuplicateTracker();
      }
      await this.firebaseService.saveDuplicateTracker();

      // Display results
      this.displayResults(uploadResults, keyword, category);

    } catch (error) {
      console.error('💥 Fatal error:', error.message);
      throw error;
    }
  }

  /**
   * Download images from Pexels
   * @param {string} keyword - Search keyword
   * @param {string} category - Category for organizing images
   * @param {Array} thumbnailSizes - Array of thumbnail sizes to generate
   * @returns {Promise<Array>} Array of download results
   */
  async downloadFromPexels(keyword, category, thumbnailSizes) {
    console.log(`🔍 Searching Pexels for: "${keyword}" in category "${category}"`);
    
    try {
      // Use the new category-aware search method
      const searchResults = await this.pexelsService.searchPhotosForCategory(keyword, category, this.maxImagesPerSource);
      const photos = searchResults.photos || [];
      
      if (photos.length === 0) {
        console.log('📭 No new photos found on Pexels for this category/page');
        return [];
      }

      console.log(`📸 Found ${photos.length} new photos on Pexels`);

      const downloadResults = [];
      
      for (const photo of photos) {
        try {
          const filePath = await this.pexelsService.downloadPhoto(photo, this.downloadDir);
          const metadata = this.pexelsService.getPhotoMetadata(photo);
          
          // Generate thumbnails
          console.log(`🖼️  Generating thumbnails for ${path.basename(filePath)}`);
          const thumbnails = await this.imageProcessor.generateMultipleThumbnails(
            filePath, 
            this.thumbnailDir, 
            thumbnailSizes
          );
          
          downloadResults.push({
            filePath,
            metadata,
            source: 'pexels',
            category,
            thumbnails
          });
        } catch (error) {
          console.warn(`⚠️  Failed to download Pexels photo ${photo.id}:`, error.message);
        }
      }

      return downloadResults;

    } catch (error) {
      console.error('❌ Pexels service error:', error.message);
      throw error;
    }
  }

  /**
   * Download images from Pixabay
   * @param {string} keyword - Search keyword
   * @param {string} category - Category for organizing images
   * @param {Array} thumbnailSizes - Array of thumbnail sizes to generate
   * @returns {Promise<Array>} Array of download results
   */
  async downloadFromPixabay(keyword, category, thumbnailSizes) {
    console.log(`🔍 Searching Pixabay for: "${keyword}" in category "${category}"`);
    
    try {
      // Use the new category-aware search method
      const searchResults = await this.pixabayService.searchImagesForCategory(keyword, category, this.maxImagesPerSource);
      const images = searchResults.hits || [];
      
      if (images.length === 0) {
        console.log('📭 No new images found on Pixabay for this category/page');
        return [];
      }

      console.log(`📸 Found ${images.length} new images on Pixabay`);

      const downloadResults = [];
      
      for (const image of images) {
        try {
          const filePath = await this.pixabayService.downloadImage(image, this.downloadDir);
          const metadata = this.pixabayService.getImageMetadata(image);
          
          // Generate thumbnails
          console.log(`🖼️  Generating thumbnails for ${path.basename(filePath)}`);
          const thumbnails = await this.imageProcessor.generateMultipleThumbnails(
            filePath, 
            this.thumbnailDir, 
            thumbnailSizes
          );
          
          downloadResults.push({
            filePath,
            metadata,
            source: 'pixabay',
            category,
            thumbnails
          });
        } catch (error) {
          console.warn(`⚠️  Failed to download Pixabay image ${image.id}:`, error.message);
        }
      }

      return downloadResults;

    } catch (error) {
      console.error('❌ Pixabay service error:', error.message);
      throw error;
    }
  }


  /**
   * Generate category name from keyword
   * @param {string} keyword - Search keyword
   * @returns {string} Category name
   */
  generateCategoryFromKeyword(keyword) {
    return keyword
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '') // Remove special characters
      .replace(/\s+/g, '_') // Replace spaces with underscores
      .substring(0, 20); // Limit length
  }

  /**
   * Display final results
   * @param {Object} uploadResults - Upload results
   * @param {string} keyword - Search keyword
   * @param {string} category - Category name
   */
  displayResults(uploadResults, keyword, category) {
    console.log('\n' + '='.repeat(70));
    console.log('📊 UPLOAD RESULTS SUMMARY');
    console.log('='.repeat(70));
    console.log(`🔍 Keyword: "${keyword}"`);
    console.log(`📂 Category: "${category}"`);
    console.log(`📈 Total processed: ${uploadResults.summary.total}`);
    console.log(`✅ Successfully uploaded: ${uploadResults.summary.successful}`);
    console.log(`⏭️  Skipped duplicates: ${uploadResults.summary.skipped || 0}`);
    console.log(`❌ Failed uploads: ${uploadResults.summary.failed}`);
    
    if (uploadResults.successful.length > 0) {
      console.log('\n📋 Successfully uploaded images:');
      uploadResults.successful.forEach((result, index) => {
        console.log(`  ${index + 1}. ${result.fileName}`);
        console.log(`     📁 Main Image: photos/${result.category}/${result.fileName}`);
        console.log(`     🔗 URL: ${result.mainImage.url}`);
        console.log(`     👤 Photographer: ${result.metadata.photographer}`);
        console.log(`     🆔 Main Collection ID: ${result.photoId}`);
        console.log(`     📂 Category Collection ID: ${result.categoryPhotoId}`);
        console.log(`     🏷️  Tags: ${result.firestoreDocument.tags.join(', ')}`);
        console.log(`     🎨 Blur Hash: ${result.firestoreDocument.blurHash.substring(0, 20)}...`);
        
        if (result.thumbnails && result.thumbnails.length > 0) {
          console.log(`     🖼️  Thumbnails:`);
          result.thumbnails.forEach(thumb => {
            console.log(`        - ${thumb.size}: photos/thumbnails/${thumb.filename}`);
          });
        }
        console.log('');
      });
    }

    if (uploadResults.skipped && uploadResults.skipped.length > 0) {
      console.log('\n⏭️  Skipped duplicates:');
      uploadResults.skipped.forEach((skipped, index) => {
        console.log(`  ${index + 1}. ${path.basename(skipped.filePath)} (${skipped.photoId})`);
      });
    }

    if (uploadResults.failed.length > 0) {
      console.log('\n❌ Failed uploads:');
      uploadResults.failed.forEach((failure, index) => {
        console.log(`  ${index + 1}. ${path.basename(failure.filePath)}: ${failure.error}`);
      });
    }

    console.log('\n🎉 Process completed!');
    console.log(`\n📁 Firebase Storage Structure:`);
    console.log(`   photos/`);
    console.log(`   ├── ${category}/`);
    console.log(`   │   ├── [main images]`);
    console.log(`   │   └── ...`);
    console.log(`   └── thumbnails/`);
    console.log(`       ├── [thumbnail images]`);
    console.log(`       └── ...`);
    
    console.log(`\n🗄️  Firestore Collections:`);
    console.log(`   photos/`);
    console.log(`   ├── [photo documents with full metadata]`);
    console.log(`   └── ...`);
    console.log(`   categories/`);
    console.log(`   ├── ${category}/`);
    console.log(`   │   ├── name: "${this.firebaseService.formatCategoryName(category)}"`);
    console.log(`   │   ├── description: "Beautiful ${category} wallpapers"`);
    console.log(`   │   ├── photoCount: [updated count]`);
    console.log(`   │   └── photos/`);
    console.log(`   │       ├── [individual photo documents]`);
    console.log(`   │       └── ...`);
    console.log(`   └── ...`);
  }

  /**
   * Clean up downloaded files
   */
  async cleanup() {
    try {
      if (await fs.pathExists(this.downloadDir)) {
        await fs.remove(this.downloadDir);
        console.log(`🧹 Cleaned up download directory: ${this.downloadDir}`);
      }
    } catch (error) {
      console.warn('⚠️  Failed to cleanup download directory:', error.message);
    }
  }
}

// Main execution
async function main() {
  try {
    // Get keyword and category from command line arguments
    const keyword = process.argv[2] || 'nature';
    const category = process.argv[3] || null; // Optional category override
    const resetPagination = process.argv[4] === '--reset-pagination'; // Optional reset pagination flag
    
    const downloader = new ImageDownloaderUploader();
    
    // Reset pagination if requested
    if (resetPagination && category) {
      console.log(`🔄 Resetting pagination for category: ${category}`);
      if (downloader.pexelsService) {
        downloader.pexelsService.duplicateTracker.resetCategoryPages(category, keyword);
      }
      if (downloader.pixabayService) {
        downloader.pixabayService.duplicateTracker.resetCategoryPages(category, keyword);
      }
    }
    
    // Download and upload images with options
    const options = {
      category: category,
      thumbnailSizes: ['small', 'medium'] // Generate both small and medium thumbnails
    };
    
    await downloader.downloadAndUploadImages(keyword, options);
    
    // Optional: Clean up downloaded files (uncomment if you want to remove local files after upload)
    // await downloader.cleanup();
    
  } catch (error) {
    console.error('💥 Application failed:', error.message);
    process.exit(1);
  }
}

// Run the application
if (require.main === module) {
  main();
}

module.exports = ImageDownloaderUploader;
