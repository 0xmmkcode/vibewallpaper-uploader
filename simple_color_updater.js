#!/usr/bin/env node

/**
 * Simple script to add colors to all categories
 * Usage: node simple_color_updater.js
 */

require('dotenv').config();
const admin = require('firebase-admin');

// Initialize Firebase
const serviceAccount = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL
};

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

// Predefined beautiful colors
const colors = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
  '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
  '#F8C471', '#82E0AA', '#F1948A', '#85C1E9', '#D7BDE2',
  '#A9DFBF', '#F9E79F', '#D5DBDB', '#AED6F1', '#A3E4D7',
  '#FADBD8', '#D1F2EB', '#FCF3CF', '#E8DAEF', '#D5DBDB',
  '#A9CCE3', '#A9DFBF', '#F9E79F', '#D7BDE2', '#85C1E9',
  '#FFB347', '#87CEEB', '#DDA0DD', '#98FB98', '#F0E68C',
  '#FFA07A', '#20B2AA', '#87CEFA', '#DDA0DD', '#98FB98'
];

async function addColorsToCategories() {
  try {
    console.log('🎨 Adding colors to all categories...\n');
    
    // Get all categories
    const snapshot = await db.collection('categories').get();
    
    if (snapshot.empty) {
      console.log('📭 No categories found');
      return;
    }
    
    console.log(`📊 Found ${snapshot.size} categories\n`);
    
    let updated = 0;
    let skipped = 0;
    
    // Update each category
    for (const doc of snapshot.docs) {
      const categoryData = doc.data();
      const categoryId = doc.id;
      
      // Check if already has color
      if (categoryData.color) {
        console.log(`⏭️  ${categoryData.name} already has color: ${categoryData.color}`);
        skipped++;
        continue;
      }
      
      // Assign random color
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      
      await doc.ref.update({
        color: randomColor,
        updatedAt: new Date().toISOString()
      });
      
      console.log(`✅ ${categoryData.name} → ${randomColor}`);
      updated++;
    }
    
    console.log('\n' + '='.repeat(50));
    console.log('🎉 COMPLETED!');
    console.log(`✅ Updated: ${updated} categories`);
    console.log(`⏭️  Skipped: ${skipped} categories`);
    console.log('='.repeat(50));
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Run the script
addColorsToCategories().then(() => {
  console.log('\n🏁 Script finished');
  process.exit(0);
}).catch(error => {
  console.error('💥 Script failed:', error.message);
  process.exit(1);
});
