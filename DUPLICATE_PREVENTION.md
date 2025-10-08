# Duplicate Prevention System

This document describes the duplicate prevention system implemented in the image downloader script.

## Overview

The duplicate prevention system prevents downloading and uploading the same images multiple times by:

1. **Local Tracking**: Storing processed image IDs in a local JSON file
2. **Firestore Checking**: Verifying if images already exist in the database
3. **Smart Filtering**: Filtering out duplicates before processing

## How It Works

### 1. Local Duplicate Tracking

- **File Location**: `./data/processed_ids.json`
- **Storage**: Set of processed image IDs (e.g., `pexels_12345`)
- **Persistence**: Automatically saved after each run
- **Loading**: Loaded on startup to maintain state across runs

### 2. Duplicate Detection Process

```
1. Search Pexels API → Filter out locally known duplicates
2. Download images → Mark as processed locally
3. Upload to Firebase → Check Firestore for existing photos
4. Save state → Update local tracking file
```

### 3. Duplicate Sources

The system checks for duplicates in two places:

- **Local Tracker**: Fast check against previously processed images
- **Firestore Database**: Comprehensive check against all uploaded photos

## Features

### Automatic Duplicate Prevention
- Images are automatically filtered out if they've been processed before
- No manual intervention required
- Works across multiple script runs

### Smart Detection
- Uses unique photo IDs from source APIs (Pexels)
- Combines source and photo ID: `{source}_{photoId}`
- Handles both local and remote duplicate detection

### Performance Optimized
- Local checks are instant (in-memory Set)
- Firestore checks only when needed
- Batch operations for efficiency

### Detailed Reporting
- Shows count of skipped duplicates
- Lists specific images that were skipped
- Provides statistics on duplicate prevention

## Usage

The duplicate prevention system works automatically. No configuration is needed.

### Running the Script

```bash
# First run - downloads and uploads images
node index.js "nature"

# Second run with same keyword - skips duplicates
node index.js "nature"

# Different keyword - processes new images
node index.js "space"
```

### Output Example

```
🔍 Searching Pexels for: "nature"
📋 Duplicate prevention: 15 images previously processed
🔄 Filtered out 3 duplicate photos (7 unique remaining)
📥 Downloading: pexels_12345.jpg
⏭️  Skipping duplicate photo (local): pexels_67890
✅ Downloaded Pexels image: pexels_12345.jpg

📤 Uploading 7 images to Firebase Storage and Firestore...
⏭️  Skipping duplicate photo (Firestore): pexels_11111
⏭️  2 files skipped due to duplicates

📊 UPLOAD RESULTS SUMMARY
📈 Total processed: 7
✅ Successfully uploaded: 5
⏭️  Skipped duplicates: 2
❌ Failed uploads: 0
```

## Data Storage

### Local Storage File

**Location**: `./data/processed_ids.json`

**Structure**:
```json
{
  "processedIds": [
    "pexels_12345",
    "pexels_67890",
    "pexels_11111"
  ],
  "lastUpdated": "2024-01-01T00:00:00Z",
  "version": "1.0.0"
}
```

### Firestore Integration

The system integrates with the existing Firestore structure:

- **Main Collection**: `photos` - checked for existing documents
- **Category Subcollections**: `categories/{category}/photos` - not checked (redundant)
- **Query Method**: Uses `where('id', '==', photoId)` for efficient lookup

## Configuration

### Environment Variables

No additional environment variables are required. The system uses:

- `FIREBASE_PROJECT_ID` - For Firestore access
- `FIREBASE_PRIVATE_KEY` - For authentication
- `FIREBASE_CLIENT_EMAIL` - For authentication

### Customization

You can customize the duplicate tracker by modifying:

- **Data Directory**: Change `dataDir` in constructor
- **File Name**: Modify `processedIdsFile` path
- **Detection Logic**: Update `isDuplicatePhoto()` method

## Maintenance

### Clearing Duplicate History

To reset the duplicate prevention system:

```javascript
const DuplicateTracker = require('./services/duplicateTracker');
const tracker = new DuplicateTracker();
tracker.clear();
await tracker.save();
```

### Manual ID Management

```javascript
// Remove specific IDs
tracker.removeIds(['pexels_12345', 'pexels_67890']);

// Get statistics
const stats = tracker.getStats();
console.log(`Processed: ${stats.totalProcessed} images`);
```

## Troubleshooting

### Common Issues

1. **Permission Errors**: Ensure write access to `./data/` directory
2. **Firestore Errors**: Check Firebase credentials and permissions
3. **Memory Issues**: Large duplicate lists may impact performance

### Debug Information

Enable detailed logging by checking console output for:

- `📋 Loaded X previously processed image IDs`
- `⏭️  Skipping duplicate photo (local): pexels_12345`
- `⏭️  Skipping duplicate photo (Firestore): pexels_12345`
- `💾 Saved X processed IDs to disk`

## Performance Impact

### Benefits

- **Reduced API Calls**: Fewer Pexels API requests
- **Faster Processing**: Skip known duplicates immediately
- **Cost Savings**: Reduced Firebase Storage and Firestore costs
- **Better UX**: Faster script execution

### Overhead

- **Memory Usage**: ~1KB per 1000 processed IDs
- **Disk I/O**: One read on startup, one write on completion
- **Firestore Queries**: One query per unique photo during upload

## Future Enhancements

Potential improvements:

1. **Batch Firestore Queries**: Check multiple IDs at once
2. **Compression**: Compress the local storage file
3. **TTL Support**: Remove old entries after a certain time
4. **Cloud Sync**: Sync duplicate lists across multiple instances
5. **Analytics**: Track duplicate detection statistics

## Security Considerations

- **Local File**: Contains only image IDs, no sensitive data
- **Firestore Access**: Uses existing Firebase credentials
- **No External APIs**: All duplicate checking is local or via Firebase

The duplicate prevention system is designed to be safe, efficient, and transparent in its operation.
