import { router } from '../router.js';
import { EVENT_TYPES, THEMES, getThemesForEvent } from '../data/themes.js';
import { MESSAGE_TEMPLATES, FONTS, DECORATIONS, OPENING_ANIMATIONS, CAKE_STYLES } from '../data/templates.js';
import { MUSIC_TRACKS } from '../data/music-tracks.js';
import { getUser } from '../firebase/auth.js';
import { showAuthModal } from './home.js';
import { createWish } from '../firebase/wishes.js';
import { applyTheme, resetTheme } from '../components/theme-engine.js';
import { createElement } from '../utils/helpers.js';

const DEFAULT_WISH = {
  eventType: 'birthday',
  recipientName: '',
  age: '',
  senderName: '',
  message: '',
  fontFamily: 'playfair',
  textColor: '#FFD700',
  themeId: '',
  decorations: ['confetti'],
  cakeStyle: 'classic-tiered',
  cakeColors: { frosting: '#FF69B4', base: '#8B4513' },
  candleCount: 5,
  musicTrack: 'happy-celebration',
  youtubeUrl: '',
  openingAnimation: 'gift-box',
};

let currentStep = 1;
let wishData = { ...DEFAULT_WISH };
const TOTAL_STEPS = 6;

export function renderCreator(container, params = {}) {
  // Check auth
  const user = getUser();
  if (!user) {
    showAuthModal(container, () => renderCreator(container, params));
    container.innerHTML = `
      <div class="creator-page">
        <nav class="navbar">
          <a href="#/" class="navbar-brand"><span>KoolWish</span></a>
        </nav>
      </div>
    `;
    return;
  }

  // If event type passed via URL
  if (params.type && EVENT_TYPES[params.type]) {
    wishData.eventType = params.type;
  }

  // Set default theme
  if (!wishData.themeId) {
    const themes = getThemesForEvent(wishData.eventType);
    wishData.themeId = themes[0]?.id || '';
  }

  currentStep = 1;
  renderWizard(container);
}

