/**
 * Facebook Conversations Service
 * Handles fetching real Facebook Messenger conversations and user profiles
 */
export default class FacebookConversationsService {
  
  /**
   * Get conversations with user profiles for a specific page
   * @param {string} pageId - Facebook Page ID
   * @param {string} pageAccessToken - Page access token
   * @param {string} platform - 'messenger' or 'instagram'
   */
  static async getPageConversationsWithProfiles(pageId, pageAccessToken, platform = 'messenger') {
    try {
      console.log(`📞 Fetching conversations for page ${pageId} on ${platform}`)
      
      const backendUrl = process.env.BACKEND_URL || 'http://localhost:3000'
      
      const response = await $fetch(`${backendUrl}/facebook/page/${pageId}/conversations-with-profiles`, {
        query: {
          platform,
          access_token: pageAccessToken
        }
      })

      console.log(`✅ Successfully fetched ${response.data?.length || 0} conversations`)
      return response
    } catch (error) {
      console.error('❌ Error fetching page conversations:', error)
      throw error
    }
  }

  /**
   * Get conversations for a specific page (without profiles)
   * @param {string} pageId - Facebook Page ID
   * @param {string} pageAccessToken - Page access token
   * @param {string} platform - 'messenger' or 'instagram'
   */
  static async getPageConversations(pageId, pageAccessToken, platform = 'messenger') {
    try {
      const backendUrl = process.env.BACKEND_URL || 'http://localhost:3000'
      
      const response = await $fetch(`${backendUrl}/facebook/page/${pageId}/conversations`, {
        query: {
          platform,
          access_token: pageAccessToken
        }
      })

      return response
    } catch (error) {
      console.error('❌ Error fetching conversations:', error)
      throw error
    }
  }

  /**
   * Get user profile by PSID
   * @param {string} psid - Page-scoped ID
   * @param {string} pageAccessToken - Page access token
   * @param {string} fields - Profile fields to retrieve
   */
  static async getUserProfile(psid, pageAccessToken, fields = 'first_name,last_name,profile_pic') {
    try {
      const backendUrl = process.env.BACKEND_URL || 'http://localhost:3000'
      
      const response = await $fetch(`${backendUrl}/facebook/user/${psid}/profile`, {
        query: {
          fields,
          access_token: pageAccessToken
        }
      })

      return response
    } catch (error) {
      console.error('❌ Error fetching user profile:', error)
      throw error
    }
  }

  /**
   * Get all messages from a specific conversation using the existing endpoint
   * @param {string} conversationId - Facebook conversation ID
   * @param {string} pageAccessToken - Page access token
   * @param {boolean} fetchAll - Whether to fetch all messages with pagination
   * @param {string} since - ISO timestamp to fetch messages since 
   */
  static async getConversationMessages(conversationId, pageAccessToken, fetchAll = true, since = null) {
    try {
      console.log(`📨 Fetching messages for conversation ${conversationId}${since ? ` since ${since}` : ''}`)
      
      const backendUrl = process.env.BACKEND_URL || 'http://localhost:3000'
      
      const query = {
        access_token: pageAccessToken,
        fetch_all: fetchAll.toString()
      }
      
      // Add since parameter if provided
      if (since) {
        query.since = since
      }
      
      // Use the existing endpoint that returns detailed message information
      const response = await $fetch(`${backendUrl}/facebook/conversation/${conversationId}/messages`, {
        query
      })

      console.log(`✅ Successfully fetched ${response?.length || 0} messages from conversation`)
      if (since) {
        console.log(`🔄 Incremental fetch since ${since}: ${response?.length || 0} new messages`)
      }
      console.log('📄 Sample message:', response?.[0])
      return response
    } catch (error) {
      console.error('❌ Error fetching conversation messages:', error)
      throw error
    }
  }

