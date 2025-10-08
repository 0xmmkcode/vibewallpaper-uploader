# Image Downloader & Uploader

A Node.js script that downloads images from Pexels API based on a keyword and uploads them to Firebase Storage.

## Features

- 🔍 Search and download images from **Pexels API** and **Pixabay API**
- 📤 Upload images to Firebase Storage with metadata
- 🏷️ Preserve photographer information and image metadata
- 📊 Detailed logging and progress tracking
- ⚡ Parallel processing for faster downloads
- 🛡️ Comprehensive error handling
- 🧹 Optional cleanup of local files after upload
- 🔄 **Smart pagination** - Automatically fetches new images when calling same category multiple times
- 🚫 **Duplicate prevention** - Tracks processed images to avoid re-downloading
- 🎯 **Keyword rotation** - Uses alternative keywords for same category to increase variety
- 📄 **Page tracking** - Remembers which pages have been processed per category
- 🌐 **Multi-source support** - Download from both Pexels and Pixabay simultaneously

## Prerequisites

- Node.js (v14 or higher)
- Firebase project with Storage enabled
- Pexels API key

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Get API Keys

#### Pexels API
1. Go to [Pexels API](https://www.pexels.com/api/)
2. Sign up for a free account
3. Get your API key from the dashboard

#### Pixabay API
1. Go to [Pixabay API](https://pixabay.com/api/docs/)
2. Sign up for a free account
3. Get your API key from the dashboard


#### Firebase Setup
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select existing one
3. Enable Storage in the project
4. Go to Project Settings > Service Accounts
5. Generate a new private key (JSON file)
6. Extract the following from the JSON file:
   - `project_id`
   - `private_key`
   - `client_email`

### 3. Environment Configuration

1. Copy the example environment file:
```bash
cp env.example .env
```

2. Fill in your API keys and Firebase credentials in `.env`:

```env
# Image Source API Keys (at least one is required)
PEXELS_API_KEY=your_pexels_api_key_here
PIXABAY_API_KEY=your_pixabay_api_key_here

# Firebase Configuration
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=your_service_account_email@your-project.iam.gserviceaccount.com

# Configuration
DOWNLOAD_DIR=./downloads
FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
MAX_IMAGES_PER_SOURCE=10
```

## Usage

### Basic Usage

```bash
# Download images for a specific keyword
node index.js "mountain landscape"

# Download images with default keyword (nature)
node index.js

# Download images for a specific category
node index.js "sunset" "nature"

# Reset pagination for a category (start from page 1)
node index.js "nature" "nature" --reset-pagination
```

### Testing Pagination

Use the test scripts to see how pagination works:

```bash
# Test Pexels pagination
node test_pagination.js "nature" "nature" 1
node test_pagination.js "nature" "nature" 2

# Test Pixabay pagination
node test_pixabay.js "yellow flowers" "flowers" 1
node test_pixabay.js "yellow flowers" "flowers" 2

# Test both sources together
node index.js "nature" "nature"
```

### Programmatic Usage

```javascript
const ImageDownloaderUploader = require('./index');

const downloader = new ImageDownloaderUploader();
await downloader.downloadAndUploadImages('sunset', {
  maxImagesPerSource: 5
});
```

## Configuration Options

| Environment Variable | Description | Default |
|---------------------|-------------|---------|
| `PEXELS_API_KEY` | Your Pexels API key | Optional* |
| `PIXABAY_API_KEY` | Your Pixabay API key | Optional* |
| `FIREBASE_PROJECT_ID` | Firebase project ID | Required |
| `FIREBASE_PRIVATE_KEY` | Firebase private key | Required |
| `FIREBASE_CLIENT_EMAIL` | Firebase client email | Required |
| `FIREBASE_STORAGE_BUCKET` | Firebase storage bucket name | Required |
| `DOWNLOAD_DIR` | Local directory for downloads | `./downloads` |
| `MAX_IMAGES_PER_SOURCE` | Max images per API source | `50` |

*At least one image source API key is required

## File Structure

```
├── index.js                 # Main application file
├── test_pagination.js       # Test script for Pexels pagination
├── test_pixabay.js          # Test script for Pixabay integration
├── services/
│   ├── pexelsService.js     # Pexels API integration
│   ├── pixabayService.js    # Pixabay API integration
│   ├── firebaseService.js   # Firebase Storage integration
│   ├── imageProcessor.js    # Image processing and thumbnail generation
│   ├── duplicateTracker.js  # Duplicate prevention and pagination tracking
│   └── rateLimiter.js       # API rate limiting
├── data/
│   ├── processed_ids.json   # Tracked processed image IDs
│   └── category_pages.json  # Page tracking per category
├── package.json
├── env.example
└── README.md
```

## Smart Pagination & Duplicate Prevention

The script now includes intelligent features to handle multiple runs with the same category:

### 🔄 Smart Pagination
- Automatically tracks which pages have been processed for each category
- Each subsequent run fetches the next page of results
- No more duplicate images from re-running the same command

### 🎯 Keyword Rotation
- Uses alternative keywords for the same category to increase variety
- Predefined keyword sets for common categories (nature, abstract, city, etc.)
- Rotates through keywords to discover different types of images

### 🚫 Duplicate Prevention
- Tracks all processed image IDs locally and in Firebase
- Prevents re-downloading the same images
- Works across multiple runs and different machines

### 📄 Page Tracking
- Remembers which pages have been processed per category/keyword combination
- Data stored in `data/category_pages.json`
- Can be reset with `--reset-pagination` flag

## API Rate Limits

- **Pexels**: 200 requests per hour (free tier)
- **Pixabay**: 5000 requests per hour (free tier)

The script respects these limits and includes error handling for rate limit exceeded scenarios.

## Image Metadata

Each uploaded image includes the following metadata:

### Pexels Images
- Source: "pexels"
- Photographer name and URL
- Image dimensions and color
- Original URL
- Download timestamp

### Pixabay Images
- Source: "pixabay"
- Photographer name and URL
- Image dimensions and tags
- Views, downloads, likes, comments
- AI generation status
- Original URL
- Download timestamp

## Error Handling

The script includes comprehensive error handling for:
- API rate limits
- Network connectivity issues
- Invalid API keys
- Firebase authentication errors
- File system errors
- Image download failures

## Development

### Running in Development Mode

```bash
npm run dev
```

This will watch for file changes and restart the application automatically.

### Adding New Image Sources

To add support for additional image APIs:

1. Create a new service file in `services/`
2. Implement the same interface as existing services
3. Add the service to the main application
4. Update the parallel processing logic

## Troubleshooting

### Common Issues

1. **Firebase Authentication Error**
   - Verify your service account credentials
   - Ensure the private key includes proper newline characters
   - Check that the service account has Storage Admin permissions

2. **API Rate Limit Exceeded**
   - Wait for the rate limit to reset
   - Reduce `MAX_IMAGES_PER_SOURCE` value
   - Consider upgrading to paid API tiers

3. **Download Failures**
   - Check your internet connection
   - Verify API keys are correct
   - Ensure download directory has write permissions

### Debug Mode

Set `NODE_ENV=development` for additional logging:

```bash
NODE_ENV=development node index.js "your keyword"
```

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## Support

If you encounter any issues or have questions, please open an issue on GitHub.
