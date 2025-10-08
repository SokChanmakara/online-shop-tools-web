/**
 * Buyer Card Cache Manager
 * Handles caching of buyer card data with persistent storage
 */
import { useCache } from './useCache'

export const useBuyerCardCache = () => {
  const cache = useCache()

  // Generate a unique key for buyer card
  const getBuyerKey = (buyer) => {
    return buyer.id || 
           buyer.facebookId || 
           buyer.userId || 
           `${buyer.pageId}_${buyer.conversationId}` ||
           `unknown_${Date.now()}`
  }

  // Check if buyer card needs refresh
  const needsRefresh = (buyer) => {
    const key = getBuyerKey(buyer)
    const cached = cache.getBuyerCard(key)
    
    if (!cached) return true
    
    // Check if conversation has new activity
    const conversationId = buyer.conversationId || buyer.conversation_id
    if (conversationId) {
      const messageCache = cache.getMessages(conversationId)
      const cachedMessages = messageCache ? messageCache.messages : []
      const currentMessages = buyer.messages || []
      
      // If message count changed, refresh buyer card
      if (cachedMessages.length !== currentMessages.length) {
        console.log(`🔄 Buyer card needs refresh: message count changed (${cachedMessages.length} -> ${currentMessages.length})`)
        return true
      }
    }
    
    return false
  }

  // Cache buyer card data
  const cacheBuyerCard = (buyer) => {
    const key = getBuyerKey(buyer)
    
    // Create a clean version for caching (remove functions, large objects)
    const cleanBuyer = {
      ...buyer,
      // Remove potentially large or dynamic data
      messages: Array.isArray(buyer.messages) ? buyer.messages.slice(0, 5) : buyer.messages, // Keep only latest 5 messages
      // Add cache metadata
      _cached: true,
      _cacheKey: key,
      _cacheTime: Date.now()
    }
    
    cache.setBuyerCard(key, cleanBuyer)
    console.log(`💾 Cached buyer card: ${key}`)
  }

  // Get cached buyer card
  const getCachedBuyerCard = (buyer) => {
    const key = getBuyerKey(buyer)
    const cached = cache.getBuyerCard(key)
    
    if (cached) {
      console.log(`💾 Using cached buyer card: ${key}`)
      return {
        ...cached,
        _fromCache: true
      }
    }
    
    return null
  }

  // Batch cache multiple buyer cards
  const cacheBuyerCards = (buyers) => {
    if (!Array.isArray(buyers)) return
    
    const startTime = Date.now()
    let cached = 0
    
    buyers.forEach(buyer => {
      try {
        cacheBuyerCard(buyer)
        cached++
      } catch (error) {
        console.warn(`⚠️ Failed to cache buyer card:`, error)
      }
    })
    
    const duration = Date.now() - startTime
    console.log(`💾 Cached ${cached}/${buyers.length} buyer cards in ${duration}ms`)
  }

  // Preload buyer cards for faster navigation
  const preloadBuyerCards = async (buyers, options = {}) => {
    const { 
      maxConcurrent = 5,
      delay = 100,
      skipExisting = true 
    } = options
    
    if (!Array.isArray(buyers) || buyers.length === 0) return []
    
    const startTime = Date.now()
    let processed = 0
    let cached = 0
    let skipped = 0
    
    console.log(`🔄 Preloading ${buyers.length} buyer cards...`)
    
    // Process in batches to avoid overwhelming
    for (let i = 0; i < buyers.length; i += maxConcurrent) {
      const batch = buyers.slice(i, i + maxConcurrent)
      
      await Promise.all(
        batch.map(async (buyer) => {
          try {
            processed++
            
            if (skipExisting && !needsRefresh(buyer)) {
              skipped++
              return
            }
            
            cacheBuyerCard(buyer)
            cached++
            
            // Add small delay to avoid blocking UI
            if (delay > 0) {
              await new Promise(resolve => setTimeout(resolve, delay))
            }
          } catch (error) {
            console.warn(`⚠️ Failed to preload buyer card:`, error)
          }
        })
      )
    }
    
    const duration = Date.now() - startTime
    console.log(`✅ Preloaded buyer cards: ${cached} cached, ${skipped} skipped, ${processed} total in ${duration}ms`)
    
    return {
      processed,
      cached,
      skipped,
      duration
    }
  }

  // Invalidate buyer card cache
  const invalidateBuyerCard = (buyer) => {
    const key = getBuyerKey(buyer)
    const stats = cache.getCacheStats()
    
    if (stats.buyerCards.count > 0) {
      // Remove from cache (this will trigger storage update)
      cache.clearCache('buyers') // For now, clear all - could be optimized to remove specific key
      console.log(`🗑️ Invalidated buyer card cache: ${key}`)
    }
  }

  // Smart cache strategy based on user behavior
  const smartCache = {
    // Cache recently viewed buyers more aggressively  
    markAsViewed: (buyer) => {
      const key = getBuyerKey(buyer)
      const metadata = cache.getConversationMetadata(key) || {}
      
      cache.setConversationMetadata(key, {
        ...metadata,
        lastViewed: Date.now(),
        viewCount: (metadata.viewCount || 0) + 1
      })
    },
    
    // Get priority buyers for preloading
    getPriorityBuyers: (buyers) => {
      if (!Array.isArray(buyers)) return []
      
      return buyers
        .map(buyer => {
          const key = getBuyerKey(buyer)
          const metadata = cache.getConversationMetadata(key) || {}
          const priority = (metadata.viewCount || 0) + (metadata.lastViewed ? 1 : 0)
          
          return { buyer, priority, metadata }
        })
        .sort((a, b) => b.priority - a.priority)
        .slice(0, 20) // Top 20 priority buyers
        .map(item => item.buyer)
    }
  }

  return {
    // Core caching methods
    cacheBuyerCard,
    getCachedBuyerCard,
    cacheBuyerCards,
    
    // Cache management
    needsRefresh,
    invalidateBuyerCard,
    preloadBuyerCards,
    
    // Smart caching
    smartCache,
    
    // Utilities
    getBuyerKey
  }
}

export default useBuyerCardCache
