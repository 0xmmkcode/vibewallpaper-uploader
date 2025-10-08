const functions = require('firebase-functions');
const admin = require('firebase-admin');

// Initialize Firebase Admin SDK
admin.initializeApp();

const db = admin.firestore();

// Predefined beautiful colors palette
const COLOR_PALETTE = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
  '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
  '#F8C471', '#82E0AA', '#F1948A', '#85C1E9', '#D7BDE2',
  '#A9DFBF', '#F9E79F', '#D5DBDB', '#AED6F1', '#A3E4D7',
  '#FADBD8', '#D1F2EB', '#FCF3CF', '#E8DAEF', '#D5DBDB',
  '#A9CCE3', '#A9DFBF', '#F9E79F', '#D7BDE2', '#85C1E9',
  '#FFB347', '#87CEEB', '#DDA0DD', '#98FB98', '#F0E68C',
  '#FFA07A', '#20B2AA', '#87CEFA', '#DDA0DD', '#98FB98',
  '#F0E68C', '#FFA07A', '#20B2AA', '#87CEFA', '#DDA0DD',
  '#FFB6C1', '#DDA0DD', '#98FB98', '#F0E68C', '#FFA07A',
  '#20B2AA', '#87CEFA', '#DDA0DD', '#98FB98', '#F0E68C',
  '#FFA07A', '#20B2AA', '#87CEFA', '#DDA0DD', '#98FB98',
  '#F0E68C', '#FFA07A', '#20B2AA', '#87CEFA', '#DDA0DD',
  '#98FB98', '#F0E68C', '#FFA07A', '#20B2AA', '#87CEFA'
];

/**
 * Get all existing colors from categories
 * @returns {Promise<Set<string>>} Set of existing colors
 */
async function getExistingColors() {
  try {
    const snapshot = await db.collection('categories').get();
    const existingColors = new Set();
    
    snapshot.forEach(doc => {
      const data = doc.data();
      if (data.color) {
        existingColors.add(data.color);
      }
    });
    
    return existingColors;
  } catch (error) {
    console.error('Error getting existing colors:', error);
    return new Set();
  }
}

/**
 * Get a random color that doesn't exist yet
 * @param {Set<string>} existingColors - Set of existing colors
 * @returns {string} Random non-existing color
 */
function getRandomNonExistingColor(existingColors) {
  // Filter out existing colors from the palette
  const availableColors = COLOR_PALETTE.filter(color => !existingColors.has(color));
  
  // If all colors are used, return a random color from the full palette
  if (availableColors.length === 0) {
    console.warn('All colors from palette are used, returning random color');
    return COLOR_PALETTE[Math.floor(Math.random() * COLOR_PALETTE.length)];
  }
  
  // Return a random color from available colors
  return availableColors[Math.floor(Math.random() * availableColors.length)];
}

/**
 * Cloud Function that triggers when a new category is created
 * Automatically assigns a random non-existing color to the category
 */
exports.assignColorToNewCategory = functions.firestore
  .document('categories/{categoryId}')
  .onCreate(async (snap, context) => {
    try {
      const categoryData = snap.data();
      const categoryId = context.params.categoryId;
      
      console.log(`🎨 Processing new category: ${categoryData.name} (${categoryId})`);
      
      // Check if category already has a color
      if (categoryData.color) {
        console.log(`⏭️  Category ${categoryData.name} already has color: ${categoryData.color}`);
        return null;
      }
      
      // Get existing colors
      const existingColors = await getExistingColors();
      console.log(`📊 Found ${existingColors.size} existing colors`);
      
      // Get a random non-existing color
      const randomColor = getRandomNonExistingColor(existingColors);
      console.log(`🎨 Assigning color ${randomColor} to category ${categoryData.name}`);
      
      // Update the category with the new color
      await snap.ref.update({
        color: randomColor,
        colorAssignedAt: admin.firestore.FieldValue.serverTimestamp(),
        colorAssignedBy: 'cloud-function'
      });
      
      console.log(`✅ Successfully assigned color ${randomColor} to category ${categoryData.name}`);
      
      return {
        categoryId,
        categoryName: categoryData.name,
        assignedColor: randomColor,
        timestamp: new Date().toISOString()
      };
      
    } catch (error) {
      console.error('❌ Error assigning color to category:', error);
      throw error;
    }
  });

/**
 * Cloud Function that triggers when a category is updated
 * Ensures the category has a color (in case it was created before this function existed)
 */
