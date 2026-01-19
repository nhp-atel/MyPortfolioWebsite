# Deploying to Render

This guide will help you deploy your AI Portfolio website to Render.

## Prerequisites

- A [Render account](https://render.com) (free tier available)
- Your OpenAI API key
- Your ElevenLabs API key (optional, for text-to-speech features)

## Deployment Steps

### Option 1: Deploy with render.yaml (Recommended)

1. **Push your code to GitHub** (if not already done):
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Create a new Web Service on Render**:
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Click "New +" and select "Blueprint"
   - Connect your GitHub repository
   - Render will automatically detect the `render.yaml` file

3. **Set your environment variables**:
   - In the Render dashboard, go to your service
   - Navigate to "Environment" tab
   - Add the following secret environment variables:
     - `OPENAI_API_KEY`: Your OpenAI API key
     - `ELEVENLABS_API_KEY`: Your ElevenLabs API key (if using text-to-speech)

4. **Deploy**:
   - Render will automatically deploy your application
   - Wait for the build to complete (usually 2-5 minutes)
   - Your site will be live at `https://your-service-name.onrender.com`

### Option 2: Manual Deployment

1. **Push your code to GitHub** (same as above)

2. **Create a new Web Service**:
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Click "New +" and select "Web Service"
   - Connect your GitHub repository

3. **Configure the service**:
   - Name: `ai-portfolio` (or your preferred name)
   - Runtime: `Node`
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Plan: `Free` (or your preferred plan)

4. **Add environment variables**:
   - `NODE_VERSION`: `20`
   - `OPENAI_API_KEY`: Your OpenAI API key (secret)
   - `OPENAI_MODEL`: `gpt-4o-mini`
   - `ELEVENLABS_API_KEY`: Your ElevenLabs API key (secret)
   - `ELEVENLABS_VOICE_ID`: `pNInz6obpgDQGcFmaJgB`

5. **Deploy**:
   - Click "Create Web Service"
   - Render will build and deploy your application

## Important Notes

- **Free tier limitations**: Render's free tier may spin down after inactivity. The first request after inactivity may take 30-60 seconds to respond.
- **Environment variables**: Never commit your `.env.local` file to version control. Always set secrets through Render's dashboard.
- **Automatic deploys**: Render will automatically redeploy when you push changes to your connected GitHub branch.

## Troubleshooting

### Build Fails
- Check the build logs in Render dashboard
- Ensure all dependencies are in `package.json`
- Verify Node version compatibility

### Runtime Errors
- Check the logs in Render dashboard under "Logs" tab
- Verify all environment variables are set correctly
- Ensure your OpenAI API key has sufficient credits

### API Errors
- Verify your OpenAI API key is valid and has credits
- Check if you're hitting rate limits
- Review the OPENAI_MODEL value matches your API access

## Support

If you encounter issues, check:
- [Render Documentation](https://render.com/docs)
- [Next.js Deployment Guide](https://nextjs.org/docs/deployment)
