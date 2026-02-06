// content.js - Extracts video information from YouTube

class YouTubeVideoExtractor {
  constructor() {
    this.currentVideoId = null;
    this.init();
  }

  init() {
    // Listen for URL changes (YouTube is SPA)
    this.observeUrlChanges();
    this.extractVideoInfo();
  }

  observeUrlChanges() {
    let lastUrl = location.href;
    
    new MutationObserver(() => {
      const currentUrl = location.href;
      if (currentUrl !== lastUrl) {
        lastUrl = currentUrl;
        this.extractVideoInfo();
      }
    }).observe(document.body, { subtree: true, childList: true });
  }

  getVideoId() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('v');
  }

  async extractVideoInfo() {
    const videoId = this.getVideoId();
    
    if (!videoId || videoId === this.currentVideoId) return;
    
    this.currentVideoId = videoId;

    // Wait for page to load
    await this.waitForElement('h1.ytd-video-primary-info-renderer, h1.ytd-watch-metadata');

    const videoInfo = {
      videoId: videoId,
      title: this.getTitle(),
      channelName: this.getChannelName(),
      description: this.getDescription(),
      tags: this.getTags(),
      category: this.getCategory(),
      timestamp: Date.now()
    };

    // Send to background script
    chrome.runtime.sendMessage({
      type: 'VIDEO_INFO',
      data: videoInfo
    });

    console.log('Video Info Extracted:', videoInfo);
  }

  waitForElement(selector, timeout = 5000) {
    return new Promise((resolve) => {
      const element = document.querySelector(selector);
      if (element) {
        resolve(element);
        return;
      }

      const observer = new MutationObserver(() => {
        const element = document.querySelector(selector);
        if (element) {
          observer.disconnect();
          resolve(element);
        }
      });

      observer.observe(document.body, { childList: true, subtree: true });

      setTimeout(() => {
        observer.disconnect();
        resolve(null);
      }, timeout);
    });
  }

  getTitle() {
    const selectors = [
      'h1.ytd-video-primary-info-renderer yt-formatted-string',
      'h1.ytd-watch-metadata yt-formatted-string',
      '#title h1',
      'h1.title'
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element) return element.textContent.trim();
    }
    return '';
  }

  getChannelName() {
    const selectors = [
      '#channel-name yt-formatted-string a',
      'ytd-channel-name yt-formatted-string a',
      '#owner-name a'
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element) return element.textContent.trim();
    }
    return '';
  }

  getDescription() {
    const selectors = [
      '#description-inline-expander yt-formatted-string',
      '#description yt-formatted-string',
      'ytd-text-inline-expander'
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element) return element.textContent.trim().substring(0, 500);
    }
    return '';
  }

  getTags() {
    const metaKeywords = document.querySelector('meta[name="keywords"]');
    if (metaKeywords) {
      return metaKeywords.content.split(',').map(tag => tag.trim());
    }
    return [];
  }

  getCategory() {
    const categoryMeta = document.querySelector('meta[itemprop="genre"]');
    return categoryMeta ? categoryMeta.content : '';
  }
}

// Initialize extractor
const extractor = new YouTubeVideoExtractor();

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'GET_CURRENT_VIDEO') {
    sendResponse({
      videoId: extractor.getVideoId(),
      title: extractor.getTitle(),
      channelName: extractor.getChannelName(),
      description: extractor.getDescription(),
      tags: extractor.getTags()
    });
  }
  return true;
});