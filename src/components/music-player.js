import { getTrackById } from '../data/music-tracks.js';
import { createElement } from '../utils/helpers.js';

let audioElement = null;
let isPlaying = false;
let currentTrackId = null;

export function initMusicPlayer(trackId, youtubeUrl = null) {
  stopMusic();
  
  if (youtubeUrl) {
    return initYouTubePlayer(youtubeUrl);
  }
  
  const track = getTrackById(trackId);
  if (!track) return null;
  
  currentTrackId = trackId;
  audioElement = new Audio(track.url);
  audioElement.loop = true;
  audioElement.volume = 0.3;
  
  return {
    play: () => playMusic(),
    pause: () => pauseMusic(),
    toggle: () => toggleMusic(),
    setVolume: (v) => { if (audioElement) audioElement.volume = v; },
    isPlaying: () => isPlaying,
  };
}

function playMusic() {
  if (audioElement) {
    audioElement.play().catch(e => console.log('Audio play prevented:', e));
    isPlaying = true;
  }
}

function pauseMusic() {
  if (audioElement) {
    audioElement.pause();
    isPlaying = false;
  }
}

function toggleMusic() {
  if (isPlaying) pauseMusic();
  else playMusic();
  return isPlaying;
}

export function stopMusic() {
  if (audioElement) {
    audioElement.pause();
    audioElement.src = '';
    audioElement = null;
  }
  isPlaying = false;
  currentTrackId = null;
  
  // Remove YouTube iframe if exists
  const ytFrame = document.getElementById('yt-player');
  if (ytFrame) ytFrame.remove();
}

function initYouTubePlayer(url) {
  const videoId = extractYouTubeId(url);
  if (!videoId) return null;
  
  const iframe = createElement('iframe', {
    id: 'yt-player',
    src: `https://www.youtube.com/embed/${videoId}?autoplay=1&loop=1&playlist=${videoId}&controls=0&showinfo=0&modestbranding=1&enablejsapi=1`,
    style: {
      position: 'fixed',
      top: '-9999px',
      left: '-9999px',
      width: '1px',
      height: '1px',
      opacity: '0',
      pointerEvents: 'none',
    },
    allow: 'autoplay',
  });
  
  document.body.appendChild(iframe);
  isPlaying = true;
  
  return {
    play: () => { isPlaying = true; },
    pause: () => { 
      iframe.remove();
      isPlaying = false;
    },
    toggle: () => {
      if (isPlaying) {
        iframe.remove();
        isPlaying = false;
      } else {
        document.body.appendChild(iframe);
        isPlaying = true;
      }
      return isPlaying;
    },
    setVolume: () => {},
    isPlaying: () => isPlaying,
  };
}

function extractYouTubeId(url) {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/,
    /youtube\.com\/embed\/([^?&\s]+)/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

export function createMusicToggleButton() {
  const btn = createElement('button', {
    className: 'music-toggle-btn',
    id: 'music-toggle',
    innerHTML: `
      <span class="music-icon playing">🔊</span>
      <span class="music-icon muted">🔇</span>
    `,
    onClick: () => {
      const playing = toggleMusic();
      btn.classList.toggle('is-muted', !playing);
    },
  });
  return btn;
}
