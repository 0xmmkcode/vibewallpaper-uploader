#!/usr/bin/env node

/**
 * Test script for dynamic wallpaper functionality
 * Usage: node test-dynamic-wallpaper.js [time_period]
 */

require('dotenv').config();
const DynamicWallpaperDownloader = require('./dynamic-wallpaper');

async function testDynamicWallpaper() {
  console.log('🌅 Testing Dynamic Wallpaper System\n');
  
  const timePeriod = process.argv[2] ? parseInt(process.argv[2]) : null;
  
  if (timePeriod && ![1, 2, 3, 4].includes(timePeriod)) {
    console.error('❌ Invalid time period. Use 1 (morning), 2 (afternoon), 3 (evening), or 4 (night)');
    process.exit(1);
  }
  
  try {
    const downloader = new DynamicWallpaperDownloader();
    
    if (timePeriod) {
      // Test specific time period
      const timeInfo = downloader.getTimePeriodInfo(timePeriod);
      console.log(`🧪 Testing time period: ${timePeriod} (${timeInfo.name})`);
      console.log(`🔍 Keywords: ${timeInfo.keywords.join(', ')}`);
      console.log('='.repeat(50));
      
      await downloader.downloadForTimePeriod(timePeriod);
    } else {
      // Test all time periods
      console.log('🧪 Testing all time periods...\n');
      
      for (let period = 1; period <= 4; period++) {
        const timeInfo = downloader.getTimePeriodInfo(period);
        console.log(`\n🌅 Testing Period ${period}: ${timeInfo.name.toUpperCase()}`);
        console.log(`🔍 Keywords: ${timeInfo.keywords.join(', ')}`);
        console.log('='.repeat(50));
        
        await downloader.downloadForTimePeriod(period);
        
        // Small delay between periods
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }
    
    console.log('\n🎉 Dynamic wallpaper test completed!');
    console.log('\n📁 Firebase Storage Structure:');
    console.log('   dynamic-wallpapers/');
    console.log('   ├── 1/ (morning wallpapers)');
    console.log('   ├── 2/ (afternoon wallpapers)');
    console.log('   ├── 3/ (evening wallpapers)');
    console.log('   ├── 4/ (night wallpapers)');
    console.log('   └── thumbnails/');
    
    console.log('\n🗄️  Firestore Collections:');
    console.log('   dynamic-wallpapers/');
    console.log('   ├── 1/wallpapers/');
    console.log('   ├── 2/wallpapers/');
    console.log('   ├── 3/wallpapers/');
    console.log('   └── 4/wallpapers/');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

// Run the test
if (require.main === module) {
  testDynamicWallpaper();
}

module.exports = testDynamicWallpaper;
