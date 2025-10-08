# Firebase Cloud Functions Deployment Guide

This guide will help you deploy the Cloud Functions that automatically assign colors to new categories.

## 🚀 Quick Deployment

### 1. Install Firebase CLI
```bash
npm install -g firebase-tools
```

### 2. Login to Firebase
```bash
firebase login
```

### 3. Initialize Firebase in your project
```bash
firebase init functions
```
- Select your existing Firebase project
- Choose JavaScript as the language
- Install dependencies when prompted

### 4. Install Dependencies
```bash
cd firebase-functions
npm install
```

### 5. Deploy the Functions
```bash
firebase deploy --only functions
```

## 📋 What the Functions Do

### 🎨 `assignColorToNewCategory`
- **Trigger**: When a new document is created in `categories` collection
- **Action**: Automatically assigns a random non-existing color to the new category
- **Features**:
  - Checks if category already has a color (skips if it does)
  - Gets all existing colors to avoid duplicates
  - Assigns a random color from the curated palette
  - Adds metadata about when and how the color was assigned

### 🔄 `ensureCategoryHasColor`
- **Trigger**: When a category document is updated
- **Action**: Ensures the category still has a color (reassigns if removed)
- **Features**:
  - Only processes if color field was changed
  - Reassigns color if it was removed
  - Maintains color consistency

### 🛠️ `assignColorsToExistingCategories` (HTTP Function)
- **Trigger**: Manual HTTP request
- **Action**: Assigns colors to existing categories that don't have colors
- **Usage**: `POST` request to the function URL
- **Features**:
  - Processes all categories without colors
  - Avoids duplicate colors in the same batch
  - Returns detailed results

### 📊 `getColorStatistics` (HTTP Function)
- **Trigger**: Manual HTTP request
- **Action**: Returns statistics about color usage
- **Usage**: `GET` request to the function URL
- **Features**:
  - Shows total categories
  - Shows categories with/without colors
  - Shows color usage statistics
  - Shows available vs used colors

## 🎨 Color Palette

The functions use a curated palette of 80 beautiful colors:
- Coral Red: `#FF6B6B`
- Turquoise: `#4ECDC4`
- Sky Blue: `#45B7D1`
- Mint Green: `#96CEB4`
- Soft Yellow: `#FFEAA7`
- And 75 more beautiful colors...

## 📱 Flutter Integration

After deploying, your Flutter app will automatically receive categories with colors:

```dart
class Category {
  final String id;
  final String name;
  final String description;
  final int photoCount;
  final List<Photo> photos;
  final String color; // ← Automatically assigned by Cloud Function
  
  Category({
    required this.id,
    required this.name,
    required this.description,
    required this.photoCount,
    required this.photos,
    required this.color,
  });
  
  factory Category.fromFirestore(DocumentSnapshot doc) {
    Map data = doc.data() as Map;
    return Category(
      id: doc.id,
      name: data['name'] ?? '',
      description: data['description'] ?? '',
      photoCount: data['photoCount'] ?? 0,
      photos: (data['photos'] as List?)?.map((p) => Photo.fromMap(p)).toList() ?? [],
      color: data['color'] ?? '#FF6B6B', // Default color if none assigned
    );
  }
}
```

## 🔧 Testing the Functions

### Test New Category Creation
```javascript
// In your app, create a new category
const newCategory = {
  name: "Test Category",
  description: "A test category",
  photoCount: 0,
  photos: []
};

// The function will automatically add a color field
await db.collection('categories').add(newCategory);
```

### Test Manual Color Assignment
```bash
# Get the function URL from Firebase Console
curl -X POST https://your-region-your-project.cloudfunctions.net/assignColorsToExistingCategories
```

### Test Color Statistics
```bash
curl https://your-region-your-project.cloudfunctions.net/getColorStatistics
```

## 📊 Monitoring

You can monitor the functions in the Firebase Console:
1. Go to Firebase Console → Functions
2. View logs, metrics, and performance
3. Check for any errors or issues

## 🛠️ Local Development

### Run Functions Locally
```bash
firebase emulators:start --only functions
```

### Test Locally
```bash
# Test the HTTP functions locally
curl http://localhost:5001/your-project/us-central1/assignColorsToExistingCategories
```

## 🔒 Security Rules

Make sure your Firestore rules allow the functions to read/write categories:

```javascript
// firestore.rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow functions to read/write categories
    match /categories/{categoryId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## 🎉 Benefits

1. **Automatic**: No manual intervention needed
2. **Unique Colors**: Ensures no duplicate colors
3. **Consistent**: All new categories get colors
4. **Scalable**: Works with any number of categories
5. **Reliable**: Cloud Functions are highly available
6. **Trackable**: Logs all color assignments

## 🚨 Important Notes

- Functions run in the `us-central1` region by default
- Each function execution has a timeout limit
- Functions are billed based on execution time and memory usage
- The color palette has 80 colors - if you have more than 80 categories, colors will start repeating
