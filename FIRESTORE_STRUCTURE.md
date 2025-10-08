# Firestore Database Structure

This document describes the complete Firestore database structure created by the image downloader script.

## Overview

The script creates a hierarchical structure with:
- **Main photos collection** - All photos in one place
- **Category documents** - Metadata for each category
- **Category subcollections** - Photos organized by category

## Complete Structure

```
firestore/
├── photos/                          # Main photos collection
│   ├── {auto-generated-id}/
│   │   ├── id: "pexels_12345"
│   │   ├── title: "Mountain Sunset"
│   │   ├── category: "nature"
│   │   ├── photographer: "John Doe"
│   │   ├── downloadUrl: "https://..."
│   │   ├── thumbnailUrl: "https://..."
│   │   ├── blurHash: "L6PZfSi_..."
│   │   ├── tags: ["landscape", "mountain"]
│   │   ├── width: 1920
│   │   ├── height: 1080
│   │   ├── createdAt: "2024-01-01T00:00:00Z"
│   │   ├── downloadCount: 0
│   │   ├── visitCount: 1
│   │   ├── isFeatured: false
│   │   └── ...
│   └── ...
│
└── categories/                      # Categories collection
    ├── nature/                      # Category document
    │   ├── name: "Nature"
    │   ├── description: "Beautiful natural landscapes"
    │   ├── photoCount: 150
    │   └── photos/                  # Category subcollection
    │       ├── {auto-generated-id}/
    │       │   ├── id: "pexels_12345"
    │       │   ├── title: "Mountain Sunset"
    │       │   ├── photographer: "John Doe"
    │       │   ├── downloadUrl: "https://..."
    │       │   ├── thumbnailUrl: "https://..."
    │       │   ├── blurHash: "L6PZfSi_..."
    │       │   ├── tags: ["landscape", "mountain"]
    │       │   ├── width: 1920
    │       │   ├── height: 1080
    │       │   ├── createdAt: "2024-01-01T00:00:00Z"
    │       │   ├── downloadCount: 0
    │       │   ├── visitCount: 1
    │       │   ├── isFeatured: false
    │       │   └── ...
    │       └── ...
    │
    ├── urban/                       # Another category
    │   ├── name: "Urban"
    │   ├── description: "City skylines and urban photography"
    │   ├── photoCount: 75
    │   └── photos/
    │       ├── {auto-generated-id}/
    │       │   └── [photo data...]
    │       └── ...
    │
    └── abstract/
        ├── name: "Abstract"
        ├── description: "Abstract and artistic wallpapers"
        ├── photoCount: 50
        └── photos/
            ├── {auto-generated-id}/
            │   └── [photo data...]
            └── ...
```

## Collections Explained

### 1. Main Photos Collection (`photos/`)

**Purpose**: Central repository for all photos
**Structure**: Flat collection with auto-generated document IDs
**Use Cases**: 
- Global photo search
- Featured photos
- Admin management
- Analytics

**Query Examples**:
```javascript
// Get all photos
const allPhotos = await db.collection('photos').get();

// Get featured photos
const featured = await db.collection('photos')
  .where('isFeatured', '==', true)
  .get();

// Search by tags
const mountainPhotos = await db.collection('photos')
  .where('tags', 'array-contains', 'mountain')
  .get();
```

### 2. Categories Collection (`categories/`)

**Purpose**: Category metadata and organization
**Structure**: Document per category with subcollections
**Use Cases**:
- Category browsing
- Category-specific photo lists
- Category management

**Query Examples**:
```javascript
// Get all categories
const categories = await db.collection('categories').get();

// Get specific category info
const natureCategory = await db.collection('categories')
  .doc('nature')
  .get();

// Get photos from specific category
const naturePhotos = await db.collection('categories')
  .doc('nature')
  .collection('photos')
  .get();
```

### 3. Category Photos Subcollections (`categories/{category}/photos/`)

**Purpose**: Photos organized by category
**Structure**: Subcollection under each category document
**Use Cases**:
- Category-specific browsing
- Paginated category views
- Category-based filtering

