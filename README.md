# 🎬 YouTube AI Recommender

<div align="center">

![YouTube AI Recommender](https://img.shields.io/badge/YouTube-AI_Recommender-red?style=for-the-badge&logo=youtube)
![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-blue?style=for-the-badge&logo=google-chrome)
![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4-green?style=for-the-badge&logo=openai)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

**Transform YouTube into your personalized learning platform with AI-powered video recommendations that actually understand what you want to watch next.**




</div>

---

## 🤔 Why This Extension?

YouTube's algorithm optimizes for **watch time**, not **your time**. Our AI understands:

- 🎯 **Your actual interests** - Not just clickbait
- 📚 **Learning paths** - Build knowledge progressively  
- 🔄 **Diverse perspectives** - Escape echo chambers
- ⏰ **Quality over quantity** - Respect your time

> **"Finally, recommendations that don't lead me down rabbit holes!"** - Beta User

---

## ✨ Features

### 🚀 Core Features

| Feature | Description | Status |
|---------|-------------|---------|
| 🤖 **AI-Powered Analysis** | Uses GPT-4 to understand video context and your preferences | ✅ Ready |
| 🎬 **Smart Detection** | Automatically detects current YouTube video | ✅ Ready |
| 📊 **Personalized Learning** | Builds knowledge graphs based on watch history | ✅ Ready |
| 🔍 **Multi-Perspective** | Shows different viewpoints on topics | ✅ Ready |
| 💾 **Privacy First** | All data stored locally, no tracking | ✅ Ready |
| 🎨 **Beautiful UI** | Modern dark theme with smooth animations | ✅ Ready |

### 🎯 Unique Features

- **Anti-Rabbit Hole Mode** - Prevents endless scrolling with diverse recommendations
- **Learning Path Builder** - Creates structured learning sequences
- **Focus Mode** - Filters out distracting content
- **Watch History Insights** - Understand your viewing patterns

---



---

## 🚀 Installation

### Option 1: Quick Install (Recommended)

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/youtube-ai-recommender.git
   cd youtube-ai-recommender
   ```

2. **Install dependencies**
   ```bash
   # Install backend dependencies
   cd api && npm install
   cd ..
   ```

3. **Configure API Keys**
   ```bash
   # Copy example env file
   cp api/.env.example api/.env
   
   # Add your keys to api/.env:
   # OPENAI_API_KEY=sk-xxxxx
   # YOUTUBE_API_KEY=AIzaxxxxx
   ```

4. **Load in Chrome**
   - Open `chrome://extensions/`
   - Enable "Developer mode" (top right)
   - Click "Load unpacked"
   - Select the `youtube-ai-recommender` folder

5. **Start the backend** (Optional - for advanced features)
   ```bash
   cd api && npm start
   ```

### Option 2: Chrome Web Store (Coming Soon)

<a href="#">
  <img src="https://img.shields.io/badge/Coming_Soon-Chrome_Web_Store-blue?style=for-the-badge&logo=google-chrome" alt="Chrome Web Store">
</a>

---

## 🔑 API Keys Setup

### Required Keys

1. **OpenAI API Key** (Required)
   - Get it here: [OpenAI Platform](https://platform.openai.com/api-keys)
   - Cost: ~$0.002 per recommendation set
   - Free tier: $5 credit for new users

2. **YouTube Data API** (Required)
   - Get it here: [Google Cloud Console](https://console.cloud.google.com/)
   - Cost: FREE (10,000 units/day)
   - [Setup Guide](https://developers.google.com/youtube/v3/getting-started)

### Configuration

1. Click the extension icon
2. Go to ⚙️ Settings
3. Enter your API keys
4. Save and enjoy!

---

## 🎮 Usage

### Basic Usage

1. **Navigate to any YouTube video**
2. **Click the extension icon** in your toolbar
3. **Click "Get AI Recommendations"**
4. **Browse personalized suggestions**
5. **Click any recommendation to watch**

### Advanced Features

#### 🎯 Learning Mode
```javascript
// Activate in settings
{
  "mode": "learning",
  "focus": "web_development",
  "level": "intermediate"
}
```

#### 🔄 Perspective Mode
```javascript
// Get different viewpoints
{
  "mode": "perspectives",
  "topic": "current_video",
  "variety": "high"
}
```

#### 📊 Analytics Dashboard
- View watch patterns
- Track learning progress
- Identify time wasters

---

## 🛠️ Development

### Prerequisites

- Node.js 18+ 
- Chrome/Brave Browser
- OpenAI API Key
- YouTube Data API Key

### Local Development

```bash
# Clone repository
git clone https://github.com/yourusername/youtube-ai-recommender.git
cd youtube-ai-recommender

# Install dependencies
cd api && npm install

# Set up environment
cp .env.example .env
# Add your API keys to .env

# Start backend server
npm run dev

# Load extension in Chrome
# 1. Go to chrome://extensions/
# 2. Enable Developer Mode
# 3. Load unpacked -> select project folder
```

### Project Structure

```
youtube-ai-recommender/
├── manifest.json          # Extension configuration
├── popup.html            # Popup interface
├── popup.css             # Popup styles
├── popup.js              # Popup logic
├── content.js            # YouTube page interaction
├── background.js         # Background service worker
├── api/
│   ├── server.js        # Express backend
│   ├── package.json     # Node dependencies
│   └── .env.example     # Environment template
└── icons/               # Extension icons
```

### Testing

```bash
# Run tests
npm test

# Manual testing
1. Load extension in Chrome
2. Navigate to YouTube
3. Open DevTools Console
4. Check for errors
```

---

## 🔧 Configuration

### Extension Settings

```javascript
{
  "recommendations": {
    "count": 5,              // Number of recommendations
    "diversity": 0.7,        // 0-1, higher = more diverse
    "learning_focus": 0.8,   // 0-1, higher = more educational
    "language": "en"         // Content language
  },
  "privacy": {
    "store_history": true,   // Store watch history locally
    "anonymous_mode": false, // Don't send video details to AI
    "clear_on_exit": false  // Clear data when browser closes
  },
  "ui": {
    "theme": "dark",        // dark/light/auto
    "compact_mode": false,  // Smaller UI
    "show_reasons": true    // Show why recommended
  }
}
```

### Backend Configuration (.env)

```env
# API Keys
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxx
YOUTUBE_API_KEY=AIzaxxxxxxxxxxxxxxx

# Server Config
PORT=3000
NODE_ENV=development

# AI Settings
AI_MODEL=gpt-4o-mini
MAX_TOKENS=1000
TEMPERATURE=0.7

# Cache Settings
ENABLE_CACHE=true
CACHE_TTL=3600
```

---

## 📡 API Reference

### Get Recommendations

```javascript
POST /api/recommendations
Content-Type: application/json

{
  "currentVideo": {
    "videoId": "dQw4w9WgXcQ",
    "title": "Video Title",
    "channelName": "Channel",
    "tags": ["tag1", "tag2"]
  },
  "settings": {
    "count": 5,
    "mode": "balanced"
  }
}

Response:
{
  "recommendations": [
    {
      "videoId": "abc123",
      "title": "Recommended Video",
      "channelName": "Creator",
      "thumbnail": "https://...",
      "reason": "Related to your interests",
      "score": 0.95
    }
  ]
}
```

---

## 🤝 Contributing

We love contributions! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

### Quick Start for Contributors

```bash
# Fork & clone
git clone https://github.com/YOUR_USERNAME/youtube-ai-recommender.git

# Create feature branch
git checkout -b feature/amazing-feature

# Make changes & test
npm test

# Commit with conventional commits
git commit -m "feat: add amazing feature"

# Push & create PR
git push origin feature/amazing-feature
```

### Contribution Ideas

- 🌐 Add language support
- 🎨 Create new themes
- 🧪 Improve AI prompts
- 📊 Add analytics features
- 🔧 Optimize performance

---

## 📈 Roadmap

### Version 1.0 (Current)
- ✅ Basic recommendation engine
- ✅ YouTube integration
- ✅ OpenAI integration
- ✅ Beautiful UI

### Version 2.0 (Q1 2025)
- 🔄 Learning path builder
- 📊 Advanced analytics
- 🌐 Multi-language support
- 🎯 Custom AI models

### Version 3.0 (Q2 2025)
- 👥 Social features
- 📱 Mobile companion app
- 🤖 Local AI option
- 💰 Premium features

---

## ❓ FAQ

<details>
<summary><b>Is this free to use?</b></summary>

The extension is free! You'll need your own API keys:
- OpenAI: ~$0.002 per recommendation set
- YouTube API: Free (10,000 units/day)
</details>

<details>
<summary><b>Is my data private?</b></summary>

Yes! We:
- Store all data locally on your device
- Don't track or sell your information
- Only send video titles to OpenAI for processing
- Never store your watch history on our servers
</details>

<details>
<summary><b>Can I use this offline?</b></summary>

The extension needs internet for:
- Fetching recommendations (OpenAI API)
- Loading video information (YouTube API)
- But your settings and history work offline!
</details>

<details>
<summary><b>How is this different from YouTube's recommendations?</b></summary>

| YouTube Algorithm | Our AI Recommender |
|------------------|-------------------|
| Optimizes for watch time | Optimizes for value |
| Creates echo chambers | Shows diverse perspectives |
| Promotes viral content | Promotes quality content |
| Tracks everything | Privacy-first approach |
</details>

---

## 🐛 Troubleshooting

### Common Issues

| Problem | Solution |
|---------|----------|
| Extension not loading | Check manifest.json syntax, reload extension |
| No recommendations | Verify API keys are correct and have credits |
| Popup blank | Open DevTools, check for console errors |
| Can't detect video | Refresh YouTube page, check permissions |

### Debug Mode

```javascript
// Enable debug mode in console
localStorage.setItem('DEBUG_MODE', 'true');

// View logs
chrome.storage.local.get(null, console.log);

// Test API
fetch('http://localhost:3000/health')
  .then(r => r.json())
  .then(console.log);
```

---

## 📜 License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file.

```
MIT License

Copyright (c) 2024 YouTube AI Recommender

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction...
```

---

## 🙏 Acknowledgments

- [OpenAI](https://openai.com) - GPT-4 API
- [YouTube](https://developers.google.com/youtube) - Data API
- [Chrome Extensions](https://developer.chrome.com/docs/extensions/) - Platform
- All our [contributors](https://github.com/yourusername/youtube-ai-recommender/graphs/contributors)!

---

## 📞 Support

- 📧 Email: saifali9b@gmail.com
  
- 🐛 Issues: [GitHub Issues](https://github.com/saifyali05/youtube-ai-recommender/issues)
  

---

## ⭐ Star History

[![Star History Chart](https://api.star-history.com/svg?repos=saifyali05/youtube-ai-recommender&type=Date)](https://star-history.com/#saifyali05/youtube-ai-recommender&Date)

---

<div align="center">

**Built with ❤️ by developers who were tired of YouTube's rabbit holes**

[⬆ Back to Top](#-youtube-ai-recommender)

</div>

---

## 🔥 Quick Links

<div align="center">

[![Install Extension](https://img.shields.io/badge/Install-Extension-red?style=for-the-badge&logo=google-chrome)](https://chrome.google.com/webstore)
[![Watch Demo](https://img.shields.io/badge/Watch-Demo-red?style=for-the-badge&logo=youtube)](https://youtube.com)
[![Report Bug](https://img.shields.io/badge/Report-Bug-orange?style=for-the-badge&logo=github)](https://github.com/yourusername/youtube-ai-recommender/issues)
[![Request Feature](https://img.shields.io/badge/Request-Feature-green?style=for-the-badge&logo=github)](https://github.com/yourusername/youtube-ai-recommender/issues)

</div>
