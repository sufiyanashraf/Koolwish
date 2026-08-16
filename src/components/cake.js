import { createElement } from '../utils/helpers.js';
import { playBlowSound } from './music-player.js';

export function createCakeDisplay(container, options = {}) {
  const {
    style = 'classic-tiered',
    frostingColor = '#FF69B4',
    baseColor = '#8B4513',
    candleCount = 5,
    age = null,
    onAllExtinguished = null,
  } = options;

  const wrapper = createElement('div', { className: `cake-display cake-${style}` });
  
  let cakeHTML = '';
  
  switch (style) {
    case 'classic-tiered':
      cakeHTML = createClassicTiered(frostingColor, baseColor, candleCount);
      break;
    case 'cupcake':
      cakeHTML = createCupcake(frostingColor, baseColor, candleCount);
      break;
    case 'drip-cake':
      cakeHTML = createDripCake(frostingColor, baseColor, candleCount);
      break;
    case 'minimal':
      cakeHTML = createMinimal(frostingColor, baseColor, candleCount);
      break;
    case 'donut-tower':
      cakeHTML = createDonutTower(frostingColor, baseColor);
      break;
    case 'number-cake':
      cakeHTML = createNumberCake(frostingColor, baseColor, age || candleCount);
      break;
    default:
      cakeHTML = createClassicTiered(frostingColor, baseColor, candleCount);
  }
  
  wrapper.innerHTML = `
    <div class="cake-container">
      ${cakeHTML}
    </div>
    <p class="cake-tap-hint" id="cake-hint">✨ Tap the candles to blow them out!</p>
  `;
  
  container.appendChild(wrapper);
  
  // Add tap-to-blow interaction
  let extinguishedCount = 0;
  const candles = wrapper.querySelectorAll('.candle-flame-wrapper');
  const totalCandles = candles.length;
  
  candles.forEach((candle) => {
    candle.addEventListener('click', () => {
      if (candle.classList.contains('extinguished')) return;
      
      candle.classList.add('extinguished');
      extinguishedCount++;
      playBlowSound();
      
      // Create smoke puff
      const smoke = createElement('div', { className: 'candle-smoke' });
      candle.appendChild(smoke);
      setTimeout(() => smoke.remove(), 1500);
      
      if (extinguishedCount === totalCandles) {
        const hint = wrapper.querySelector('#cake-hint');
        if (hint) hint.textContent = '🎉 Happy Birthday!';
        setTimeout(() => {
          if (onAllExtinguished) onAllExtinguished();
        }, 500);
      }
    });
  });
  
  return wrapper;
}

function createCandles(count, maxWidth = 120) {
  const displayCount = Math.min(count, 10);
  const spacing = Math.min(maxWidth / displayCount, 20);
  let html = '<div class="candles-row" style="gap: ' + spacing + 'px">';
  
  const colors = ['#FF69B4', '#87CEEB', '#FFD700', '#98FB98', '#DDA0DD', '#FF6B6B', '#4ECDC4', '#FFE66D', '#C9B1FF', '#FFA07A'];
  
  for (let i = 0; i < displayCount; i++) {
    const color = colors[i % colors.length];
    html += `
      <div class="candle" style="--candle-color: ${color}">
        <div class="candle-flame-wrapper">
          <div class="candle-flame">
            <div class="flame-outer"></div>
            <div class="flame-inner"></div>
          </div>
          <div class="candle-wick"></div>
        </div>
        <div class="candle-body"></div>
      </div>
    `;
  }
  
  if (count > 10) {
    html += `<span class="candle-count">×${count}</span>`;
  }
  
  html += '</div>';
  return html;
}

function createClassicTiered(frosting, base, candleCount) {
  return `
    <div class="cake-classic">
      ${createCandles(candleCount, 100)}
      <div class="cake-tier tier-top" style="--frosting: ${frosting}; --base: ${base}">
        <div class="tier-frosting"></div>
        <div class="tier-body"></div>
        <div class="tier-decoration">
          ${Array(4).fill('<div class="frosting-dot"></div>').join('')}
        </div>
      </div>
      <div class="cake-tier tier-middle" style="--frosting: ${frosting}; --base: ${base}">
        <div class="tier-frosting"></div>
        <div class="tier-body"></div>
        <div class="tier-decoration">
          ${Array(6).fill('<div class="frosting-swirl"></div>').join('')}
        </div>
      </div>
      <div class="cake-tier tier-bottom" style="--frosting: ${frosting}; --base: ${base}">
        <div class="tier-frosting"></div>
        <div class="tier-body"></div>
        <div class="tier-decoration">
          ${Array(8).fill('<div class="frosting-dot"></div>').join('')}
        </div>
      </div>
      <div class="cake-plate"></div>
    </div>
  `;
}

