/**
 * Diagnostic script for HeyGen Streaming Avatars
 *
 * This script helps troubleshoot streaming avatar issues by:
 * 1. Checking your current streaming sessions (HeyGen has a 3 concurrent limit)
 * 2. Testing avatar IDs for streaming compatibility
 * 3. Fetching available Interactive Avatars
 *
 * Run with: npx tsx scripts/list-streaming-avatars.ts
 */

import * as fs from 'fs';
import * as path from 'path';

// Read API key from .env.local file
function loadEnvFile(): Record<string, string> {
  const result: Record<string, string> = {};
  try {
    const envPath = path.join(process.cwd(), '.env.local');
    const envContent = fs.readFileSync(envPath, 'utf-8');

    envContent.split('\n').forEach(line => {
      const match = line.match(/^([^#=]+?)\s*=\s*(.+)/);
      if (match) {
        result[match[1].trim()] = match[2].trim();
      }
    });
  } catch (err) {
    console.error('Could not read .env.local:', err);
  }
  return result;
}

const env = loadEnvFile();
const HEYGEN_API_KEY = process.env.HEYGEN_API_KEY || env.HEYGEN_API_KEY;
const CONFIGURED_AVATAR_ID = env.NEXT_PUBLIC_HEYGEN_AVATAR_ID || env.HEYGEN_AVATAR_ID;

if (!HEYGEN_API_KEY) {
  console.error('HEYGEN_API_KEY not found in .env.local');
  process.exit(1);
}

console.log('='.repeat(80));
console.log('HeyGen Streaming Avatar Diagnostic Tool');
console.log('='.repeat(80));
console.log();

/**
 * Fetch a streaming session token (tests API connectivity)
 */
async function testTokenGeneration(): Promise<string | null> {
  console.log('[1/4] Testing token generation...');

  try {
    const response = await fetch('https://api.heygen.com/v1/streaming.create_token', {
      method: 'POST',
      headers: {
        'x-api-key': HEYGEN_API_KEY!,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`   Token generation failed: ${response.status} - ${errorText}`);
      return null;
    }

    const result = await response.json();
    const token = result.data?.token;

    if (token) {
      console.log('   Token generation: SUCCESS');
      console.log(`   Token preview: ${token.substring(0, 20)}...`);
      return token;
    } else {
      console.error('   Token generation: FAILED - No token in response');
      return null;
    }
  } catch (error: any) {
    console.error(`   Token generation error: ${error.message}`);
    return null;
  }
}

/**
 * List all available avatars and identify streaming-compatible ones
 */
async function listAvatars() {
  console.log('\n[2/4] Fetching available avatars...');

  try {
    const response = await fetch('https://api.heygen.com/v2/avatars', {
      method: 'GET',
      headers: {
        'x-api-key': HEYGEN_API_KEY!,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`   Fetch avatars failed: ${response.status} - ${errorText}`);
      return [];
    }

    const result = await response.json();
    const avatars = result.data?.avatars || [];

    console.log(`   Found ${avatars.length} total avatar(s)`);

    // Categorize avatars
    const interactiveAvatars = avatars.filter((a: any) =>
      a.avatar_type === 'interactive' ||
      a.is_streaming_compatible === true
    );

    const talkingPhotos = avatars.filter((a: any) =>
      a.avatar_type === 'talking_photo'
    );

    const customAvatars = avatars.filter((a: any) =>
      a.is_public === false
    );

    console.log(`   - Interactive Avatars: ${interactiveAvatars.length}`);
    console.log(`   - Talking Photos: ${talkingPhotos.length}`);
    console.log(`   - Custom Avatars: ${customAvatars.length}`);

    return avatars;
  } catch (error: any) {
    console.error(`   Fetch avatars error: ${error.message}`);
    return [];
  }
}

/**
 * Check active streaming sessions
 */
async function checkActiveSessions() {
  console.log('\n[3/4] Checking active streaming sessions...');
  console.log('   Note: HeyGen limits you to 3 concurrent streaming sessions');

  try {
    // Try to get session info - this endpoint may not exist, but we'll try
    const response = await fetch('https://api.heygen.com/v1/streaming.list', {
      method: 'GET',
      headers: {
        'x-api-key': HEYGEN_API_KEY!,
      },
    });

    if (!response.ok) {
      console.log('   Session list endpoint not available (expected)');
      console.log('   TIP: If streaming fails with "session limit", wait 5 mins for old sessions to expire');
      return;
    }

    const result = await response.json();
    const sessions = result.data?.sessions || [];

    if (sessions.length === 0) {
      console.log('   No active sessions found - all clear!');
    } else {
      console.log(`   WARNING: ${sessions.length} active session(s) found`);
      sessions.forEach((s: any, i: number) => {
        console.log(`   Session ${i + 1}: ${s.session_id} (created: ${s.created_at})`);
      });
    }
  } catch (error: any) {
    console.log('   Could not check sessions (endpoint may not exist)');
  }
}

/**
 * Validate configured avatar ID
 */
async function validateConfiguredAvatar(avatars: any[]) {
  console.log('\n[4/4] Validating configured avatar...');

  if (!CONFIGURED_AVATAR_ID) {
    console.log('   No avatar configured in .env.local');
    return;
  }

  console.log(`   Configured avatar ID: ${CONFIGURED_AVATAR_ID}`);

  // Check if it's a known public Interactive Avatar
  const knownInteractiveAvatars = [
    'Wayne_20240711',
    'Anna_public_3_20240108',
    'josh_lite3_20230714',
    'Kristin_public_2_20240108',
    'Eric_public_pro2_20230608',
  ];

  if (knownInteractiveAvatars.includes(CONFIGURED_AVATAR_ID)) {
    console.log('   This is a known public Interactive Avatar - should work for streaming!');
    return;
  }

  // Check if it exists in the user's avatars
  const matchingAvatar = avatars.find((a: any) =>
    a.avatar_id === CONFIGURED_AVATAR_ID ||
    a.avatar_name === CONFIGURED_AVATAR_ID
  );

  if (matchingAvatar) {
    console.log('   Found avatar in your account:');
    console.log(`   - Name: ${matchingAvatar.avatar_name}`);
    console.log(`   - Type: ${matchingAvatar.avatar_type}`);
    console.log(`   - Public: ${matchingAvatar.is_public ? 'Yes' : 'No'}`);

    if (matchingAvatar.avatar_type === 'talking_photo') {
      console.log('\n   WARNING: This is a regular talking photo, NOT an Interactive Avatar');
      console.log('   For streaming, you need to create an Interactive Avatar at:');
      console.log('   https://labs.heygen.com/interactive-avatar');
    }
  } else {
    console.log('   Avatar NOT found in your account');
    console.log('\n   This could mean:');
    console.log('   1. The ID is from a regular avatar (not compatible with streaming)');
    console.log('   2. The ID is incorrect');
    console.log('   3. You need to create an Interactive Avatar at labs.heygen.com');
  }
}

/**
 * Print recommendations
 */
function printRecommendations() {
  console.log('\n' + '='.repeat(80));
  console.log('RECOMMENDATIONS');
  console.log('='.repeat(80));
  console.log(`
1. For testing, use a public Interactive Avatar:
   - Wayne_20240711 (male)
   - Anna_public_3_20240108 (female)

2. To use your own photo for streaming:
   a. Go to https://labs.heygen.com/interactive-avatar
   b. Click "Create Interactive Avatar"
   c. Upload your talking photo
   d. Get the NEW Interactive Avatar ID (different from regular avatar ID)
   e. Update NEXT_PUBLIC_HEYGEN_AVATAR_ID in .env.local

3. If streaming still doesn't work:
   - Check browser console for [Streaming] logs
   - Verify WebRTC is supported in your browser
   - Check for firewall/network restrictions on WebRTC

4. Common errors:
   - "Avatar not found": Using regular avatar ID instead of Interactive Avatar ID
   - "Session limit reached": Close browser tabs with old sessions or wait 5 mins
   - "Token expired": Token is one-time use; refresh to get new token
`);
}

/**
 * Main diagnostic flow
 */
async function runDiagnostics() {
  // Test 1: Token generation
  const token = await testTokenGeneration();
  if (!token) {
    console.log('\nAPI connectivity issue - check your HEYGEN_API_KEY');
    process.exit(1);
  }

  // Test 2: List avatars
  const avatars = await listAvatars();

  // Test 3: Check sessions
  await checkActiveSessions();

  // Test 4: Validate configured avatar
  await validateConfiguredAvatar(avatars);

  // Print recommendations
  printRecommendations();

  console.log('='.repeat(80));
  console.log('Diagnostic complete!');
  console.log('='.repeat(80));
}

runDiagnostics().catch(console.error);
