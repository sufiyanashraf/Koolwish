import { getWish, incrementViews } from '../firebase/wishes.js';
import { applyTheme } from '../components/theme-engine.js';
import { createGiftBox } from '../components/animations/gift-box.js';
import { createEnvelope } from '../components/animations/envelope.js';
import { createCurtain } from '../components/animations/curtain.js';
import { celebrationConfetti, fireworksConfetti } from '../components/animations/confetti.js';
import { ParticleSystem } from '../components/animations/particles.js';
import { FireworksDisplay } from '../components/animations/fireworks.js';
import { createCakeDisplay } from '../components/cake.js';
import { initMusicPlayer, createMusicToggleButton, stopMusic } from '../components/music-player.js';
import { EVENT_TYPES } from '../data/themes.js';
import { FONTS } from '../data/templates.js';
import { createElement, sleep } from '../utils/helpers.js';
import { router } from '../router.js';

let particleSystem = null;
let fireworksDisplay = null;

export async function renderWish(container, params) {
  const { id } = params;
  
  // Show loading
  container.innerHTML = `
    <div class="loading-screen">
      <div class="loading-spinner"></div>
      <p class="loading-text">Loading your wish...</p>
    </div>
  `;
  
  try {
    const wish = await getWish(id);
    
    if (!wish) {
      container.innerHTML = `
        <div class="error-screen">
          <div class="error-emoji">😢</div>
          <h2 class="error-title">Wish Not Found</h2>
          <p class="error-message">This wish may have expired or the link is incorrect. Wishes are available for 7 days after creation.</p>
          <button class="btn btn-primary" id="go-home-btn">← Go Home</button>
        </div>
      `;
      container.querySelector('#go-home-btn')?.addEventListener('click', () => router.navigate('/'));
      return;
    }
    
    // Track view
    incrementViews(id).catch(() => {});
    
    // Apply theme
    const theme = applyTheme(wish.eventType, wish.themeId);
    const eventConfig = EVENT_TYPES[wish.eventType] || EVENT_TYPES.custom;
    const fontConfig = FONTS.find(f => f.id === wish.fontFamily) || FONTS[0];
    
    // Initialize particles
    const particlesCanvas = document.getElementById('particles-canvas');
    if (particlesCanvas) {
      particleSystem = new ParticleSystem(particlesCanvas);
      particleSystem.start(theme?.particleType || 'sparkles');
    }
    
    // Clear and start
    container.innerHTML = `<div class="wish-page" id="wish-page"></div>`;
    const wishPage = container.querySelector('#wish-page');
    
    // Initialize music player
    let musicPlayer = null;
    if (wish.musicTrack || wish.youtubeUrl) {
      musicPlayer = initMusicPlayer(wish.musicTrack, wish.youtubeUrl);
    }
    
    // Scene 1: Opening animation
    await showOpeningAnimation(wishPage, wish.openingAnimation, musicPlayer);
    
    // Add music toggle button
    if (musicPlayer) {
      document.body.appendChild(createMusicToggleButton());
    }
    
    // Scene 2: Name Reveal
    await showNameReveal(wishPage, wish, eventConfig, fontConfig, theme);
    
  } catch (error) {
    console.error('Error loading wish:', error);
    container.innerHTML = `
      <div class="error-screen">
        <div class="error-emoji">⚠️</div>
        <h2 class="error-title">Something went wrong</h2>
        <p class="error-message">We couldn't load this wish. Please try again later.</p>
        <button class="btn btn-primary" id="go-home-btn">← Go Home</button>
      </div>
    `;
    container.querySelector('#go-home-btn')?.addEventListener('click', () => router.navigate('/'));
  }
}