  /**
   * Transform Facebook conversations data to buyer format
   * @param {Object} conversationsData - Raw conversations data from Facebook API
   * @param {string} pageId - Facebook Page ID
   * @param {string} pageName - Facebook Page Name
   * @param {string} pageAccessToken - Page access token for API calls
   */
  static transformConversationsToBuyers(conversationsData, pageId, pageName, pageAccessToken) {
    if (!conversationsData.data || conversationsData.data.length === 0) {
      return []
    }

    const buyers = []

    conversationsData.data.forEach(conversation => {
      // Get the latest message from this conversation
      const latestMessage = conversation.messages?.[0]
      
      // Get user profiles for this conversation
      const userProfiles = conversation.userProfiles || []
      
      userProfiles.forEach(profile => {
        // Find messages from this user
        const userMessages = conversation.messages?.filter(
          msg => msg.from?.id === profile.psid
        ) || []

        if (userMessages.length > 0) {
          console.log(`🔄 Creating buyer for conversation: ${conversation.id} with user: ${profile.psid}`)
          
          // Enhanced name resolution with multiple fallbacks
          const profileName = `${profile.first_name || ''} ${profile.last_name || ''}`.trim();
          
          // Get name from messages - look for messages from this specific user (not CodeBuddy/page)
          const userMessage = userMessages.find(msg => 
            msg.from?.name && 
            msg.from.id === profile.psid && 
            !msg.from.name.toLowerCase().includes('codebuddy') &&
            !msg.from.name.toLowerCase().includes('buddy')
          );
          const messageFromName = userMessage?.from?.name;
          
          // Also try to get name from any message in this conversation that's not from the page
          const anyUserMessage = conversation.messages?.find(msg => 
            msg.from?.name && 
            msg.from.id !== pageId &&
            !msg.from.name.toLowerCase().includes('codebuddy') &&
            !msg.from.name.toLowerCase().includes('buddy')
          );
          const fallbackName = anyUserMessage?.from?.name;
          
          const displayName = profileName || messageFromName || fallbackName || 'Unknown User';
          
          console.log(`👤 User name resolution for ${profile.psid}:`);
          console.log(`   Profile: "${profileName}"`);
          console.log(`   User messages: "${messageFromName}"`);
          console.log(`   Fallback: "${fallbackName}"`);
          console.log(`   Final: "${displayName}"`);
          
          const buyer = {
            id: `${pageId}_${profile.psid}`,
            userId: profile.psid,
            facebookId: profile.psid,
            
            // Real profile data from Facebook - use best available name
            name: displayName,
            sender_name: displayName,
            profile_pic: profile.profile_pic,
            avatar: profile.profile_pic,
            
            // Page information
            pageId: pageId,
            socialPageId: pageId,
            pageName: pageName,
            
            // Conversation data - IMPORTANT for fetching messages
            conversationId: conversation.id,
            conversation_id: conversation.id,
            pageAccessToken: pageAccessToken,
            access_token: pageAccessToken,
            
            // Message data
            messages: userMessages.map(msg => msg.message).filter(Boolean),
            message: userMessages[0]?.message || '',
            
            // Timestamps
            createAt: latestMessage?.created_time,
            create_at: latestMessage?.created_time,
            timestamp: latestMessage?.created_time,
            
            // Profile fields for compatibility
            buyerName: displayName,
            
            // Mock analyzed data (in real app, this would come from AI)
            analyzedProduct: '',
            analyzedName: displayName,
            analyzedLocation: '',
            analyzedMessage: 'Facebook Messenger conversation',
            buyerIntent: 'asking',
            confidence: 0.8,
            isComplete: false
          }

          buyers.push(buyer)
        }
      })
    })

    console.log(`🔄 Transformed ${buyers.length} buyers from ${conversationsData.data.length} conversations`)
    return buyers
  }

  /**
   * Get buyers data from Facebook conversations for multiple pages
   * @param {Array} pages - Array of page objects with id, name, and access_token
   */
  static async getBuyersFromFacebookPages(pages) {
    if (!pages || pages.length === 0) {
      console.warn('⚠️ No pages provided for Facebook conversations')
      return []
    }

    try {
      console.log(`📊 Fetching conversations from ${pages.length} Facebook pages`)
      
      const allBuyers = []

      // Process each page
      for (const page of pages) {
        if (!page.id || !page.access_token) {
          console.warn(`⚠️ Skipping page ${page.name || page.id} - missing ID or access token`)
          continue
        }

        try {
          const conversationsData = await this.getPageConversationsWithProfiles(
            page.id,
            page.access_token,
            'messenger'
          )

          const pageBuyers = this.transformConversationsToBuyers(
            conversationsData,
            page.id,
            page.name || `Page ${page.id}`,
            page.access_token
          )

          allBuyers.push(...pageBuyers)
          
        } catch (pageError) {
          console.error(`❌ Error fetching conversations for page ${page.name || page.id}:`, pageError)
          // Continue with other pages
        }
      }

      console.log(`✅ Successfully fetched ${allBuyers.length} total buyers from Facebook pages`)
      return allBuyers

    } catch (error) {
      console.error('❌ Error fetching buyers from Facebook pages:', error)
      throw error
    }
  }
}
