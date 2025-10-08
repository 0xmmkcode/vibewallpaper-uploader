# VibeWallpaper API Logging Setup

## 🎯 **What's Been Added**

Comprehensive logging system with **Winston** and **Chalk** for beautiful, colorized logs:

### **✅ Features:**
- 🎨 **Colorized Console Output** with Chalk
- 📁 **File Logging** (error.log, combined.log)
- 🔐 **Authentication Logging** (login, logout, token verification)
- 📱 **API Action Logging** (all endpoints with user context)
- 🚀 **System Logging** (server start, health checks, errors)
- 📊 **Structured Logging** with metadata

## 🎨 **Log Colors**

- 🔴 **ERROR**: Red text
- 🟡 **WARN**: Yellow text  
- 🔵 **INFO**: Blue text
- ⚫ **DEBUG**: Gray text

## 📝 **Log Categories**

### **1. Authentication Logs**
```javascript
🔐 User login - { userId, email, name }
🚪 User logout - { userId, email }
✅ Token verified - { userId, email }
⏰ Token expired - { token }
❌ Invalid token - { error }
```

### **2. Wallpaper Operations**
```javascript
📱 Get wallpapers - { params, userId }
🔍 Get wallpaper by ID - { wallpaperId, userId }
🔎 Search wallpapers - { query, params, userId }
⭐ Get featured wallpapers - { params, userId }
⬇️ Download wallpapers - { category, keyword, maxImages, source, userId }
✅ Wallpapers download successful - { results, userId }
❌ Wallpapers download failed - { error, data, userId }
```

### **3. Dynamic Wallpaper Operations**
```javascript
⏰ Get dynamic wallpapers - { timePeriod, timePeriodName, params, userId }
⬇️ Download dynamic wallpapers - { timePeriod, timePeriodName, maxImages, source, userId }
✅ Dynamic wallpapers download successful - { timePeriod, results, userId }
❌ Dynamic wallpapers download failed - { timePeriod, error, data, userId }
ℹ️ Get time period info - { userId }
```

### **4. Category Operations**
```javascript
📂 Get categories - { userId }
🔍 Get category by ID - { categoryId, userId }
➕ Create category - { name, description, userId }
✅ Category created successfully - { categoryId, name, userId }
❌ Category creation failed - { error, data, userId }
✏️ Update category - { categoryId, updates, userId }
✅ Category updated successfully - { categoryId, name, userId }
❌ Category update failed - { categoryId, error, data, userId }
📊 Get category stats - { userId }
🖼️ Get category wallpapers - { categoryId, params, userId }
```

### **5. System Operations**
```javascript
🚀 Server started - { port }
🏥 Health check - { userId }
📥 Request started - { method, url, userAgent, ip, userId }
📤 Request completed - { method, url, statusCode, duration, userId }
💥 API Error - { error, method, url, userId }
```

## 📁 **Log Files**

### **Console Output** (Colorized)
- Real-time colored logs in terminal
- Emojis for easy identification
- User context for all actions

### **File Output** (JSON)
- `logs/error.log` - Error logs only
- `logs/combined.log` - All logs
- Structured JSON format for analysis

## 🔧 **Configuration**

### **Environment Variables**
```env
LOG_LEVEL=info  # debug, info, warn, error
NODE_ENV=development  # development, production
```

### **Log Levels**
- `debug`: Detailed debugging information
- `info`: General information (default)
- `warn`: Warning messages
- `error`: Error messages only

## 🚀 **Usage Examples**

### **Start API Server**
```bash
npm run api
```

**Console Output:**
```
2025-10-08 17:45:23 [INFO] 🚀 Server started
2025-10-08 17:45:23 [INFO] 🚀 VibeWallpaper API Server running on port 3000
```

### **User Login**
```bash
# User signs in via React app
```

