# AI-Powered Portfolio Website

A premium, conversational portfolio website built with Next.js, featuring an AI-powered chat interface that answers questions about your professional background, experience, projects, and skills.

## Features

- **Interactive Hero Section** - Clean landing page with avatar, name, title, and call-to-action
- **AI Chat Interface** - Conversational UI powered by OpenAI GPT-4 with streaming responses
- **Context-Aware Responses** - AI only responds based on your structured profile data (no hallucinations)
- **Responsive Design** - Mobile-first design with Tailwind CSS
- **Real-Time Streaming** - Server-Sent Events (SSE) for smooth, word-by-word responses
- **Future-Ready** - Placeholder stubs for voice (ElevenLabs) and video (TrueGen/D-ID) integration

## Tech Stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript
- **Styling:** Tailwind CSS
- **AI:** OpenAI GPT-4 API with streaming
- **Deployment:** Local development (easily deployable to Vercel)

## Prerequisites

- Node.js 18+ installed
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Copy the example environment file and add your OpenAI API key:

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your API key:

```
OPENAI_API_KEY=sk-your-actual-api-key-here
OPENAI_MODEL=gpt-4-turbo-preview
```

### 3. Customize Your Profile

Edit `src/data/profile.json` to add your own information:

- Personal details (name, title, tagline, summary)
- Work experience
- Projects
- Skills
- Education
- Contact information

Replace `public/avatar.png` with your own avatar image.

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

## Project Structure

```
portfolio-website/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API routes
│   │   │   ├── chat/          # Streaming chat endpoint
│   │   │   ├── voice/         # Voice stub (future)
│   │   │   └── video/         # Video stub (future)
│   │   ├── globals.css        # Global styles
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Home page
│   ├── components/            # React components
│   │   ├── hero/              # Hero section components
│   │   ├── chat/              # Chat UI components
│   │   └── ui/                # Reusable UI components
│   ├── lib/                   # Utility functions
│   │   ├── openai.ts          # OpenAI client
│   │   ├── profileLoader.ts   # Profile data loader
│   │   ├── promptBuilder.ts   # AI prompt builder
│   │   └── streamUtils.ts     # SSE utilities
│   ├── types/                 # TypeScript types
│   └── data/
│       └── profile.json       # Your profile data (customize this!)
├── public/
│   └── avatar.png             # Your avatar image (customize this!)
└── Configuration files...
```

## Usage

### Basic Interaction

1. Click the "Chat with me" button on the home page
2. Ask questions about experience, projects, skills, education, etc.
3. The AI will respond based only on information in `profile.json`

### Sample Questions

- "Tell me about your experience"
- "What projects have you worked on?"
- "What technologies do you know?"
- "Tell me about the Phoenix Platform"
- "What did you study?"
- "How can I contact you?"

## Customization

### Update Profile Data

Edit `src/data/profile.json` to customize:

- Your name, title, and tagline
- Professional summary
- Work experience with achievements
- Project portfolio with tech stacks
- Skills by category
- Education background
- Contact information

### Change Theme Colors

Edit `tailwind.config.ts` to customize colors:

```typescript
colors: {
  primary: {
    500: '#0ea5e9',  // Your brand color
    600: '#0284c7',
    700: '#0369a1',
  },
  accent: {
    500: '#8b5cf6',  // Accent color
  }
}
```

### Modify AI Behavior

Edit `src/lib/promptBuilder.ts` to adjust:

- System prompt instructions
- Response style (tone, length, format)
- Context extraction logic

## Available Scripts

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm start          # Start production server
npm run lint       # Run ESLint
npm run type-check # Run TypeScript type checking
```

## Future Enhancements

### Voice Integration (Planned)

The `/api/voice` endpoint is a placeholder for ElevenLabs integration. To implement:

1. Sign up for [ElevenLabs](https://elevenlabs.io/)
2. Add API key to `.env.local`
3. Uncomment and configure code in `src/app/api/voice/route.ts`

### Video Avatar (Planned)

The `/api/video` endpoint is a placeholder for TrueGen/D-ID integration. To implement:

1. Sign up for [D-ID](https://www.d-id.com/) or similar service
2. Add API key to `.env.local`
3. Uncomment and configure code in `src/app/api/video/route.ts`

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add `OPENAI_API_KEY` environment variable
4. Deploy

### Deploy to Other Platforms

This is a standard Next.js app and can be deployed to:

- Netlify
- AWS Amplify
- Railway
- Any Node.js hosting platform

## Environment Variables

Required:
- `OPENAI_API_KEY` - Your OpenAI API key

Optional:
- `OPENAI_MODEL` - Model to use (default: gpt-4-turbo-preview)

## Troubleshooting

### "OPENAI_API_KEY is not set" error

Make sure you've created `.env.local` and added your API key.

### Streaming not working

Check that:
1. Your OpenAI API key is valid
2. You have sufficient credits
3. The Edge runtime is enabled in `src/app/api/chat/route.ts`

### Avatar image not loading

Replace `public/avatar.png` with a valid image file (PNG, JPG, or SVG).

## License

MIT

## Support

For issues or questions, please open an issue on the GitHub repository.

---

Built with Next.js, TypeScript, Tailwind CSS, and OpenAI GPT-4