function renderWizard(container) {
  container.innerHTML = `
    <div class="creator-page">
      <nav class="navbar">
        <a href="#/" class="navbar-brand"><span>KoolWish</span></a>
        <div class="navbar-actions">
          <button class="btn btn-ghost" id="nav-back" style="font-size: var(--text-sm);">← Back to Home</button>
        </div>
      </nav>
      <div class="creator-container">
        <div class="wizard-progress" id="wizard-progress"></div>
        <div class="creator-layout">
          <div class="creator-main">
            <div class="wizard-content" id="wizard-content"></div>
          </div>
          <div class="creator-preview">
            <div class="preview-panel" id="preview-panel">
              <div class="preview-header">
                <span class="preview-dot"></span>
                Live Preview
              </div>
              <div class="preview-body" id="preview-body"></div>
              <div class="preview-meta" id="preview-meta"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#nav-back')?.addEventListener('click', () => {
    resetTheme();
    router.navigate('/');
  });

  renderProgress(container);
  renderStep(container);
  updatePreview(container);
}

function updatePreview(container) {
  const body = container?.querySelector('#preview-body') || document.getElementById('preview-body');
  const meta = container?.querySelector('#preview-meta') || document.getElementById('preview-meta');
  if (!body || !meta) return;

  const eventConfig = EVENT_TYPES[wishData.eventType] || EVENT_TYPES.custom;
  const fontConfig = FONTS.find(f => f.id === wishData.fontFamily) || FONTS[0];
  const selectedTheme = getThemesForEvent(wishData.eventType).find(t => t.id === wishData.themeId);

  // Update preview body background if theme is selected
  if (selectedTheme) {
    body.style.background = selectedTheme.bg;
  }

  body.innerHTML = `
    <div class="preview-event-emoji">${eventConfig.emoji}</div>
    ${wishData.recipientName ? `
      <div class="preview-name" style="font-family: ${fontConfig.family}; color: ${wishData.textColor};">
        ${wishData.recipientName}
      </div>
    ` : `<div class="preview-placeholder">Enter recipient name...</div>`}
    ${eventConfig.hasAge && wishData.age ? `<div class="preview-age">Turning ${wishData.age}!</div>` : ''}
    ${wishData.message ? `
      <div class="preview-message" style="font-family: ${fontConfig.family};">
        ${wishData.message.length > 120 ? wishData.message.substring(0, 120) + '...' : wishData.message}
      </div>
    ` : ''}
    ${wishData.senderName ? `<div class="preview-sender">— ${wishData.senderName}</div>` : ''}
    ${wishData.decorations.length > 0 ? `
      <div class="preview-decorations">
        ${wishData.decorations.map(d => {
          const deco = DECORATIONS.find(dec => dec.id === d);
          return deco ? deco.emoji : '';
        }).join('')}
      </div>
    ` : ''}
  `;

  // Update meta tags
  const tags = [
    eventConfig.label,
    selectedTheme?.name || 'Default theme',
    fontConfig.name,
  ];
  if (wishData.musicTrack) {
    const track = MUSIC_TRACKS.find(t => t.id === wishData.musicTrack);
    if (track) tags.push(`🎵 ${track.name}`);
  }
  if (wishData.youtubeUrl) tags.push('🎵 YouTube');
  if (wishData.cakeStyle && EVENT_TYPES[wishData.eventType]?.hasCake) {
    const cake = CAKE_STYLES.find(c => c.id === wishData.cakeStyle);
    if (cake) tags.push(`🎂 ${cake.name}`);
  }

  meta.innerHTML = tags.map(t => `<span class="preview-tag">${t}</span>`).join('');
}

function renderProgress(container) {
  const progress = container.querySelector('#wizard-progress');
  if (!progress) return;

  const stepLabels = ['Event', 'Message', 'Theme', 'Cake', 'Music', 'Publish'];
  let html = '';

  for (let i = 1; i <= TOTAL_STEPS; i++) {
    const isActive = i === currentStep;
    const isCompleted = i < currentStep;

    // Skip cake step indicator for non-cake events
    const eventConfig = EVENT_TYPES[wishData.eventType];
    if (i === 4 && !eventConfig?.hasCake) continue;

    html += `<div class="wizard-step-indicator">`;
    html += `<div class="wizard-step-dot ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}">${isCompleted ? '✓' : i}</div>`;
    if (i < TOTAL_STEPS) {
      html += `<div class="wizard-step-line ${isCompleted ? 'completed' : ''}"></div>`;
    }
    html += `</div>`;
  }

  progress.innerHTML = html;
}

function renderStep(container) {
  const content = container.querySelector('#wizard-content');
  if (!content) return;

  const eventConfig = EVENT_TYPES[wishData.eventType];

  // Skip cake step for non-cake events
  if (currentStep === 4 && !eventConfig?.hasCake) {
    currentStep++;
  }

  content.innerHTML = '';

  switch (currentStep) {
    case 1: renderStep1_Event(content); break;
    case 2: renderStep2_Message(content); break;
    case 3: renderStep3_Theme(content); break;
    case 4: renderStep4_Cake(content); break;
    case 5: renderStep5_Music(content); break;
    case 6: renderStep6_Publish(content); break;
  }
}

function renderStepActions(content, { showBack = true, nextLabel = 'Next →', onNext, onBack }) {
  const actions = createElement('div', { className: 'wizard-actions' });

  if (showBack && currentStep > 1) {
    const backBtn = createElement('button', {
      className: 'btn btn-secondary',
      textContent: '← Back',
      onClick: () => {
        if (onBack) onBack();
        currentStep--;
        // Skip cake step going back too
        const eventConfig = EVENT_TYPES[wishData.eventType];
        if (currentStep === 4 && !eventConfig?.hasCake) currentStep--;
        renderProgress(document.getElementById('app'));
        renderStep(document.getElementById('app'));
        updatePreview();
      },
    });
    actions.appendChild(backBtn);
  } else {
    actions.appendChild(createElement('div'));
  }

  const nextBtn = createElement('button', {
    className: 'btn btn-primary',
    innerHTML: nextLabel,
    onClick: () => {
      if (onNext) {
        const valid = onNext();
        if (valid === false) return;
      }
      if (currentStep < TOTAL_STEPS) {
        currentStep++;
        renderProgress(document.getElementById('app'));
        renderStep(document.getElementById('app'));
        updatePreview();
      }
    },
  });
  actions.appendChild(nextBtn);

  content.appendChild(actions);
}

// ---- STEP 1: Event & Recipient ----
function renderStep1_Event(content) {
  const step = createElement('div', { className: 'wizard-step' });

  step.innerHTML = `
    <h2 class="wizard-step-title">Who's the Wish For?</h2>
    <p class="wizard-step-subtitle">Choose the occasion and tell us about the lucky person</p>
    
    <div class="form-group mb-6">
      <label class="form-label">Event Type</label>
      <div class="event-type-grid" id="event-type-grid"></div>
    </div>
    
    <div class="form-group mb-6">
      <label class="form-label" for="recipient-name">Recipient's Name *</label>
      <input type="text" class="form-input" id="recipient-name" placeholder="e.g., Sarah" value="${wishData.recipientName}" maxlength="50" />
    </div>
    
    <div id="age-group" class="form-group mb-6" style="display: ${EVENT_TYPES[wishData.eventType]?.hasAge ? 'flex' : 'none'}">
      <label class="form-label" for="recipient-age">Age (Turning...)</label>
      <input type="number" class="form-input" id="recipient-age" placeholder="e.g., 25" value="${wishData.age}" min="1" max="150" style="max-width: 150px;" />
    </div>
    
    <div class="form-group">
      <label class="form-label" for="sender-name">Your Name (optional)</label>
      <input type="text" class="form-input" id="sender-name" placeholder="e.g., Alex" value="${wishData.senderName}" maxlength="50" />
    </div>
  `;

  content.appendChild(step);

  // Populate event type grid
  const grid = step.querySelector('#event-type-grid');
  Object.entries(EVENT_TYPES).forEach(([key, event]) => {
    const card = createElement('div', {
      className: `event-type-card ${wishData.eventType === key ? 'selected' : ''}`,
      onClick: () => {
        wishData.eventType = key;
        // Update default theme
        const themes = getThemesForEvent(key);
        wishData.themeId = themes[0]?.id || '';
        // Re-render
        grid.querySelectorAll('.event-type-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        // Show/hide age field
        const ageGroup = step.querySelector('#age-group');
        if (ageGroup) ageGroup.style.display = event.hasAge ? 'flex' : 'none';
      },
    }, [
      createElement('span', { className: 'emoji', textContent: event.emoji }),
      createElement('span', { className: 'label', textContent: event.label }),
    ]);
    grid.appendChild(card);
  });

  // Bind inputs
  step.querySelector('#recipient-name').addEventListener('input', (e) => {
    wishData.recipientName = e.target.value;
    updatePreview();
  });
  step.querySelector('#recipient-age').addEventListener('input', (e) => {
    wishData.age = e.target.value;
    wishData.candleCount = parseInt(e.target.value) || 5;
    updatePreview();
  });
  step.querySelector('#sender-name').addEventListener('input', (e) => {
    wishData.senderName = e.target.value;
    updatePreview();
  });

  renderStepActions(content, {
    showBack: false,
    onNext: () => {
      if (!wishData.recipientName.trim()) {
        const input = step.querySelector('#recipient-name');
        input.style.borderColor = '#FF6B6B';
        input.focus();
        input.placeholder = 'Please enter a name';
        return false;
      }
    },
  });
}

// ---- STEP 2: Message ----
function renderStep2_Message(content) {
  const eventTemplates = MESSAGE_TEMPLATES[wishData.eventType] || MESSAGE_TEMPLATES.custom;

  const step = createElement('div', { className: 'wizard-step' });
  step.innerHTML = `
    <h2 class="wizard-step-title">Write Your Message</h2>
    <p class="wizard-step-subtitle">Choose a template or write your own heartfelt message</p>
    
    <div class="form-group mb-6">
      <label class="form-label">Quick Templates</label>
      <div class="template-list" id="template-list"></div>
    </div>
    
    <div class="form-group mb-6">
      <label class="form-label" for="wish-message">Your Message *</label>
      <textarea class="form-textarea" id="wish-message" placeholder="Write something beautiful..." maxlength="1000" rows="5">${wishData.message}</textarea>
      <span class="char-counter"><span id="char-count">${wishData.message.length}</span>/1000</span>
    </div>
    
    <div class="form-group mb-6">
      <label class="form-label">Font Style</label>
      <div class="font-grid" id="font-grid"></div>
    </div>
    
    <div class="form-group">
      <label class="form-label">Text Color</label>
      <div class="color-picker-group">
        <div class="color-swatch" style="background: ${wishData.textColor};">
          <input type="color" id="text-color" value="${wishData.textColor}" />
        </div>
        <span style="font-size: var(--text-sm); color: rgba(255,255,255,0.5);">${wishData.textColor}</span>
      </div>
    </div>
  `;

  content.appendChild(step);

  // Templates
  const templateList = step.querySelector('#template-list');
  eventTemplates.forEach((text) => {
    const card = createElement('div', {
      className: `template-card ${wishData.message === text ? 'selected' : ''}`,
      textContent: text,
      onClick: () => {
        wishData.message = text;
        step.querySelector('#wish-message').value = text;
        step.querySelector('#char-count').textContent = text.length;
        templateList.querySelectorAll('.template-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
      },
    });
    templateList.appendChild(card);
  });

  // Fonts
  const fontGrid = step.querySelector('#font-grid');
  FONTS.forEach((font) => {
    const card = createElement('div', {
      className: `font-card ${wishData.fontFamily === font.id ? 'selected' : ''}`,
      onClick: () => {
        wishData.fontFamily = font.id;
        fontGrid.querySelectorAll('.font-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
      },
    }, [
      createElement('div', { className: 'font-preview', style: { fontFamily: font.family }, textContent: 'Hello!' }),
      createElement('div', { className: 'font-name', textContent: font.name }),
    ]);
    fontGrid.appendChild(card);
  });

  // Message textarea
  const textarea = step.querySelector('#wish-message');
  textarea.addEventListener('input', (e) => {
    wishData.message = e.target.value;
    step.querySelector('#char-count').textContent = e.target.value.length;
    updatePreview();
  });

  // Color picker
  const colorInput = step.querySelector('#text-color');
  colorInput.addEventListener('input', (e) => {
    wishData.textColor = e.target.value;
    colorInput.parentElement.style.background = e.target.value;
    colorInput.nextElementSibling && (colorInput.parentElement.nextElementSibling.textContent = e.target.value);
    updatePreview();
  });

  renderStepActions(content, {
    onNext: () => {
      if (!wishData.message.trim()) {
        textarea.style.borderColor = '#FF6B6B';
        textarea.focus();
        textarea.placeholder = 'Please write a message';
        return false;
      }
    },
  });
}

// ---- STEP 3: Theme & Decorations ----
function renderStep3_Theme(content) {
  const themes = getThemesForEvent(wishData.eventType);
  if (!wishData.themeId) wishData.themeId = themes[0]?.id || '';

  const step = createElement('div', { className: 'wizard-step' });
  step.innerHTML = `
    <h2 class="wizard-step-title">Choose a Theme</h2>
    <p class="wizard-step-subtitle">Pick the perfect visual style for your wish</p>
    
    <div class="form-group mb-6">
      <label class="form-label">Theme</label>
      <div class="theme-grid" id="theme-grid"></div>
    </div>
    
    <div class="form-group">
      <label class="form-label">Decorations</label>
      <div class="decoration-grid" id="decoration-grid"></div>
    </div>
  `;

  content.appendChild(step);

  // Theme grid
  const themeGrid = step.querySelector('#theme-grid');
  themes.forEach((theme) => {
    const card = createElement('div', {
      className: `theme-card ${wishData.themeId === theme.id ? 'selected' : ''}`,
      onClick: () => {
        wishData.themeId = theme.id;
        applyTheme(wishData.eventType, theme.id);
        themeGrid.querySelectorAll('.theme-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
      },
    });
    card.innerHTML = `
      <div class="theme-preview" style="background: ${theme.bg};">
        <span class="theme-preview-text" style="color: ${theme.primary};">Aa</span>
      </div>
      <div class="theme-name">${theme.name}</div>
    `;
    themeGrid.appendChild(card);
  });

  // Apply current theme
  applyTheme(wishData.eventType, wishData.themeId);

  // Decorations
  const decoGrid = step.querySelector('#decoration-grid');
  DECORATIONS.forEach((deco) => {
    const isSelected = wishData.decorations.includes(deco.id);
    const card = createElement('div', {
      className: `decoration-card ${isSelected ? 'selected' : ''}`,
      onClick: () => {
        const idx = wishData.decorations.indexOf(deco.id);
        if (idx >= 0) {
          wishData.decorations.splice(idx, 1);
          card.classList.remove('selected');
        } else {
          wishData.decorations.push(deco.id);
          card.classList.add('selected');
        }
      },
    }, [
      createElement('span', { className: 'decoration-emoji', textContent: deco.emoji }),
      createElement('span', { className: 'decoration-name', textContent: deco.name }),
    ]);
    decoGrid.appendChild(card);
  });

  renderStepActions(content, {});
}

// ---- STEP 4: Cake (Birthday/Anniversary) ----
function renderStep4_Cake(content) {
  const step = createElement('div', { className: 'wizard-step' });
  step.innerHTML = `
    <h2 class="wizard-step-title">Design the Cake</h2>
    <p class="wizard-step-subtitle">Choose a cake style and customize its colors</p>
    
    <div class="form-group mb-6">
      <label class="form-label">Cake Style</label>
      <div class="cake-grid" id="cake-grid"></div>
    </div>
    
    <div class="form-group mb-6">
      <label class="form-label">Frosting Color</label>
      <div class="color-picker-group">
        <div class="color-swatch" style="background: ${wishData.cakeColors.frosting};">
          <input type="color" id="frosting-color" value="${wishData.cakeColors.frosting}" />
        </div>
        <span style="font-size: var(--text-sm); color: rgba(255,255,255,0.5);">Frosting</span>
      </div>
    </div>
    
    <div class="form-group mb-6">
      <label class="form-label">Base Color</label>
      <div class="color-picker-group">
        <div class="color-swatch" style="background: ${wishData.cakeColors.base};">
          <input type="color" id="base-color" value="${wishData.cakeColors.base}" />
        </div>
        <span style="font-size: var(--text-sm); color: rgba(255,255,255,0.5);">Base</span>
      </div>
    </div>
    
    <div class="form-group">
      <label class="form-label" for="candle-count">Number of Candles</label>
      <input type="number" class="form-input" id="candle-count" value="${wishData.candleCount}" min="1" max="100" style="max-width: 150px;" />
    </div>
  `;

  content.appendChild(step);

  // Cake styles
  const cakeGrid = step.querySelector('#cake-grid');
  const cakeEmojis = { 'classic-tiered': '🎂', 'cupcake': '🧁', 'drip-cake': '🍰', 'minimal': '🍥', 'donut-tower': '🍩', 'number-cake': '🔢' };

  CAKE_STYLES.forEach((cake) => {
    const card = createElement('div', {
      className: `cake-style-card ${wishData.cakeStyle === cake.id ? 'selected' : ''}`,
      onClick: () => {
        wishData.cakeStyle = cake.id;
        cakeGrid.querySelectorAll('.cake-style-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
      },
    }, [
      createElement('span', { className: 'cake-style-icon', textContent: cakeEmojis[cake.id] || '🎂' }),
      createElement('span', { className: 'cake-style-name', textContent: cake.name }),
      createElement('span', { className: 'cake-style-desc', textContent: cake.description }),
    ]);
    cakeGrid.appendChild(card);
  });

  // Color pickers
  step.querySelector('#frosting-color').addEventListener('input', (e) => {
    wishData.cakeColors.frosting = e.target.value;
    e.target.parentElement.style.background = e.target.value;
  });

  step.querySelector('#base-color').addEventListener('input', (e) => {
    wishData.cakeColors.base = e.target.value;
    e.target.parentElement.style.background = e.target.value;
  });

  step.querySelector('#candle-count').addEventListener('input', (e) => {
    wishData.candleCount = parseInt(e.target.value) || 5;
  });

  renderStepActions(content, {});
}

// ---- STEP 5: Music & Animation ----
function renderStep5_Music(content) {
  const step = createElement('div', { className: 'wizard-step' });
  step.innerHTML = `
    <h2 class="wizard-step-title">Set the Mood</h2>
    <p class="wizard-step-subtitle">Choose background music and the opening animation style</p>
    
    <div class="form-group mb-6">
      <label class="form-label">Background Music</label>
      <div class="music-grid" id="music-grid"></div>
      
      <div class="youtube-input-group">
        <div class="youtube-label">
          <span>🎵</span>
          <span>Or paste a YouTube link</span>
        </div>
        <input type="text" class="form-input" id="youtube-url" placeholder="https://youtube.com/watch?v=..." value="${wishData.youtubeUrl || ''}" />
      </div>
    </div>
    
    <div class="form-group">
      <label class="form-label">Opening Animation</label>
      <div class="animation-grid" id="animation-grid"></div>
    </div>
  `;

  content.appendChild(step);

  // Music grid
  const musicGrid = step.querySelector('#music-grid');
  
  // Add "No music" option
  const noMusicCard = createElement('div', {
    className: `music-card ${!wishData.musicTrack ? 'selected' : ''}`,
    onClick: () => {
      wishData.musicTrack = '';
      musicGrid.querySelectorAll('.music-card').forEach(c => c.classList.remove('selected'));
      noMusicCard.classList.add('selected');
    },
  }, [
    createElement('span', { className: 'music-emoji', textContent: '🔇' }),
    createElement('div', { className: 'music-info' }, [
      createElement('div', { className: 'music-name', textContent: 'No Music' }),
      createElement('div', { className: 'music-desc', textContent: 'Silent greeting' }),
    ]),
  ]);
  musicGrid.appendChild(noMusicCard);

  MUSIC_TRACKS.forEach((track) => {
    const card = createElement('div', {
      className: `music-card ${wishData.musicTrack === track.id ? 'selected' : ''}`,
      onClick: () => {
        wishData.musicTrack = track.id;
        wishData.youtubeUrl = '';
        step.querySelector('#youtube-url').value = '';
        musicGrid.querySelectorAll('.music-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
      },
    }, [
      createElement('span', { className: 'music-emoji', textContent: track.emoji }),
      createElement('div', { className: 'music-info' }, [
        createElement('div', { className: 'music-name', textContent: track.name }),
        createElement('div', { className: 'music-desc', textContent: track.description }),
      ]),
    ]);
    musicGrid.appendChild(card);
  });

  // YouTube URL
  step.querySelector('#youtube-url').addEventListener('input', (e) => {
    wishData.youtubeUrl = e.target.value;
    if (e.target.value) {
      wishData.musicTrack = '';
      musicGrid.querySelectorAll('.music-card').forEach(c => c.classList.remove('selected'));
    }
  });

  // Opening animation grid
  const animGrid = step.querySelector('#animation-grid');
  OPENING_ANIMATIONS.forEach((anim) => {
    const card = createElement('div', {
      className: `animation-card ${wishData.openingAnimation === anim.id ? 'selected' : ''}`,
      onClick: () => {
        wishData.openingAnimation = anim.id;
        animGrid.querySelectorAll('.animation-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
      },
    });
    card.innerHTML = `
      <span class="animation-emoji">${anim.emoji}</span>
      <div class="animation-name">${anim.name}</div>
      <div class="animation-desc">${anim.description}</div>
    `;
    animGrid.appendChild(card);
  });

  renderStepActions(content, {});
}

// ---- STEP 6: Review & Publish ----
function renderStep6_Publish(content) {
  const eventConfig = EVENT_TYPES[wishData.eventType];
  const fontConfig = FONTS.find(f => f.id === wishData.fontFamily) || FONTS[0];
  const selectedTheme = getThemesForEvent(wishData.eventType).find(t => t.id === wishData.themeId);
  const selectedAnimation = OPENING_ANIMATIONS.find(a => a.id === wishData.openingAnimation);
  const selectedMusic = MUSIC_TRACKS.find(t => t.id === wishData.musicTrack);

  const step = createElement('div', { className: 'wizard-step' });
  step.innerHTML = `
    <h2 class="wizard-step-title">Review & Publish</h2>
    <p class="wizard-step-subtitle">Everything look good? Let's make it live!</p>
    
    <div class="card" style="padding: var(--space-6); margin-bottom: var(--space-6);">
      <div style="display: grid; gap: var(--space-4);">
        <div>
          <span style="font-size: var(--text-xs); color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 0.1em;">Event</span>
          <p style="font-size: var(--text-lg); font-weight: 600;">${eventConfig.emoji} ${eventConfig.label}</p>
        </div>
        <div>
          <span style="font-size: var(--text-xs); color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 0.1em;">Recipient</span>
          <p style="font-size: var(--text-lg); font-weight: 600; font-family: ${fontConfig.family}; color: ${wishData.textColor};">
            ${wishData.recipientName}${wishData.age ? ` · Turning ${wishData.age}` : ''}
          </p>
        </div>
        ${wishData.senderName ? `
        <div>
          <span style="font-size: var(--text-xs); color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 0.1em;">From</span>
          <p style="font-size: var(--text-base);">${wishData.senderName}</p>
        </div>
        ` : ''}
        <div>
          <span style="font-size: var(--text-xs); color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 0.1em;">Message</span>
          <p style="font-size: var(--text-sm); line-height: 1.6; color: rgba(255,255,255,0.7); font-family: ${fontConfig.family};">${wishData.message.substring(0, 150)}${wishData.message.length > 150 ? '...' : ''}</p>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: var(--space-4);">
          <div>
            <span style="font-size: var(--text-xs); color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 0.1em;">Theme</span>
            <p style="font-size: var(--text-sm);">${selectedTheme?.name || 'Default'}</p>
          </div>
          <div>
            <span style="font-size: var(--text-xs); color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 0.1em;">Opening</span>
            <p style="font-size: var(--text-sm);">${selectedAnimation?.emoji || ''} ${selectedAnimation?.name || 'Gift Box'}</p>
          </div>
          <div>
            <span style="font-size: var(--text-xs); color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 0.1em;">Music</span>
            <p style="font-size: var(--text-sm);">${wishData.youtubeUrl ? '🎵 YouTube' : (selectedMusic ? `${selectedMusic.emoji} ${selectedMusic.name}` : '🔇 None')}</p>
          </div>
        </div>
      </div>
    </div>
    
    <div id="publish-error" style="display: none; padding: var(--space-3); background: rgba(255,0,0,0.1); border: 1px solid rgba(255,0,0,0.2); border-radius: var(--radius-lg); color: #FF6B6B; font-size: var(--text-sm); margin-bottom: var(--space-4); text-align: center;"></div>
  `;

  content.appendChild(step);

  // Custom actions for publish step
  const actions = createElement('div', { className: 'wizard-actions' });

  const backBtn = createElement('button', {
    className: 'btn btn-secondary',
    textContent: '← Back',
    onClick: () => {
      currentStep--;
      const ec = EVENT_TYPES[wishData.eventType];
      if (currentStep === 4 && !ec?.hasCake) currentStep--;
      renderProgress(document.getElementById('app'));
      renderStep(document.getElementById('app'));
    },
  });
  actions.appendChild(backBtn);

  const publishBtn = createElement('button', {
    className: 'btn btn-primary btn-shimmer',
    innerHTML: '🚀 Publish Wish',
    onClick: async () => {
      publishBtn.disabled = true;
      publishBtn.innerHTML = '<div class="loading-spinner" style="width:20px;height:20px;border-width:2px;"></div> Publishing...';

      try {
        const user = getUser();
        const dataToSave = {
          ...wishData,
          userId: user?.uid || 'anonymous',
          userEmail: user?.email || '',
        };

        const id = await createWish(dataToSave);
        resetTheme();
        router.navigate(`/share/${id}`);
      } catch (error) {
        console.error('Publish error:', error);
        const errorEl = step.querySelector('#publish-error');
        if (errorEl) {
          errorEl.style.display = 'block';
          errorEl.textContent = `Failed to publish: ${error.message}. Make sure Firebase is configured.`;
        }
        publishBtn.disabled = false;
        publishBtn.innerHTML = '🚀 Publish Wish';
      }
    },
  });
  actions.appendChild(publishBtn);

  content.appendChild(actions);
}
