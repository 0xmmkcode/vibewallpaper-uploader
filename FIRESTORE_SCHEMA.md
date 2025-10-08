# Firestore Collections Schema

This document describes the Firestore collections created by the image downloader script.

## Collections Overview

The script creates two main collections:
- `photos` - Individual photo documents
- `categories` - Category metadata and counts

## Photos Collection

Each photo document contains the following fields:

```javascript
{
  "id": "pexels_12345",                    // Unique photo ID (source_id)
  "title": "Beautiful Mountain Landscape",  // Photo title
  "description": "A stunning mountain landscape with snow-capped peaks", // Description
  "photographer": "John Doe",              // Photographer name
  "photographerUrl": "https://www.pexels.com/@johndoe", // Photographer profile URL
  "category": "nature",                    // Category key
  "tags": ["landscape", "mountain", "nature", "snow"], // Auto-generated tags
  "width": 1920,                          // Image width in pixels
  "height": 1080,                         // Image height in pixels
  "downloadUrl": "https://firebasestorage.googleapis.com/...", // Main image URL
  "thumbnailUrl": "https://firebasestorage.googleapis.com/...", // Thumbnail URL
  "blurHash": "L6PZfSi_.AyE_3t7t7R**0o#DgR4", // Blur hash for loading placeholder
  "createdAt": "2024-01-01T00:00:00Z",    // Upload timestamp
  "downloadCount": 0,                     // Download counter
  "visitCount": 1,                        // Visit counter (starts at 1)
  "isFeatured": false,                    // Featured status
  "source": "pexels",                     // Source API
  "originalUrl": "https://www.pexels.com/photo/...", // Original photo URL
  "color": "#4A90E2"                      // Dominant color
}
```

### Field Descriptions

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique identifier combining source and photo ID |
| `title` | string | Human-readable photo title |
| `description` | string | Detailed photo description |
| `photographer` | string | Name of the photographer |
| `photographerUrl` | string | Link to photographer's profile |
| `category` | string | Category key (e.g., "nature", "urban") |
| `tags` | array | Auto-generated tags for search/filtering |
| `width` | number | Image width in pixels |
| `height` | number | Image height in pixels |
| `downloadUrl` | string | Firebase Storage URL for full-size image |
| `thumbnailUrl` | string | Firebase Storage URL for thumbnail |
| `blurHash` | string | Blur hash for smooth loading experience |
| `createdAt` | string | ISO timestamp of upload |
| `downloadCount` | number | Number of times downloaded |
| `visitCount` | number | Number of times viewed/visited |
| `isFeatured` | boolean | Whether photo is featured |
| `source` | string | Source API ("pexels") |
| `originalUrl` | string | Original photo URL from source |
| `color` | string | Dominant color hex code |

## Categories Collection

Each category document contains:

```javascript
{
  "name": "Nature",                        // Display name
  "description": "Beautiful natural landscapes and wildlife", // Category description
  "photoCount": 150                       // Number of photos in this category
}
```

### Field Descriptions

| Field | Type | Description |
|-------|------|-------------|
| `name` | string | Human-readable category name |
| `description` | string | Category description |
| `photoCount` | number | Total number of photos in this category |

## Example Collections

### Photos Collection Example
```
photos/
├── pexels_12345/
│   ├── id: "pexels_12345"
│   ├── title: "Mountain Sunset"
│   ├── category: "nature"
│   ├── tags: ["mountain", "sunset", "nature"]
│   └── ...
├── pexels_67890/
│   ├── id: "pexels_67890"
│   ├── title: "Urban Skyline"
│   ├── category: "urban"
│   ├── tags: ["city", "skyline", "urban"]
│   └── ...
└── ...
```

### Categories Collection Example
```
categories/
├── nature/
│   ├── name: "Nature"
│   ├── description: "Beautiful natural landscapes and wildlife"
│   └── photoCount: 150
├── urban/
│   ├── name: "Urban"
│   ├── description: "City skylines and urban photography"
│   └── photoCount: 75
└── abstract/
    ├── name: "Abstract"
    ├── description: "Abstract and artistic wallpapers"
    └── photoCount: 50
```

## Querying Examples

### Get all photos in a category
```javascript
const photos = await db.collection('photos')
  .where('category', '==', 'nature')
  .limit(20)
  .get();
```

### Get featured photos
```javascript
const featured = await db.collection('photos')
  .where('isFeatured', '==', true)
  .get();
```

### Get photos by tags
```javascript
const mountainPhotos = await db.collection('photos')
  .where('tags', 'array-contains', 'mountain')
  .get();
```

### Get all categories
```javascript
const categories = await db.collection('categories')
  .orderBy('photoCount', 'desc')
  .get();
```

### Search photos by title/description
```javascript
const searchResults = await db.collection('photos')
  .where('title', '>=', 'mountain')
  .where('title', '<=', 'mountain\uf8ff')
  .get();
```

## Indexes Required

For optimal performance, create these composite indexes in Firebase Console:

1. **photos collection:**
   - `category` (Ascending) + `createdAt` (Descending)
   - `isFeatured` (Ascending) + `createdAt` (Descending)
   - `tags` (Arrays) + `createdAt` (Descending)

2. **categories collection:**
   - `photoCount` (Descending)

## Security Rules

Example Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Photos collection - read-only for public
    match /photos/{photoId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    // Categories collection - read-only for public
    match /categories/{categoryId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

## Data Migration

If you need to migrate existing data to this schema:

1. **Update existing photos:** Add missing fields with default values
2. **Create categories:** Generate category documents from existing photo categories
3. **Update counts:** Recalculate photo counts for each category

## Performance Considerations

- **Pagination:** Use `limit()` and `startAfter()` for large result sets
- **Indexes:** Create composite indexes for complex queries
- **Caching:** Consider caching frequently accessed data
- **Batch operations:** Use batch writes for multiple document updates
