export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    
    // Validate required fields
    if (!body.recipientId || !body.action || !body.pageAccessToken) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Missing required fields: recipientId, action, and pageAccessToken are required'
      });
    }

    // Validate action type
    const validActions = ['typing_on', 'typing_off', 'mark_seen'];
    if (!validActions.includes(body.action)) {
      throw createError({
        statusCode: 400,
        statusMessage: `Invalid action. Must be one of: ${validActions.join(', ')}`
      });
    }

    // Forward request to NestJS backend
    const backendUrl = process.env.BACKEND_URL || process.env.NUXT_BACKEND_HOST || 'http://localhost:3000';
    
    const response = await $fetch(`${backendUrl}/facebook/send/action`, {
      method: 'POST',
      body: {
        recipientId: body.recipientId,
        action: body.action,
        pageAccessToken: body.pageAccessToken
      }
    });

    return response;
  } catch (error: any) {
    console.error('❌ Facebook send action API error:', error);
    
    throw createError({
      statusCode: error?.statusCode || error?.status || 500,
      statusMessage: error?.message || error?.statusMessage || 'Failed to send action'
    });
  }
});