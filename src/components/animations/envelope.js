import { createElement } from '../../utils/helpers.js';

export function createEnvelope(container, onComplete) {
  const wrapper = createElement('div', { className: 'envelope-wrapper' });
  
  wrapper.innerHTML = `
    <div class="envelope-scene">
      <div class="envelope">
        <div class="envelope-back"></div>
        <div class="envelope-letter">
          <div class="letter-lines">
            <div class="letter-line"></div>
            <div class="letter-line short"></div>
            <div class="letter-line"></div>
            <div class="letter-line short"></div>
          </div>
        </div>
        <div class="envelope-front"></div>
        <div class="envelope-flap"></div>
      </div>
    </div>
    <button class="gift-tap-prompt" id="envelope-open-btn">
      <span class="tap-icon">👆</span>
      <span class="tap-text">Tap to open</span>
    </button>
  `;
  
  container.appendChild(wrapper);
  
  const openBtn = wrapper.querySelector('#envelope-open-btn');
  const envelope = wrapper.querySelector('.envelope');
  
  openBtn.addEventListener('click', () => {
    openBtn.classList.add('hidden');
    envelope.classList.add('opening');
    
    setTimeout(() => {
      wrapper.classList.add('fade-out');
      setTimeout(() => {
        wrapper.remove();
        if (onComplete) onComplete();
      }, 800);
    }, 2500);
  });
  
  return wrapper;
}
