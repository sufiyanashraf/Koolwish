import { createElement } from '../../utils/helpers.js';

export function createCurtain(container, onComplete) {
  const wrapper = createElement('div', { className: 'curtain-wrapper' });
  
  wrapper.innerHTML = `
    <style>
      .curtain-w { position: fixed; inset: 0; z-index: 60; background: #1a0505; display: flex; flex-direction: column; align-items: center; justify-content: center; transition: opacity 800ms ease; }
      .curtain-w.out { opacity: 0; pointer-events: none; }
      .curtain-stage { position: absolute; inset: 0; overflow: hidden; }
      .curtain-rod-bar { position: absolute; top: 0; left: -2%; right: -2%; height: 14px; background: linear-gradient(180deg, #e6c619, #b8860b, #e6c619); z-index: 10; box-shadow: 0 4px 20px rgba(0,0,0,0.6); border-radius: 0 0 4px 4px; }
      .curtain-half { position: absolute; top: 12px; bottom: 0; width: 52%; transition: transform 1.8s cubic-bezier(0.22,1,0.36,1); overflow: hidden; z-index: 5; }
      .curtain-half.left { left: 0; }
      .curtain-half.right { right: 0; }
      .curtain-w.open .curtain-half.left { transform: translateX(-105%); }
      .curtain-w.open .curtain-half.right { transform: translateX(105%); }
      .curtain-fabric { width: 100%; height: 100%; background: linear-gradient(90deg, #6b0000 0%, #8b0000 8%, #a52a2a 16%, #800000 24%, #8b0000 32%, #a52a2a 40%, #6b0000 48%, #8b0000 56%, #a52a2a 64%, #800000 72%, #8b0000 80%, #a52a2a 88%, #6b0000 100%); box-shadow: inset 0 0 60px rgba(0,0,0,0.4); }
      .curtain-tassel-el { position: absolute; top: 28%; z-index: 6; transition: transform 1.8s cubic-bezier(0.22,1,0.36,1); }
      .curtain-tassel-el.left { left: 48%; }
      .curtain-tassel-el.right { right: 48%; }
      .curtain-w.open .curtain-tassel-el.left { transform: translateX(-200vw); }
      .curtain-w.open .curtain-tassel-el.right { transform: translateX(200vw); }
      .tassel-rope { width: 4px; height: 60px; background: linear-gradient(180deg, #d4a017, #b8860b); margin: 0 auto; border-radius: 2px; }
      .tassel-knot { width: 20px; height: 16px; background: linear-gradient(180deg, #d4a017, #b8860b); border-radius: 4px; margin: 0 auto; }
      .tassel-fringe { display: flex; gap: 1px; justify-content: center; margin-top: 2px; }
      .tassel-strand { width: 3px; height: 30px; background: linear-gradient(180deg, #daa520, #cd853f); border-radius: 0 0 2px 2px; }
      .curtain-cta { position: absolute; bottom: 15%; z-index: 20; display: flex; align-items: center; gap: 8px; padding: 14px 32px; background: linear-gradient(135deg, var(--theme-primary, #FFD700), var(--theme-secondary, #FF69B4)); color: #0a0a1a; border-radius: 999px; font-weight: 700; font-size: 1.05rem; cursor: pointer; border: none; font-family: inherit; animation: fadeInUp 600ms ease 0.6s both, gentlePulse 2s ease-in-out 1.6s infinite; box-shadow: 0 4px 24px rgba(0,0,0,0.4); transition: opacity 0.3s, transform 0.3s; }
      .curtain-cta.gone { opacity: 0; transform: scale(0.9); pointer-events: none; }
      .curtain-cta:hover { transform: translateY(-2px); }
      @keyframes gentlePulse { 0%,100% { opacity: 1; } 50% { opacity: 0.75; } }
      @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    </style>
    <div class="curtain-stage">
      <div class="curtain-rod-bar"></div>
      <div class="curtain-half left"><div class="curtain-fabric"></div></div>
      <div class="curtain-half right"><div class="curtain-fabric"></div></div>
      <div class="curtain-tassel-el left">
        <div class="tassel-rope"></div>
        <div class="tassel-knot"></div>
        <div class="tassel-fringe">${Array(6).fill('<div class="tassel-strand"></div>').join('')}</div>
      </div>
      <div class="curtain-tassel-el right">
        <div class="tassel-rope"></div>
        <div class="tassel-knot"></div>
        <div class="tassel-fringe">${Array(6).fill('<div class="tassel-strand"></div>').join('')}</div>
      </div>
    </div>
    <button class="curtain-cta" id="curtain-open-btn">
      <span style="font-size:1.3rem;">👆</span>
      <span>Tap to Reveal</span>
    </button>
  `;
  
  container.appendChild(wrapper);
  
  const openBtn = wrapper.querySelector('#curtain-open-btn');
  
  openBtn.addEventListener('click', () => {
    openBtn.classList.add('gone');
    wrapper.classList.add('open');
    
    setTimeout(() => {
      wrapper.classList.add('out');
      setTimeout(() => {
        wrapper.remove();
        if (onComplete) onComplete();
      }, 800);
    }, 2200);
  });
  
  return wrapper;
}
