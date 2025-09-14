# Usage Examples

This document provides examples of how to use the enhanced image downloader with category-based organization and thumbnail generation.

## Basic Usage

### Download with Auto-Generated Category
```bash
# Downloads images for "mountain landscape" and creates category "mountain_landscape"
node index.js "mountain landscape"

# Downloads images for "sunset beach" and creates category "sunset_beach"
node index.js "sunset beach"
```

### Download with Custom Category
```bash
# Downloads images for "nature" but organizes them in "landscapes" category
node index.js "nature" "landscapes"

# Downloads images for "city" but organizes them in "urban" category
node index.js "city" "urban"
```

## Programmatic Usage

### Basic Example
```javascript
const ImageDownloaderUploader = require('./index');

const downloader = new ImageDownloaderUploader();

// Download with auto-generated category
await downloader.downloadAndUploadImages('mountain landscape');

// Download with custom category and thumbnail options
await downloader.downloadAndUploadImages('sunset beach', {
  category: 'sunsets',
  thumbnailSizes: ['small', 'medium', 'large']
});
```

### Advanced Example
```javascript
const ImageDownloaderUploader = require('./index');

const downloader = new ImageDownloaderUploader();

// Download multiple categories
const categories = [
  { keyword: 'mountain landscape', category: 'landscapes' },
  { keyword: 'city skyline', category: 'urban' },
  { keyword: 'ocean waves', category: 'nature' }
];

for (const { keyword, category } of categories) {
  await downloader.downloadAndUploadImages(keyword, {
    category,
    thumbnailSizes: ['small', 'medium']
  });
}
```

## Firebase Storage Structure

After running the script, your Firebase Storage will be organized like this:

```
photos/
├── landscapes/
│   ├── pexels_12345.jpg
│   ├── unsplash_67890.jpg
│   └── ...
├── urban/
│   ├── pexels_11111.jpg
│   ├── unsplash_22222.jpg
│   └── ...
└── thumbnails/
    ├── pexels_12345_thumb_small.jpg
    ├── pexels_12345_thumb_medium.jpg
    ├── unsplash_67890_thumb_small.jpg
    ├── unsplash_67890_thumb_medium.jpg
    └── ...
```

## Thumbnail Sizes

The script supports three thumbnail sizes:

- **small**: 300x300 pixels
- **medium**: 600x600 pixels  
- **large**: 1200x1200 pixels

### Configure Thumbnail Sizes

```javascript
// Generate only small thumbnails
await downloader.downloadAndUploadImages('nature', {
  thumbnailSizes: ['small']
});

// Generate multiple sizes
await downloader.downloadAndUploadImages('nature', {
  thumbnailSizes: ['small', 'medium', 'large']
});
```

## Category Naming

Categories are automatically generated from keywords by:
1. Converting to lowercase
2. Removing special characters
3. Replacing spaces with underscores
4. Limiting to 20 characters

Examples:
- "Mountain Landscape" → "mountain_landscape"
- "City Skyline!" → "city_skyline"
- "Ocean & Beach Photos" → "ocean_beach_photos"

## Environment Variables

Add these to your `.env` file for additional configuration:

```env
# Thumbnail configuration
THUMBNAIL_SIZES=small,medium,large

# Default category
DEFAULT_CATEGORY=general

# Image quality settings
THUMBNAIL_QUALITY=85
```

## Error Handling

The script includes comprehensive error handling:

- **API Rate Limits**: Automatically handles rate limiting
- **Download Failures**: Continues processing other images
- **Thumbnail Generation**: Skips failed thumbnails but continues
- **Upload Failures**: Reports failed uploads but continues

## Performance Tips

1. **Batch Processing**: Process multiple categories in sequence
2. **Thumbnail Sizes**: Only generate needed thumbnail sizes
3. **Cleanup**: Enable cleanup to remove local files after upload
4. **Rate Limits**: Respect API rate limits by spacing requests

## Example Output

```
🚀 Starting image download and upload process
🔍 Keyword: "mountain landscape"
📂 Category: "mountain_landscape"
📁 Download directory: ./downloads
📊 Max images per source: 10
🖼️  Thumbnail sizes: small, medium

🔍 Searching Pexels for: "mountain landscape"
📸 Found 10 photos on Pexels
🖼️  Generating thumbnails for pexels_12345.jpg
🖼️  Generating thumbnails for pexels_67890.jpg
...

🔍 Searching Unsplash for: "mountain landscape"
📸 Found 10 photos on Unsplash
🖼️  Generating thumbnails for unsplash_11111.jpg
...

📤 Uploading 20 images to Firebase Storage...

======================================================================
📊 UPLOAD RESULTS SUMMARY
======================================================================
🔍 Keyword: "mountain landscape"
📂 Category: "mountain_landscape"
📈 Total processed: 20
✅ Successfully uploaded: 18
❌ Failed uploads: 2

📋 Successfully uploaded images:
  1. pexels_12345.jpg
     📁 Main Image: photos/mountain_landscape/pexels_12345.jpg
     🔗 URL: https://storage.googleapis.com/your-bucket/photos/mountain_landscape/pexels_12345.jpg
     👤 Photographer: John Doe
     🖼️  Thumbnails:
        - small: photos/thumbnails/pexels_12345_thumb_small.jpg
        - medium: photos/thumbnails/pexels_12345_thumb_medium.jpg

🎉 Process completed!

📁 Firebase Storage Structure:
   photos/
   ├── mountain_landscape/
   │   ├── [main images]
   │   └── ...
   └── thumbnails/
       ├── [thumbnail images]
       └── ...
```

## Troubleshooting

### Common Issues

1. **Sharp Installation Error**
   ```bash
   # On Windows, you might need to install Visual Studio Build Tools
   npm install --global windows-build-tools
   npm install sharp
   ```

2. **Thumbnail Generation Fails**
   - Check if the image file is corrupted
   - Verify Sharp is properly installed
   - Check file permissions

3. **Category Name Issues**
   - Use custom category names to avoid auto-generation issues
   - Keep category names simple and URL-friendly

4. **Firebase Upload Fails**
   - Verify Firebase credentials
   - Check storage bucket permissions
   - Ensure sufficient storage quota
