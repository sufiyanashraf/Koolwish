import { createElement } from '../../utils/helpers.js';

export function createEnvelope(container, onComplete) {
  const wrapper = createElement('div', { className: 'envelope-wrapper' });
  
  wrapper.innerHTML = `
    <style>
      .env-w { position: fixed; inset: 0; z-index: 60; background: var(--theme-bg, linear-gradient(135deg, #0a0a1a, #1a1030, #0a0a1a)); display: flex; flex-direction: column; align-items: center; justify-content: center; transition: opacity 800ms ease; }
      .env-w.out { opacity: 0; pointer-events: none; }
      .env-scene { display: flex; flex-direction: column; align-items: center; }
      .env { position: relative; width: 300px; height: 200px; }
      .env-back { position: absolute; inset: 0; background: linear-gradient(135deg, #d4a373, #c9956a); border-radius: 8px; box-shadow: 0 8px 32px rgba(0,0,0,0.4), inset 0 0 20px rgba(0,0,0,0.1); }
      .env-flap { position: absolute; top: 0; left: 0; width: 0; height: 0; border-left: 150px solid transparent; border-right: 150px solid transparent; border-top: 105px solid #c4915f; transform-origin: top center; z-index: 3; transition: transform 0.9s cubic-bezier(0.22,1,0.36,1); }
      .env.open .env-flap { transform: rotateX(180deg); }
      .env-front-v { position: absolute; bottom: 0; left: 0; right: 0; height: 0; border-left: 150px solid #e8c9a0; border-right: 150px solid #dbb88e; border-top: 90px solid transparent; z-index: 4; border-radius: 0 0 8px 8px; }
      .env-seal { position: absolute; top: 85px; left: 50%; transform: translateX(-50%); width: 36px; height: 36px; background: radial-gradient(circle, #c0392b, #922b21); border-radius: 50%; z-index: 5; box-shadow: 0 2px 8px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; font-size: 14px; color: #f5c6cb; }
      .env-letter { position: absolute; left: 8%; right: 8%; bottom: 12%; height: 70%; background: #fefcf8; border-radius: 4px; z-index: 1; box-shadow: 0 2px 12px rgba(0,0,0,0.1); padding: 16%; transition: transform 1.1s cubic-bezier(0.22,1,0.36,1) 0.5s; }
      .env.open .env-letter { transform: translateY(-140%); }
      .letter-lines { display: flex; flex-direction: column; gap: 8px; }
      .letter-line { height: 3px; background: #ddd; border-radius: 2px; }
      .letter-line.short { width: 55%; }
      .env-cta { display: flex; align-items: center; gap: 8px; margin-top: 40px; padding: 14px 32px; background: linear-gradient(135deg, var(--theme-primary, #FFD700), var(--theme-secondary, #FF69B4)); color: #0a0a1a; border-radius: 999px; font-weight: 700; font-size: 1.05rem; cursor: pointer; border: none; font-family: inherit; animation: fadeInUp 600ms ease 0.6s both, gentlePulse 2s ease-in-out 1.6s infinite; box-shadow: 0 4px 24px rgba(0,0,0,0.4); transition: opacity 0.3s, transform 0.3s; }
      .env-cta.gone { opacity: 0; transform: scale(0.9); pointer-events: none; }
      .env-cta:hover { transform: translateY(-2px); }
      @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      @keyframes gentlePulse { 0%,100% { opacity: 1; } 50% { opacity: 0.75; } }
    </style>
    <div class="env-scene">
      <div class="env" id="env-el">
        <div class="env-back"></div>
        <div class="env-letter">
          <div class="letter-lines">
            <div class="letter-line"></div>
            <div class="letter-line short"></div>
            <div class="letter-line"></div>
            <div class="letter-line short"></div>
          </div>
        </div>
        <div class="env-front-v"></div>
        <div class="env-flap"></div>
        <div class="env-seal">♥</div>
      </div>
    </div>
    <button class="env-cta" id="envelope-open-btn">
      <span style="font-size:1.3rem;">✉️</span>
      <span>Tap to Open</span>
    </button>
  `;
  
  container.appendChild(wrapper);
  
  const openBtn = wrapper.querySelector('#envelope-open-btn');
  const envelope = wrapper.querySelector('#env-el');
  
  openBtn.addEventListener('click', () => {
    openBtn.classList.add('gone');
    envelope.classList.add('open');
    
    setTimeout(() => {
      wrapper.classList.add('out');
      setTimeout(() => {
        wrapper.remove();
        if (onComplete) onComplete();
      }, 800);
    }, 2500);
  });
  
  return wrapper;
}
