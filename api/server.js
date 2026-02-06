// server.js - Node.js backend for AI processing

const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;

// Main recommendation endpoint
app.post('/api/recommendations', async (req, res) => {
  try {
    const { currentVideo, watchHistory } = req.body;

    // Generate AI recommendations
    const aiRecommendations = await generateAIRecommendations(currentVideo, watchHistory);

    // Fetch real YouTube videos
    const videos = await fetchYouTubeVideos(aiRecommendations);

    res.json(videos);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Failed to generate recommendations' });
  }
});

async function generateAIRecommendations(currentVideo, watchHistory) {
  const historyContext = watchHistory
    .map(v => `- "${v.title}" by ${v.channelName}`)
    .join('\n');

  const prompt = `
Based on the following YouTube video and watch history, suggest 5 related videos:

Current Video:
- Title: "${currentVideo.title}"
- Channel: ${currentVideo.channelName}
- Description: ${currentVideo.description?.substring(0, 300)}
- Tags: ${currentVideo.tags?.slice(0, 10).join(', ')}

Recent Watch History:
${historyContext || 'No history'}

Return a JSON array with exactly 5 objects, each containing:
- searchQuery: specific search term to find this video on YouTube
- reason: brief explanation why this is recommended (max 50 chars)
- category: one word category (e.g., Tutorial, Entertainment, News)

Focus on:
1. Related topics and deeper exploration
2. Different perspectives on the same topic
3. Content from similar or related creators
4. Complementary learning content
5. Popular videos in the same niche
`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are a YouTube recommendation expert. Return only valid JSON array.'
      },
      {
        role: 'user',
        content: prompt
      }
    ],
    temperature: 0.7,
    max_tokens: 800
  });

  const content = completion.choices[0].message.content;
  
  // Parse JSON from response
  const jsonMatch = content.match(/\[[\s\S]*\]/);
  if (jsonMatch) {
    return JSON.parse(jsonMatch[0]);
  }
  
  throw new Error('Failed to parse AI response');
}

async function fetchYouTubeVideos(recommendations) {
  const videos = [];

  for (const rec of recommendations) {
    try {
      const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
        params: {
          part: 'snippet',
          q: rec.searchQuery,
          type: 'video',
          maxResults: 1,
          key: YOUTUBE_API_KEY
        }
      });

      if (response.data.items?.length > 0) {
        const item = response.data.items[0];
        videos.push({
          videoId: item.id.videoId,
          title: item.snippet.title,
          channelName: item.snippet.channelTitle,
          thumbnail: item.snippet.thumbnails.medium.url,
          reason: rec.reason,
          category: rec.category
        });
      }
    } catch (error) {
      console.error('YouTube API error:', error.message);
    }
  }

  return videos;
}

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});