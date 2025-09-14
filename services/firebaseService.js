const admin = require('firebase-admin');
const fs = require('fs-extra');
const path = require('path');
const mime = require('mime-types');
const { encode } = require('blurhash');

class FirebaseService {
  constructor(projectId, privateKey, clientEmail, storageBucket) {
    this.projectId = projectId;
    this.storageBucket = storageBucket;
    this.db = null;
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

        // Initialize Firestore
        this.db = admin.firestore();
        console.log('Firebase Admin SDK and Firestore initialized successfully');
      }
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

    for (const data of uploadData) {
      try {
        const result = await this.uploadImage(
          data.filePath, 
          data.metadata, 
          data.source, 
          data.category || 'general',
          data.thumbnails || []
        );
        results.push(result);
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

    return {
      successful: results,
      failed: errors,
      summary: {
        total: uploadData.length,
        successful: results.length,
        failed: errors.length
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
        .limit(limit)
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
        .limit(limit)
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
}

module.exports = FirebaseService;
