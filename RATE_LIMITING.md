# Rate Limiting Guide

This document explains the rate limiting system implemented to prevent API blocking and ensure reliable operation.

## Overview

The script includes a comprehensive rate limiting system that:
- Prevents hitting Pexels API rate limits
- Automatically handles rate limit exceeded responses
- Provides detailed logging of rate limit usage
- Implements smart retry logic

## Rate Limits

### Pexels API Limits
- **Free Tier**: 200 requests per hour
- **Recommended**: 3 requests per minute (for safety)

### Implementation
The rate limiter tracks:
- **Hourly requests**: Total requests in the last 60 minutes
- **Minute requests**: Total requests in the last 60 seconds

## How It Works

### 1. Request Tracking
```javascript
// Each API call is tracked
this.rateLimiter.recordRequest();
```

### 2. Pre-Request Check
```javascript
// Before making a request, check if allowed
if (!this.rateLimiter.canMakeRequest()) {
  await this.rateLimiter.waitForNextSlot();
}
```

### 3. Automatic Retry
```javascript
// If rate limited, wait and retry
if (error.response?.status === 429) {
  await this.rateLimiter.waitForNextSlot();
  return this.searchPhotos(query, perPage, page);
}
```

## Rate Limiter Features

### Smart Waiting
- Calculates exact wait time until next request is allowed
- Waits for the minimum time needed (not maximum)
- Provides user feedback during waiting

### Statistics Tracking
```javascript
const stats = rateLimiter.getStats();
console.log(`Rate limit: ${stats.hourly.remaining}/${stats.hourly.limit} hourly`);
```

### Automatic Cleanup
- Removes old request timestamps automatically
- Prevents memory leaks from long-running processes
- Maintains accurate counts

## Configuration

### Default Settings
```javascript
// 200 requests per hour, 3 per minute
this.rateLimiter = new RateLimiter(200, 3);
```

### Custom Configuration
You can modify the rate limits in `services/pexelsService.js`:

```javascript
// More conservative (safer)
this.rateLimiter = new RateLimiter(150, 2);

// More aggressive (faster, riskier)
this.rateLimiter = new RateLimiter(200, 5);
```

## Monitoring

### Real-time Stats
The script shows rate limit usage during execution:

```
🔍 Searching Pexels for: "mountain landscape" (page 1)
📊 Rate limit: 195/200 hourly, 2/3 minute
📥 Downloading: pexels_12345.jpg
✅ Downloaded Pexels image: pexels_12345.jpg
```

### Final Summary
```
📊 Final rate limit usage: 10/200 hourly, 0/3 minute
```

## Error Handling

### Rate Limit Exceeded (429)
- Automatically detected and handled
- Waits for appropriate time before retry
- Logs warning message to user

### Network Errors
- Retries with exponential backoff
- Distinguishes between rate limits and other errors
- Provides clear error messages

## Best Practices

### 1. Conservative Limits
- Use 3 requests per minute (default)
- Leave buffer for unexpected requests
- Monitor usage patterns

### 2. Batch Processing
- Process images in smaller batches
- Spread requests over time
- Use the built-in rate limiting

### 3. Monitoring
- Watch the rate limit statistics
- Adjust limits based on usage
- Consider upgrading API tier for higher limits

## Troubleshooting

### "Rate limit exceeded" Messages
- **Normal**: Script automatically handles this
- **Frequent**: Consider reducing requests per minute
- **Persistent**: Check if other applications are using the same API key

### Long Wait Times
- **Expected**: When approaching hourly limit
- **Unexpected**: Check for stuck processes
- **Solution**: Reset rate limiter or restart script

### API Key Blocked
- **Cause**: Exceeded rate limits too frequently
- **Prevention**: Use conservative rate limits
- **Solution**: Wait for reset or contact Pexels support

## Advanced Usage

### Custom Rate Limiter
```javascript
const customLimiter = new RateLimiter(100, 2); // 100/hour, 2/minute
```

### Manual Rate Limit Check
```javascript
if (pexelsService.rateLimiter.canMakeRequest()) {
  // Safe to make request
} else {
  const waitTime = pexelsService.rateLimiter.getTimeUntilNextRequest();
  console.log(`Wait ${waitTime}ms before next request`);
}
```

### Reset Rate Limiter
```javascript
pexelsService.resetRateLimit(); // Clear all request history
```

## API Tier Upgrades

### Pexels Pro
- **Higher limits**: 10,000 requests per hour
- **Faster processing**: No need for aggressive rate limiting
- **Priority support**: Better error handling

### Upgrading Configuration
```javascript
// For Pexels Pro (10,000 requests/hour)
this.rateLimiter = new RateLimiter(10000, 100);
```

## Monitoring Script

Create a simple monitoring script:

```javascript
const PexelsService = require('./services/pexelsService');

const pexels = new PexelsService(process.env.PEXELS_API_KEY);

// Check current usage
const stats = pexels.getRateLimitStats();
console.log('Current usage:', stats);

// Reset if needed
if (stats.hourly.used > 180) {
  console.log('High usage detected. Consider waiting.');
}
```

## Conclusion

The rate limiting system ensures:
- ✅ No API blocking
- ✅ Reliable operation
- ✅ Clear feedback
- ✅ Automatic recovery
- ✅ Efficient resource usage

This system allows you to run the script continuously without worrying about hitting rate limits or getting blocked by the Pexels API.
