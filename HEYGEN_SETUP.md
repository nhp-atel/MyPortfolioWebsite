# HeyGen Avatar & Voice Setup Guide

## Problem Summary

Your portfolio is currently using HeyGen's default settings:
- **Avatar**: `Abigail_standing_office_front` (a female avatar)
- **Voice**: HeyGen's default voice (not your ElevenLabs voice)

## Why This Is Happening

1. **Avatar Issue**: No custom avatar was found in your HeyGen account
2. **Voice Issue**: Video generation uses HeyGen's voice system, not ElevenLabs

## Solutions

### Step 1: Fix the Avatar

#### Option A: Create a Custom HeyGen Avatar (Recommended)
1. Go to [HeyGen Dashboard](https://app.heygen.com/avatars)
2. Create a custom avatar (Instant Avatar or Studio Avatar)
3. Wait for processing to complete (can take 5-30 minutes)
4. Run the script to find your avatar ID:
   ```bash
   npx tsx scripts/list-heygen-avatars.ts
   ```
5. Copy your custom avatar ID and update `.env.local`:
   ```env
   HEYGEN_AVATAR_ID=your_custom_avatar_id_here
   ```

#### Option B: Use a Different Public Avatar
1. Browse available avatars:
   ```bash
   npx tsx scripts/list-heygen-avatars.ts
   ```
2. Pick a male avatar you like (e.g., `Aditya_public_1`, `John Doe`)
3. Update `.env.local`:
   ```env
   HEYGEN_AVATAR_ID=Aditya_public_1
   ```

### Step 2: Fix the Voice

#### Option A: Use a Better HeyGen Voice
1. Browse available voices:
   ```bash
   npx tsx scripts/list-heygen-voices.ts
   ```
2. Pick a voice you like from the male English voices
3. Update `.env.local`:
   ```env
   HEYGEN_VOICE_ID=your_chosen_voice_id_here
   ```

#### Option B: Integrate ElevenLabs Voice (More Complex)
This requires modifying the video generation flow to:
1. Generate audio with ElevenLabs first
2. Upload audio to HeyGen
3. Use custom audio in video generation

This is more complex and would require code changes.

### Step 3: Test Your Changes

After updating `.env.local`, restart your development server:
```bash
npm run dev
```

Then test the video generation feature in your portfolio.

## Quick Fix for Testing

If you just want to quickly test with a male avatar, update your `.env.local` right now:

```env
# Use a male avatar (Aditya)
HEYGEN_AVATAR_ID=Aditya_public_1

# Keep current voice or pick a different one
HEYGEN_VOICE_ID=16a09e4706f74997ba4ed05ea11470f6
```

## Important Notes

- **Custom avatars** require a paid HeyGen plan (Free trial may have limitations)
- **ElevenLabs voice** is currently only used for the `/api/voice` endpoint (standalone audio), not for videos
- Changes to `.env.local` require server restart to take effect
- The scripts will help you browse all available options from your HeyGen account

## Need Help?

- HeyGen Avatar Documentation: https://docs.heygen.com/docs/create-an-instant-avatar
- HeyGen Voice Documentation: https://docs.heygen.com/docs/list-voices-v2
