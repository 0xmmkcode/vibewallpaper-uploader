class RateLimiter {
  constructor(requestsPerHour, requestsPerMinute = null) {
    this.requestsPerHour = requestsPerHour;
    this.requestsPerMinute = requestsPerMinute || Math.floor(requestsPerHour / 60);
    this.requests = [];
    this.minuteRequests = [];
  }

  /**
   * Check if we can make a request now
   * @returns {boolean} True if request is allowed
   */
  canMakeRequest() {
    const now = Date.now();
    const oneHourAgo = now - (60 * 60 * 1000);
    const oneMinuteAgo = now - (60 * 1000);

    // Clean old requests
    this.requests = this.requests.filter(time => time > oneHourAgo);
    this.minuteRequests = this.minuteRequests.filter(time => time > oneMinuteAgo);

    // Check hourly limit
    if (this.requests.length >= this.requestsPerHour) {
      return false;
    }

    // Check minute limit
    if (this.minuteRequests.length >= this.requestsPerMinute) {
      return false;
    }

    return true;
  }

  /**
   * Record a request
   */
  recordRequest() {
    const now = Date.now();
    this.requests.push(now);
    this.minuteRequests.push(now);
  }

  /**
   * Get time until next request is allowed
   * @returns {number} Milliseconds until next request
   */
  getTimeUntilNextRequest() {
    if (this.canMakeRequest()) {
      return 0;
    }

    const now = Date.now();
    const oneMinuteAgo = now - (60 * 1000);
    
    // If we're limited by minute rate, wait until oldest minute request expires
    if (this.minuteRequests.length >= this.requestsPerMinute) {
      const oldestMinuteRequest = Math.min(...this.minuteRequests);
      return (oldestMinuteRequest + 60000) - now;
    }

    // If we're limited by hour rate, wait until oldest hour request expires
    if (this.requests.length >= this.requestsPerHour) {
      const oldestHourRequest = Math.min(...this.requests);
      return (oldestHourRequest + 3600000) - now;
    }

    return 0;
  }

  /**
   * Wait for the next available slot
   * @returns {Promise<void>}
   */
  async waitForNextSlot() {
    const waitTime = this.getTimeUntilNextRequest();
    if (waitTime > 0) {
      console.log(`⏳ Rate limit reached. Waiting ${Math.ceil(waitTime / 1000)} seconds...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }

  /**
   * Make a request with rate limiting
   * @param {Function} requestFunction - Function that makes the actual request
   * @returns {Promise<any>} Request result
   */
  async makeRequest(requestFunction) {
    await this.waitForNextSlot();
    this.recordRequest();
    return await requestFunction();
  }

  /**
   * Get current usage statistics
   * @returns {Object} Usage stats
   */
  getStats() {
    const now = Date.now();
    const oneHourAgo = now - (60 * 60 * 1000);
    const oneMinuteAgo = now - (60 * 1000);

    const recentRequests = this.requests.filter(time => time > oneHourAgo);
    const recentMinuteRequests = this.minuteRequests.filter(time => time > oneMinuteAgo);

    return {
      hourly: {
        used: recentRequests.length,
        limit: this.requestsPerHour,
        remaining: this.requestsPerHour - recentRequests.length
      },
      minute: {
        used: recentMinuteRequests.length,
        limit: this.requestsPerMinute,
        remaining: this.requestsPerMinute - recentMinuteRequests.length
      }
    };
  }

  /**
   * Reset the rate limiter
   */
  reset() {
    this.requests = [];
    this.minuteRequests = [];
  }
}

module.exports = RateLimiter;
