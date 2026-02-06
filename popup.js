// popup.js - Handles popup UI and interactions

class PopupController {
  constructor() {
    this.currentVideo = null;
    this.init();
  }

  async init() {
    this.bindEvents();
    await this.loadSettings();
    await this.getCurrentVideo();
  }

  bindEvents() {
    document.getElementById('get-recommendations').addEventListener('click', 
      () => this.getRecommendations());
    
    document.getElementById('settings-btn').addEventListener('click', 
      () => this.showSettings());
    
    document.getElementById('history-btn').addEventListener('click', 
      () => this.showHistory());
    
    document.getElementById('save-settings').addEventListener('click', 
      () => this.saveSettings());
    
    document.getElementById('close-settings').addEventListener('click', 
      () => this.hideSettings());
  }

  async getCurrentVideo() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab.url?.includes('youtube.com/watch')) {
        this.showMessage('Please navigate to a YouTube video');
        document.getElementById('get-recommendations').disabled = true;
        return;
      }

      const response = await chrome.tabs.sendMessage(tab.id, { type: 'GET_CURRENT_VIDEO' });
      
      if (response) {
        this.currentVideo = response;
        this.displayCurrentVideo(response);
        document.getElementById('get-recommendations').disabled = false;
      }
    } catch (error) {
      console.error('Error getting current video:', error);
      this.showMessage('Error detecting video. Please refresh the page.');
    }
  }

  displayCurrentVideo(video) {
    const container = document.getElementById('video-info');
    
    container.innerHTML = `
      <img class="thumbnail" 
           src="https://img.youtube.com/vi/${video.videoId}/mqdefault.jpg" 
           alt="Video thumbnail">
      <div class="details">
        <div class="title">${this.escapeHtml(video.title)}</div>
        <div class="channel">${this.escapeHtml(video.channelName)}</div>
      </div>
    `;
  }

  async getRecommendations() {
    if (!this.currentVideo) {
      this.showMessage('No video detected');
      return;
    }

    this.showLoading(true);

    try {
      const response = await chrome.runtime.sendMessage({
        type: 'GET_RECOMMENDATIONS',
        data: this.currentVideo
      });

      if (response.success) {
        this.displayRecommendations(response.recommendations);
      } else {
        this.showError(response.error || 'Failed to get recommendations');
      }
    } catch (error) {
      console.error('Error:', error);
      this.showError('Failed to get recommendations. Please check your API settings.');
    } finally {
      this.showLoading(false);
    }
  }

  displayRecommendations(recommendations) {
    const container = document.getElementById('recommendations-list');
    
    if (!recommendations || recommendations.length === 0) {
      container.innerHTML = '<p class="placeholder">No recommendations found</p>';
      return;
    }

    container.innerHTML = recommendations.map(rec => `
      <div class="recommendation-card" data-video-id="${rec.videoId}">
        <img class="thumbnail" 
             src="${rec.thumbnail || `https://img.youtube.com/vi/${rec.videoId}/mqdefault.jpg`}" 
             alt="Video thumbnail">
        <div class="info">
          <div class="title">${this.escapeHtml(rec.title)}</div>
          <div class="channel">${this.escapeHtml(rec.channelName)}</div>
          <div class="reason">${this.escapeHtml(rec.reason)}</div>
          ${rec.category ? `<span class="category-tag">${this.escapeHtml(rec.category)}</span>` : ''}
        </div>
      </div>
    `).join('');

    // Add click handlers
    container.querySelectorAll('.recommendation-card').forEach(card => {
      card.addEventListener('click', () => {
        const videoId = card.dataset.videoId;
        chrome.tabs.create({ url: `https://www.youtube.com/watch?v=${videoId}` });
      });
    });
  }

  showLoading(show) {
    const overlay = document.getElementById('loading');
    overlay.classList.toggle('hidden', !show);
  }

  showMessage(message) {
    const container = document.getElementById('video-info');
    container.innerHTML = `<p class="loading">${message}</p>`;
  }

  showError(message) {
    const container = document.getElementById('recommendations-list');
    container.innerHTML = `<div class="error-message">${this.escapeHtml(message)}</div>`;
  }

  async loadSettings() {
    const settings = await chrome.storage.local.get([
      'openaiApiKey', 
      'youtubeApiKey', 
      'recommendationCount'
    ]);
    
    if (settings.openaiApiKey) {
      document.getElementById('api-key').value = settings.openaiApiKey;
    }
    if (settings.youtubeApiKey) {
      document.getElementById('youtube-api-key').value = settings.youtubeApiKey;
    }
    if (settings.recommendationCount) {
      document.getElementById('recommendation-count').value = settings.recommendationCount;
    }
  }

  async saveSettings() {
    const settings = {
      openaiApiKey: document.getElementById('api-key').value,
      youtubeApiKey: document.getElementById('youtube-api-key').value,
      recommendationCount: document.getElementById('recommendation-count').value
    };

    await chrome.storage.local.set(settings);
    this.hideSettings();
    
    // Show confirmation
    alert('Settings saved!');
  }

  showSettings() {
    document.getElementById('settings-modal').classList.remove('hidden');
  }

  hideSettings() {
    document.getElementById('settings-modal').classList.add('hidden');
  }

  async showHistory() {
    const response = await chrome.runtime.sendMessage({ type: 'GET_HISTORY' });
    const history = response.history || [];
    
    const container = document.getElementById('recommendations-list');
    
    if (history.length === 0) {
      container.innerHTML = '<p class="placeholder">No watch history yet</p>';
      return;
    }

    document.querySelector('.recommendations h2').textContent = 'Watch History';
    
    container.innerHTML = history.slice(-10).reverse().map(video => `
      <div class="recommendation-card" data-video-id="${video.videoId}">
        <img class="thumbnail" 
             src="https://img.youtube.com/vi/${video.videoId}/mqdefault.jpg" 
             alt="Video thumbnail">
        <div class="info">
          <div class="title">${this.escapeHtml(video.title)}</div>
          <div class="channel">${this.escapeHtml(video.channelName)}</div>
        </div>
      </div>
    `).join('');
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text || '';
    return div.innerHTML;
  }
}

// Initialize popup
document.addEventListener('DOMContentLoaded', () => {
  new PopupController();
});