exports.ensureCategoryHasColor = functions.firestore
  .document('categories/{categoryId}')
  .onUpdate(async (change, context) => {
    try {
      const beforeData = change.before.data();
      const afterData = change.after.data();
      const categoryId = context.params.categoryId;
      
      // Only process if color was added or changed
      if (beforeData.color === afterData.color) {
        return null;
      }
      
      // If color was removed, assign a new one
      if (beforeData.color && !afterData.color) {
        console.log(`🔄 Color was removed from category ${afterData.name}, reassigning...`);
        
        const existingColors = await getExistingColors();
        const randomColor = getRandomNonExistingColor(existingColors);
        
        await change.after.ref.update({
          color: randomColor,
          colorAssignedAt: admin.firestore.FieldValue.serverTimestamp(),
          colorAssignedBy: 'cloud-function-reassign'
        });
        
        console.log(`✅ Reassigned color ${randomColor} to category ${afterData.name}`);
      }
      
      return null;
      
    } catch (error) {
      console.error('❌ Error in ensureCategoryHasColor:', error);
      throw error;
    }
  });

/**
 * HTTP Cloud Function to manually assign colors to categories without colors
 * Useful for existing categories that were created before this function existed
 */
exports.assignColorsToExistingCategories = functions.https.onRequest(async (req, res) => {
  try {
    // Only allow POST requests
    if (req.method !== 'POST') {
      res.status(405).send('Method Not Allowed');
      return;
    }
    
    console.log('🎨 Starting to assign colors to existing categories...');
    
    // Get all categories
    const snapshot = await db.collection('categories').get();
    const categoriesWithoutColors = [];
    
    // Find categories without colors
    snapshot.forEach(doc => {
      const data = doc.data();
      if (!data.color) {
        categoriesWithoutColors.push({
          id: doc.id,
          name: data.name,
          ref: doc.ref
        });
      }
    });
    
    console.log(`📊 Found ${categoriesWithoutColors.length} categories without colors`);
    
    if (categoriesWithoutColors.length === 0) {
      res.status(200).json({
        success: true,
        message: 'All categories already have colors',
        updated: 0
      });
      return;
    }
    
    // Get existing colors
    const existingColors = await getExistingColors();
    
    // Assign colors to categories without colors
    const results = [];
    for (const category of categoriesWithoutColors) {
      try {
        const randomColor = getRandomNonExistingColor(existingColors);
        
        await category.ref.update({
          color: randomColor,
          colorAssignedAt: admin.firestore.FieldValue.serverTimestamp(),
          colorAssignedBy: 'cloud-function-manual'
        });
        
        // Add to existing colors to avoid duplicates in the same batch
        existingColors.add(randomColor);
        
        results.push({
          categoryId: category.id,
          categoryName: category.name,
          assignedColor: randomColor
        });
        
        console.log(`✅ Assigned color ${randomColor} to category ${category.name}`);
        
      } catch (error) {
        console.error(`❌ Failed to assign color to category ${category.name}:`, error);
        results.push({
          categoryId: category.id,
          categoryName: category.name,
          error: error.message
        });
      }
    }
    
    console.log(`🎉 Completed assigning colors to ${results.length} categories`);
    
    res.status(200).json({
      success: true,
      message: `Successfully assigned colors to ${results.length} categories`,
      updated: results.filter(r => !r.error).length,
      failed: results.filter(r => r.error).length,
      results: results
    });
    
  } catch (error) {
    console.error('❌ Error in assignColorsToExistingCategories:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * HTTP Cloud Function to get color statistics
 */
exports.getColorStatistics = functions.https.onRequest(async (req, res) => {
  try {
    console.log('📊 Getting color statistics...');
    
    const snapshot = await db.collection('categories').get();
    const colorStats = {
      totalCategories: snapshot.size,
      categoriesWithColors: 0,
      categoriesWithoutColors: 0,
      colorUsage: {},
      availableColors: COLOR_PALETTE.length,
      usedColors: 0
    };
    
    snapshot.forEach(doc => {
      const data = doc.data();
      if (data.color) {
        colorStats.categoriesWithColors++;
        colorStats.colorUsage[data.color] = (colorStats.colorUsage[data.color] || 0) + 1;
      } else {
        colorStats.categoriesWithoutColors++;
      }
    });
    
    colorStats.usedColors = Object.keys(colorStats.colorUsage).length;
    
    res.status(200).json({
      success: true,
      statistics: colorStats
    });
    
  } catch (error) {
    console.error('❌ Error getting color statistics:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});
