/**
 * Script to list all available HeyGen avatars
 * Run with: HEYGEN_API_KEY=your_key npx tsx scripts/list-heygen-avatars.ts
 * Or: npx tsx scripts/list-heygen-avatars.ts (if HEYGEN_API_KEY is in environment)
 */

import * as fs from 'fs';
import * as path from 'path';

// Read API key from .env.local file
function loadEnvFile(): string | undefined {
  try {
    const envPath = path.join(process.cwd(), '.env.local');
    const envContent = fs.readFileSync(envPath, 'utf-8');
    const match = envContent.match(/HEYGEN_API_KEY\s*=\s*(.+)/);
    return match ? match[1].trim() : undefined;
  } catch {
    return undefined;
  }
}

const HEYGEN_API_KEY = process.env.HEYGEN_API_KEY || loadEnvFile();

if (!HEYGEN_API_KEY) {
  console.error('❌ HEYGEN_API_KEY not found in .env.local');
  process.exit(1);
}

async function listAvatars() {
  try {
    console.log('🔍 Fetching your HeyGen avatars...\n');

    const response = await fetch('https://api.heygen.com/v2/avatars', {
      method: 'GET',
      headers: {
        'x-api-key': HEYGEN_API_KEY!,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HeyGen API error: ${response.status} - ${errorText}`);
    }

    const result = await response.json();
    const avatars = result.data?.avatars || [];

    if (avatars.length === 0) {
      console.log('⚠️  No avatars found in your account');
      return;
    }

    // Filter for custom/private avatars (not public HeyGen avatars)
    const customAvatars = avatars.filter((avatar: any) =>
      avatar.is_public === false ||
      avatar.avatar_type === 'talking_photo' ||
      avatar.avatar_type === 'studio_avatar'
    );

    console.log(`✅ Found ${avatars.length} total avatar(s)`);
    console.log(`🎨 Found ${customAvatars.length} custom/private avatar(s)\n`);

    if (customAvatars.length === 0) {
      console.log('⚠️  No custom avatars found. These are available options:');
      console.log('   1. Create a custom avatar in HeyGen dashboard');
      console.log('   2. Use a public HeyGen avatar (currently using Abigail)\n');
      console.log('Showing first 10 public avatars as examples:');
      avatars.slice(0, 10).forEach((avatar: any, index: number) => {
        console.log(`\n${index + 1}. ${avatar.avatar_name || 'Unnamed Avatar'}`);
        console.log(`   Avatar ID: ${avatar.avatar_id}`);
      });
    } else {
      console.log('─'.repeat(80));
      console.log('YOUR CUSTOM AVATARS:');
      console.log('─'.repeat(80));

      customAvatars.forEach((avatar: any, index: number) => {
        console.log(`\n${index + 1}. ${avatar.avatar_name || 'Unnamed Avatar'}`);
        console.log(`   Avatar ID: ${avatar.avatar_id}`);
        console.log(`   Type: ${avatar.avatar_type || 'N/A'}`);

        if (avatar.is_public !== undefined) {
          console.log(`   Public: ${avatar.is_public ? 'Yes' : 'No (Custom)'}`);
        }

        if (avatar.preview_image_url) {
          console.log(`   Preview: ${avatar.preview_image_url}`);
        }

        console.log('─'.repeat(80));
      });
    }

    console.log('\n📝 To use your custom avatar, copy the Avatar ID and update:');
    console.log('   File: src/lib/heygen.ts');
    console.log('   Line 7: const DEFAULT_AVATAR_ID = \'YOUR_AVATAR_ID_HERE\';');
    console.log('\n💡 Tip: Look for avatars marked as "Public: No (Custom)" - those are yours!\n');
  } catch (error) {
    console.error('❌ Error fetching avatars:', error);
    process.exit(1);
  }
}

listAvatars();
