# 🌅 Dynamic Wallpaper System Guide

This guide explains how to use the dynamic wallpaper system that automatically fetches and organizes wallpapers based on time of day.

## 🕐 Time Periods

The system organizes wallpapers into 4 time periods:

| Period | Time | Name | Keywords |
|--------|------|------|----------|
| **1** | 6:00-12:00 | Morning | sunrise, morning light, dawn, early morning, golden hour morning |
| **2** | 12:00-18:00 | Afternoon | sunny day, bright afternoon, daylight, sunshine, clear sky |
| **3** | 18:00-22:00 | Evening | sunset, evening light, golden hour, dusk, twilight |
| **4** | 22:00-6:00 | Night | night sky, stars, moon, dark night, night city |

## 🚀 Usage

### Basic Commands

```bash
# Auto-detect current time period and download appropriate wallpapers
node dynamic-wallpaper.js

# Download wallpapers for specific time period
node dynamic-wallpaper.js 1  # Morning
node dynamic-wallpaper.js 2  # Afternoon  
node dynamic-wallpaper.js 3  # Evening
node dynamic-wallpaper.js 4  # Night
```

### Test Commands

```bash
# Test specific time period
node test-dynamic-wallpaper.js 1  # Test morning wallpapers

# Test all time periods
node test-dynamic-wallpaper.js
```

## 📁 Firebase Storage Structure

The system creates a dedicated folder structure in Firebase Storage:

```
dynamic-wallpapers/
├── 1/                    # Morning wallpapers (6:00-12:00)
│   ├── pexels_123.jpg
│   ├── pixabay_456.jpg
│   └── ...
├── 2/                    # Afternoon wallpapers (12:00-18:00)
│   ├── pexels_789.jpg
│   ├── pixabay_012.jpg
│   └── ...
├── 3/                    # Evening wallpapers (18:00-22:00)
│   ├── pexels_345.jpg
│   ├── pixabay_678.jpg
│   └── ...
├── 4/                    # Night wallpapers (22:00-6:00)
│   ├── pexels_901.jpg
│   ├── pixabay_234.jpg
│   └── ...
└── thumbnails/           # All thumbnails
    ├── pexels_123_thumb_small.jpg
    ├── pixabay_456_thumb_small.jpg
    └── ...
```

## 🗄️ Firestore Collections

The system creates Firestore documents with time period metadata:

```
dynamic-wallpapers/
├── 1/                    # Morning collection
│   └── wallpapers/
│       ├── [document_id]
│       │   ├── timePeriod: 1
│       │   ├── timePeriodName: "morning"
│       │   ├── keyword: "sunrise"
│       │   ├── source: "pexels"
│       │   └── ... (other metadata)
│       └── ...
├── 2/                    # Afternoon collection
│   └── wallpapers/
│       └── ...
├── 3/                    # Evening collection
│   └── wallpapers/
│       └── ...
└── 4/                    # Night collection
    └── wallpapers/
        └── ...
```

## 📱 Flutter Integration

### Model Structure

```dart
class DynamicWallpaper {
  final String id;
  final String title;
  final String description;
  final String photographer;
  final String photographerUrl;
  final int timePeriod;           // 1, 2, 3, 4
  final String timePeriodName;    // morning, afternoon, evening, night
  final String keyword;           // Search keyword used
  final String downloadUrl;
  final String thumbnailUrl;
  final String blurHash;
  final int width;
  final int height;
  final String source;            // pexels, pixabay
  final String color;
  final List<String> tags;
  final DateTime createdAt;
  
  DynamicWallpaper({
    required this.id,
    required this.title,
    required this.description,
    required this.photographer,
    required this.photographerUrl,
    required this.timePeriod,
    required this.timePeriodName,
    required this.keyword,
    required this.downloadUrl,
    required this.thumbnailUrl,
    required this.blurHash,
    required this.width,
    required this.height,
    required this.source,
    required this.color,
    required this.tags,
    required this.createdAt,
  });
  
  factory DynamicWallpaper.fromFirestore(DocumentSnapshot doc) {
    Map data = doc.data() as Map;
    return DynamicWallpaper(
      id: doc.id,
      title: data['title'] ?? '',
      description: data['description'] ?? '',
      photographer: data['photographer'] ?? '',
      photographerUrl: data['photographerUrl'] ?? '',
      timePeriod: data['timePeriod'] ?? 1,
      timePeriodName: data['timePeriodName'] ?? 'morning',
      keyword: data['keyword'] ?? '',
      downloadUrl: data['downloadUrl'] ?? '',
      thumbnailUrl: data['thumbnailUrl'] ?? '',
      blurHash: data['blurHash'] ?? '',
      width: data['width'] ?? 0,
      height: data['height'] ?? 0,
      source: data['source'] ?? '',
      color: data['color'] ?? '#FF6B6B',
      tags: List<String>.from(data['tags'] ?? []),
      createdAt: DateTime.parse(data['createdAt'] ?? DateTime.now().toIso8601String()),
    );
  }
}
```

