export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  
  // Get backend URL from environment variables or use default
  const backendUrl = process.env.BACKEND_URL || 'http://localhost:3000'
  
  try {
    console.log(`🔗 Connecting to backend: ${backendUrl}/buyers/with-interactions`)
    
    // Call your NestJS backend API
    const response = await $fetch(`${backendUrl}/buyers/with-interactions`, {
      query: {
        // Pass any query parameters from frontend to backend
        ...query
      },
      // Add timeout and retry options
      timeout: 10000, // 10 second timeout
    }) as any[]

    console.log(`✅ Backend response received: ${response?.length || 0} buyers`)

    // Transform the backend response to match frontend expectations
    const transformedBuyers = response.map((buyer: any) => {
      // Extract the most recent message/interaction
      const latestInteraction = buyer.rawData?.[0] || buyer.analyzedData?.[0]
      const latestAnalyzed = buyer.analyzedData?.[0]
      
      return {
        id: buyer.id,
        buyerName: buyer.full_name || buyer.username || buyer.name || buyer.facebookName || 'Unknown Buyer',
        
        // AI Analyzed fields
        analyzedProduct: latestAnalyzed?.extractedProduct || latestAnalyzed?.extracted_product || '',
        analyzedProductConfidence: latestAnalyzed?.productConfidence || latestAnalyzed?.product_confidence || 0,
        analyzedName: latestAnalyzed?.extractedName || latestAnalyzed?.extracted_name || '',
        analyzedNameConfidence: latestAnalyzed?.nameConfidence || latestAnalyzed?.name_confidence || 0,
        analyzedLocation: latestAnalyzed?.extractedLocation || latestAnalyzed?.extracted_location || '',
        analyzedLocationConfidence: latestAnalyzed?.locationConfidence || latestAnalyzed?.location_confidence || 0,
        analyzedMessage: latestAnalyzed?.analyzedMessage || latestAnalyzed?.analysis_summary || '',
        
        // Original fields for backward compatibility
        productName: latestAnalyzed?.extractedProduct || latestAnalyzed?.extracted_product || '',
        phoneNumber: buyer.phone_number || buyer.phoneNumber || 
                    latestAnalyzed?.extractedPhone || latestAnalyzed?.extracted_phone || 
                    buyer.rawData?.[0]?.extractedInfo?.phone || '',
        location: latestAnalyzed?.extractedLocation || latestAnalyzed?.extracted_location || buyer.location || '',
        
        message: latestInteraction?.message || 
                latestInteraction?.originalMessage || 
                'No message available',
        timestamp: latestInteraction?.message_timestamp || 
                  latestInteraction?.createdAt || 
                  latestInteraction?.timestamp || 
                  buyer.created_at ||
                  buyer.createdAt ||
                  new Date().toISOString(),
        
        // Additional data from backend
        userId: buyer.user_id || buyer.userId || buyer.facebook_id || buyer.facebookId,
        facebookId: buyer.facebook_id || buyer.facebookId,
        
        // Profile information
        name: buyer.name || buyer.full_name || buyer.username, // Database name field
        profile_pic: buyer.profile_pic || buyer.profile_picture_url, // Database profile_pic field
        avatar: buyer.profile_picture_url || buyer.avatar, // Processed avatar
        sender_name: latestInteraction?.sender_name || buyer.name, // From social message
        
        // Page information
        pageId: buyer.page_id || latestInteraction?.socialPage?.id,
        socialPageId: buyer.social_page_id || latestInteraction?.social_page_id,
        pageName: buyer.page_name || latestInteraction?.socialPage?.name,
        
        profilePictureUrl: buyer.profile_picture_url,
        buyerIntent: latestAnalyzed?.buyerIntent || latestAnalyzed?.buyer_intent || '',
        confidence: latestAnalyzed?.confidence || 0,
        rawDataCount: buyer.rawData?.length || 0,
        analyzedDataCount: buyer.analyzedData?.length || 0,
        
        // Computed completeness based on AI analysis
        isComplete: !!(latestAnalyzed?.extractedProduct && latestAnalyzed?.extractedName && latestAnalyzed?.extractedLocation)
      }
    })

    return transformedBuyers
    
  } catch (error: any) {
    console.error('🚨 Backend API Error:', error?.message || error)
    
    // Fallback to mock data if backend is unavailable
    console.log('🔄 Falling back to mock data...')
    
    const mockBuyers = [
      {
      id: 1,
      userId: "user-1",
      buyerName: "John Doe",
      name: "John Doe", 
      sender_name: "John Doe",
      profile_pic: "https://via.placeholder.com/150/0066cc/ffffff?text=JD",
      avatar: "https://via.placeholder.com/150/0066cc/ffffff?text=JD",
      pageId: "page_123",
      socialPageId: "page_123",
      pageName: "Tech Store Official",
      productName: "iPhone 15 Pro",
      phoneNumber: "099 999 999",
      location: "Phnom Penh",
      message: "I'm interested in this iPhone. Is it still available? Can you deliver to Phnom Penh?",
      timestamp: "2025-08-24T10:30:00Z",
      facebookId: "john.doe.123",
      buyerIntent: "buying",
      confidence: 0.85
      },
      {
      id: 23,
      userId: "user-1",
      buyerName: "John Doe",
      productName: "iPhone 15 Pro",
      phoneNumber: "099 999 999",
      location: "Phnom Penh",
      message: "I'm interested in this iPhone. Is it still available? Can you deliver to Phnom Penh?",
      timestamp: "2025-08-24T10:30:00Z",
      facebookId: "john.doe.123",
      buyerIntent: "buying",
      confidence: 0.85
      },
      {
      id: 2,
      userId: "user-2",
      buyerName: "Jane Smith", 
      name: "Jane Smith",
      sender_name: "Jane Smith",
      profile_pic: "https://via.placeholder.com/150/ff6600/ffffff?text=JS",
      avatar: "https://via.placeholder.com/150/ff6600/ffffff?text=JS",
      pageId: "page_456",
      socialPageId: "page_456",
      pageName: "Electronics Hub",
      productName: "Samsung Galaxy S24",
      phoneNumber: "",
      location: "Siem Reap",
      message: "How much for this Samsung? Can you deliver to Siem Reap?",
      timestamp: "2025-08-24T11:15:00Z",
      facebookId: "jane.smith.456",
      buyerIntent: "asking",
      confidence: 0.72
      },
      {
      id: 11111111,
      userId: "user-1",
      buyerName: "John Doe", 
      productName: "Samsung Galaxy S24",
      phoneNumber: "",
      location: "Siem Reap",
      message: "How much for this Samsung? Can you deliver to Siem Reap?",
      timestamp: "2025-08-24T11:15:00Z",
      facebookId: "john.doe.123",
      buyerIntent: "asking",
      confidence: 0.72
      },
         {
      id: 345555,
      userId: "user-1",
      buyerName: "John Doe", 
      productName: "Samsung Galaxy S24",
      phoneNumber: "",
      location: "Siem Reap",
      message: "How much for this Samsung? Can you deliver to Siem Reap?",
      timestamp: "2025-08-24T11:15:00Z",
      facebookId: "john.doe.123",
      buyerIntent: "asking",
      confidence: 0.72
      },
         {
      id: 2222222222,
      userId: "user-1",
      buyerName: "John Doe", 
      productName: "Samsung Galaxy S24",
      phoneNumber: "",
      location: "Siem Reap",
      message: "How much for this Samsung? Can you deliver to Siem Reap?",
      timestamp: "2025-08-24T11:15:00Z",
      facebookId: "john.doe.123",
      buyerIntent: "asking",
      confidence: 0.72
      },
      {
      id: 3333333,
      userId: "user-1",
      buyerName: "John Doe", 
      productName: "Samsung Galaxy S24",
      phoneNumber: "",
      location: "Siem Reap",
      message: "How much for this Samsung? Can you deliver to Siem Reap?",
      timestamp: "2025-08-24T11:15:00Z",
      facebookId: "john.doe.123",
      buyerIntent: "asking",
      confidence: 0.72
      },
            {
      id: 33332333,
      userId: "user-1",
      buyerName: "John Doe", 
      productName: "Samsung Galaxy S24",
      phoneNumber: "",
      location: "Siem Reap",
      message: "How much for this Samsung? Can you deliver to Siem Reap?",
      timestamp: "2025-08-24T11:15:00Z",
      facebookId: "john.doe.123",
      buyerIntent: "asking",
      confidence: 0.72
      },
      {
      id: 33331333,
      userId: "user-1",
      buyerName: "John Doe", 
      productName: "Samsung Galaxy S24",
      phoneNumber: "",
      location: "Siem Reap",
      message: "How much for this Samsung? Can you deliver to Siem Reap?",
      timestamp: "2025-08-24T11:15:00Z",
      facebookId: "john.doe.123",
      buyerIntent: "asking",
      confidence: 0.72
      },
      {
      id: 3,
      userId: "user-3",
      buyerName: "David Wilson",
      productName: "",
      phoneNumber: "012 345 678",
      location: "",
      message: "I want to buy this product. Please contact me as soon as possible.",
      timestamp: "2025-08-24T12:00:00Z",
      facebookId: "david.wilson.789",
      buyerIntent: "buying",
      confidence: 0.91
      },
      {
      id: 4,
      userId: "user-4",
      buyerName: "Sarah Brown",
      productName: "MacBook Air M2",
      phoneNumber: "098 765 432",
      location: "Battambang",
      message: "Is this laptop still available? I can pick it up tomorrow if the price is right.",
      timestamp: "2025-08-24T13:45:00Z",
      facebookId: "sarah.brown.012",
      buyerIntent: "buying",
      confidence: 0.78
      },
      {
      id: 5,
      userId: "user-5",
      buyerName: "Michael Chen",
      productName: "AirPods Pro",
      phoneNumber: "077 888 999",
      location: "",
      message: "Are these genuine AirPods? Need verification before purchase.",
      timestamp: "2025-08-24T14:20:00Z",
      facebookId: "michael.chen.345",
      buyerIntent: "asking",
      confidence: 0.65
      },
      {
      id: 6,
      userId: "user-6",
      buyerName: "Lisa Wang",
      productName: "",
      phoneNumber: "",
      location: "Kampong Cham",
      message: "Interested in your products. Do you have any gaming laptops?",
      timestamp: "2025-08-24T15:30:00Z",
      facebookId: "lisa.wang.678",
      buyerIntent: "browsing",
      confidence: 0.54
      }
    ]

    return mockBuyers
  }
})
