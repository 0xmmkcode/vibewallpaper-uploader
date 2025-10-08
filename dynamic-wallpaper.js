#!/usr/bin/env node

/**
 * Dynamic Wallpaper Downloader
 * Downloads images based on time of day and organizes them into dedicated folders
 * 
 * Usage:
 * node dynamic-wallpaper.js [time_period]
 * 
 * Time periods:
 * 1 - Morning (6:00-12:00)
 * 2 - Afternoon (12:00-18:00) 
 * 3 - Evening (18:00-22:00)
 * 4 - Night (22:00-6:00)
 */

require('dotenv').config();
const fs = require('fs-extra');
const path = require('path');

// Import services
const PexelsService = require('./services/pexelsService');
const PixabayService = require('./services/pixabayService');
const FirebaseService = require('./services/firebaseService');
const ImageProcessor = require('./services/imageProcessor');

class DynamicWallpaperDownloader {
  constructor() {
    this.validateEnvironment();
    this.initializeServices();
    this.downloadDir = process.env.DOWNLOAD_DIR || './downloads';
    this.thumbnailDir = path.join(this.downloadDir, 'thumbnails');
    this.maxImagesPerSource = parseInt(process.env.MAX_IMAGES_PER_SOURCE) || 20;
    this.thumbnailSizes = ['small'];
    
    // Time period configurations
    this.timePeriods = {
      1: {
        name: 'morning',
        keywords: ['sunrise', 'morning light', 'dawn', 'early morning', 'golden hour morning'],
        description: 'Beautiful morning and sunrise wallpapers'
      },
      2: {
        name: 'afternoon', 
        keywords: ['sunny day', 'bright afternoon', 'daylight', 'sunshine', 'clear sky'],
        description: 'Bright and sunny afternoon wallpapers'
      },
      3: {
        name: 'evening',
        keywords: ['sunset', 'evening light', 'golden hour', 'dusk', 'twilight'],
        description: 'Stunning evening and sunset wallpapers'
      },
      4: {
        name: 'night',
        keywords: ['night sky', 'stars', 'moon', 'dark night', 'night city'],
        description: 'Peaceful night and starry sky wallpapers'
      }
    };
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
   * Get current time period based on current time
   * @returns {number} Time period (1-4)
   */
  getCurrentTimePeriod() {
    const hour = new Date().getHours();
    
    if (hour >= 6 && hour < 12) return 1;  // Morning
    if (hour >= 12 && hour < 18) return 2; // Afternoon  
    if (hour >= 18 && hour < 22) return 3; // Evening
    return 4; // Night
  }

  /**
   * Get time period info
   * @param {number} timePeriod - Time period (1-4)
   * @returns {Object} Time period configuration
   */
  getTimePeriodInfo(timePeriod) {
    return this.timePeriods[timePeriod] || this.timePeriods[1];
  }

  /**
   * Download images for a specific time period
   * @param {number} timePeriod - Time period (1-4)
   * @returns {Promise<void>}
   */
  async downloadForTimePeriod(timePeriod) {
    const timeInfo = this.getTimePeriodInfo(timePeriod);
    const folderName = timePeriod.toString();
    
    console.log(`\n🌅 Starting dynamic wallpaper download for ${timeInfo.name.toUpperCase()}`);
    console.log(`📂 Time Period: ${timePeriod} (${timeInfo.name})`);
    console.log(`📁 Firebase Folder: dynamic-wallpapers/${folderName}/`);
    console.log(`🔍 Keywords: ${timeInfo.keywords.join(', ')}`);
    console.log(`📊 Max images per source: ${this.maxImagesPerSource}`);
    console.log('='.repeat(70));

    try {
      // Ensure directories exist
      await fs.ensureDir(this.downloadDir);
      await fs.ensureDir(this.thumbnailDir);

      const allDownloadResults = [];
      
      // Download from Pexels if available
      if (this.pexelsService) {
        const pexelsResults = await this.downloadFromPexelsForTimePeriod(timePeriod, timeInfo);
        allDownloadResults.push(...pexelsResults);
        console.log(`✅ Pexels: Downloaded ${pexelsResults.length} images for ${timeInfo.name}`);
      }
      
      // Download from Pixabay if available
      if (this.pixabayService) {
        const pixabayResults = await this.downloadFromPixabayForTimePeriod(timePeriod, timeInfo);
        allDownloadResults.push(...pixabayResults);
        console.log(`✅ Pixabay: Downloaded ${pixabayResults.length} images for ${timeInfo.name}`);
      }

      if (allDownloadResults.length === 0) {
        console.log('⚠️  No images were downloaded successfully');
        return;
      }

      console.log(`\n📤 Uploading ${allDownloadResults.length} images to Firebase Storage...`);

      // Upload to Firebase Storage with dynamic folder structure
      const uploadResults = await this.firebaseService.batchUploadDynamicWallpapers(allDownloadResults, folderName);

      // Save duplicate tracker state
      if (this.pexelsService) {
        await this.pexelsService.saveDuplicateTracker();
      }
      if (this.pixabayService) {
        await this.pixabayService.saveDuplicateTracker();
      }
      await this.firebaseService.saveDuplicateTracker();

      // Display results
      this.displayResults(uploadResults, timeInfo, folderName);

    } catch (error) {
      console.error('💥 Fatal error:', error.message);
      throw error;
    }
  }

  /**
   * Download images from Pexels for specific time period
   * @param {number} timePeriod - Time period (1-4)
   * @param {Object} timeInfo - Time period configuration
   * @returns {Promise<Array>} Array of download results
   */
  async downloadFromPexelsForTimePeriod(timePeriod, timeInfo) {
    const downloadResults = [];
    
    // Use multiple keywords for variety
    for (const keyword of timeInfo.keywords.slice(0, 2)) { // Use first 2 keywords
      try {
        console.log(`🔍 Searching Pexels for: "${keyword}" (${timeInfo.name})`);
        
        const searchResults = await this.pexelsService.searchPhotos(keyword, Math.ceil(this.maxImagesPerSource / 2));
        const photos = searchResults.photos || [];
        
        if (photos.length === 0) {
          console.log(`📭 No photos found for "${keyword}"`);
          continue;
        }

        console.log(`📸 Found ${photos.length} photos for "${keyword}"`);

        for (const photo of photos) {
          try {
            const filePath = await this.pexelsService.downloadPhoto(photo, this.downloadDir);
            const metadata = this.pexelsService.getPhotoMetadata(photo);
            
            // Generate thumbnails
            const thumbnails = await this.imageProcessor.generateMultipleThumbnails(
              filePath, 
              this.thumbnailDir, 
              this.thumbnailSizes
            );
            
            downloadResults.push({
              filePath,
              metadata,
              source: 'pexels',
              timePeriod,
              timePeriodName: timeInfo.name,
              keyword,
              thumbnails
            });
          } catch (error) {
            console.warn(`⚠️  Failed to download Pexels photo ${photo.id}:`, error.message);
          }
        }
      } catch (error) {
        console.error(`❌ Pexels search error for "${keyword}":`, error.message);
      }
    }

    return downloadResults;
  }

  /**
   * Download images from Pixabay for specific time period
   * @param {number} timePeriod - Time period (1-4)
   * @param {Object} timeInfo - Time period configuration
   * @returns {Promise<Array>} Array of download results
   */
  async downloadFromPixabayForTimePeriod(timePeriod, timeInfo) {
    const downloadResults = [];
    
    // Use multiple keywords for variety
    for (const keyword of timeInfo.keywords.slice(0, 2)) { // Use first 2 keywords
      try {
        console.log(`🔍 Searching Pixabay for: "${keyword}" (${timeInfo.name})`);
        
        const searchResults = await this.pixabayService.searchImages(keyword, Math.ceil(this.maxImagesPerSource / 2));
        const images = searchResults.hits || [];
        
        if (images.length === 0) {
          console.log(`📭 No images found for "${keyword}"`);
          continue;
        }

        console.log(`📸 Found ${images.length} images for "${keyword}"`);

        for (const image of images) {
          try {
            const filePath = await this.pixabayService.downloadImage(image, this.downloadDir);
            const metadata = this.pixabayService.getImageMetadata(image);
            
            // Generate thumbnails
            const thumbnails = await this.imageProcessor.generateMultipleThumbnails(
              filePath, 
              this.thumbnailDir, 
              this.thumbnailSizes
            );
            
            downloadResults.push({
              filePath,
              metadata,
              source: 'pixabay',
              timePeriod,
              timePeriodName: timeInfo.name,
              keyword,
              thumbnails
            });
          } catch (error) {
            console.warn(`⚠️  Failed to download Pixabay image ${image.id}:`, error.message);
          }
        }
      } catch (error) {
        console.error(`❌ Pixabay search error for "${keyword}":`, error.message);
      }
    }

    return downloadResults;
  }

  /**
   * Display final results
   * @param {Object} uploadResults - Upload results
   * @param {Object} timeInfo - Time period info
   * @param {string} folderName - Firebase folder name
   */
  displayResults(uploadResults, timeInfo, folderName) {
    console.log('\n' + '='.repeat(70));
    console.log('🌅 DYNAMIC WALLPAPER UPLOAD RESULTS');
    console.log('='.repeat(70));
    console.log(`⏰ Time Period: ${timeInfo.name.toUpperCase()}`);
    console.log(`📂 Firebase Folder: dynamic-wallpapers/${folderName}/`);
    console.log(`📈 Total processed: ${uploadResults.summary.total}`);
    console.log(`✅ Successfully uploaded: ${uploadResults.summary.successful}`);
    console.log(`⏭️  Skipped duplicates: ${uploadResults.summary.skipped || 0}`);
    console.log(`❌ Failed uploads: ${uploadResults.summary.failed}`);
    
    if (uploadResults.successful.length > 0) {
      console.log('\n📋 Successfully uploaded wallpapers:');
      uploadResults.successful.forEach((result, index) => {
        console.log(`  ${index + 1}. ${result.fileName}`);
        console.log(`     📁 Path: dynamic-wallpapers/${folderName}/${result.fileName}`);
        console.log(`     🔗 URL: ${result.mainImage.url}`);
        console.log(`     👤 Photographer: ${result.metadata.photographer}`);
        console.log(`     🏷️  Keyword: ${result.keyword}`);
        console.log(`     📊 Source: ${result.source}`);
      });
    }

    console.log('\n🎉 Dynamic wallpaper download completed!');
    console.log(`\n📁 Firebase Storage Structure:`);
    console.log(`   dynamic-wallpapers/`);
    console.log(`   ├── ${folderName}/ (${timeInfo.name})`);
    console.log(`   │   ├── [${timeInfo.name} wallpapers]`);
    console.log(`   │   └── ...`);
    console.log(`   └── thumbnails/`);
    console.log(`       ├── [thumbnail images]`);
    console.log(`       └── ...`);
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
    // Get time period from command line arguments or use current time
    const timePeriodArg = process.argv[2];
    let timePeriod;
    
    if (timePeriodArg) {
      timePeriod = parseInt(timePeriodArg);
      if (![1, 2, 3, 4].includes(timePeriod)) {
        console.error('❌ Invalid time period. Use 1 (morning), 2 (afternoon), 3 (evening), or 4 (night)');
        process.exit(1);
      }
    } else {
      // Auto-detect current time period
      const downloader = new DynamicWallpaperDownloader();
      timePeriod = downloader.getCurrentTimePeriod();
      const timeInfo = downloader.getTimePeriodInfo(timePeriod);
      console.log(`🕐 Auto-detected time period: ${timePeriod} (${timeInfo.name})`);
    }
    
    const downloader = new DynamicWallpaperDownloader();
    await downloader.downloadForTimePeriod(timePeriod);
    
    // Optional: Clean up downloaded files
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

module.exports = DynamicWallpaperDownloader;