async function showOpeningAnimation(wishPage, animationType, musicPlayer) {
  return new Promise((resolve) => {
    const onComplete = () => {
      // Start music after user interaction
      if (musicPlayer) {
        musicPlayer.play();
      }
      resolve();
    };
    
    switch (animationType) {
      case 'envelope':
        createEnvelope(wishPage, onComplete);
        break;
      case 'curtain':
        createCurtain(wishPage, onComplete);
        break;
      case 'fade-particles':
        // Simple fade with particles
        const fadeWrapper = createElement('div', { style: { position: 'fixed', inset: '0', zIndex: '60', background: 'var(--theme-bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transition: 'opacity 800ms ease' } });
        fadeWrapper.innerHTML = `
          <div style="text-align: center; animation: popIn 1s cubic-bezier(0.34,1.56,0.64,1) both;">
            <div style="font-size: 5rem; margin-bottom: 1rem;">✨</div>
          </div>
          <button id="fade-open-btn" style="display: flex; align-items: center; gap: 8px; margin-top: 2rem; padding: 14px 32px; background: linear-gradient(135deg, var(--theme-primary, #FFD700), var(--theme-secondary, #FF69B4)); color: #0a0a1a; border-radius: 999px; font-weight: 700; font-size: 1.05rem; cursor: pointer; border: none; font-family: inherit; box-shadow: 0 4px 24px rgba(0,0,0,0.4);">
            <span style="font-size:1.3rem;">👆</span>
            <span>Tap to Reveal</span>
          </button>
        `;
        wishPage.appendChild(fadeWrapper);
        fadeWrapper.querySelector('#fade-open-btn').addEventListener('click', () => {
          fadeWrapper.style.opacity = '0';
          fadeWrapper.style.pointerEvents = 'none';
          setTimeout(() => { fadeWrapper.remove(); onComplete(); }, 800);
        });
        break;
      case 'balloon-pop':
        const balloonWrapper = createElement('div', { style: { position: 'fixed', inset: '0', zIndex: '60', background: 'var(--theme-bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transition: 'opacity 800ms ease' } });
        balloonWrapper.innerHTML = `
          <div style="text-align: center; animation: popIn 1s cubic-bezier(0.34,1.56,0.64,1) both;">
            <div style="font-size: 5rem; margin-bottom: 1rem;">🎈</div>
          </div>
          <button id="balloon-open-btn" style="display: flex; align-items: center; gap: 8px; margin-top: 2rem; padding: 14px 32px; background: linear-gradient(135deg, var(--theme-primary, #FFD700), var(--theme-secondary, #FF69B4)); color: #0a0a1a; border-radius: 999px; font-weight: 700; font-size: 1.05rem; cursor: pointer; border: none; font-family: inherit; box-shadow: 0 4px 24px rgba(0,0,0,0.4);">
            <span style="font-size:1.3rem;">👆</span>
            <span>Tap to Pop!</span>
          </button>
        `;
        wishPage.appendChild(balloonWrapper);
        balloonWrapper.querySelector('#balloon-open-btn').addEventListener('click', () => {
          celebrationConfetti();
          balloonWrapper.style.opacity = '0';
          balloonWrapper.style.pointerEvents = 'none';
          setTimeout(() => { balloonWrapper.remove(); onComplete(); }, 800);
        });
        break;
      case 'gift-box':
      default:
        createGiftBox(wishPage, onComplete);
        break;
    }
  });
}

async function showNameReveal(wishPage, wish, eventConfig, fontConfig, theme) {
  wishPage.innerHTML = '';
  
  const scene = createElement('div', { className: 'wish-scene' });
  
  // Heading label
  const label = createElement('p', {
    className: 'wish-heading-label',
    textContent: eventConfig.heading,
  });
  scene.appendChild(label);
  
  // Name
  const name = createElement('h1', {
    className: 'wish-name text-glow',
    textContent: wish.recipientName,
    style: {
      fontFamily: fontConfig.family,
      color: wish.textColor || theme?.primary || 'var(--theme-primary)',
    },
  });
  scene.appendChild(name);
  
  // Age (for birthdays)
  if (eventConfig.hasAge && wish.age) {
    const age = createElement('p', {
      className: 'wish-age',
      textContent: `Turning ${wish.age}!`,
    });
    scene.appendChild(age);
  }
  
  // Continue button
  const continueBtn = createElement('button', {
    className: 'btn btn-primary btn-shimmer wish-continue-btn',
    innerHTML: 'Continue <span style="margin-left: 4px;">→</span>',
    onClick: () => showMessageScene(wishPage, wish, eventConfig, fontConfig, theme),
  });
  scene.appendChild(continueBtn);
  
  wishPage.appendChild(scene);
}

async function showMessageScene(wishPage, wish, eventConfig, fontConfig, theme) {
  wishPage.innerHTML = '';
  
  const scene = createElement('div', { className: 'wish-scene' });
  
  if (wish.message) {
    const message = createElement('p', {
      className: 'wish-message',
      textContent: wish.message,
      style: { fontFamily: fontConfig.family },
    });
    scene.appendChild(message);
  }
  
  if (wish.senderName) {
    const sender = createElement('p', {
      className: 'wish-sender',
      textContent: `— With love, ${wish.senderName}`,
    });
    scene.appendChild(sender);
  }
  
  // Continue to special elements or finale
  const nextBtn = createElement('button', {
    className: 'btn btn-primary btn-shimmer',
    innerHTML: 'Continue <span style="margin-left: 4px;">→</span>',
    style: { marginTop: 'var(--space-10)', opacity: '0', animation: 'fadeInUp 600ms var(--ease-out) 1.2s forwards' },
    onClick: () => {
      if (eventConfig.hasCake && wish.cakeStyle) {
        showCakeScene(wishPage, wish, eventConfig, theme);
      } else {
        showFinale(wishPage, wish, theme);
      }
    },
  });
  scene.appendChild(nextBtn);
  
  wishPage.appendChild(scene);
}

async function showCakeScene(wishPage, wish, eventConfig, theme) {
  wishPage.innerHTML = '';
  
  const scene = createElement('div', { className: 'wish-scene wish-special-section' });
  
  const title = createElement('h2', {
    className: 'text-display text-gradient',
    textContent: 'Make a Wish!',
    style: { fontSize: 'var(--text-4xl)', marginBottom: 'var(--space-4)', opacity: '0', animation: 'fadeInUp 600ms var(--ease-out) forwards' },
  });
  scene.appendChild(title);
  
  const cakeContainer = createElement('div', {});
  createCakeDisplay(cakeContainer, {
    style: wish.cakeStyle,
    frostingColor: wish.cakeColors?.frosting || theme?.primary || '#FF69B4',
    baseColor: wish.cakeColors?.base || '#8B4513',
    candleCount: wish.candleCount || wish.age || 5,
    age: wish.age,
    onAllExtinguished: () => {
      celebrationConfetti();
      setTimeout(() => showFinale(wishPage, wish, theme), 2000);
    },
  });
  scene.appendChild(cakeContainer);
  
  // Skip button
  const skipBtn = createElement('button', {
    className: 'btn btn-ghost',
    textContent: 'Skip to finale →',
    style: { opacity: '0', animation: 'fadeInUp 600ms var(--ease-out) 2s forwards' },
    onClick: () => showFinale(wishPage, wish, theme),
  });
  scene.appendChild(skipBtn);
  
  wishPage.appendChild(scene);
}

async function showFinale(wishPage, wish, theme) {
  wishPage.innerHTML = '';
  
  // Big celebration!
  fireworksConfetti();
  celebrationConfetti();
  
  // Show fireworks display
  const confettiCanvas = document.getElementById('confetti-canvas');
  if (confettiCanvas) {
    fireworksDisplay = new FireworksDisplay(confettiCanvas);
    fireworksDisplay.start(6000);
  }
  
  const scene = createElement('div', { className: 'wish-scene wish-finale' });
  
  const emoji = createElement('div', {
    style: { fontSize: '4rem', animation: 'popIn 600ms var(--ease-spring) both' },
    textContent: '🎉',
  });
  scene.appendChild(emoji);
  
  const text = createElement('h2', {
    className: 'wish-finale-text text-gradient',
    textContent: `Cheers to ${wish.recipientName}!`,
  });
  scene.appendChild(text);
  
  const actions = createElement('div', { className: 'wish-finale-actions' });
  
  const shareBtn = createElement('button', {
    className: 'btn btn-primary',
    innerHTML: '📤 Share this wish',
    onClick: () => {
      if (navigator.share) {
        navigator.share({
          title: `KoolWish for ${wish.recipientName}`,
          url: window.location.href,
        }).catch(() => {});
      } else {
        navigator.clipboard.writeText(window.location.href);
        shareBtn.textContent = '✅ Link copied!';
        setTimeout(() => { shareBtn.innerHTML = '📤 Share this wish'; }, 2000);
      }
    },
  });
  actions.appendChild(shareBtn);
  
  const createBtn = createElement('button', {
    className: 'btn btn-secondary',
    innerHTML: '✨ Create your own',
    onClick: () => {
      cleanup();
      router.navigate('/');
    },
  });
  actions.appendChild(createBtn);
  
  scene.appendChild(actions);
  wishPage.appendChild(scene);
}

function cleanup() {
  stopMusic();
  if (particleSystem) { particleSystem.stop(); particleSystem = null; }
  if (fireworksDisplay) { fireworksDisplay.stop(); fireworksDisplay = null; }
  const musicBtn = document.querySelector('.music-toggle-btn');
  if (musicBtn) musicBtn.remove();
}

// Cleanup on navigation
window.addEventListener('hashchange', cleanup);
