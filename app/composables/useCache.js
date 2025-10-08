/**
 * Enhanced caching system for buyer cards and messages with persistent browser storage
 */
import { ref, reactive } from 'vue'
import { cachePerformanceMonitor } from './useCachePerformance.js'

// Storage keys
const STORAGE_KEYS = {
  BUYER_CACHE: 'fb_buyer_cache',
  MESSAGE_CACHE: 'fb_message_cache',
  CONVERSATION_METADATA: 'fb_conversation_metadata',
  CACHE_VERSION: 'fb_cache_version'
}

// Current cache version (increment when structure changes)
const CACHE_VERSION = '1.2.0'

// Initialize cache stores with persistent storage
const initializeCache = (storageKey, useSessionStorage = false) => {
  // Only access storage on client side
  if (!process.client) {
    return new Map()
  }
  
  const storage = useSessionStorage ? sessionStorage : localStorage
  
  try {
    // Check cache version compatibility
    const storedVersion = storage.getItem(STORAGE_KEYS.CACHE_VERSION)
    if (storedVersion !== CACHE_VERSION) {
      console.log(`🔄 Cache version mismatch (${storedVersion} -> ${CACHE_VERSION}), clearing storage`)
      storage.clear()
      storage.setItem(STORAGE_KEYS.CACHE_VERSION, CACHE_VERSION)
    }
    
    const stored = storage.getItem(storageKey)
    cachePerformanceMonitor.recordStorageOp('reads', !!stored)
    
    if (stored) {
      const parsed = JSON.parse(stored)
      console.log(`💾 Restored ${Object.keys(parsed).length} items from ${storageKey}`)
      return new Map(Object.entries(parsed))
    }
  } catch (error) {
    console.warn(`⚠️ Error restoring cache from ${storageKey}:`, error)
    cachePerformanceMonitor.recordStorageOp('reads', false)
    // Clear corrupted cache
    try {
      storage.removeItem(storageKey)
    } catch (removeError) {
      // Ignore storage access errors during SSR
    }
  }
  
  return new Map()
}

// Cache stores with persistent storage
const buyerCache = ref(initializeCache(STORAGE_KEYS.BUYER_CACHE))
const messageCache = ref(initializeCache(STORAGE_KEYS.MESSAGE_CACHE))
const conversationMetadataCache = ref(initializeCache(STORAGE_KEYS.CONVERSATION_METADATA))

// Cache configuration
const CACHE_CONFIG = {
  BUYER_CARD_EXPIRE_TIME: 60 * 60 * 1000, // 15 minutes (longer for persistent storage)
  MESSAGE_CACHE_EXPIRE_TIME: 60 * 60 * 1000, // 10 minutes (longer for persistent storage)
  CONVERSATION_METADATA_EXPIRE_TIME: 60 * 60 * 1000, // 30 minutes
  MAX_BUYER_CACHE_SIZE: 200, // Increased for browser storage
  MAX_MESSAGE_CACHE_SIZE: 100, // Increased for browser storage
  PERSIST_TO_STORAGE: true,
  USE_SESSION_STORAGE: false // Use localStorage for persistence across browser sessions
}

