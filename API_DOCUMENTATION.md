# 🚀 VibeWallpaper API Documentation

A comprehensive REST API for managing dynamic wallpapers and regular wallpapers with time-based organization.

## 📋 Table of Contents

- [Getting Started](#getting-started)
- [Authentication](#authentication)
- [Rate Limiting](#rate-limiting)
- [API Endpoints](#api-endpoints)
  - [Health Check](#health-check)
  - [Wallpapers](#wallpapers)
  - [Dynamic Wallpapers](#dynamic-wallpapers)
  - [Categories](#categories)
- [Response Format](#response-format)
- [Error Handling](#error-handling)
- [Examples](#examples)

## 🚀 Getting Started

### Installation

```bash
# Install dependencies
npm install

# Start the API server
npm run api

# Start in development mode
npm run api:dev
```

### Base URL

```
http://localhost:3000/api/v1
```

### Environment Variables

```env
# API Configuration
API_PORT=3000
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com

# Firebase Configuration (required)
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_client_email
FIREBASE_STORAGE_BUCKET=your_storage_bucket

# Image Source APIs (at least one required)
PEXELS_API_KEY=your_pexels_key
PIXABAY_API_KEY=your_pixabay_key
```

## 🔐 Authentication

Currently, the API is open and doesn't require authentication. For production use, consider implementing:

- API Key authentication
- JWT tokens
- OAuth 2.0

## ⚡ Rate Limiting

- **Limit**: 100 requests per 15 minutes per IP
- **Headers**: Rate limit information is included in response headers
- **Exceeded**: Returns 429 status with retry information

## 📚 API Endpoints

### Health Check

#### GET `/health`

Check API health and status.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 3600,
  "version": "1.0.0"
}
```

---

## 🖼️ Wallpapers

### GET `/api/v1/wallpapers`

Get wallpapers from all categories.

**Query Parameters:**
- `category` (string, optional): Filter by category name
- `limit` (number, optional): Number of wallpapers (1-100, default: 20)
- `offset` (number, optional): Number to skip (default: 0)
- `source` (string, optional): Filter by source (`pexels`, `pixabay`, `all`, default: `all`)
- `featured` (boolean, optional): Show only featured wallpapers

**Example:**
```bash
GET /api/v1/wallpapers?category=nature&limit=10&source=pexels
```

**Response:**
```json
{
  "success": true,
  "data": {
    "wallpapers": [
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
    ],
    "pagination": {
      "limit": 10,
      "offset": 0,
      "total": 1,
      "hasMore": false
    },
    "filters": {
      "category": "nature",
      "source": "pexels",
      "featured": false
    }
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### GET `/api/v1/wallpapers/featured`

Get featured wallpapers.

**Query Parameters:** Same as `/wallpapers`

### GET `/api/v1/wallpapers/search`

Search wallpapers by query.

**Query Parameters:**
- `q` (string, required): Search query
- `limit` (number, optional): Number of results (1-100, default: 20)
- `offset` (number, optional): Number to skip (default: 0)
- `source` (string, optional): Filter by source

**Example:**
```bash
GET /api/v1/wallpapers/search?q=mountain&limit=5
```

### GET `/api/v1/wallpapers/:id`

Get specific wallpaper by ID.

**Example:**
```bash
GET /api/v1/wallpapers/pexels_123456
```

### POST `/api/v1/wallpapers/download`

Download and add new wallpapers.

**Request Body:**
```json
{
  "category": "nature",
  "keyword": "mountain landscape",
  "maxImages": 10,
  "source": "both"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Wallpapers downloaded and uploaded successfully",
    "results": {
      "total": 10,
      "successful": 8,
      "failed": 2,
      "skipped": 0
    },
    "wallpapers": [
      {
        "id": "pexels_123456",
        "fileName": "pexels_123456.jpg",
        "category": "nature",
        "source": "pexels",
        "photographer": "John Doe",
        "downloadUrl": "https://storage.googleapis.com/...",
        "thumbnailUrl": "https://storage.googleapis.com/..."
      }
    ]
  }
}
```

---

## 🌅 Dynamic Wallpapers

### GET `/api/v1/dynamic-wallpapers`

Get wallpapers for current time period.

**Query Parameters:**
- `limit` (number, optional): Number of wallpapers (1-100, default: 20)
- `offset` (number, optional): Number to skip (default: 0)
- `source` (string, optional): Filter by source (`pexels`, `pixabay`, `all`, default: `all`)

**Response:**
```json
{
  "success": true,
  "data": {
    "wallpapers": [
      {
        "id": "pexels_123456",
        "title": "Beautiful Sunrise",
        "timePeriod": 1,
        "timePeriodName": "morning",
        "keyword": "sunrise",
        "downloadUrl": "https://storage.googleapis.com/...",
        "thumbnailUrl": "https://storage.googleapis.com/...",
        "source": "pexels",
        "createdAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "timeInfo": {
      "period": 1,
      "name": "morning",
      "description": "Beautiful morning and sunrise wallpapers",
      "keywords": ["sunrise", "morning light", "dawn", "early morning", "golden hour morning"]
    },
    "pagination": {
      "limit": 20,
      "offset": 0,
      "total": 1,
      "hasMore": false
    }
  }
}
```

### GET `/api/v1/dynamic-wallpapers/info`

Get time period information.

**Response:**
```json
{
  "success": true,
  "data": {
    "timePeriods": {
      "1": {
        "period": 1,
        "name": "morning",
        "description": "Beautiful morning and sunrise wallpapers",
        "keywords": ["sunrise", "morning light", "dawn", "early morning", "golden hour morning"],
        "timeRange": "6:00-12:00"
      },
      "2": {
        "period": 2,
        "name": "afternoon",
        "description": "Bright and sunny afternoon wallpapers",
        "keywords": ["sunny day", "bright afternoon", "daylight", "sunshine", "clear sky"],
        "timeRange": "12:00-18:00"
      },
      "3": {
        "period": 3,
        "name": "evening",
        "description": "Stunning evening and sunset wallpapers",
        "keywords": ["sunset", "evening light", "golden hour", "dusk", "twilight"],
        "timeRange": "18:00-22:00"
      },
      "4": {
        "period": 4,
        "name": "night",
        "description": "Peaceful night and starry sky wallpapers",
        "keywords": ["night sky", "stars", "moon", "dark night", "night city"],
        "timeRange": "22:00-6:00"
      }
    },
    "currentTime": {
      "period": 1,
      "name": "morning"
    }
  }
}
```

### GET `/api/v1/dynamic-wallpapers/all`

Get wallpapers from all time periods.

**Query Parameters:** Same as `/dynamic-wallpapers`

### GET `/api/v1/dynamic-wallpapers/:timePeriod`

Get wallpapers for specific time period.

**Path Parameters:**
- `timePeriod` (number, required): Time period (1-4)

**Query Parameters:** Same as `/dynamic-wallpapers`

**Example:**
```bash
GET /api/v1/dynamic-wallpapers/1?limit=10&source=pexels
```

### POST `/api/v1/dynamic-wallpapers/:timePeriod/download`

Download wallpapers for specific time period.

**Path Parameters:**
- `timePeriod` (number, required): Time period (1-4)

**Request Body:**
```json
{
  "maxImages": 20,
  "source": "both"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Wallpapers downloaded successfully for morning",
    "timeInfo": {
      "period": 1,
      "name": "morning",
      "description": "Beautiful morning and sunrise wallpapers",
      "keywords": ["sunrise", "morning light", "dawn", "early morning", "golden hour morning"]
    },
    "settings": {
      "maxImagesPerSource": 20,
      "source": "both"
    }
  }
}
```

---

## 📂 Categories

### GET `/api/v1/categories`

Get all categories.

**Query Parameters:**
- `limit` (number, optional): Number of categories (1-100, default: 20)
- `offset` (number, optional): Number to skip (default: 0)
- `featured` (boolean, optional): Show only featured categories

**Response:**
```json
{
  "success": true,
  "data": {
    "categories": [
      {
        "id": "nature",
        "name": "Nature",
        "description": "Beautiful nature wallpapers and photos",
        "photoCount": 150,
        "color": "#4ECDC4",
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "limit": 20,
      "offset": 0,
      "total": 1,
      "hasMore": false
    }
  }
}
```

### GET `/api/v1/categories/stats`

Get category statistics.

**Response:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalCategories": 10,
      "totalPhotos": 500,
      "totalDynamicWallpapers": 200,
      "categoryCounts": {
        "nature": 150,
        "abstract": 100,
        "city": 75
      },
      "timePeriodCounts": {
        "1": 50,
        "2": 50,
        "3": 50,
        "4": 50
      },
      "featuredCategories": 3,
      "featuredPhotos": 25
    }
  }
}
```

### GET `/api/v1/categories/:id`

Get specific category by ID.

### GET `/api/v1/categories/:id/wallpapers`

Get wallpapers from specific category.

**Query Parameters:** Same as `/wallpapers`

### POST `/api/v1/categories`

Create new category.

**Request Body:**
```json
{
  "name": "Space",
  "description": "Beautiful space and astronomy wallpapers",
  "color": "#6C5CE7"
}
```

### PUT `/api/v1/categories/:id`

Update category.

**Request Body:**
```json
{
  "name": "Updated Name",
  "description": "Updated description",
  "color": "#A29BFE"
}
```

---

## 📝 Response Format

All API responses follow this format:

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
      "field": "category",
      "message": "Category is required"
    }
  ]
}
```

## ❌ Error Handling

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `404` - Not Found
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

### Error Types

1. **Validation Errors** (400)
   - Missing required fields
   - Invalid parameter values
   - Malformed request data

2. **Not Found Errors** (404)
   - Wallpaper not found
   - Category not found
   - Invalid endpoint

3. **Rate Limit Errors** (429)
   - Too many requests from IP
   - Retry after specified time

4. **Server Errors** (500)
   - Firebase connection issues
   - API service errors
   - Internal processing errors

## 🧪 Examples

### JavaScript/Fetch

```javascript
// Get current time wallpapers
const response = await fetch('http://localhost:3000/api/v1/dynamic-wallpapers?limit=10');
const data = await response.json();

// Search wallpapers
const searchResponse = await fetch('http://localhost:3000/api/v1/wallpapers/search?q=mountain&limit=5');
const searchData = await searchResponse.json();

// Download new wallpapers
const downloadResponse = await fetch('http://localhost:3000/api/v1/wallpapers/download', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    category: 'nature',
    keyword: 'mountain landscape',
    maxImages: 10,
    source: 'both'
  })
});
const downloadData = await downloadResponse.json();
```

### cURL

```bash
# Get wallpapers
curl "http://localhost:3000/api/v1/wallpapers?category=nature&limit=10"

# Get dynamic wallpapers for morning
curl "http://localhost:3000/api/v1/dynamic-wallpapers/1?limit=5"

# Search wallpapers
curl "http://localhost:3000/api/v1/wallpapers/search?q=sunset&limit=5"

# Download wallpapers
curl -X POST "http://localhost:3000/api/v1/wallpapers/download" \
  -H "Content-Type: application/json" \
  -d '{
    "category": "nature",
    "keyword": "mountain landscape",
    "maxImages": 10,
    "source": "both"
  }'
```

### Flutter/Dart

```dart
import 'package:http/http.dart' as http;
import 'dart:convert';

class WallpaperAPI {
  static const String baseUrl = 'http://localhost:3000/api/v1';
  
  // Get current time wallpapers
  static Future<Map<String, dynamic>> getCurrentTimeWallpapers({
    int limit = 20,
    int offset = 0,
    String source = 'all',
  }) async {
    final response = await http.get(
      Uri.parse('$baseUrl/dynamic-wallpapers?limit=$limit&offset=$offset&source=$source'),
    );
    
    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to load wallpapers');
    }
  }
  
  // Search wallpapers
  static Future<Map<String, dynamic>> searchWallpapers({
    required String query,
    int limit = 20,
    int offset = 0,
    String source = 'all',
  }) async {
    final response = await http.get(
      Uri.parse('$baseUrl/wallpapers/search?q=$query&limit=$limit&offset=$offset&source=$source'),
    );
    
    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to search wallpapers');
    }
  }
  
  // Download wallpapers
  static Future<Map<String, dynamic>> downloadWallpapers({
    required String category,
    String? keyword,
    int maxImages = 10,
    String source = 'both',
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/wallpapers/download'),
      headers: {'Content-Type': 'application/json'},
      body: json.encode({
        'category': category,
        'keyword': keyword,
        'maxImages': maxImages,
        'source': source,
      }),
    );
    
    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to download wallpapers');
    }
  }
}
```

## 🔧 Development

### Running Tests

```bash
# Test API endpoints
npm test

# Test specific endpoint
npm test -- --grep "wallpapers"
```

### API Testing with Postman

Import the following collection for testing:

```json
{
  "info": {
    "name": "VibeWallpaper API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "{{baseUrl}}/health",
          "host": ["{{baseUrl}}"],
          "path": ["health"]
        }
      }
    },
    {
      "name": "Get Wallpapers",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "{{baseUrl}}/api/v1/wallpapers?limit=10",
          "host": ["{{baseUrl}}"],
          "path": ["api", "v1", "wallpapers"],
          "query": [
            {
              "key": "limit",
              "value": "10"
            }
          ]
        }
      }
    }
  ],
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:3000"
    }
  ]
}
```

## 📈 Performance Tips

1. **Use Pagination**: Always use `limit` and `offset` for large datasets
2. **Filter by Source**: Use `source` parameter to reduce data transfer
3. **Cache Responses**: Implement client-side caching for better performance
4. **Use Thumbnails**: Use `thumbnailUrl` for list views, `downloadUrl` for full images
5. **Batch Operations**: Use batch endpoints when possible

## 🚀 Deployment

### Environment Setup

```bash
# Production environment variables
NODE_ENV=production
API_PORT=3000
ALLOWED_ORIGINS=https://yourdomain.com

# Firebase configuration
FIREBASE_PROJECT_ID=your_production_project_id
FIREBASE_PRIVATE_KEY=your_production_private_key
FIREBASE_CLIENT_EMAIL=your_production_client_email
FIREBASE_STORAGE_BUCKET=your_production_storage_bucket

# API keys
PEXELS_API_KEY=your_production_pexels_key
PIXABAY_API_KEY=your_production_pixabay_key
```

### Docker Deployment

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["npm", "run", "api"]
```

### PM2 Deployment

```bash
# Install PM2
npm install -g pm2

# Start API with PM2
pm2 start api/server.js --name "vibewallpaper-api"

# Save PM2 configuration
pm2 save
pm2 startup
```

This API provides a complete solution for managing dynamic wallpapers with time-based organization, regular wallpaper management, and comprehensive search capabilities! 🎉
