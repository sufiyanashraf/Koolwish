import { createElement } from '../utils/helpers.js';

let audioCtx = null;
let isPlaying = false;
let currentPlayer = null;
let gainNode = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    gainNode = audioCtx.createGain();
    gainNode.gain.value = 0.25;
    gainNode.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

// ── Synthesized music generators ──

function createMelodyPlayer(notePatterns, bpm, waveType = 'sine') {
  const ctx = getAudioContext();
  let timeouts = [];
  let running = false;

  function playLoop() {
    if (!running) return;
    const beatLen = 60 / bpm;
    let time = 0;

    notePatterns.forEach(({ freq, dur, delay }) => {
      const t = setTimeout(() => {
        if (!running) return;
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = waveType;
        osc.frequency.value = freq;
        env.gain.setValueAtTime(0, ctx.currentTime);
        env.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.05);
        env.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur * beatLen);
        osc.connect(env);
        env.connect(gainNode);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + dur * beatLen);
      }, (time + (delay || 0)) * beatLen * 1000);
      timeouts.push(t);
      time += dur * beatLen;
    });

    // Loop after all notes
    const loopT = setTimeout(() => { if (running) playLoop(); }, time * 1000 + 200);
    timeouts.push(loopT);
  }

  return {
    start() { running = true; playLoop(); },
    stop() { running = false; timeouts.forEach(clearTimeout); timeouts = []; },
  };
}

// ── Pre-built track generators ──

const TRACK_GENERATORS = {
  'happy-celebration': () => {
    // Happy birthday-style melody in C major
    const notes = [
      { freq: 262, dur: 0.5 }, { freq: 262, dur: 0.5 }, { freq: 294, dur: 1 }, { freq: 262, dur: 1 },
      { freq: 349, dur: 1 }, { freq: 330, dur: 2 },
      { freq: 262, dur: 0.5 }, { freq: 262, dur: 0.5 }, { freq: 294, dur: 1 }, { freq: 262, dur: 1 },
      { freq: 392, dur: 1 }, { freq: 349, dur: 2 },
      { freq: 262, dur: 0.5 }, { freq: 262, dur: 0.5 }, { freq: 523, dur: 1 }, { freq: 440, dur: 1 },
      { freq: 349, dur: 1 }, { freq: 330, dur: 1 }, { freq: 294, dur: 1 },
    ];
    return createMelodyPlayer(notes, 120, 'sine');
  },

  'gentle-piano': () => {
    const notes = [
      { freq: 330, dur: 1.5 }, { freq: 392, dur: 1 }, { freq: 440, dur: 1.5 }, { freq: 392, dur: 1 },
      { freq: 330, dur: 1 }, { freq: 294, dur: 1.5 }, { freq: 262, dur: 2 },
      { freq: 294, dur: 1 }, { freq: 330, dur: 1.5 }, { freq: 392, dur: 1 }, { freq: 349, dur: 2 },
    ];
    return createMelodyPlayer(notes, 72, 'triangle');
  },

  'upbeat-party': () => {
    const notes = [
      { freq: 440, dur: 0.25 }, { freq: 523, dur: 0.25 }, { freq: 587, dur: 0.5 }, { freq: 523, dur: 0.25 },
      { freq: 440, dur: 0.25 }, { freq: 523, dur: 0.5 }, { freq: 659, dur: 0.5 }, { freq: 587, dur: 1 },
      { freq: 440, dur: 0.25 }, { freq: 523, dur: 0.25 }, { freq: 659, dur: 0.5 }, { freq: 587, dur: 0.5 },
      { freq: 523, dur: 0.5 }, { freq: 440, dur: 1 },
    ];
    return createMelodyPlayer(notes, 140, 'square');
  },

  'romantic-strings': () => {
    const notes = [
      { freq: 262, dur: 2 }, { freq: 330, dur: 2 }, { freq: 392, dur: 2 }, { freq: 349, dur: 2 },
      { freq: 330, dur: 2 }, { freq: 294, dur: 2 }, { freq: 262, dur: 3 },
    ];
    return createMelodyPlayer(notes, 60, 'sine');
  },

  'festive-bells': () => {
    const notes = [
      { freq: 659, dur: 0.5 }, { freq: 659, dur: 0.5 }, { freq: 659, dur: 1 },
      { freq: 659, dur: 0.5 }, { freq: 659, dur: 0.5 }, { freq: 659, dur: 1 },
      { freq: 659, dur: 0.5 }, { freq: 784, dur: 0.5 }, { freq: 523, dur: 0.75 }, { freq: 587, dur: 0.25 },
      { freq: 659, dur: 2 },
    ];
    return createMelodyPlayer(notes, 110, 'triangle');
  },

  'dreamy-ambient': () => {
    const notes = [
      { freq: 220, dur: 3 }, { freq: 262, dur: 3 }, { freq: 330, dur: 3 },
      { freq: 294, dur: 3 }, { freq: 262, dur: 3 }, { freq: 220, dur: 4 },
    ];
    return createMelodyPlayer(notes, 50, 'sine');
  },

  'acoustic-joy': () => {
    const notes = [
      { freq: 330, dur: 0.5 }, { freq: 392, dur: 0.5 }, { freq: 440, dur: 0.5 }, { freq: 494, dur: 0.5 },
      { freq: 523, dur: 1 }, { freq: 494, dur: 0.5 }, { freq: 440, dur: 0.5 },
      { freq: 392, dur: 1 }, { freq: 330, dur: 1 }, { freq: 294, dur: 1.5 },
    ];
    return createMelodyPlayer(notes, 100, 'triangle');
  },

  'lullaby': () => {
    const notes = [
      { freq: 330, dur: 1.5 }, { freq: 330, dur: 0.5 }, { freq: 392, dur: 2 },
      { freq: 330, dur: 1.5 }, { freq: 330, dur: 0.5 }, { freq: 392, dur: 2 },
      { freq: 330, dur: 1 }, { freq: 392, dur: 1 }, { freq: 440, dur: 1 }, { freq: 392, dur: 1 },
      { freq: 330, dur: 2 }, { freq: 294, dur: 2 },
    ];
    return createMelodyPlayer(notes, 60, 'sine');
  },
};