**Console Output:**
```
2025-10-08 17:46:15 [INFO] 🔐 User login
{
  "action": "LOGIN",
  "userId": "abc123",
  "email": "user@example.com",
  "name": "John Doe",
  "timestamp": "2025-10-08T17:46:15.000Z"
}
```

### **Download Wallpapers**
```bash
# User downloads wallpapers via React app
```

**Console Output:**
```
2025-10-08 17:47:30 [INFO] ⬇️ Download wallpapers
{
  "action": "DOWNLOAD_WALLPAPERS",
  "category": "nature",
  "keyword": "mountain landscape",
  "maxImages": 20,
  "source": "both",
  "userId": "abc123",
  "userEmail": "user@example.com",
  "timestamp": "2025-10-08T17:47:30.000Z"
}

2025-10-08 17:47:45 [INFO] ✅ Wallpapers download successful
{
  "action": "DOWNLOAD_WALLPAPERS_SUCCESS",
  "results": {
    "total": 20,
    "successful": 18,
    "failed": 2,
    "skipped": 0
  },
  "userId": "abc123",
  "timestamp": "2025-10-08T17:47:45.000Z"
}
```

### **API Request**
```bash
curl http://localhost:3000/api/v1/wallpapers
```

**Console Output:**
```
2025-10-08 17:48:00 [DEBUG] 📥 Request started
{
  "action": "REQUEST_START",
  "method": "GET",
  "url": "/api/v1/wallpapers",
  "userAgent": "curl/7.68.0",
  "ip": "::1",
  "userId": null,
  "timestamp": "2025-10-08T17:48:00.000Z"
}

2025-10-08 17:48:00 [INFO] 📱 Get wallpapers
{
  "action": "GET_WALLPAPERS",
  "params": {},
  "userId": null,
  "timestamp": "2025-10-08T17:48:00.000Z"
}

2025-10-08 17:48:01 [DEBUG] 📤 Request completed
{
  "action": "REQUEST_END",
  "method": "GET",
  "url": "/api/v1/wallpapers",
  "statusCode": 200,
  "duration": "1250ms",
  "userId": null,
  "timestamp": "2025-10-08T17:48:01.000Z"
}
```

## 📊 **Log Analysis**

### **Search Logs**
```bash
# Find all download operations
grep "DOWNLOAD_WALLPAPERS" logs/combined.log

# Find errors for specific user
grep "userId.*abc123" logs/error.log

# Find authentication issues
grep "INVALID_TOKEN\|TOKEN_EXPIRED" logs/combined.log
```

### **Monitor Real-time**
```bash
# Watch logs in real-time
tail -f logs/combined.log

# Watch only errors
tail -f logs/error.log
```

## 🔍 **Debugging**

### **Enable Debug Mode**
```env
LOG_LEVEL=debug
```

### **Common Debug Scenarios**
1. **Authentication Issues**: Check token verification logs
2. **Download Failures**: Check download error logs with stack traces
3. **Performance Issues**: Check request duration logs
4. **User Activity**: Filter logs by userId

## 🎯 **Benefits**

### **For Development:**
- ✅ **Real-time feedback** with colored console output
- ✅ **Easy debugging** with structured logs
- ✅ **User context** for all operations
- ✅ **Performance monitoring** with request durations

### **For Production:**
- ✅ **Error tracking** with file logs
- ✅ **User activity monitoring**
- ✅ **Security auditing** with authentication logs
- ✅ **Performance analysis** with request metrics

### **For Support:**
- ✅ **User-specific logs** for troubleshooting
- ✅ **Action tracking** for issue reproduction
- ✅ **Error details** with stack traces
- ✅ **Timeline reconstruction** with timestamps

## 🚀 **Next Steps**

1. **Start the API server** to see logs in action
2. **Test the React app** to see user action logs
3. **Monitor the log files** for production insights
4. **Set up log rotation** for production deployment

The logging system provides complete visibility into your API operations with beautiful, colorized output and structured data for analysis! 🎉
