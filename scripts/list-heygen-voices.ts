/**
 * Script to list all available HeyGen voices
 * Run with: npx tsx scripts/list-heygen-voices.ts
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

async function listVoices() {
  try {
    console.log('🔍 Fetching available HeyGen voices...\n');

    const response = await fetch('https://api.heygen.com/v2/voices', {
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
    const voices = result.data?.voices || [];

    if (voices.length === 0) {
      console.log('⚠️  No voices found');
      return;
    }

    console.log(`✅ Found ${voices.length} voice(s)\n`);

    // Group voices by gender and language
    const maleEnglishVoices = voices.filter(
      (v: any) => v.gender?.toLowerCase() === 'male' && v.language?.toLowerCase().includes('english')
    );

    const femaleEnglishVoices = voices.filter(
      (v: any) => v.gender?.toLowerCase() === 'female' && v.language?.toLowerCase().includes('english')
    );

    console.log('─'.repeat(80));
    console.log('🎤 MALE ENGLISH VOICES:');
    console.log('─'.repeat(80));

    maleEnglishVoices.slice(0, 20).forEach((voice: any, index: number) => {
      console.log(`\n${index + 1}. ${voice.display_name || voice.name || 'Unnamed Voice'}`);
      console.log(`   Voice ID: ${voice.voice_id}`);
      if (voice.language) console.log(`   Language: ${voice.language}`);
      if (voice.accent) console.log(`   Accent: ${voice.accent}`);
      if (voice.preview_audio) console.log(`   Preview: ${voice.preview_audio}`);
      console.log('─'.repeat(80));
    });

    if (maleEnglishVoices.length > 20) {
      console.log(`\n... and ${maleEnglishVoices.length - 20} more male English voices`);
    }

    console.log('\n─'.repeat(80));
    console.log('👩 FEMALE ENGLISH VOICES (First 10):');
    console.log('─'.repeat(80));

    femaleEnglishVoices.slice(0, 10).forEach((voice: any, index: number) => {
      console.log(`\n${index + 1}. ${voice.display_name || voice.name || 'Unnamed Voice'}`);
      console.log(`   Voice ID: ${voice.voice_id}`);
      if (voice.accent) console.log(`   Accent: ${voice.accent}`);
      console.log('─'.repeat(80));
    });

    console.log('\n📝 Current default voice in code:');
    console.log('   Voice ID: 16a09e4706f74997ba4ed05ea11470f6');
    console.log('\n💡 To change the voice, update:');
    console.log('   File: src/lib/heygen.ts');
    console.log('   Line 8: const DEFAULT_VOICE_ID = \'YOUR_VOICE_ID_HERE\';\n');
  } catch (error) {
    console.error('❌ Error fetching voices:', error);
    process.exit(1);
  }
}

listVoices();