// ── Public API ──

export function initMusicPlayer(trackId, youtubeUrl = null) {
  stopMusic();

  if (youtubeUrl) {
    return initYouTubePlayer(youtubeUrl);
  }

  const generator = TRACK_GENERATORS[trackId];
  if (!generator) return null;

  currentPlayer = generator();

  return {
    play: () => { currentPlayer.start(); isPlaying = true; },
    pause: () => { currentPlayer.stop(); isPlaying = false; },
    toggle: () => {
      if (isPlaying) { currentPlayer.stop(); isPlaying = false; }
      else { currentPlayer.start(); isPlaying = true; }
      return isPlaying;
    },
    setVolume: (v) => { if (gainNode) gainNode.gain.value = v; },
    isPlaying: () => isPlaying,
  };
}

export function stopMusic() {
  if (currentPlayer) {
    currentPlayer.stop();
    currentPlayer = null;
  }
  isPlaying = false;

  const ytContainer = document.getElementById('yt-player-container');
  if (ytContainer) ytContainer.remove();
}

function initYouTubePlayer(url) {
  const videoId = extractYouTubeId(url);
  if (!videoId) return null;

  let ytPlayer = null;
  let ytReady = false;
  let pendingPlay = false;

  // Load the YouTube IFrame API script if not already loaded
  if (!window.YT) {
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  }

  // Create container for the player
  const container = createElement('div', {
    id: 'yt-player-container',
    style: {
      position: 'fixed',
      bottom: '0',
      right: '0',
      width: '200px',
      height: '120px',
      opacity: '0.01',
      pointerEvents: 'none',
      zIndex: '-1',
    },
  });
  const playerDiv = createElement('div', { id: 'yt-player-div' });
  container.appendChild(playerDiv);
  document.body.appendChild(container);

  function createPlayer() {
    ytPlayer = new window.YT.Player('yt-player-div', {
      height: '120',
      width: '200',
      videoId: videoId,
      playerVars: {
        autoplay: 0,
        loop: 1,
        playlist: videoId,
        controls: 0,
        modestbranding: 1,
        rel: 0,
        showinfo: 0,
        origin: window.location.origin,
      },
      events: {
        onReady: () => {
          ytReady = true;
          ytPlayer.setVolume(40);
          if (pendingPlay) {
            ytPlayer.playVideo();
            isPlaying = true;
          }
        },
        onError: (e) => {
          console.error('YouTube player error:', e.data);
        },
      },
    });
  }

  // Wait for API or create immediately
  if (window.YT && window.YT.Player) {
    createPlayer();
  } else {
    window.onYouTubeIframeAPIReady = createPlayer;
  }

  return {
    play: () => {
      if (ytReady && ytPlayer) {
        ytPlayer.playVideo();
        isPlaying = true;
      } else {
        pendingPlay = true;
      }
    },
    pause: () => {
      if (ytReady && ytPlayer) ytPlayer.pauseVideo();
      isPlaying = false;
      pendingPlay = false;
    },
    toggle: () => {
      if (isPlaying) {
        if (ytReady && ytPlayer) ytPlayer.pauseVideo();
        isPlaying = false;
      } else {
        if (ytReady && ytPlayer) ytPlayer.playVideo();
        else pendingPlay = true;
        isPlaying = true;
      }
      return isPlaying;
    },
    setVolume: (v) => {
      if (ytReady && ytPlayer) ytPlayer.setVolume(v * 100);
    },
    isPlaying: () => isPlaying,
  };
}

