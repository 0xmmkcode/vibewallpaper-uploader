#!/usr/bin/env node

/**
 * Script to add a 'color' field to all existing categories in Firebase Firestore
 * and assign random colors to them.
 */

require('dotenv').config();
const admin = require('firebase-admin');

class CategoryColorUpdater {
  constructor() {
    this.validateEnvironment();
    this.initializeFirebase();
  }

  /**
   * Validate required environment variables
   */
  validateEnvironment() {
    const required = [
      'FIREBASE_PROJECT_ID',
      'FIREBASE_PRIVATE_KEY',
      'FIREBASE_CLIENT_EMAIL'
    ];

    const missing = required.filter(key => !process.env[key]);
    
    if (missing.length > 0) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
  }

  /**
   * Initialize Firebase Admin SDK
   */
  initializeFirebase() {
    try {
      // Check if app is already initialized
      if (admin.apps.length === 0) {
        const serviceAccount = {
          projectId: process.env.FIREBASE_PROJECT_ID,
          privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL
        };

        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount)
        });

        // Initialize Firestore
        this.db = admin.firestore();
        console.log('✅ Firebase Admin SDK and Firestore initialized successfully');
      }
    } catch (error) {
      console.error('❌ Failed to initialize Firebase:', error.message);
      throw error;
    }
  }

  /**
   * Generate a random color in hex format
   * @returns {string} Random hex color (e.g., "#FF5733")
   */
  generateRandomColor() {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
      '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
      '#F8C471', '#82E0AA', '#F1948A', '#85C1E9', '#D7BDE2',
      '#A9DFBF', '#F9E79F', '#D5DBDB', '#AED6F1', '#A3E4D7',
      '#FADBD8', '#D1F2EB', '#FCF3CF', '#E8DAEF', '#D5DBDB',
      '#A9CCE3', '#A9DFBF', '#F9E79F', '#D7BDE2', '#85C1E9',
      '#FFB347', '#87CEEB', '#DDA0DD', '#98FB98', '#F0E68C',
      '#FFA07A', '#20B2AA', '#87CEFA', '#DDA0DD', '#98FB98',
      '#F0E68C', '#FFA07A', '#20B2AA', '#87CEFA', '#DDA0DD'
    ];
    
    return colors[Math.floor(Math.random() * colors.length)];
  }

  /**
   * Get all categories from Firestore
   * @returns {Promise<Array>} Array of category documents
   */
  async getAllCategories() {
    try {
      console.log('📋 Fetching all categories from Firestore...');
      const snapshot = await this.db.collection('categories').get();
      
      const categories = [];
      snapshot.forEach(doc => {
        categories.push({
          id: doc.id,
          ...doc.data()
        });
      });
      
      console.log(`📊 Found ${categories.length} categories`);
      return categories;
    } catch (error) {
      console.error('❌ Failed to fetch categories:', error.message);
      throw error;
    }
  }

  /**
   * Update a single category with a random color
   * @param {string} categoryId - Category document ID
   * @param {Object} categoryData - Current category data
   * @returns {Promise<Object>} Updated category data
   */
  async updateCategoryWithColor(categoryId, categoryData) {
    try {
      const randomColor = this.generateRandomColor();
      
      const updatedData = {
        ...categoryData,
        color: randomColor,
        updatedAt: new Date().toISOString()
      };

      await this.db.collection('categories').doc(categoryId).update({
        color: randomColor,
        updatedAt: new Date().toISOString()
      });

      console.log(`✅ Updated category "${categoryData.name}" (${categoryId}) with color: ${randomColor}`);
      
      return {
        id: categoryId,
        name: categoryData.name,
        color: randomColor
      };
    } catch (error) {
      console.error(`❌ Failed to update category ${categoryId}:`, error.message);
      throw error;
    }
  }

  /**
   * Update all categories with random colors
   * @returns {Promise<Array>} Array of updated categories
   */
  async updateAllCategoriesWithColors() {
    try {
      const categories = await this.getAllCategories();
      
      if (categories.length === 0) {
        console.log('📭 No categories found to update');
        return [];
      }

      console.log('\n🎨 Starting to add colors to categories...\n');
      
      const updatedCategories = [];
      const errors = [];

      for (const category of categories) {
        try {
          // Check if category already has a color
          if (category.color) {
            console.log(`⏭️  Category "${category.name}" already has color: ${category.color}`);
            updatedCategories.push({
              id: category.id,
              name: category.name,
              color: category.color,
              skipped: true
            });
            continue;
          }

          const updated = await this.updateCategoryWithColor(category.id, category);
          updatedCategories.push(updated);
          
          // Add a small delay to avoid overwhelming Firestore
          await new Promise(resolve => setTimeout(resolve, 100));
          
        } catch (error) {
          errors.push({
            categoryId: category.id,
            categoryName: category.name,
            error: error.message
          });
        }
      }

      // Display results
      this.displayResults(updatedCategories, errors);
      
      return updatedCategories;
    } catch (error) {
      console.error('❌ Failed to update categories:', error.message);
      throw error;
    }
  }

  /**
   * Display the results of the update operation
   * @param {Array} updatedCategories - Successfully updated categories
   * @param {Array} errors - Categories that failed to update
   */
  displayResults(updatedCategories, errors) {
    console.log('\n' + '='.repeat(70));
    console.log('🎨 CATEGORY COLOR UPDATE RESULTS');
    console.log('='.repeat(70));
    
    const successful = updatedCategories.filter(cat => !cat.skipped);
    const skipped = updatedCategories.filter(cat => cat.skipped);
    
    console.log(`✅ Successfully updated: ${successful.length} categories`);
    console.log(`⏭️  Skipped (already had color): ${skipped.length} categories`);
    console.log(`❌ Failed to update: ${errors.length} categories`);
    
    if (successful.length > 0) {
      console.log('\n🎨 Successfully updated categories:');
      successful.forEach((category, index) => {
        console.log(`  ${index + 1}. ${category.name} → ${category.color}`);
      });
    }
    
    if (skipped.length > 0) {
      console.log('\n⏭️  Skipped categories (already had colors):');
      skipped.forEach((category, index) => {
        console.log(`  ${index + 1}. ${category.name} → ${category.color}`);
      });
    }
    
    if (errors.length > 0) {
      console.log('\n❌ Failed to update:');
      errors.forEach((error, index) => {
        console.log(`  ${index + 1}. ${error.categoryName} (${error.categoryId}): ${error.error}`);
      });
    }
    
    console.log('\n🎉 Color update process completed!');
  }

  /**
   * Preview what colors would be assigned (dry run)
   * @returns {Promise<void>}
   */
  async previewColors() {
    try {
      const categories = await this.getAllCategories();
      
      if (categories.length === 0) {
        console.log('📭 No categories found');
        return;
      }

      console.log('\n🎨 PREVIEW: Colors that would be assigned to categories\n');
      
      categories.forEach((category, index) => {
        const color = category.color || this.generateRandomColor();
        const status = category.color ? '(already has color)' : '(would be assigned)';
        console.log(`  ${index + 1}. ${category.name} → ${color} ${status}`);
      });
      
      console.log(`\n📊 Total categories: ${categories.length}`);
      console.log(`🎨 Categories needing colors: ${categories.filter(cat => !cat.color).length}`);
      console.log(`⏭️  Categories already with colors: ${categories.filter(cat => cat.color).length}`);
      
    } catch (error) {
      console.error('❌ Failed to preview colors:', error.message);
      throw error;
    }
  }
}

// Main execution
async function main() {
  try {
    const args = process.argv.slice(2);
    const isPreview = args.includes('--preview') || args.includes('-p');
    
    console.log('🎨 Category Color Updater');
    console.log('='.repeat(50));
    
    if (isPreview) {
      console.log('🔍 Running in PREVIEW mode (no changes will be made)\n');
    } else {
      console.log('⚠️  This will update your Firestore categories with random colors\n');
    }
    
    const updater = new CategoryColorUpdater();
    
    if (isPreview) {
      await updater.previewColors();
    } else {
      await updater.updateAllCategoriesWithColors();
    }
    
  } catch (error) {
    console.error('💥 Script failed:', error.message);
    process.exit(1);
  }
}

// Run the script
if (require.main === module) {
  main();
}

module.exports = CategoryColorUpdater;
