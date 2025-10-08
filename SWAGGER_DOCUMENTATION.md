# 📚 VibeWallpaper API - Swagger Documentation

This document describes the Swagger/OpenAPI documentation for the VibeWallpaper API.

## 🚀 Accessing the Documentation

### Interactive Swagger UI
- **URL**: `http://localhost:3000/api/v1/docs`
- **Description**: Interactive API documentation with "Try it out" functionality
- **Features**: 
  - Test API endpoints directly from the browser
  - View request/response examples
  - Download OpenAPI specification

### OpenAPI JSON Specification
- **URL**: `http://localhost:3000/api/v1/docs/swagger.json`
- **Description**: Machine-readable OpenAPI 3.0 specification
- **Use Cases**: 
  - Import into API testing tools (Postman, Insomnia)
  - Generate client SDKs
  - API validation and testing

## 📋 API Overview

### Base Information
- **Title**: VibeWallpaper API
- **Version**: 1.0.0
- **Description**: A comprehensive REST API for managing dynamic wallpapers and regular wallpapers with time-based organization
- **Contact**: VibeWallpaper Team (support@vibewallpaper.com)
- **License**: MIT

### Servers
- **Development**: `http://localhost:3000`
- **Production**: `https://api.vibewallpaper.com`

## 🏷️ API Tags

The API is organized into the following sections:

### 1. Health
- Health check and server status endpoints
- Server uptime and version information

### 2. Wallpapers
- Regular wallpaper operations
- Search and filtering capabilities
- Download and upload functionality

### 3. Dynamic Wallpapers
- Time-based wallpaper operations
- Time period management (morning, afternoon, evening, night)
- Auto-detection of current time period

### 4. Categories
- Category management operations
- Statistics and analytics
- CRUD operations for categories

## 📊 Data Models

### Core Schemas

#### Wallpaper
```json
{
  "id": "pexels_123456",
  "title": "Beautiful Mountain Landscape",
  "description": "Stunning mountain view at sunset",
  "photographer": "John Doe",
  "photographerUrl": "https://pexels.com/@johndoe",
  "category": "nature",
  "tags": ["mountain", "landscape", "sunset"],
  "width": 1920,
  "height": 1080,
  "downloadUrl": "https://storage.googleapis.com/...",
  "thumbnailUrl": "https://storage.googleapis.com/...",
  "blurHash": "L6PZfSi_.AyE_3t7t7R**0o#DgR4",
  "source": "pexels",
  "color": "#FF6B6B",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "downloadCount": 0,
  "visitCount": 1,
  "isFeatured": false
}
```

#### DynamicWallpaper
Extends Wallpaper with time-based properties:
```json
{
  "timePeriod": 1,
  "timePeriodName": "morning",
  "keyword": "sunrise"
}
```

