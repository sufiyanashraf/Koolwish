import { createElement } from '../../utils/helpers.js';

export function createCurtain(container, onComplete) {
  const wrapper = createElement('div', { className: 'curtain-wrapper' });
  
  wrapper.innerHTML = `
    <div class="curtain-scene">
      <div class="curtain-rod"></div>
      <div class="curtain-left">
        ${Array(12).fill('<div class="curtain-fold"></div>').join('')}
      </div>
      <div class="curtain-right">
        ${Array(12).fill('<div class="curtain-fold"></div>').join('')}
      </div>
      <div class="curtain-tassel left"></div>
      <div class="curtain-tassel right"></div>
    </div>
    <button class="gift-tap-prompt" id="curtain-open-btn">
      <span class="tap-icon">👆</span>
      <span class="tap-text">Tap to reveal</span>
    </button>
  `;
  
  container.appendChild(wrapper);
  
  const openBtn = wrapper.querySelector('#curtain-open-btn');
  const scene = wrapper.querySelector('.curtain-scene');
  
  openBtn.addEventListener('click', () => {
    openBtn.classList.add('hidden');
    scene.classList.add('opening');
    
    setTimeout(() => {
      wrapper.classList.add('fade-out');
      setTimeout(() => {
        wrapper.remove();
        if (onComplete) onComplete();
      }, 800);
    }, 2000);
  });
  
  return wrapper;
}