function extractYouTubeId(url) {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([^&\s#]+)/,
    /(?:youtu\.be\/)([^?&\s#]+)/,
    /youtube\.com\/embed\/([^?&\s#]+)/,
    /youtube\.com\/shorts\/([^?&\s#]+)/,
    /music\.youtube\.com\/watch\?v=([^&\s#]+)/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

// ── Firework Sound Effect ──

export function playFireworkSound() {
  const ctx = getAudioContext();

  // Whistle up (rocket launch)
  const osc1 = ctx.createOscillator();
  const g1 = ctx.createGain();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(300, ctx.currentTime);
  osc1.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.3);
  g1.gain.setValueAtTime(0.06, ctx.currentTime);
  g1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
  osc1.connect(g1);
  g1.connect(ctx.destination);
  osc1.start(ctx.currentTime);
  osc1.stop(ctx.currentTime + 0.35);

  // Boom (explosion) — noise burst
  const bufferSize = ctx.sampleRate * 0.4;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const g2 = ctx.createGain();
  g2.gain.setValueAtTime(0, ctx.currentTime + 0.28);
  g2.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.32);
  g2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
  // Low-pass for bassy boom
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 800;
  noise.connect(filter);
  filter.connect(g2);
  g2.connect(ctx.destination);
  noise.start(ctx.currentTime + 0.28);
  noise.stop(ctx.currentTime + 0.7);

  // Crackle (sparkle particles)
  setTimeout(() => {
    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 2000 + Math.random() * 3000;
        g.gain.setValueAtTime(0.03, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.08);
      }, i * 60 + Math.random() * 40);
    }
  }, 350);
}

// ── Blow/Extinguish Sound Effect ──

export function playBlowSound() {
  const ctx = getAudioContext();
  const bufferSize = ctx.sampleRate * 0.3;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 3);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.08, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1500;
  filter.Q.value = 0.5;
  noise.connect(filter);
  filter.connect(g);
  g.connect(ctx.destination);
  noise.start();
  noise.stop(ctx.currentTime + 0.3);
}

// ── Music Toggle Button ──

export function createMusicToggleButton() {
  const btn = createElement('button', {
    className: 'music-toggle-btn',
    id: 'music-toggle',
    innerHTML: `
      <span class="music-icon playing">🔊</span>
      <span class="music-icon muted">🔇</span>
    `,
    onClick: () => {
      if (currentPlayer) {
        if (isPlaying) { currentPlayer.stop(); isPlaying = false; }
        else { currentPlayer.start(); isPlaying = true; }
        btn.classList.toggle('is-muted', !isPlaying);
      }
    },
  });
  return btn;
}
