# Image Downloader & Uploader

A Node.js script that downloads images from Pexels API based on a keyword and uploads them to Firebase Storage.

## Features

- 🔍 Search and download images from Pexels API
- 📤 Upload images to Firebase Storage with metadata
- 🏷️ Preserve photographer information and image metadata
- 📊 Detailed logging and progress tracking
- ⚡ Parallel processing for faster downloads
- 🛡️ Comprehensive error handling
- 🧹 Optional cleanup of local files after upload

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
# Pexels API Configuration
PEXELS_API_KEY=your_pexels_api_key_here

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
| `PEXELS_API_KEY` | Your Pexels API key | Required |
| `FIREBASE_PROJECT_ID` | Firebase project ID | Required |
| `FIREBASE_PRIVATE_KEY` | Firebase private key | Required |
| `FIREBASE_CLIENT_EMAIL` | Firebase client email | Required |
| `FIREBASE_STORAGE_BUCKET` | Firebase storage bucket name | Required |
| `DOWNLOAD_DIR` | Local directory for downloads | `./downloads` |
| `MAX_IMAGES_PER_SOURCE` | Max images per API source | `10` |

## File Structure

```
├── index.js                 # Main application file
├── services/
│   ├── pexelsService.js     # Pexels API integration
│   ├── firebaseService.js   # Firebase Storage integration
│   └── imageProcessor.js    # Image processing and thumbnail generation
├── package.json
├── env.example
└── README.md
```

## API Rate Limits

- **Pexels**: 200 requests per hour (free tier)

The script respects these limits and includes error handling for rate limit exceeded scenarios.

## Image Metadata

Each uploaded image includes the following metadata:

### Pexels Images
- Source: "pexels"
- Photographer name and URL
- Image dimensions and color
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