### Service Class

```dart
class DynamicWallpaperService {
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;
  
  // Get wallpapers for current time period
  Future<List<DynamicWallpaper>> getCurrentTimeWallpapers() async {
    final hour = DateTime.now().hour;
    int timePeriod;
    
    if (hour >= 6 && hour < 12) timePeriod = 1;      // Morning
    else if (hour >= 12 && hour < 18) timePeriod = 2; // Afternoon
    else if (hour >= 18 && hour < 22) timePeriod = 3; // Evening
    else timePeriod = 4;                              // Night
    
    return getWallpapersForTimePeriod(timePeriod);
  }
  
  // Get wallpapers for specific time period
  Future<List<DynamicWallpaper>> getWallpapersForTimePeriod(int timePeriod) async {
    final snapshot = await _firestore
        .collection('dynamic-wallpapers')
        .doc(timePeriod.toString())
        .collection('wallpapers')
        .orderBy('createdAt', descending: true)
        .limit(50)
        .get();
    
    return snapshot.docs
        .map((doc) => DynamicWallpaper.fromFirestore(doc))
        .toList();
  }
  
  // Get all time periods
  Future<Map<int, List<DynamicWallpaper>>> getAllTimePeriods() async {
    Map<int, List<DynamicWallpaper>> result = {};
    
    for (int period = 1; period <= 4; period++) {
      result[period] = await getWallpapersForTimePeriod(period);
    }
    
    return result;
  }
}
```

## 🎯 Features

### ✅ **Smart Time Detection**
- Automatically detects current time period
- Downloads appropriate wallpapers for the time of day

### ✅ **Multi-Source Support**
- Downloads from both Pexels and Pixabay
- Uses different keywords for each time period
- Combines results for maximum variety

### ✅ **Organized Storage**
- Dedicated folders for each time period (1, 2, 3, 4)
- Separate thumbnail storage
- Firestore collections with time period metadata

### ✅ **Rich Metadata**
- Time period information
- Search keywords used
- Photographer details
- Image dimensions and colors
- Source information (Pexels/Pixabay)

### ✅ **Duplicate Prevention**
- Tracks processed images across all time periods
- Prevents re-downloading the same images
- Works with existing duplicate tracking system

## 🔧 Configuration

### Environment Variables

```env
# Same as regular script
PEXELS_API_KEY=your_pexels_key
PIXABAY_API_KEY=your_pixabay_key
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_client_email
FIREBASE_STORAGE_BUCKET=your_storage_bucket

# Dynamic wallpaper specific
MAX_IMAGES_PER_SOURCE=20  # Images per source per time period
```

### Customizing Keywords

Edit the `timePeriods` object in `dynamic-wallpaper.js`:

```javascript
this.timePeriods = {
  1: {
    name: 'morning',
    keywords: ['sunrise', 'morning light', 'dawn', 'early morning', 'golden hour morning'],
    description: 'Beautiful morning and sunrise wallpapers'
  },
  // ... customize other periods
};
```

## 🚀 Best Practices

### 1. **Regular Updates**
```bash
# Run daily to get fresh wallpapers
node dynamic-wallpaper.js  # Auto-detect current time
```

### 2. **Build Complete Collection**
```bash
# Download for all time periods
node test-dynamic-wallpaper.js
```

### 3. **Scheduled Downloads**
Set up a cron job to run every 6 hours:
```bash
# Every 6 hours
0 */6 * * * cd /path/to/project && node dynamic-wallpaper.js
```

### 4. **Monitor Storage**
- Check Firebase Storage usage regularly
- Clean up old thumbnails if needed
- Monitor Firestore document counts

## 🎨 Benefits

1. **Automatic Organization**: Wallpapers are automatically sorted by time of day
2. **Rich Variety**: Multiple keywords and sources for each time period
3. **Easy Integration**: Simple Flutter service to fetch appropriate wallpapers
4. **Scalable**: Can easily add more time periods or customize keywords
5. **Efficient**: Uses existing duplicate prevention and rate limiting

## 🔍 Troubleshooting

### Common Issues

1. **No images downloaded**: Check API keys and rate limits
2. **Firebase errors**: Verify Firebase configuration
3. **Wrong time period**: Check system time and timezone
4. **Storage full**: Monitor Firebase Storage usage

### Debug Mode

```bash
# Run with debug logging
DEBUG=* node dynamic-wallpaper.js 1
```

This dynamic wallpaper system provides a complete solution for time-based wallpaper management with automatic organization and rich metadata! 🌅✨
