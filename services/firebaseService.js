const admin = require('firebase-admin');
const fs = require('fs-extra');
const path = require('path');
const mime = require('mime-types');
const { encode } = require('blurhash');
const DuplicateTracker = require('./duplicateTracker');

class FirebaseService {
  constructor(projectId, privateKey, clientEmail, storageBucket) {
    this.projectId = projectId;
    this.storageBucket = storageBucket;
    this.db = null;
    this.duplicateTracker = new DuplicateTracker();
    this.initializeApp(privateKey, clientEmail);
  }

  /**
   * Initialize Firebase Admin SDK
   * @param {string} privateKey - Firebase private key
   * @param {string} clientEmail - Firebase client email
   */
  initializeApp(privateKey, clientEmail) {
    try {
      // Check if app is already initialized
      if (admin.apps.length === 0) {
        const serviceAccount = {
          projectId: this.projectId,
          privateKey: privateKey.replace(/\\n/g, '\n'),
          clientEmail: clientEmail
        };

        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
          storageBucket: this.storageBucket
        });

        console.log('Firebase Admin SDK initialized successfully');
      } else {
        console.log('Firebase Admin SDK already initialized, reusing existing instance');
      }

      // Initialize Firestore (this works even if app was already initialized)
      this.db = admin.firestore();
      console.log('Firestore initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Firebase:', error.message);
      throw error;
    }
  }

  /**
   * Upload a file to Firebase Storage
   * @param {string} filePath - Local file path
   * @param {string} destinationPath - Destination path in Firebase Storage
   * @param {Object} metadata - File metadata
   * @returns {Promise<string>} Download URL
   */
  async uploadFile(filePath, destinationPath, metadata = {}) {
    try {
      const bucket = admin.storage().bucket();
      const fileName = path.basename(filePath);
      const file = bucket.file(destinationPath);

      // Get file stats
      const stats = await fs.stat(filePath);
      const contentType = mime.lookup(filePath) || 'image/jpeg';

      // Upload options
      const uploadOptions = {
        metadata: {
          contentType,
          metadata: {
            ...metadata,
            originalName: fileName,
            uploadedAt: new Date().toISOString(),
            size: stats.size.toString()
          }
        },
        resumable: false
      };

      // Upload file
      await bucket.upload(filePath, {
        destination: destinationPath,
        ...uploadOptions
      });

      // Make file public and get download URL
      await file.makePublic();
      const downloadURL = `https://storage.googleapis.com/${this.storageBucket}/${destinationPath}`;

      console.log(`Uploaded to Firebase: ${destinationPath}`);
      return downloadURL;

    } catch (error) {
      console.error(`Failed to upload ${filePath}:`, error.message);
      throw error;
    }
  }

  /**
   * Generate blur hash for an image
   * @param {string} imagePath - Path to the image file
   * @returns {Promise<string>} Blur hash string
   */
  async generateBlurHash(imagePath) {
    try {
      const sharp = require('sharp');
      const { data, info } = await sharp(imagePath)
        .resize(32, 32, { fit: 'cover' })
        .raw()
        .ensureAlpha()
        .toBuffer({ resolveWithObject: true });

      return encode(new Uint8ClampedArray(data), info.width, info.height, 4, 4);
    } catch (error) {
      console.warn(`Failed to generate blur hash for ${imagePath}:`, error.message);
      return 'L6PZfSi_.AyE_3t7t7R**0o#DgR4'; // Default blur hash
    }
  }

  /**
   * Create photo document in Firestore
   * @param {Object} photoData - Photo data object
   * @returns {Promise<string>} Document ID
   */
  async createPhotoDocument(photoData) {
    try {
      const docRef = await this.db.collection('photos').add(photoData);
      console.log(`Created photo document: ${docRef.id}`);
      return docRef.id;
    } catch (error) {
      console.error('Failed to create photo document:', error.message);
      throw error;
    }
  }

  /**
   * Create photo document in category subcollection
   * @param {string} category - Category name
   * @param {Object} photoData - Photo data object
   * @returns {Promise<string>} Document ID
   */
  async createCategoryPhotoDocument(category, photoData) {
    try {
      const docRef = await this.db
        .collection('categories')
        .doc(category)
        .collection('photos')
        .add(photoData);
      console.log(`Created category photo document: ${category}/photos/${docRef.id}`);
      return docRef.id;
    } catch (error) {
      console.error(`Failed to create category photo document for ${category}:`, error.message);
      throw error;
    }
  }

  /**
   * Create photo document in dynamic-wallpapers subcollection
   * @param {string} folderName - Time period folder name (1, 2, 3, 4)
   * @param {Object} photoData - Photo data object
   * @returns {Promise<string>} Document ID
   */
  async createDynamicWallpaperDocument(folderName, photoData) {
    try {
      const docRef = await this.db
        .collection('dynamic-wallpapers')
        .doc(folderName)
        .collection('wallpapers')
        .add(photoData);
      console.log(`Created dynamic wallpaper document: ${folderName}/wallpapers/${docRef.id}`);
      return docRef.id;
    } catch (error) {
      console.error(`Failed to create dynamic wallpaper document for ${folderName}:`, error.message);
      throw error;
    }
  }

  /**
   * Update category document in Firestore
   * @param {string} categoryKey - Category key (e.g., 'nature', 'abstract')
   * @param {Object} categoryData - Category data object
   * @returns {Promise<void>}
   */
  async updateCategoryDocument(categoryKey, categoryData) {
    try {
      await this.db.collection('categories').doc(categoryKey).set(categoryData, { merge: true });
      console.log(`Updated category document: ${categoryKey}`);
    } catch (error) {
      console.error(`Failed to update category document ${categoryKey}:`, error.message);
      throw error;
    }
  }

  /**
   * Get category document from Firestore
   * @param {string} categoryKey - Category key
   * @returns {Promise<Object|null>} Category data or null if not found
   */
  async getCategoryDocument(categoryKey) {
    try {
      const doc = await this.db.collection('categories').doc(categoryKey).get();
      return doc.exists ? doc.data() : null;
    } catch (error) {
      console.error(`Failed to get category document ${categoryKey}:`, error.message);
      return null;
    }
  }

  /**
   * Upload dynamic wallpaper to Firebase Storage
   * @param {string} filePath - Local file path
   * @param {Object} photoMetadata - Photo metadata from API
   * @param {string} source - Source API (pexels/pixabay)
   * @param {string} folderName - Time period folder name (1, 2, 3, 4)
   * @param {number} timePeriod - Time period number
   * @param {string} timePeriodName - Time period name (morning, afternoon, etc.)
   * @param {string} keyword - Search keyword used
   * @param {Array} thumbnails - Array of thumbnail objects
   * @returns {Promise<Object>} Upload result with URL and metadata
   */
  async uploadDynamicWallpaper(filePath, photoMetadata, source, folderName, timePeriod, timePeriodName, keyword, thumbnails = []) {
    try {
      // Check for duplicates before uploading
      const isDuplicate = await this.isDuplicatePhoto(photoMetadata);
      if (isDuplicate) {
        console.log(`⏭️  Skipping duplicate upload: ${photoMetadata.source}_${photoMetadata.id}`);
        return null; // Return null to indicate skipped upload
      }

      const fileName = path.basename(filePath);
      
      // Upload main image to dynamic-wallpapers/{folderName}/ folder
      const mainImagePath = `dynamic-wallpapers/${folderName}/${fileName}`;
      const mainImageURL = await this.uploadFile(filePath, mainImagePath, photoMetadata);

      // Upload thumbnails to thumbnails folder
      const thumbnailURLs = [];
      let primaryThumbnailURL = null;
      
      for (const thumbnail of thumbnails) {
        try {
          const thumbnailPath = `dynamic-wallpapers/thumbnails/${thumbnail.filename}`;
          const thumbnailURL = await this.uploadFile(thumbnail.path, thumbnailPath, {
            ...photoMetadata,
            isThumbnail: true,
            thumbnailSize: thumbnail.size,
            originalImage: fileName,
            timePeriod: timePeriod,
            timePeriodName: timePeriodName
          });
          
          thumbnailURLs.push({
            size: thumbnail.size,
            filename: thumbnail.filename,
            path: thumbnailPath,
            url: thumbnailURL
          });

          // Use small thumbnail as primary thumbnail
          if (thumbnail.size === 'small' && !primaryThumbnailURL) {
            primaryThumbnailURL = thumbnailURL;
          }
        } catch (error) {
          console.warn(`Failed to upload thumbnail ${thumbnail.filename}:`, error.message);
        }
      }

      // Generate blur hash
      const blurHash = await this.generateBlurHash(filePath);

      // Create photo document for Firestore
      const photoId = `${source}_${photoMetadata.id}`;
      const photoDocument = {
        id: photoId,
        title: photoMetadata.alt || `${timePeriodName} wallpaper`,
        description: `Beautiful ${timePeriodName} wallpaper from ${keyword}`,
        photographer: photoMetadata.photographer,
        photographerUrl: photoMetadata.photographerUrl,
        category: 'dynamic-wallpapers',
        timePeriod: timePeriod,
        timePeriodName: timePeriodName,
        keyword: keyword,
        tags: this.generateTagsFromMetadata(photoMetadata, timePeriodName),
        width: photoMetadata.width,
        height: photoMetadata.height,
        downloadUrl: mainImageURL,
        thumbnailUrl: primaryThumbnailURL || mainImageURL,
        blurHash: blurHash,
        createdAt: new Date().toISOString(),
        downloadCount: 0,
        visitCount: 1,
        isFeatured: false,
        source: source,
        originalUrl: photoMetadata.originalUrl,
        color: photoMetadata.color || '#FF6B6B'
      };

      // Create photo document in main photos collection
      const mainPhotoId = await this.createPhotoDocument(photoDocument);

      // Create photo document in dynamic-wallpapers subcollection
      const dynamicPhotoId = await this.createDynamicWallpaperDocument(folderName, photoDocument);

      return {
        fileName,
        timePeriod,
        timePeriodName,
        keyword,
        photoId: mainPhotoId,
        dynamicPhotoId: dynamicPhotoId,
        mainImage: {
          path: mainImagePath,
          url: mainImageURL
        },
        thumbnails: thumbnailURLs,
        metadata: photoMetadata,
        firestoreDocument: photoDocument,
        uploadedAt: new Date().toISOString()
      };

    } catch (error) {
      console.error(`Failed to upload dynamic wallpaper ${filePath}:`, error.message);
      throw error;
    }
  }

  /**
   * Upload image with metadata to Firebase Storage and create Firestore documents
   * @param {string} filePath - Local file path
   * @param {Object} photoMetadata - Photo metadata from API
   * @param {string} source - Source API (pexels/unsplash)
   * @param {string} category - Category for organizing images
   * @param {Array} thumbnails - Array of thumbnail objects
   * @returns {Promise<Object>} Upload result with URL and metadata
   */
  async uploadImage(filePath, photoMetadata, source, category = 'general', thumbnails = []) {
    try {
      // Check for duplicates before uploading
      const isDuplicate = await this.isDuplicatePhoto(photoMetadata);
      if (isDuplicate) {
        console.log(`⏭️  Skipping duplicate upload: ${photoMetadata.source}_${photoMetadata.id}`);
        return null; // Return null to indicate skipped upload
      }

      const fileName = path.basename(filePath);
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      
      // Upload main image to category folder
      const mainImagePath = `photos/${category}/${fileName}`;
      const mainImageURL = await this.uploadFile(filePath, mainImagePath, photoMetadata);

      // Upload thumbnails to thumbnails folder
      const thumbnailURLs = [];
      let primaryThumbnailURL = null;
      
      for (const thumbnail of thumbnails) {
        try {
          const thumbnailPath = `photos/thumbnails/${thumbnail.filename}`;
          const thumbnailURL = await this.uploadFile(thumbnail.path, thumbnailPath, {
            ...photoMetadata,
            isThumbnail: true,
            thumbnailSize: thumbnail.size,
            originalImage: fileName
          });
          
          thumbnailURLs.push({
            size: thumbnail.size,
            filename: thumbnail.filename,
            path: thumbnailPath,
            url: thumbnailURL
          });

          // Use small thumbnail as primary thumbnail
          if (thumbnail.size === 'small' && !primaryThumbnailURL) {
            primaryThumbnailURL = thumbnailURL;
          }
        } catch (error) {
          console.warn(`Failed to upload thumbnail ${thumbnail.filename}:`, error.message);
        }
      }

      // Generate blur hash
      const blurHash = await this.generateBlurHash(filePath);

      // Create photo document for Firestore
      const photoId = `${source}_${photoMetadata.id}`;
      const photoDocument = {
        id: photoId,
        title: photoMetadata.alt || `${category} photo`,
        description: photoMetadata.description || photoMetadata.alt || `A beautiful ${category} photo`,
        photographer: photoMetadata.photographer,
        photographerUrl: photoMetadata.photographerUrl,
        category: category,
        tags: this.generateTagsFromMetadata(photoMetadata, category),
        width: photoMetadata.width,
        height: photoMetadata.height,
        downloadUrl: mainImageURL,
        thumbnailUrl: primaryThumbnailURL || mainImageURL,
        blurHash: blurHash,
        createdAt: new Date().toISOString(),
        downloadCount: 0,
        visitCount: 1,
        isFeatured: false,
        source: source,
        originalUrl: photoMetadata.originalUrl,
        color: photoMetadata.color
      };

      // Create photo document in main photos collection
      const mainPhotoId = await this.createPhotoDocument(photoDocument);

      // Create photo document in category subcollection
      const categoryPhotoId = await this.createCategoryPhotoDocument(category, photoDocument);

      // Update category count
      await this.updateCategoryCount(category);

      return {
        fileName,
        category,
        photoId: mainPhotoId,
        categoryPhotoId: categoryPhotoId,
        mainImage: {
          path: mainImagePath,
          url: mainImageURL
        },
        thumbnails: thumbnailURLs,
        metadata: photoMetadata,
        firestoreDocument: photoDocument,
        uploadedAt: new Date().toISOString()
      };

    } catch (error) {
      console.error(`Failed to upload image ${filePath}:`, error.message);
      throw error;
    }
  }

  /**
   * Batch upload multiple images
   * @param {Array} uploadData - Array of {filePath, metadata, source, category, thumbnails}
   * @returns {Promise<Array>} Array of upload results
   */
  async batchUploadImages(uploadData) {
    const results = [];
    const errors = [];
    const skipped = [];

    for (const data of uploadData) {
      try {
        const result = await this.uploadImage(
          data.filePath, 
          data.metadata, 
          data.source, 
          data.category || 'general',
          data.thumbnails || []
        );
        
        if (result === null) {
          // Photo was skipped due to duplicate
          skipped.push({
            filePath: data.filePath,
            photoId: `${data.metadata.source}_${data.metadata.id}`,
            reason: 'duplicate'
          });
        } else {
          results.push(result);
        }
      } catch (error) {
        errors.push({
          filePath: data.filePath,
          error: error.message
        });
      }
    }

    if (errors.length > 0) {
      console.warn(`${errors.length} files failed to upload:`, errors);
    }

    if (skipped.length > 0) {
      console.log(`⏭️  ${skipped.length} files skipped due to duplicates`);
    }

    return {
      successful: results,
      failed: errors,
      skipped: skipped,
      summary: {
        total: uploadData.length,
        successful: results.length,
        failed: errors.length,
        skipped: skipped.length
      }
    };
  }

  /**
   * Batch upload dynamic wallpapers to specific time period folders
   * @param {Array} uploadData - Array of {filePath, metadata, source, timePeriod, timePeriodName, keyword, thumbnails}
   * @param {string} folderName - Time period folder name (1, 2, 3, 4)
   * @returns {Promise<Array>} Array of upload results
   */
  async batchUploadDynamicWallpapers(uploadData, folderName) {
    const results = [];
    const errors = [];
    const skipped = [];

    for (const data of uploadData) {
      try {
        const result = await this.uploadDynamicWallpaper(
          data.filePath, 
          data.metadata, 
          data.source, 
          folderName,
          data.timePeriod,
          data.timePeriodName,
          data.keyword,
          data.thumbnails || []
        );
        
        if (result === null) {
          // Photo was skipped due to duplicate
          skipped.push({
            filePath: data.filePath,
            photoId: `${data.metadata.source}_${data.metadata.id}`,
            reason: 'duplicate'
          });
        } else {
          results.push(result);
        }
      } catch (error) {
        errors.push({
          filePath: data.filePath,
          error: error.message
        });
      }
    }

    if (errors.length > 0) {
      console.warn(`${errors.length} files failed to upload:`, errors);
    }

    if (skipped.length > 0) {
      console.log(`⏭️  ${skipped.length} files skipped due to duplicates`);
    }

    return {
      successful: results,
      failed: errors,
      skipped: skipped,
      summary: {
        total: uploadData.length,
        successful: results.length,
        failed: errors.length,
        skipped: skipped.length
      }
    };
  }

  /**
   * Get storage bucket reference
   * @returns {Object} Storage bucket
   */
  getBucket() {
    return admin.storage().bucket();
  }

  /**
   * Generate tags from photo metadata and category
   * @param {Object} photoMetadata - Photo metadata
   * @param {string} category - Category name
   * @returns {Array} Array of tags
   */
  generateTagsFromMetadata(photoMetadata, category) {
    const tags = [category];
    
    // Add tags from alt text or description
    const text = (photoMetadata.alt || photoMetadata.description || '').toLowerCase();
    const commonTags = ['landscape', 'nature', 'mountain', 'ocean', 'forest', 'sky', 'sunset', 'sunrise', 'beach', 'city', 'urban', 'abstract', 'art', 'minimal', 'colorful', 'dark', 'light'];
    
    commonTags.forEach(tag => {
      if (text.includes(tag) && !tags.includes(tag)) {
        tags.push(tag);
      }
    });
    
    return tags.slice(0, 5); // Limit to 5 tags
  }

  /**
   * Update category count in Firestore
   * @param {string} categoryKey - Category key
   * @returns {Promise<void>}
   */
  async updateCategoryCount(categoryKey) {
    try {
      const categoryDoc = await this.getCategoryDocument(categoryKey);
      
      if (categoryDoc) {
        // Update existing category
        await this.updateCategoryDocument(categoryKey, {
          ...categoryDoc,
          photoCount: (categoryDoc.photoCount || 0) + 1
        });
      } else {
        // Create new category
        const categoryData = {
          name: this.formatCategoryName(categoryKey),
          description: `Beautiful ${categoryKey} wallpapers and photos`,
          photoCount: 1
        };
        await this.updateCategoryDocument(categoryKey, categoryData);
      }
    } catch (error) {
      console.error(`Failed to update category count for ${categoryKey}:`, error.message);
    }
  }

  /**
   * Format category name for display
   * @param {string} categoryKey - Category key
   * @returns {string} Formatted category name
   */
  formatCategoryName(categoryKey) {
    return categoryKey
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  /**
   * Get all photos from a category (from main collection)
   * @param {string} category - Category name
   * @param {number} limit - Number of photos to retrieve
   * @returns {Promise<Array>} Array of photo documents
   */
  async getPhotosByCategory(category, limit = 50) {
    try {
      const snapshot = await this.db
        .collection('photos')
        .where('category', '==', category)
        .limit(parseInt(limit))
        .get();
      
      return snapshot.docs.map(doc => doc.data());
    } catch (error) {
      console.error(`Failed to get photos for category ${category}:`, error.message);
      return [];
    }
  }

  /**
   * Get photos from category subcollection
   * @param {string} category - Category name
   * @param {number} limit - Number of photos to retrieve
   * @returns {Promise<Array>} Array of photo documents
   */
  async getCategoryPhotos(category, limit = 50) {
    try {
      const snapshot = await this.db
        .collection('categories')
        .doc(category)
        .collection('photos')
        .limit(parseInt(limit))
        .get();
      
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error(`Failed to get category photos for ${category}:`, error.message);
      return [];
    }
  }

  /**
   * Get all categories
   * @returns {Promise<Array>} Array of category documents
   */
  async getAllCategories() {
    try {
      const snapshot = await this.db.collection('categories').get();
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Failed to get categories:', error.message);
      return [];
    }
  }

  /**
   * Check if a photo already exists in Firestore
   * @param {string} photoId - The photo ID to check
   * @returns {Promise<boolean>} True if photo exists, false otherwise
   */
  async photoExists(photoId) {
    try {
      const snapshot = await this.db.collection('photos')
        .where('id', '==', photoId)
        .limit(1)
        .get();
      
      return !snapshot.empty;
    } catch (error) {
      console.error(`Failed to check if photo ${photoId} exists:`, error.message);
      return false;
    }
  }

  /**
   * Check if a photo is a duplicate before uploading
   * @param {Object} photoMetadata - Photo metadata
   * @returns {Promise<boolean>} True if duplicate, false otherwise
   */
  async isDuplicatePhoto(photoMetadata) {
    const photoId = `${photoMetadata.source}_${photoMetadata.id}`;
    
    // Check local duplicate tracker first
    if (this.duplicateTracker.isDuplicate(photoId)) {
      console.log(`⏭️  Skipping duplicate photo (local): ${photoId}`);
      return true;
    }
    
    // Check Firestore for existing photo
    const existsInFirestore = await this.photoExists(photoId);
    if (existsInFirestore) {
      console.log(`⏭️  Skipping duplicate photo (Firestore): ${photoId}`);
      // Mark as processed in local tracker to avoid future checks
      this.duplicateTracker.markAsProcessed(photoId);
      return true;
    }
    
    return false;
  }

  /**
   * Delete a file from Firebase Storage
   * @param {string} filePath - File path in Firebase Storage
   * @returns {Promise<void>}
   */
  async deleteFile(filePath) {
    try {
      const bucket = admin.storage().bucket();
      await bucket.file(filePath).delete();
      console.log(`Deleted from Firebase: ${filePath}`);
    } catch (error) {
      console.error(`Failed to delete ${filePath}:`, error.message);
      throw error;
    }
  }

  /**
   * Delete a photo document from Firestore
   * @param {string} photoId - Photo document ID
   * @returns {Promise<void>}
   */
  async deletePhotoDocument(photoId) {
    try {
      await this.db.collection('photos').doc(photoId).delete();
      console.log(`Deleted photo document: ${photoId}`);
    } catch (error) {
      console.error(`Failed to delete photo document ${photoId}:`, error.message);
      throw error;
    }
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
   * Increment visit count for a photo
   * @param {string} photoId - Photo document ID
   * @returns {Promise<number>} New visit count
   */
  async incrementVisitCount(photoId) {
    try {
      const photoRef = this.db.collection('photos').doc(photoId);
      const photoDoc = await photoRef.get();
      
      if (!photoDoc.exists) {
        throw new Error(`Photo ${photoId} not found`);
      }
      
      const currentVisitCount = photoDoc.data().visitCount || 0;
      const newVisitCount = currentVisitCount + 1;
      
      await photoRef.update({
        visitCount: newVisitCount
      });
      
      console.log(`📊 Incremented visit count for ${photoId}: ${currentVisitCount} → ${newVisitCount}`);
      return newVisitCount;
    } catch (error) {
      console.error(`Failed to increment visit count for ${photoId}:`, error.message);
      throw error;
    }
  }

  /**
   * Get photo with visit count increment
   * @param {string} photoId - Photo document ID
   * @returns {Promise<Object>} Photo data with updated visit count
   */
  async getPhotoAndIncrementVisit(photoId) {
    try {
      const photoRef = this.db.collection('photos').doc(photoId);
      const photoDoc = await photoRef.get();
      
      if (!photoDoc.exists) {
        throw new Error(`Photo ${photoId} not found`);
      }
      
      const photoData = photoDoc.data();
      const newVisitCount = await this.incrementVisitCount(photoId);
      
      return {
        ...photoData,
        visitCount: newVisitCount
      };
    } catch (error) {
      console.error(`Failed to get photo and increment visit count for ${photoId}:`, error.message);
      throw error;
    }
  }

  /**
   * Get wallpapers from all categories
   * @param {number} limit - Number of wallpapers to return
   * @param {number} offset - Number of wallpapers to skip
   * @param {string} source - Source filter (pexels, pixabay, all)
   * @param {boolean} featured - Featured filter
   * @returns {Promise<Array>} Array of wallpapers
   */
  async getAllWallpapers(limit = 20, offset = 0, source = 'all', featured = false) {
    try {
      let query = this.db.collection('photos').orderBy('createdAt', 'desc');

      if (source !== 'all') {
        query = query.where('source', '==', source);
      }

      if (featured) {
        query = query.where('isFeatured', '==', true);
      }

      query = query.limit(parseInt(limit)).offset(parseInt(offset));

      const snapshot = await query.get();
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Failed to get all wallpapers:', error.message);
      throw error;
    }
  }

  /**
   * Get wallpaper by ID
   * @param {string} id - Wallpaper ID
   * @returns {Promise<Object|null>} Wallpaper data or null
   */
  async getWallpaperById(id) {
    try {
      const doc = await this.db.collection('photos').doc(id).get();
      
      if (!doc.exists) {
        return null;
      }

      return { id: doc.id, ...doc.data() };
    } catch (error) {
      console.error(`Failed to get wallpaper ${id}:`, error.message);
      throw error;
    }
  }

  /**
   * Search wallpapers
   * @param {string} query - Search query
   * @param {number} limit - Number of results
   * @param {number} offset - Number of results to skip
   * @param {string} source - Source filter
   * @returns {Promise<Array>} Array of matching wallpapers
   */
  async searchWallpapers(query, limit = 20, offset = 0, source = 'all') {
    try {
      const searchTerm = query.toLowerCase();
      
      let wallpapers = await this.getAllWallpapers(100, 0, source); // Get more for filtering
      
      // Filter by search term in title, description, tags, or photographer
      const filtered = wallpapers.filter(wallpaper => {
        const title = (wallpaper.title || '').toLowerCase();
        const description = (wallpaper.description || '').toLowerCase();
        const photographer = (wallpaper.photographer || '').toLowerCase();
        const tags = (wallpaper.tags || []).join(' ').toLowerCase();
        
        return title.includes(searchTerm) || 
               description.includes(searchTerm) || 
               photographer.includes(searchTerm) || 
               tags.includes(searchTerm);
      });

      // Apply pagination
      return filtered.slice(offset, offset + limit);
    } catch (error) {
      console.error('Failed to search wallpapers:', error.message);
      throw error;
    }
  }

  /**
   * Get featured wallpapers
   * @param {number} limit - Number of wallpapers to return
   * @param {number} offset - Number of wallpapers to skip
   * @param {string} source - Source filter
   * @returns {Promise<Array>} Array of featured wallpapers
   */
  async getFeaturedWallpapers(limit = 20, offset = 0, source = 'all') {
    try {
      return await this.getAllWallpapers(limit, offset, source, true);
    } catch (error) {
      console.error('Failed to get featured wallpapers:', error.message);
      throw error;
    }
  }

  /**
   * Get dynamic wallpapers for time period
   * @param {string} timePeriod - Time period (1, 2, 3, 4)
   * @param {number} limit - Number of wallpapers to return
   * @param {number} offset - Number of wallpapers to skip
   * @param {string} source - Source filter
   * @returns {Promise<Array>} Array of dynamic wallpapers
   */
  async getDynamicWallpapers(timePeriod, limit = 20, offset = 0, source = 'all') {
    try {
      let query = this.db
        .collection('dynamic-wallpapers')
        .doc(timePeriod)
        .collection('wallpapers')
        .orderBy('createdAt', 'desc');

      if (source !== 'all') {
        query = query.where('source', '==', source);
      }

      query = query.limit(parseInt(limit)).offset(parseInt(offset));

      const snapshot = await query.get();
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error(`Failed to get dynamic wallpapers for period ${timePeriod}:`, error.message);
      throw error;
    }
  }

  /**
   * Get category by ID
   * @param {string} id - Category ID
   * @returns {Promise<Object|null>} Category data or null
   */
  async getCategoryById(id) {
    try {
      const doc = await this.db.collection('categories').doc(id).get();
      
      if (!doc.exists) {
        return null;
      }

      return { id: doc.id, ...doc.data() };
    } catch (error) {
      console.error(`Failed to get category ${id}:`, error.message);
      throw error;
    }
  }

  /**
   * Create new category
   * @param {Object} categoryData - Category data
   * @returns {Promise<string>} Category ID
   */
  async createCategory(categoryData) {
    try {
      const docRef = await this.db.collection('categories').add(categoryData);
      console.log(`Created category: ${docRef.id}`);
      return docRef.id;
    } catch (error) {
      console.error('Failed to create category:', error.message);
      throw error;
    }
  }

  /**
   * Update category
   * @param {string} categoryId - Category ID
   * @param {Object} updateData - Update data
   * @returns {Promise<void>}
   */
  async updateCategory(categoryId, updateData) {
    try {
      await this.db.collection('categories').doc(categoryId).update(updateData);
      console.log(`Updated category: ${categoryId}`);
    } catch (error) {
      console.error(`Failed to update category ${categoryId}:`, error.message);
      throw error;
    }
  }

  /**
   * Get category statistics
   * @returns {Promise<Object>} Category statistics
   */
  async getCategoryStats() {
    try {
      const categoriesSnapshot = await this.db.collection('categories').get();
      const photosSnapshot = await this.db.collection('photos').get();

      const categories = categoriesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const photos = photosSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      // Count photos per category
      const categoryCounts = {};
      photos.forEach(photo => {
        const category = photo.category || 'uncategorized';
        categoryCounts[category] = (categoryCounts[category] || 0) + 1;
      });

      // Count dynamic wallpapers per time period
      const timePeriodCounts = {};
      for (let period = 1; period <= 4; period++) {
        try {
          const periodSnapshot = await this.db
            .collection('dynamic-wallpapers')
            .doc(period.toString())
            .collection('wallpapers')
            .get();
          timePeriodCounts[period] = periodSnapshot.size;
        } catch (error) {
          timePeriodCounts[period] = 0;
        }
      }

      return {
        totalCategories: categories.length,
        totalPhotos: photos.length,
        totalDynamicWallpapers: Object.values(timePeriodCounts).reduce((a, b) => a + b, 0),
        categoryCounts,
        timePeriodCounts,
        featuredCategories: categories.filter(c => c.isFeatured).length,
        featuredPhotos: photos.filter(p => p.isFeatured).length
      };
    } catch (error) {
      console.error('Failed to get category stats:', error.message);
      throw error;
    }
  }
}

module.exports = FirebaseService;
