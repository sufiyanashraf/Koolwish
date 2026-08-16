import { router } from '../router.js';
import { EVENT_TYPES } from '../data/themes.js';
import { getUser, signInWithGoogle, signOut, onAuthChange } from '../firebase/auth.js';
import { createElement } from '../utils/helpers.js';

export function renderHome(container) {
  const user = getUser();
  
  container.innerHTML = `
    <div class="home-page">
      <!-- Navbar -->
      <nav class="navbar" id="navbar">
        <a href="#/" class="navbar-brand"><span>KoolWish</span></a>
        <div class="navbar-actions" id="navbar-actions">
          ${user ? `
            <img src="${user.photoURL || ''}" alt="" class="user-avatar" onerror="this.style.display='none'" />
            <span class="user-name">${user.displayName || 'User'}</span>
            <button class="btn btn-ghost" id="sign-out-btn" style="font-size: var(--text-sm);">Sign Out</button>
          ` : `
            <button class="btn btn-secondary" id="sign-in-btn" style="font-size: var(--text-sm);">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/></svg>
              Sign In
            </button>
          `}
        </div>
      </nav>

      <!-- Hero -->
      <section class="hero">
        <div class="hero-float">🎂</div>
        <div class="hero-float">🎉</div>
        <div class="hero-float">💕</div>
        <div class="hero-float">✨</div>
        <div class="hero-float">🎁</div>
        
        <div class="hero-badge">
          <span class="dot"></span>
          <span>Free • Beautiful • Shareable</span>
        </div>
        
        <h1 class="hero-title">Create <em>Magical</em><br/>Wishes & Greetings</h1>
        
        <p class="hero-subtitle">
          Craft stunning, animated greeting cards for birthdays, anniversaries, and special moments. Share unique links with the people you love.
        </p>
        
        <div class="hero-cta">
          <button class="btn btn-primary btn-shimmer" id="create-btn">
            ✨ Create a Wish
          </button>
          <button class="btn btn-secondary" id="how-btn">
            How it works
          </button>
        </div>
      </section>

      <!-- Events Section -->
      <section class="events-section" id="events-section">
        <div class="section-header">
          <h2 class="section-title">Choose an Occasion</h2>
          <p class="section-subtitle">Select an event type to start creating your personalized wish</p>
        </div>
        <div class="event-grid" id="event-grid"></div>
      </section>

      <!-- How It Works -->
      <section class="how-it-works" id="how-it-works">
        <div class="section-header">
          <h2 class="section-title">How It Works</h2>
          <p class="section-subtitle">Three simple steps to spread joy</p>
        </div>
        <div class="steps-grid">
          <div class="card step-card">
            <div class="step-number">1</div>
            <h3 class="step-title">Create</h3>
            <p class="step-desc">Choose an event, customize your theme, write your message, pick animations and music.</p>
          </div>
          <div class="card step-card">
            <div class="step-number">2</div>
            <h3 class="step-title">Share</h3>
            <p class="step-desc">Get a unique link to share via WhatsApp, Facebook, or any messaging app. Even get a QR code!</p>
          </div>
          <div class="card step-card">
            <div class="step-number">3</div>
            <h3 class="step-title">Delight</h3>
            <p class="step-desc">Your loved one opens the link and experiences a beautiful, animated greeting made just for them.</p>
          </div>
        </div>
      </section>

      <!-- Footer -->
      <footer class="footer">
        <p>Made with ❤️ by KoolWish • Wishes auto-expire after 7 days</p>
      </footer>
    </div>
  `;

  // Populate event grid
  const eventGrid = container.querySelector('#event-grid');
  Object.entries(EVENT_TYPES).forEach(([key, event]) => {
    const card = createElement('div', {
      className: 'card card-interactive event-card',
      onClick: () => {
        const user = getUser();
        if (!user) {
          showAuthModal(container, () => router.navigate(`/create/${key}`));
        } else {
          router.navigate(`/create/${key}`);
        }
      },
    }, [
      createElement('span', { className: 'event-card-emoji', textContent: event.emoji }),
      createElement('span', { className: 'event-card-name', textContent: event.label }),
    ]);
    eventGrid.appendChild(card);
  });

  // Event listeners
  const createBtn = container.querySelector('#create-btn');
  createBtn?.addEventListener('click', () => {
    const user = getUser();
    if (!user) {
      showAuthModal(container, () => {
        document.querySelector('#events-section')?.scrollIntoView({ behavior: 'smooth' });
      });
    } else {
      document.querySelector('#events-section')?.scrollIntoView({ behavior: 'smooth' });
    }
  });

  const howBtn = container.querySelector('#how-btn');
  howBtn?.addEventListener('click', () => {
    document.querySelector('#how-it-works')?.scrollIntoView({ behavior: 'smooth' });
  });

  const signInBtn = container.querySelector('#sign-in-btn');
  signInBtn?.addEventListener('click', async () => {
    try {
      const user = await signInWithGoogle();
      if (user) renderHome(container);
      // If null, redirect is happening — page will reload
    } catch (e) {
      console.error(e);
    }
  });

  const signOutBtn = container.querySelector('#sign-out-btn');
  signOutBtn?.addEventListener('click', async () => {
    await signOut();
    renderHome(container);
  });

  // Scroll reveal animation
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animation = 'fadeInUp 600ms var(--ease-out) forwards';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  container.querySelectorAll('.event-card, .step-card').forEach((el, i) => {
    el.style.opacity = '0';
    el.style.animationDelay = `${i * 80}ms`;
    observer.observe(el);
  });
}

function showAuthModal(container, onSuccess) {
  const overlay = createElement('div', { className: 'auth-overlay', id: 'auth-overlay' });
  overlay.innerHTML = `
    <div class="auth-modal">
      <div class="auth-emoji">🔐</div>
      <h2 class="auth-title">Sign In Required</h2>
      <p class="auth-subtitle">Sign in with Google to create and manage your wishes. Viewing wishes is always free!</p>
      <button class="google-signin-btn" id="google-signin-modal-btn">
        <svg viewBox="0 0 24 24" width="20" height="20">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        Continue with Google
      </button>
      <button class="auth-dismiss" id="auth-dismiss">Maybe later</button>
    </div>
  `;
  
  document.body.appendChild(overlay);
  
  overlay.querySelector('#google-signin-modal-btn').addEventListener('click', async () => {
    try {
      const user = await signInWithGoogle();
      if (user) {
        overlay.remove();
        if (onSuccess) onSuccess();
      }
      // If null, redirect is happening — page will reload
    } catch (e) {
      console.error(e);
    }
  });
  
  overlay.querySelector('#auth-dismiss').addEventListener('click', () => {
    overlay.remove();
  });
  
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.remove();
  });
}

export { showAuthModal };
