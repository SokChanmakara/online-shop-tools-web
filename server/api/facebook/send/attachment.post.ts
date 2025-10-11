export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    
    // Validate required fields
    if (!body.recipientId || !body.attachmentType || !body.attachmentUrl || !body.pageAccessToken) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Missing required fields: recipientId, attachmentType, attachmentUrl, and pageAccessToken are required'
      });
    }

    // Validate attachment type
    const validTypes = ['image', 'audio', 'video', 'file'];
    if (!validTypes.includes(body.attachmentType)) {
      throw createError({
        statusCode: 400,
        statusMessage: `Invalid attachment type. Must be one of: ${validTypes.join(', ')}`
      });
    }

    // Forward request to NestJS backend
    const backendUrl = process.env.BACKEND_URL || process.env.NUXT_BACKEND_HOST || 'http://localhost:3000';
    
    const response = await $fetch(`${backendUrl}/facebook/send/attachment`, {
      method: 'POST',
      body: {
        recipientId: body.recipientId,
        attachmentType: body.attachmentType,
        attachmentUrl: body.attachmentUrl,
        pageAccessToken: body.pageAccessToken,
        isReusable: body.isReusable || false
      }
    });

    return response;
  } catch (error: any) {
    console.error('❌ Facebook send attachment API error:', error);
    
    throw createError({
      statusCode: error?.statusCode || error?.status || 500,
      statusMessage: error?.message || error?.statusMessage || 'Failed to send attachment'
    });
  }
});