export const useCache = () => {
  
  // Utility functions
  const isExpired = (timestamp, expireTime) => {
    return (Date.now() - timestamp) > expireTime
  }

  // Persist cache to browser storage
  const persistCache = (cacheMap, storageKey) => {
    if (!CACHE_CONFIG.PERSIST_TO_STORAGE || !process.client) return
    
    try {
      const storage = CACHE_CONFIG.USE_SESSION_STORAGE ? sessionStorage : localStorage
      const cacheObject = Object.fromEntries(cacheMap.value.entries())
      storage.setItem(storageKey, JSON.stringify(cacheObject))
      cachePerformanceMonitor.recordStorageOp('writes', true)
    } catch (error) {
      // Handle storage quota exceeded or other storage errors
      console.warn(`⚠️ Failed to persist cache ${storageKey}:`, error)
      cachePerformanceMonitor.recordStorageOp('writes', false)
      
      if (error.name === 'QuotaExceededError') {
        // Try to free up space by removing expired entries
        cleanupExpiredEntries(cacheMap, CACHE_CONFIG.BUYER_CARD_EXPIRE_TIME)
        try {
          const cacheObject = Object.fromEntries(cacheMap.value.entries())
          storage.setItem(storageKey, JSON.stringify(cacheObject))
          cachePerformanceMonitor.recordStorageOp('writes', true)
          console.log(`✅ Cache persisted after cleanup`)
        } catch (retryError) {
          console.error(`❌ Failed to persist cache even after cleanup:`, retryError)
          cachePerformanceMonitor.recordStorageOp('writes', false)
        }
      }
    }
  }

  // Get storage size information
  const getStorageInfo = () => {
    if (!process.client) {
      return { totalSize: 0, itemCount: 0, approximateMB: '0.00' }
    }
    
    try {
      const storage = CACHE_CONFIG.USE_SESSION_STORAGE ? sessionStorage : localStorage
      let totalSize = 0
      let itemCount = 0
      
      for (let key in storage) {
        if (storage.hasOwnProperty(key)) {
          totalSize += storage[key].length + key.length
          itemCount++
        }
      }
      
      return {
        totalSize,
        itemCount,
        approximateMB: (totalSize / 1024 / 1024).toFixed(2)
      }
    } catch (error) {
      console.warn('⚠️ Error getting storage info:', error)
      return { totalSize: 0, itemCount: 0, approximateMB: '0.00' }
    }
  }

  const cleanupExpiredEntries = (cache, expireTime) => {
    const now = Date.now()
    const keysToDelete = []
    
    cache.value.forEach((entry, key) => {
      if (isExpired(entry.timestamp || entry.lastFetchTime, expireTime)) {
        keysToDelete.push(key)
      }
    })
    
    keysToDelete.forEach(key => cache.value.delete(key))
    return keysToDelete.length
  }

  const limitCacheSize = (cache, maxSize) => {
    if (cache.value.size <= maxSize) return 0
    
    // Convert to array and sort by timestamp (oldest first)
    const entries = Array.from(cache.value.entries()).sort((a, b) => {
      const timestampA = a[1].timestamp || a[1].lastFetchTime || 0
      const timestampB = b[1].timestamp || b[1].lastFetchTime || 0
      return timestampA - timestampB
    })
    
    // Remove oldest entries
    const toRemove = entries.slice(0, cache.value.size - maxSize)
    toRemove.forEach(([key]) => cache.value.delete(key))
    
    return toRemove.length
  }

  // Buyer card caching
  const getBuyerCard = (buyerId) => {
    const startTime = performance.now()
    const cached = buyerCache.value.get(buyerId)
    
    if (!cached) {
      cachePerformanceMonitor.recordMiss('buyerCards')
      return null
    }
    
    if (isExpired(cached.timestamp, CACHE_CONFIG.BUYER_CARD_EXPIRE_TIME)) {
      buyerCache.value.delete(buyerId)
      cachePerformanceMonitor.recordMiss('buyerCards')
      return null
    }
    
    const loadTime = performance.now() - startTime
    cachePerformanceMonitor.recordHit('buyerCards', loadTime)
    console.log(`💾 Using cached buyer card for ${buyerId}`)
    return cached.data
  }

  const setBuyerCard = (buyerId, buyerData) => {
    // Clean up expired entries periodically
    if (buyerCache.value.size % 10 === 0) {
      const cleaned = cleanupExpiredEntries(buyerCache, CACHE_CONFIG.BUYER_CARD_EXPIRE_TIME)
      if (cleaned > 0) {
        console.log(`🧹 Cleaned ${cleaned} expired buyer cache entries`)
      }
    }
    
    // Limit cache size
    const removed = limitCacheSize(buyerCache, CACHE_CONFIG.MAX_BUYER_CACHE_SIZE)
    if (removed > 0) {
      console.log(`🗑️ Removed ${removed} old buyer cache entries`)
    }
    
    buyerCache.value.set(buyerId, {
      data: JSON.parse(JSON.stringify(buyerData)), // Deep copy
      timestamp: Date.now()
    })
    
    // Persist to browser storage
    persistCache(buyerCache, STORAGE_KEYS.BUYER_CACHE)
    
    console.log(`💾 Cached buyer card for ${buyerId} (persisted: ${CACHE_CONFIG.PERSIST_TO_STORAGE})`)
  }

  // Message caching with incremental updates
  const getMessages = (conversationId) => {
    const startTime = performance.now()
    const cached = messageCache.value.get(conversationId)
    
    if (!cached) {
      cachePerformanceMonitor.recordMiss('messages')
      return null
    }
    
    if (isExpired(cached.lastFetchTime, CACHE_CONFIG.MESSAGE_CACHE_EXPIRE_TIME)) {
      console.log(`⏰ Message cache expired for ${conversationId}`)
      cachePerformanceMonitor.recordMiss('messages')
      return null
    }
    
    const loadTime = performance.now() - startTime
    cachePerformanceMonitor.recordHit('messages', loadTime)
    console.log(`💾 Using cached messages for ${conversationId} (${cached.messages.length} messages)`)
    return {
      messages: cached.messages,
      lastMessageTime: cached.lastMessageTime,
      fromCache: true
    }
  }

  const setMessages = (conversationId, messages, options = {}) => {
    // Clean up expired entries periodically
    if (messageCache.value.size % 5 === 0) {
      const cleaned = cleanupExpiredEntries(messageCache, CACHE_CONFIG.MESSAGE_CACHE_EXPIRE_TIME)
      if (cleaned > 0) {
        console.log(`🧹 Cleaned ${cleaned} expired message cache entries`)
      }
    }
    
    // Limit cache size
    const removed = limitCacheSize(messageCache, CACHE_CONFIG.MAX_MESSAGE_CACHE_SIZE)
    if (removed > 0) {
      console.log(`🗑️ Removed ${removed} old message cache entries`)
    }

    const lastMessageTime = messages.length > 0
      ? Math.max(...messages.map(msg => new Date(msg.created_time).getTime()))
      : Date.now()

    messageCache.value.set(conversationId, {
      messages: JSON.parse(JSON.stringify(messages)), // Deep copy
      lastFetchTime: Date.now(),
      lastMessageTime,
      messageCount: messages.length,
      ...options
    })
    
    // Persist to browser storage
    persistCache(messageCache, STORAGE_KEYS.MESSAGE_CACHE)
    
    console.log(`💾 Cached ${messages.length} messages for ${conversationId} (persisted: ${CACHE_CONFIG.PERSIST_TO_STORAGE})`)
  }

  const updateMessagesIncremental = (conversationId, newMessages) => {
    const cached = messageCache.value.get(conversationId)
    if (!cached) {
      console.warn(`⚠️ No cached messages found for incremental update: ${conversationId}`)
      return false
    }

    if (!newMessages || newMessages.length === 0) {
      console.log(`ℹ️ No new messages to add for ${conversationId}`)
      // Update the lastFetchTime even if no new messages
      cached.lastFetchTime = Date.now()
      return true
    }

    // Create set of existing message IDs for deduplication
    const existingIds = new Set(cached.messages.map(msg => msg.id))
    
    // Filter out duplicates
    const uniqueNewMessages = newMessages.filter(msg => !existingIds.has(msg.id))
    
    if (uniqueNewMessages.length === 0) {
      console.log(`ℹ️ No new unique messages for ${conversationId}`)
      cached.lastFetchTime = Date.now()
      return true
    }

    // Merge and sort messages
    const allMessages = [...cached.messages, ...uniqueNewMessages]
    allMessages.sort((a, b) => new Date(a.created_time) - new Date(b.created_time))

    // Update cache
    const lastMessageTime = Math.max(...allMessages.map(msg => new Date(msg.created_time).getTime()))
    
    cached.messages = allMessages
    cached.lastFetchTime = Date.now()
    cached.lastMessageTime = lastMessageTime
    cached.messageCount = allMessages.length

    // Persist to browser storage
    persistCache(messageCache, STORAGE_KEYS.MESSAGE_CACHE)

    console.log(`🔄 Added ${uniqueNewMessages.length} new messages to cache for ${conversationId} (total: ${allMessages.length})`)
    return true
  }

  // Conversation metadata caching (for tracking last update times)
  const getConversationMetadata = (conversationId) => {
    const cached = conversationMetadataCache.value.get(conversationId)
    if (!cached) return null
    
    if (isExpired(cached.timestamp, CACHE_CONFIG.CONVERSATION_METADATA_EXPIRE_TIME)) {
      conversationMetadataCache.value.delete(conversationId)
      return null
    }
    
    return cached.data
  }

  const setConversationMetadata = (conversationId, metadata) => {
    conversationMetadataCache.value.set(conversationId, {
      data: JSON.parse(JSON.stringify(metadata)),
      timestamp: Date.now()
    })
    
    // Persist to browser storage
    persistCache(conversationMetadataCache, STORAGE_KEYS.CONVERSATION_METADATA)
  }

  // Cache statistics and management
  const getCacheStats = () => {
    const storageInfo = getStorageInfo()
    
    return {
      buyerCards: {
        count: buyerCache.value.size,
        maxSize: CACHE_CONFIG.MAX_BUYER_CACHE_SIZE
      },
      messages: {
        count: messageCache.value.size,
        maxSize: CACHE_CONFIG.MAX_MESSAGE_CACHE_SIZE,
        totalMessages: Array.from(messageCache.value.values()).reduce((sum, cache) => sum + (cache.messageCount || 0), 0)
      },
      conversationMetadata: {
        count: conversationMetadataCache.value.size
      },
      storage: {
        persistent: CACHE_CONFIG.PERSIST_TO_STORAGE,
        type: CACHE_CONFIG.USE_SESSION_STORAGE ? 'sessionStorage' : 'localStorage',
        totalSize: storageInfo.totalSize,
        approximateMB: storageInfo.approximateMB,
        itemCount: storageInfo.itemCount
      },
      config: CACHE_CONFIG
    }
  }

  const clearCache = (type = 'all') => {
    switch (type) {
      case 'buyers':
        buyerCache.value.clear()
        if (CACHE_CONFIG.PERSIST_TO_STORAGE && process.client) {
          try {
            const storage = CACHE_CONFIG.USE_SESSION_STORAGE ? sessionStorage : localStorage
            storage.removeItem(STORAGE_KEYS.BUYER_CACHE)
          } catch (error) {
            console.warn('⚠️ Error clearing buyer cache from storage:', error)
          }
        }
        console.log('🗑️ Cleared buyer cache (memory + storage)')
        break
      case 'messages':
        messageCache.value.clear()
        if (CACHE_CONFIG.PERSIST_TO_STORAGE && process.client) {
          try {
            const storage = CACHE_CONFIG.USE_SESSION_STORAGE ? sessionStorage : localStorage
            storage.removeItem(STORAGE_KEYS.MESSAGE_CACHE)
          } catch (error) {
            console.warn('⚠️ Error clearing message cache from storage:', error)
          }
        }
        console.log('🗑️ Cleared message cache (memory + storage)')
        break
      case 'metadata':
        conversationMetadataCache.value.clear()
        if (CACHE_CONFIG.PERSIST_TO_STORAGE && process.client) {
          try {
            const storage = CACHE_CONFIG.USE_SESSION_STORAGE ? sessionStorage : localStorage
            storage.removeItem(STORAGE_KEYS.CONVERSATION_METADATA)
          } catch (error) {
            console.warn('⚠️ Error clearing metadata cache from storage:', error)
          }
        }
        console.log('🗑️ Cleared conversation metadata cache (memory + storage)')
        break
      case 'all':
      default:
        buyerCache.value.clear()
        messageCache.value.clear()
        conversationMetadataCache.value.clear()
        if (CACHE_CONFIG.PERSIST_TO_STORAGE && process.client) {
          try {
            const storage = CACHE_CONFIG.USE_SESSION_STORAGE ? sessionStorage : localStorage
            storage.removeItem(STORAGE_KEYS.BUYER_CACHE)
            storage.removeItem(STORAGE_KEYS.MESSAGE_CACHE)
            storage.removeItem(STORAGE_KEYS.CONVERSATION_METADATA)
          } catch (error) {
            console.warn('⚠️ Error clearing all cache from storage:', error)
          }
        }
        console.log('🗑️ Cleared all caches (memory + storage)')
        break
    }
  }

  const invalidateConversation = (conversationId) => {
    messageCache.value.delete(conversationId)
    conversationMetadataCache.value.delete(conversationId)
    
    // Update persistent storage
    if (CACHE_CONFIG.PERSIST_TO_STORAGE) {
      persistCache(messageCache, STORAGE_KEYS.MESSAGE_CACHE)
      persistCache(conversationMetadataCache, STORAGE_KEYS.CONVERSATION_METADATA)
    }
    
    console.log(`🗑️ Invalidated cache for conversation ${conversationId}`)
  }

  // Preload and background refresh utilities
  const preloadBuyerCards = async (buyerIds, fetcher) => {
    const toFetch = buyerIds.filter(id => !getBuyerCard(id))
    
    if (toFetch.length === 0) {
      console.log('ℹ️ All buyer cards already cached')
      return
    }

    console.log(`🔄 Preloading ${toFetch.length} buyer cards`)
    
    const results = await Promise.allSettled(
      toFetch.map(async (id) => {
        try {
          const data = await fetcher(id)
          setBuyerCard(id, data)
          return { id, success: true }
        } catch (error) {
          console.error(`❌ Failed to preload buyer card ${id}:`, error)
          return { id, success: false, error }
        }
      })
    )

    const successful = results.filter(r => r.value?.success).length
    console.log(`✅ Preloaded ${successful}/${toFetch.length} buyer cards`)
  }

  // Manual storage management
  const exportCache = () => {
    return {
      buyers: Object.fromEntries(buyerCache.value.entries()),
      messages: Object.fromEntries(messageCache.value.entries()),
      metadata: Object.fromEntries(conversationMetadataCache.value.entries()),
      timestamp: Date.now(),
      version: CACHE_VERSION
    }
  }

  const importCache = (cacheData) => {
    if (!cacheData || cacheData.version !== CACHE_VERSION) {
      console.warn('⚠️ Cache data incompatible or missing')
      return false
    }

    try {
      if (cacheData.buyers) {
        buyerCache.value = new Map(Object.entries(cacheData.buyers))
        persistCache(buyerCache, STORAGE_KEYS.BUYER_CACHE)
      }
      
      if (cacheData.messages) {
        messageCache.value = new Map(Object.entries(cacheData.messages))
        persistCache(messageCache, STORAGE_KEYS.MESSAGE_CACHE)
      }
      
      if (cacheData.metadata) {
        conversationMetadataCache.value = new Map(Object.entries(cacheData.metadata))
        persistCache(conversationMetadataCache, STORAGE_KEYS.CONVERSATION_METADATA)
      }
      
      console.log('✅ Cache data imported successfully')
      return true
    } catch (error) {
      console.error('❌ Failed to import cache data:', error)
      return false
    }
  }

  return {
    // Buyer card methods
    getBuyerCard,
    setBuyerCard,
    
    // Message methods  
    getMessages,
    setMessages,
    updateMessagesIncremental,
    
    // Conversation metadata methods
    getConversationMetadata,
    setConversationMetadata,
    
    // Cache management
    getCacheStats,
    clearCache,
    invalidateConversation,
    preloadBuyerCards,
    
    // Storage management
    exportCache,
    importCache,
    getStorageInfo,
    
    // Cache configuration
    CACHE_CONFIG,
    STORAGE_KEYS
  }
}

export default useCache
