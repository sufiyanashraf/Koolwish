import { createElement } from '../../utils/helpers.js';

export function createGiftBox(container, onComplete) {
  const wrapper = createElement('div', { className: 'gift-box-wrapper' });
  
  wrapper.innerHTML = `
    <div class="gift-box-scene">
      <div class="gift-box">
        <div class="gift-lid">
          <div class="gift-lid-top"></div>
          <div class="gift-lid-front"></div>
          <div class="gift-lid-back"></div>
          <div class="gift-lid-left"></div>
          <div class="gift-lid-right"></div>
          <div class="gift-ribbon-bow">
            <div class="bow-loop bow-left"></div>
            <div class="bow-loop bow-right"></div>
            <div class="bow-center"></div>
          </div>
        </div>
        <div class="gift-base">
          <div class="gift-base-front"></div>
          <div class="gift-base-back"></div>
          <div class="gift-base-left"></div>
          <div class="gift-base-right"></div>
          <div class="gift-base-bottom"></div>
          <div class="gift-ribbon-v"></div>
          <div class="gift-ribbon-h"></div>
        </div>
        <div class="gift-glow"></div>
      </div>
      <div class="gift-shadow"></div>
    </div>
    <button class="gift-tap-prompt" id="gift-open-btn">
      <span class="tap-icon">👆</span>
      <span class="tap-text">Tap to open</span>
    </button>
  `;
  
  container.appendChild(wrapper);
  
  const openBtn = wrapper.querySelector('#gift-open-btn');
  const giftBox = wrapper.querySelector('.gift-box');
  
  openBtn.addEventListener('click', () => {
    openBtn.classList.add('hidden');
    giftBox.classList.add('opening');
    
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