function createCupcake(frosting, base, candleCount) {
  return `
    <div class="cake-cupcake">
      ${createCandles(Math.min(candleCount, 3), 50)}
      <div class="cupcake-swirl" style="--frosting: ${frosting}">
        <div class="swirl-layer"></div>
        <div class="swirl-layer"></div>
        <div class="swirl-layer"></div>
        <div class="swirl-top"></div>
        <div class="sprinkles">
          ${Array(12).fill(0).map(() => `<div class="sprinkle" style="--x: ${Math.random() * 100}%; --y: ${Math.random() * 100}%; --r: ${Math.random() * 360}deg; --c: hsl(${Math.random() * 360}, 80%, 60%)"></div>`).join('')}
        </div>
      </div>
      <div class="cupcake-liner" style="--base: ${base}">
        <div class="liner-ridges">
          ${Array(16).fill('<div class="ridge"></div>').join('')}
        </div>
      </div>
    </div>
  `;
}

function createDripCake(frosting, base, candleCount) {
  return `
    <div class="cake-drip">
      ${createCandles(candleCount, 110)}
      <div class="drip-top" style="--frosting: ${frosting}">
        <div class="drip-frosting">
          ${Array(8).fill(0).map((_, i) => `<div class="drip-drop" style="--delay: ${i * 0.15}s; --height: ${20 + Math.random() * 30}px; --left: ${i * 12.5}%"></div>`).join('')}
        </div>
      </div>
      <div class="drip-body" style="--base: ${base}">
        <div class="drip-layer" style="--frosting: ${frosting}"></div>
      </div>
      <div class="cake-plate"></div>
    </div>
  `;
}

function createMinimal(frosting, base, candleCount) {
  return `
    <div class="cake-minimal">
      ${createCandles(Math.min(candleCount, 5), 80)}
      <div class="minimal-body" style="--frosting: ${frosting}; --base: ${base}">
        <div class="minimal-frosting"></div>
        <div class="minimal-stripe"></div>
      </div>
      <div class="cake-plate"></div>
    </div>
  `;
}

function createDonutTower(frosting, base) {
  const donutColors = [frosting, '#FFD700', '#87CEEB', '#FF6B6B', '#98FB98'];
  return `
    <div class="cake-donuts">
      <div class="donut-stack">
        ${donutColors.map((color, i) => `
          <div class="donut" style="--donut-color: ${color}; --offset: ${(donutColors.length - 1 - i) * 5}px; --size: ${0.7 + i * 0.08}">
            <div class="donut-body"></div>
            <div class="donut-hole"></div>
            <div class="donut-glaze"></div>
            <div class="donut-sprinkles">
              ${Array(6).fill(0).map(() => `<div class="sprinkle" style="--angle: ${Math.random() * 360}deg; --dist: ${30 + Math.random() * 15}%; --c: hsl(${Math.random() * 360}, 80%, 60%)"></div>`).join('')}
            </div>
          </div>
        `).join('')}
      </div>
      <div class="cake-plate"></div>
    </div>
  `;
}

function createNumberCake(frosting, base, number) {
  const numStr = String(number).slice(0, 2);
  return `
    <div class="cake-number">
      <div class="number-display" style="--frosting: ${frosting}; --base: ${base}">
        ${numStr.split('').map(digit => `
          <div class="number-digit">
            <span class="digit-text">${digit}</span>
            <div class="digit-decoration">
              ${Array(5).fill(0).map(() => `<div class="mini-flower" style="--x: ${Math.random() * 100}%; --y: ${Math.random() * 100}%; --c: hsl(${Math.random() * 360}, 70%, 70%)"></div>`).join('')}
            </div>
          </div>
        `).join('')}
      </div>
      <div class="cake-plate"></div>
    </div>
  `;
}