#### Category
```json
{
  "id": "nature",
  "name": "Nature",
  "description": "Beautiful nature wallpapers and photos",
  "photoCount": 150,
  "color": "#4ECDC4",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

#### TimePeriod
```json
{
  "period": 1,
  "name": "morning",
  "description": "Beautiful morning and sunrise wallpapers",
  "keywords": ["sunrise", "morning light", "dawn"],
  "timeRange": "6:00-12:00"
}
```

## 🔧 Common Parameters

### Pagination
- `limit`: Number of items to return (1-100, default: 20)
- `offset`: Number of items to skip (default: 0)

### Filtering
- `source`: Filter by image source (`pexels`, `pixabay`, `all`)
- `featured`: Filter by featured status (boolean)
- `category`: Filter by category name (string)

### Time Periods
- `1`: Morning (6:00-12:00)
- `2`: Afternoon (12:00-18:00)
- `3`: Evening (18:00-22:00)
- `4`: Night (22:00-6:00)

## 📝 Response Format

### Success Response
```json
{
  "success": true,
  "data": {
    // Response data
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Error Response
```json
{
  "error": true,
  "message": "Error description",
  "status": 400,
  "timestamp": "2024-01-15T10:30:00.000Z",
  "details": [
    {
      "field": "limit",
      "message": "Validation error message"
    }
  ]
}
```

## 🚦 HTTP Status Codes

- `200`: Success
- `201`: Created
- `400`: Bad Request (validation error)
- `404`: Not Found
- `429`: Too Many Requests (rate limit exceeded)
- `500`: Internal Server Error

## 🔒 Security

### Rate Limiting
- **Limit**: 100 requests per 15 minutes per IP
- **Headers**: Rate limit information included in response headers
- **Exceeded**: Returns 429 status with retry information

### CORS
- Configurable allowed origins
- Supports multiple domains
- Development: `*` (all origins)
- Production: Specific domain list

## 🧪 Testing with Swagger UI

### 1. Access the Documentation
Navigate to `http://localhost:3000/api/v1/docs`

### 2. Explore Endpoints
- Click on any endpoint to expand it
- View request parameters and response schemas
- See example requests and responses

### 3. Try It Out
- Click "Try it out" button
- Fill in required parameters
- Click "Execute" to test the endpoint
- View the actual response

### 4. Authentication
Currently, the API is open and doesn't require authentication. For production use, consider implementing:
- API Key authentication
- JWT tokens
- OAuth 2.0

## 📱 Client SDK Generation

### Using OpenAPI Generator
```bash
# Generate JavaScript client
openapi-generator-cli generate \
  -i http://localhost:3000/api/v1/docs/swagger.json \
  -g javascript \
  -o ./client-sdk

# Generate Flutter/Dart client
openapi-generator-cli generate \
  -i http://localhost:3000/api/v1/docs/swagger.json \
  -g dart \
  -o ./flutter-sdk
```

### Using Swagger Codegen
```bash
# Generate TypeScript client
swagger-codegen generate \
  -i http://localhost:3000/api/v1/docs/swagger.json \
  -l typescript-fetch \
  -o ./typescript-client
```

## 🔧 Development

### Adding New Endpoints
1. Add route in appropriate route file
2. Add Swagger annotations using JSDoc comments
3. Update schemas in `api/config/swagger.js` if needed
4. Test in Swagger UI

### Example Swagger Annotation
```javascript
/**
 * @swagger
 * /api/v1/example:
 *   get:
 *     summary: Example endpoint
 *     description: This is an example endpoint
 *     tags: [Example]
 *     parameters:
 *       - name: param1
 *         in: query
 *         description: Example parameter
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Success'
 */
```

## 📊 API Statistics

### Current Endpoints
- **Health**: 1 endpoint
- **Wallpapers**: 5 endpoints
- **Dynamic Wallpapers**: 5 endpoints
- **Categories**: 6 endpoints
- **Total**: 17 endpoints

### Features
- ✅ Interactive documentation
- ✅ Request/response examples
- ✅ Parameter validation
- ✅ Error handling
- ✅ Rate limiting
- ✅ CORS support
- ✅ Time-based organization
- ✅ Multi-source support (Pexels, Pixabay)
- ✅ Search functionality
- ✅ Pagination
- ✅ Filtering

## 🚀 Production Deployment

### Environment Variables
```env
NODE_ENV=production
API_PORT=3000
ALLOWED_ORIGINS=https://yourdomain.com,https://api.yourdomain.com
```

### Swagger UI Customization
The Swagger UI is customized with:
- Custom CSS to hide the top bar
- Custom site title
- Explorer enabled for better navigation

### Security Considerations
- Enable authentication for production
- Configure proper CORS origins
- Set up rate limiting
- Use HTTPS
- Validate all inputs
- Log API usage

## 📞 Support

For questions about the API documentation:
- Check the interactive Swagger UI
- Review the OpenAPI specification
- Contact: support@vibewallpaper.com

## 🔄 Updates

The Swagger documentation is automatically generated from the code annotations. When you:
- Add new endpoints
- Modify existing endpoints
- Update schemas
- Change parameters

The documentation will be updated automatically when the server restarts.

---

**Happy API Testing! 🎉**

Access the interactive documentation at: `http://localhost:3000/api/v1/docs`
