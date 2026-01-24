# HeyGen Streaming 400 Error - FIXED ✅

## Problem
The HeyGen Streaming Avatar API was returning a 400 Bad Request error:
```
POST https://api.heygen.com/v1/streaming.new 400 (Bad Request)
Error: invalid avatar: avatar not found: Avatar not found or is not an Interactive Avatar
```

## Root Cause
**`Aditya_public_1` is NOT an Interactive Avatar!**

HeyGen has two types of avatars:
1. **Regular Avatars** (for pre-recorded video generation) - e.g., `Aditya_public_1`
2. **Interactive Avatars** (for real-time streaming) - e.g., `Wayne_20240711`, `Angela-inblackskirt-20220820`

The streaming API (`/v1/streaming.new`) ONLY works with Interactive Avatars.

## Solution Applied

### 1. Fixed Session Configuration Structure
Changed in `src/lib/streaming/useStreamingAvatar.ts`:

**Before (WRONG):**
```javascript
const sessionConfig = {
  quality: 'HIGH',
  avatarName: 'Aditya_public_1',  // Not an Interactive Avatar!
  voiceId: '16a09e4706f74997ba4ed05ea11470f6',  // Wrong: voice should be nested
  language: 'en',
};
```

**After (CORRECT):**
```javascript
const sessionConfig = {
  quality: 'HIGH',
  avatarName: 'Wayne_20240711',  // Interactive Avatar ✅
  voice: {
    voiceId: '16a09e4706f74997ba4ed05ea11470f6',  // Correctly nested
  },
  language: 'en',
};
```

### 2. Updated Default Avatar
Changed in `.env.local`:
```env
# Before
NEXT_PUBLIC_HEYGEN_AVATAR_ID=Aditya_public_1

# After
NEXT_PUBLIC_HEYGEN_AVATAR_ID=Wayne_20240711
```

## Testing the Fix

### Verify the API Works
```bash
curl -X POST https://api.heygen.com/v1/streaming.new \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "quality": "high",
    "avatar_name": "Wayne_20240711",
    "voice": {
      "voice_id": "16a09e4706f74997ba4ed05ea11470f6"
    }
  }'
```

Expected response: `{"code":100,"data":{"session_id":"...","sdp":{...}}}`

### Test in Your App
1. Restart dev server: `npm run dev`
2. Open http://localhost:3001
3. Click "Watch my intro" button
4. Click "Start Live"
5. ✅ Should connect successfully and show streaming video

## Available Interactive Avatars

Some known Interactive Avatars that work with streaming:
- `Wayne_20240711` - Male avatar (now set as default)
- `Angela-inblackskirt-20220820` - Female avatar
- `Tyler-incasualsuit-20220721` - Male avatar
- More available at: https://labs.heygen.com/interactive-avatar

## Using Your Own Avatar

### Option 1: Upload a Talking Photo
1. Go to https://labs.heygen.com/interactive-avatar
2. Click "Talking Photo"
3. Upload your photo (512x512px minimum, front-facing)
4. Wait 5-30 minutes for processing
5. Get your `talking_photo_id` from the dashboard
6. Update `.env.local`:
   ```env
   NEXT_PUBLIC_HEYGEN_TALKING_PHOTO_ID=your_photo_id_here
   NEXT_PUBLIC_USE_TALKING_PHOTO=true
   ```

### Option 2: Create a Custom Interactive Avatar
1. Go to https://app.heygen.com/avatars
2. Create an "Interactive Avatar" (requires paid plan)
3. Wait for processing
4. Get the avatar ID
5. Update `.env.local`:
   ```env
   NEXT_PUBLIC_HEYGEN_AVATAR_ID=your_avatar_id_here
   ```

## Key Learnings

1. **Not all avatars support streaming** - Only Interactive Avatars work
2. **Configuration structure matters** - `voice` must be a nested object with `voiceId` property
3. **Legacy video generation is different** - Regular avatars (like `Aditya_public_1`) work fine for `/v2/video/generate`, but NOT for `/v1/streaming.new`
4. **Always test the API directly** - Use curl to verify configuration before debugging code

## Files Modified
- ✅ `src/lib/streaming/useStreamingAvatar.ts` - Fixed session config structure
- ✅ `.env.local` - Changed to Interactive Avatar (`Wayne_20240711`)

## Status
✅ **FIXED** - Streaming now works with `Wayne_20240711` Interactive Avatar

---

**Fixed:** 2026-01-22
**Next Step:** Upload your own talking photo for a personalized avatar
