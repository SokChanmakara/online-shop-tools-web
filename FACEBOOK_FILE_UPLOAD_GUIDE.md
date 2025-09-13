# Facebook File Upload Implementation

## Overview

This document outlines the implementation of Facebook file uploads for posting images and videos to Facebook pages. The implementation uses a backend proxy to avoid CORS issues and supports two different upload methods based on file type.

## Architecture

### Backend Implementation

#### FacebookPostingService (Backend)

The backend service implements different approaches for photos and videos:

**Photo Upload Strategy:**
1. Use Facebook's Resumable Upload API to get a file handle
2. Post photo using the file handle with `fbuploader_photo_file_chunk` parameter

**Video Upload Strategy:**
1. Direct upload using FormData with `source` parameter
2. Bypasses file handle approach which has known issues with videos

#### Key Backend Methods

1. **uploadFileToFacebook(file, userAccessToken, appId)**
   - Implements Facebook's two-step Resumable Upload API
   - Returns file handle for photos

2. **postPhotoWithHandle(pageId, pageAccessToken, fileHandle, options)**
   - Posts photos using file handle approach
   - Supports captions and scheduling

3. **postVideoWithDirectUpload(pageId, pageAccessToken, file, options)**
   - Direct video upload without file handles
   - More reliable for video content

#### Backend Endpoints

- `POST /facebook/upload-file` - Upload file and get handle (for photos)
- `POST /facebook/post-photo` - Post photo using file handle
- `POST /facebook/post-video-direct` - Direct video upload and post

### Frontend Implementation

#### Updated Methods

1. **uploadAndPostPhoto()** - Uses file handle approach via backend proxy
2. **uploadAndPostVideo()** - Uses direct upload approach via backend proxy
3. **postWithFile()** - Auto-detects file type and routes to appropriate method

## Usage Examples

### Photo Upload
```javascript
const { postPhotoToFacebook } = useFacebookPosting();

const result = await postPhotoToFacebook(
  photoFile, 
  "Amazing photo!", 
  undefined // Post immediately
);
```

### Video Upload  
```javascript
const { postVideoToFacebook } = useFacebookPosting();

const result = await postVideoToFacebook(
  videoFile,
  "Check out this video",
  "Video description here"
);
```

## Implementation Notes

### CORS Solution
- All Facebook API calls go through backend proxy
- Frontend sends files to backend, backend communicates with Facebook
- Avoids browser CORS restrictions

### File Type Handling
- **Photos**: Use Resumable Upload API + file handle approach
- **Videos**: Use direct upload with FormData
- **Auto-detection**: Based on MIME type (`image/*` vs `video/*`)

### Error Handling
- Comprehensive error messages from both frontend and backend
- Fallback strategies for different upload methods
- User-friendly error display in UI

## Troubleshooting

### Common Issues

1. **"Page not found" errors**: Check that `backendURL` is correctly set in FacebookPostingService
2. **Video upload failures**: Videos use different upload method than photos
3. **CORS errors**: All uploads should go through backend proxy
4. **File size limits**: Photos (4MB), Videos (1GB)

### Debug Steps
1. Verify backend server is running
2. Check browser network tab for actual request URLs
3. Verify Facebook permissions are granted
4. Test with small files first

## Technical Details

### Facebook API Endpoints Used
- `POST /{app-id}/uploads` - Create upload session (photos)
- `POST /{upload-session-id}` - Upload file content (photos)  
- `POST /{page-id}/photos` - Post photos with file handle
- `POST /{page-id}/videos` - Direct video upload

### Required Permissions
- `pages_show_list` - Access user's pages
- `pages_manage_posts` - Post content to pages
- `pages_read_engagement` - Read page engagement data
