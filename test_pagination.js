#!/usr/bin/env node

/**
 * Test script to demonstrate the improved pagination and duplicate prevention
 * Run this script multiple times with the same category to see how it fetches new images
 */

require('dotenv').config();
const ImageDownloaderUploader = require('./index');

async function testPagination() {
  console.log('🧪 Testing improved pagination and duplicate prevention...\n');
  
  const keyword = process.argv[2] || 'nature';
  const category = process.argv[3] || 'nature';
  const runNumber = process.argv[4] || '1';
  
  console.log(`📋 Test Run #${runNumber}`);
  console.log(`🔍 Keyword: "${keyword}"`);
  console.log(`📂 Category: "${category}"`);
  console.log('='.repeat(50));
  
  try {
    const downloader = new ImageDownloaderUploader();
    
    // Show current pagination stats before running
    const categoryPageStats = downloader.pexelsService.getCategoryPageStats();
    if (categoryPageStats[category]) {
      console.log(`📄 Current pagination status for "${category}":`);
      Object.entries(categoryPageStats[category]).forEach(([keyword, page]) => {
        console.log(`   - "${keyword}": page ${page}`);
      });
    } else {
      console.log(`📄 No previous pagination data for "${category}"`);
    }
    
    console.log('\n🚀 Starting download...\n');
    
    const options = {
      category: category,
      thumbnailSizes: ['small'] // Just small thumbnails for testing
    };
    
    await downloader.downloadAndUploadImages(keyword, options);
    
    console.log('\n✅ Test completed successfully!');
    console.log('\n💡 To test pagination:');
    console.log(`   node test_pagination.js "${keyword}" "${category}" 2`);
    console.log(`   node test_pagination.js "${keyword}" "${category}" 3`);
    console.log('   ...and so on');
    console.log('\n🔄 To reset pagination for a category:');
    console.log(`   node index.js "${keyword}" "${category}" --reset-pagination`);
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

// Run the test
if (require.main === module) {
  testPagination();
}

module.exports = testPagination;
