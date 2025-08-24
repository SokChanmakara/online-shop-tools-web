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

  // Contact buyer via WhatsApp
  const contactBuyer = (buyer: any) => {
    if (!buyer.phoneNumber) {
      throw new Error(`Cannot contact ${buyer.buyerName} - no phone number available`)
    }

    const message = encodeURIComponent(
      `Hi ${buyer.buyerName}, I saw your message about ${buyer.productName || 'our product'}. Let me help you with more details.`
    )
    
    // Clean phone number (remove spaces and formatting)
    const cleanPhone = buyer.phoneNumber.replace(/\s/g, '').replace(/[^\d+]/g, '')
    const whatsappUrl = `https://wa.me/${cleanPhone}?text=${message}`
    
    window.open(whatsappUrl, '_blank')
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

    return {
      total,
      complete,
      incomplete,
      completionRate
    }
  }

  return {
    fetchBuyers,
    contactBuyer,
    formatTimestamp,
    getBuyerStats,
    isCompleteInfo
  }
}
