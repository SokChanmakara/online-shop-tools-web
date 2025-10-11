export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    
    // Validate required fields
    if (!body.recipientId || !body.text || !body.pageAccessToken) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Missing required fields: recipientId, text, and pageAccessToken are required'
      });
    }

    // Forward request to NestJS backend
    const backendUrl = process.env.BACKEND_URL || process.env.NUXT_BACKEND_HOST || 'http://localhost:3000';
    
    const response = await $fetch(`${backendUrl}/facebook/send/text`, {
      method: 'POST',
      body: {
        recipientId: body.recipientId,
        text: body.text,
        pageAccessToken: body.pageAccessToken,
        quickReplies: body.quickReplies || undefined
      }
    });

    return response;
  } catch (error: any) {
    console.error('❌ Facebook send text API error:', error);
    
    throw createError({
      statusCode: error?.statusCode || error?.status || 500,
      statusMessage: error?.message || error?.statusMessage || 'Failed to send message'
    });
  }
});