#!/usr/bin/env node

/**
 * Test script to demonstrate Pixabay integration
 * Run this script to test Pixabay image downloading
 */

require('dotenv').config();
const ImageDownloaderUploader = require('./index');

async function testPixabay() {
  console.log('🧪 Testing Pixabay integration...\n');
  
  const keyword = process.argv[2] || 'yellow flowers';
  const category = process.argv[3] || 'flowers';
  const runNumber = process.argv[4] || '1';
  
  console.log(`📋 Test Run #${runNumber}`);
  console.log(`🔍 Keyword: "${keyword}"`);
  console.log(`📂 Category: "${category}"`);
  console.log('='.repeat(50));
  
  try {
    const downloader = new ImageDownloaderUploader();
    
    // Check if Pixabay service is available
    if (!downloader.pixabayService) {
      console.log('❌ Pixabay service not available. Please check your PIXABAY_API_KEY in .env file');
      return;
    }
    
    // Show current pagination stats before running
    const categoryPageStats = downloader.pixabayService.getCategoryPageStats();
    if (categoryPageStats[category]) {
      console.log(`📄 Current Pixabay pagination status for "${category}":`);
      Object.entries(categoryPageStats[category]).forEach(([keyword, page]) => {
        console.log(`   - "${keyword}": page ${page}`);
      });
    } else {
      console.log(`📄 No previous Pixabay pagination data for "${category}"`);
    }
    
    console.log('\n🚀 Starting Pixabay download...\n');
    
    const options = {
      category: category,
      thumbnailSizes: ['small'] // Just small thumbnails for testing
    };
    
    await downloader.downloadAndUploadImages(keyword, options);
    
    console.log('\n✅ Pixabay test completed successfully!');
    console.log('\n💡 To test Pixabay pagination:');
    console.log(`   node test_pixabay.js "${keyword}" "${category}" 2`);
    console.log(`   node test_pixabay.js "${keyword}" "${category}" 3`);
    console.log('   ...and so on');
    console.log('\n🔄 To reset Pixabay pagination for a category:');
    console.log(`   node index.js "${keyword}" "${category}" --reset-pagination`);
    
  } catch (error) {
    console.error('❌ Pixabay test failed:', error.message);
    process.exit(1);
  }
}

// Run the test
if (require.main === module) {
  testPixabay();
}

module.exports = testPixabay;