**Query Examples**:
```javascript
// Get first 20 photos from nature category
const naturePhotos = await db.collection('categories')
  .doc('nature')
  .collection('photos')
  .limit(20)
  .get();

// Get recent photos from urban category
const recentUrban = await db.collection('categories')
  .doc('urban')
  .collection('photos')
  .orderBy('createdAt', 'desc')
  .limit(10)
  .get();
```

## Data Duplication Strategy

### Why Duplicate Data?

1. **Performance**: Category-specific queries are faster
2. **Scalability**: Subcollections scale better than filtered queries
3. **Offline Support**: Category data is self-contained
4. **Cost Efficiency**: Fewer reads for category-specific operations

### What's Duplicated?

- **Photo metadata**: Complete photo information in both places
- **URLs**: Download and thumbnail URLs
- **Timestamps**: Creation and upload times
- **Tags**: Search and filter tags

### What's Unique?

- **Document IDs**: Auto-generated, different in each collection
- **References**: Main collection has category reference, subcollection doesn't need it

## Querying Strategies

### 1. Global Operations
```javascript
// Use main photos collection
const allPhotos = await db.collection('photos').get();
const featuredPhotos = await db.collection('photos')
  .where('isFeatured', '==', true)
  .get();
```

### 2. Category-Specific Operations
```javascript
// Use category subcollections
const categoryPhotos = await db.collection('categories')
  .doc('nature')
  .collection('photos')
  .get();
```

### 3. Mixed Operations
```javascript
// Get category info + recent photos
const categoryDoc = await db.collection('categories').doc('nature').get();
const recentPhotos = await db.collection('categories')
  .doc('nature')
  .collection('photos')
  .orderBy('createdAt', 'desc')
  .limit(10)
  .get();
```

## Indexes Required

### Main Photos Collection
```javascript
// Composite indexes
- category (Ascending) + createdAt (Descending)
- isFeatured (Ascending) + createdAt (Descending)
- tags (Arrays) + createdAt (Descending)
- photographer (Ascending) + createdAt (Descending)
```

### Category Subcollections
```javascript
// Single field indexes
- createdAt (Descending)
- isFeatured (Ascending)
- tags (Arrays)
- photographer (Ascending)
```

## Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Main photos collection
    match /photos/{photoId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    // Categories collection
    match /categories/{categoryId} {
      allow read: if true;
      allow write: if request.auth != null;
      
      // Category photos subcollection
      match /photos/{photoId} {
        allow read: if true;
        allow write: if request.auth != null;
      }
    }
  }
}
```

## Performance Considerations

### 1. Pagination
```javascript
// Use cursor-based pagination
const lastDoc = await db.collection('photos')
  .orderBy('createdAt')
  .limit(20)
  .get()
  .then(snapshot => snapshot.docs[snapshot.docs.length - 1]);

const nextPage = await db.collection('photos')
  .orderBy('createdAt')
  .startAfter(lastDoc)
  .limit(20)
  .get();
```

### 2. Caching
```javascript
// Cache category metadata
const categoryCache = new Map();
const getCategory = async (categoryId) => {
  if (categoryCache.has(categoryId)) {
    return categoryCache.get(categoryId);
  }
  
  const doc = await db.collection('categories').doc(categoryId).get();
  categoryCache.set(categoryId, doc.data());
  return doc.data();
};
```

### 3. Batch Operations
```javascript
// Batch write for multiple photos
const batch = db.batch();
photos.forEach(photo => {
  const docRef = db.collection('photos').doc();
  batch.set(docRef, photo);
});
await batch.commit();
```

## Migration Strategy

### Adding New Fields
1. Update both main collection and subcollections
2. Use batch operations for consistency
3. Consider background migration for existing data

### Changing Structure
1. Plan backward compatibility
2. Update both collections simultaneously
3. Test thoroughly before deployment

## Monitoring

### Key Metrics
- **Document count**: Track growth in both collections
- **Query performance**: Monitor slow queries
- **Read costs**: Optimize frequently accessed data
- **Write costs**: Batch operations when possible

### Alerts
- Unusual growth in document count
- High read/write costs
- Slow query performance
- Failed writes to either collection

This structure provides both flexibility and performance for a photo management system, allowing efficient querying at both global and category-specific levels.
