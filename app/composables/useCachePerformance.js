/**
 * Cache Performance Monitor
 * Tracks cache hit rates, load times, and storage usage
 */

class CachePerformanceMonitor {
  constructor() {
    this.metrics = {
      buyerCards: {
        hits: 0,
        misses: 0,
        loadTimes: []
      },
      messages: {
        hits: 0,
        misses: 0,
        incrementalFetches: 0,
        fullFetches: 0,
        loadTimes: []
      },
      storage: {
        reads: 0,
        writes: 0,
        errors: 0
      }
    }
    
    this.startTime = Date.now()
  }

  // Record cache hit
  recordHit(type, loadTime = 0) {
    if (this.metrics[type]) {
      this.metrics[type].hits++
      if (loadTime > 0) {
        this.metrics[type].loadTimes.push(loadTime)
      }
    }
  }

  // Record cache miss
  recordMiss(type, loadTime = 0) {
    if (this.metrics[type]) {
      this.metrics[type].misses++
      if (loadTime > 0) {
        this.metrics[type].loadTimes.push(loadTime)
      }
    }
  }

  // Record incremental vs full fetch
  recordFetchType(type, isIncremental = false) {
    if (this.metrics[type]) {
      if (isIncremental) {
        this.metrics[type].incrementalFetches++
      } else {
        this.metrics[type].fullFetches++
      }
    }
  }

  // Record storage operation
  recordStorageOp(operation, success = true) {
    this.metrics.storage[operation]++
    if (!success) {
      this.metrics.storage.errors++
    }
  }

  // Get hit rate percentage
  getHitRate(type) {
    const metrics = this.metrics[type]
    if (!metrics) return 0
    
    const total = metrics.hits + metrics.misses
    return total > 0 ? (metrics.hits / total * 100).toFixed(1) : 0
  }

  // Get average load time
  getAverageLoadTime(type) {
    const metrics = this.metrics[type]
    if (!metrics || !metrics.loadTimes.length) return 0
    
    const sum = metrics.loadTimes.reduce((a, b) => a + b, 0)
    return (sum / metrics.loadTimes.length).toFixed(2)
  }

  // Get performance report
  getReport() {
    const sessionDuration = Date.now() - this.startTime
    
    return {
      sessionDuration: Math.round(sessionDuration / 1000), // seconds
      buyerCards: {
        hitRate: this.getHitRate('buyerCards'),
        averageLoadTime: this.getAverageLoadTime('buyerCards'),
        totalRequests: this.metrics.buyerCards.hits + this.metrics.buyerCards.misses,
        ...this.metrics.buyerCards
      },
      messages: {
        hitRate: this.getHitRate('messages'),
        averageLoadTime: this.getAverageLoadTime('messages'),
        totalRequests: this.metrics.messages.hits + this.metrics.messages.misses,
        incrementalRatio: this.metrics.messages.incrementalFetches / Math.max(this.metrics.messages.fullFetches, 1),
        ...this.metrics.messages
      },
      storage: {
        errorRate: this.metrics.storage.errors / Math.max(this.metrics.storage.reads + this.metrics.storage.writes, 1) * 100,
        ...this.metrics.storage
      }
    }
  }

  // Reset metrics
  reset() {
    this.metrics = {
      buyerCards: { hits: 0, misses: 0, loadTimes: [] },
      messages: { hits: 0, misses: 0, incrementalFetches: 0, fullFetches: 0, loadTimes: [] },
      storage: { reads: 0, writes: 0, errors: 0 }
    }
    this.startTime = Date.now()
  }

  // Log performance summary
  logSummary() {
    const report = this.getReport()
    
    console.group('📊 Cache Performance Report')
    console.log(`Session Duration: ${report.sessionDuration}s`)
    console.log(`Buyer Cards: ${report.buyerCards.hitRate}% hit rate (${report.buyerCards.totalRequests} requests)`)
    console.log(`Messages: ${report.messages.hitRate}% hit rate (${report.messages.totalRequests} requests)`)
    console.log(`Incremental Fetches: ${report.messages.incrementalFetches} vs Full: ${report.messages.fullFetches}`)
    console.log(`Storage Error Rate: ${report.storage.errorRate.toFixed(1)}%`)
    console.groupEnd()
    
    return report
  }
}

// Global performance monitor instance
export const cachePerformanceMonitor = new CachePerformanceMonitor()

// Auto-log summary every 5 minutes in development (client-side only)
let performanceInterval = null

export const initPerformanceMonitoring = () => {
  if (process.dev && process.client && !performanceInterval) {
    performanceInterval = setInterval(() => {
      cachePerformanceMonitor.logSummary()
    }, 5 * 60 * 1000)
    
    console.log('📊 Cache performance monitoring started')
  }
}

export const stopPerformanceMonitoring = () => {
  if (performanceInterval) {
    clearInterval(performanceInterval)
    performanceInterval = null
    console.log('📊 Cache performance monitoring stopped')
  }
}

export default cachePerformanceMonitor
