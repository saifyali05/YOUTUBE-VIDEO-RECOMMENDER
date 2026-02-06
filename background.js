// background.js - Handles API calls and AI processing

const API_CONFIG = {
  // Option 1: OpenAI
  OPENAI_API_KEY: 'your-openai-api-key',
  
  // Option 2: Your own backend
  BACKEND_URL: 'http://localhost:3000',
  
  // YouTube Data API (for fetching video details)
  YOUTUBE_API_KEY: 'your-youtube-api-key'
};

class AIRecommendationEngine {
  constructor() {
    this.watchHistory = [];
    this.loadHistory();
  }

  async loadHistory() {
    const result = await chrome.storage.local.get(['watchHistory']);
    this.watchHistory = result.watchHistory || [];
  }

  async saveHistory() {
    // Keep last 50 videos
    this.watchHistory = this.watchHistory.slice(-50);
    await chrome.storage.local.set({ watchHistory: this.watchHistory });
  }

  addToHistory(videoInfo) {
    this.watchHistory.push(videoInfo);
    this.saveHistory();
  }

  async getRecommendations(currentVideo) {
    try {
      // Option 1: Use OpenAI API directly
      // return await this.getOpenAIRecommendations(currentVideo);
      
      // Option 2: Use your backend
      return await this.getBackendRecommendations(currentVideo);
    } catch (error) {
      console.error('Error getting recommendations:', error);
      return this.getFallbackRecommendations(currentVideo);
    }
  }

  async getOpenAIRecommendations(currentVideo) {
    const prompt = this.buildPrompt(currentVideo);
    
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_CONFIG.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are a YouTube video recommendation expert. Based on the user's current video and watch history, suggest 5 related videos they might enjoy. Return a JSON array with objects containing: title, searchQuery (to find on YouTube), reason (why recommended), category.`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 1000
      })
    });

    const data = await response.json();
    const recommendations = JSON.parse(data.choices[0].message.content);
    
    // Fetch real YouTube videos based on search queries
    return await this.fetchYouTubeVideos(recommendations);
  }

  async getBackendRecommendations(currentVideo) {
    const response = await fetch(`${API_CONFIG.BACKEND_URL}/api/recommendations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        currentVideo,
        watchHistory: this.watchHistory.slice(-10)
      })
    });

    return await response.json();
  }

  buildPrompt(currentVideo) {
    const historyContext = this.watchHistory.slice(-5).map(v => 
      `- "${v.title}" by ${v.channelName}`
    ).join('\n');

    return `
Current Video:
- Title: "${currentVideo.title}"
- Channel: ${currentVideo.channelName}
- Description: ${currentVideo.description?.substring(0, 200)}
- Tags: ${currentVideo.tags?.join(', ')}

Recent Watch History:
${historyContext || 'No history available'}

Please suggest 5 related videos the user might enjoy. Consider:
1. Similar topics and themes
2. Same or similar creators
3. Related but different perspectives
4. Deeper dives into mentioned topics
5. Complementary content

Return as JSON array.
    `;
  }

  async fetchYouTubeVideos(recommendations) {
    const videos = [];
    
    for (const rec of recommendations) {
      try {
        const searchResponse = await fetch(
          `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(rec.searchQuery)}&type=video&maxResults=1&key=${API_CONFIG.YOUTUBE_API_KEY}`
        );
        
        const searchData = await searchResponse.json();
        
        if (searchData.items && searchData.items.length > 0) {
          const video = searchData.items[0];
          videos.push({
            videoId: video.id.videoId,
            title: video.snippet.title,
            channelName: video.snippet.channelTitle,
            thumbnail: video.snippet.thumbnails.medium.url,
            reason: rec.reason,
            category: rec.category
          });
        }
      } catch (error) {
        console.error('Error fetching video:', error);
      }
    }
    
    return videos;
  }

  async getFallbackRecommendations(currentVideo) {
    // Fallback: Use YouTube API to get related videos
    try {
      const response = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&relatedToVideoId=${currentVideo.videoId}&type=video&maxResults=5&key=${API_CONFIG.YOUTUBE_API_KEY}`
      );
      
      const data = await response.json();
      
      return data.items.map(item => ({
        videoId: item.id.videoId,
        title: item.snippet.title,
        channelName: item.snippet.channelTitle,
        thumbnail: item.snippet.thumbnails.medium.url,
        reason: 'Related to current video',
        category: 'Related'
      }));
    } catch (error) {
      return [];
    }
  }
}

const recommendationEngine = new AIRecommendationEngine();

// Listen for messages
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'VIDEO_INFO') {
    recommendationEngine.addToHistory(request.data);
  }
  
  if (request.type === 'GET_RECOMMENDATIONS') {
    recommendationEngine.getRecommendations(request.data)
      .then(recommendations => sendResponse({ success: true, recommendations }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true; // Keep channel open for async response
  }
  
  if (request.type === 'GET_HISTORY') {
    sendResponse({ history: recommendationEngine.watchHistory });
  }
  
  return true;
});