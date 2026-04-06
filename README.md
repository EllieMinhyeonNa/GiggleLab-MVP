# GiggleLab MVP

An expressive text generator that transforms your messages with emoji tones using Google Gemini AI.

## Setup Instructions

### 1. Get Your Gemini API Key

1. Visit: https://makersuite.google.com/app/apikey
2. Click "Create API Key" or "Get API Key"
3. Copy your API key (keep it secret!)

### 2. Set Up Environment Variable

**On Mac/Linux:**
```bash
export GEMINI_API_KEY="your-api-key-here"
```

**Or create a .env file:**
```bash
echo "GEMINI_API_KEY=your-api-key-here" > .env
```

Then update server.js to load from .env (optional - install dotenv package)

### 3. Start the Server

```bash
npm start
```

The server will run on http://localhost:3000

### 4. Open the App

Open your browser and go to:
```
http://localhost:3000/index.html
```

Or simply open `index.html` in your browser after the server is running.

## How to Use

1. **Choose your language** from the dropdown
2. **Type your message** in the text area
3. **Select an emoji tone** from the grid
4. **Click "Get giggling!"** to generate variations
5. **See your creative variations** appear below

## Free Tier Limits

Google Gemini offers a generous free tier:
- 15 requests per minute
- 1,500 requests per day
- Perfect for testing and MVP development

## Files

- `index.html` - Frontend UI
- `server.js` - Backend API server
- `package.json` - Dependencies
- `expressive-text-generator.html` - Original prototype

## Troubleshooting

**Error: "API key not configured"**
- Make sure you set the GEMINI_API_KEY environment variable before starting the server

**Error: "Failed to fetch"**
- Make sure the server is running on port 3000
- Check if another app is using port 3000

**Server won't start**
- Make sure you ran `npm install` first
- Check if Node.js is installed: `node --version`
