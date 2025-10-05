export const useBuyers = () => {
  // Check if buyer information is complete
  const isCompleteInfo = (buyer: any) => {
    return Boolean(buyer.productName && buyer.phoneNumber && buyer.location)
  }

  // Fetch buyer data with proper typing
  const fetchBuyers = async () => {
    try {
      const data = await $fetch('/api/buyers')
      
      // Process the data to add completeness status
      const processedBuyers = data.map((buyer: any) => ({
        ...buyer,
        isComplete: isCompleteInfo(buyer)
      }))
      
      return processedBuyers
    } catch (error) {
      console.error('Error fetching buyers:', error)
      throw error
    }
  }

  // Fetch buyers with real Facebook conversations
  const fetchBuyersWithFacebookData = async (selectedPages: any[] = []) => {
    try {
      console.log('📞 Fetching buyers with Facebook conversations...')
      
      // Import the service dynamically
      const { default: FacebookConversationsService } = await import('~/service/FacebookConversationsService.js')
      
      if (selectedPages && selectedPages.length > 0) {
        console.log(`🔄 Using ${selectedPages.length} selected Facebook pages`)
        
        // Get real Facebook conversations data
        const facebookBuyers = await FacebookConversationsService.getBuyersFromFacebookPages(selectedPages)
        
        if (facebookBuyers.length > 0) {
          console.log(`✅ Successfully fetched ${facebookBuyers.length} buyers from Facebook`)
          return facebookBuyers.map((buyer: any) => ({
            ...buyer,
            isComplete: isCompleteInfo(buyer)
          }))
        }
      }
      
      // Fallback to regular API if no Facebook data
      console.log('📋 Falling back to regular buyers API')
      return await fetchBuyers()
      
    } catch (error) {
      console.error('❌ Error fetching Facebook buyers data:', error)
      // Fallback to regular buyers if Facebook fails
      return await fetchBuyers()
    }
  }

  // Contact buyer via WhatsApp or Facebook
  const contactBuyer = (buyer: any) => {
    // If buyer has phone number, prefer WhatsApp
    if (buyer.phoneNumber) {
      const message = encodeURIComponent(
        `Hi ${buyer.buyerName}, I saw your message about ${buyer.productName || 'our product'}. Let me help you with more details.`
      )
      
      // Clean phone number (remove spaces and formatting)
      const cleanPhone = buyer.phoneNumber.replace(/\s/g, '').replace(/[^\d+]/g, '')
      const whatsappUrl = `https://wa.me/${cleanPhone}?text=${message}`
      
      window.open(whatsappUrl, '_blank')
    } else if (buyer.facebookId) {
      // Contact via Facebook Messenger
      const facebookUrl = `https://m.me/${buyer.facebookId}`
      window.open(facebookUrl, '_blank')
    } else {
      // Fallback - show contact options
      const contactInfo = []
      if (buyer.facebookId) contactInfo.push('Facebook')
      if (buyer.phoneNumber) contactInfo.push('WhatsApp')
      
      if (contactInfo.length > 0) {
        alert(`Contact ${buyer.buyerName} via: ${contactInfo.join(' or ')}`)
      } else {
        alert(`No contact information available for ${buyer.buyerName}`)
      }
    }
  }

  // Format timestamp for display
  const formatTimestamp = (timestamp: string) => {
    if (!timestamp) return ''
    
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)
    
    if (diffInHours < 1) {
      const diffInMinutes = Math.floor(diffInHours * 60)
      return `${diffInMinutes}m ago`
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  }

  // Calculate statistics
  const getBuyerStats = (buyers: any[]) => {
    const total = buyers.length
    const complete = buyers.filter(buyer => buyer.isComplete).length
    const incomplete = total - complete
    const completionRate = total > 0 ? Math.round((complete / total) * 100) : 0

    // Additional AI-powered stats
    const buyingIntent = buyers.filter(buyer => buyer.buyerIntent === 'buying').length
    const askingIntent = buyers.filter(buyer => buyer.buyerIntent === 'asking').length
    const browsingIntent = buyers.filter(buyer => buyer.buyerIntent === 'browsing').length

    return {
      total,
      complete,
      incomplete,
      completionRate,
      buyingIntent,
      askingIntent,
      browsingIntent
    }
  }

  // Get buyer intent color
  const getIntentColor = (intent: string) => {
    switch (intent) {
      case 'buying':
        return 'text-green-600'
      case 'asking':
        return 'text-yellow-600'
      case 'browsing':
        return 'text-blue-600'
      default:
        return 'text-gray-600'
    }
  }

  // Get buyer intent icon
  const getIntentIcon = (intent: string) => {
    switch (intent) {
      case 'buying':
        return 'mdi:cart'
      case 'asking':
        return 'mdi:help-circle'
      case 'browsing':
        return 'mdi:eye'
      default:
        return 'mdi:account'
    }
  }

  // Process raw data using backend analyzer
  const analyzeMessage = async (message: string) => {
    try {
      const response = await $fetch('/api/analyzer/test', {
        method: 'POST',
        body: { message }
      })
      return response
    } catch (error) {
      console.error('Error analyzing message:', error)
      throw error
    }
  }

  return {
    fetchBuyers,
    fetchBuyersWithFacebookData,
    contactBuyer,
    formatTimestamp,
    getBuyerStats,
    getIntentColor,
    getIntentIcon,
    analyzeMessage,
    isCompleteInfo
  }
}
