import { createElement } from '../../utils/helpers.js';

export function createGiftBox(container, onComplete) {
  const wrapper = createElement('div', { className: 'gift-box-wrapper' });
  
  wrapper.innerHTML = `
    <style>
      .gbox-w { position: fixed; inset: 0; z-index: 60; background: var(--theme-bg, linear-gradient(135deg, #0a0a1a, #1a1030, #0a0a1a)); display: flex; flex-direction: column; align-items: center; justify-content: center; transition: opacity 800ms ease; }
      .gbox-w.out { opacity: 0; pointer-events: none; }
      .gbox-scene { display: flex; flex-direction: column; align-items: center; }
      .gbox { position: relative; width: 220px; animation: gboxFloat 3s ease-in-out infinite; }
      .gbox.opening { animation: none; }
      .gbox-lid { position: relative; width: 240px; height: 50px; margin-left: -10px; z-index: 2; transition: transform 1.2s cubic-bezier(0.34,1.56,0.64,1), opacity 0.6s ease 0.8s; }
      .gbox.opening .gbox-lid { transform: translateY(-100px) rotateZ(-20deg) scale(0.8); opacity: 0; }
      .gbox-lid-face { width: 100%; height: 100%; background: linear-gradient(180deg, #e91e63 0%, #c2185b 100%); border-radius: 6px 6px 3px 3px; box-shadow: 0 4px 16px rgba(0,0,0,0.3), inset 0 2px 0 rgba(255,255,255,0.15), inset 0 -2px 4px rgba(0,0,0,0.2); }
      .gbox-bow { position: absolute; top: -22px; left: 50%; transform: translateX(-50%); z-index: 5; width: 80px; height: 40px; }
      .gbox-bow-loop { position: absolute; width: 34px; height: 26px; border-radius: 50%; background: radial-gradient(ellipse at 60% 40%, #ff80ab, #ff4081); box-shadow: inset -2px -2px 4px rgba(0,0,0,0.15); top: 6px; }
      .gbox-bow-loop.l { left: 2px; transform: rotate(-12deg); }
      .gbox-bow-loop.r { right: 2px; transform: rotate(12deg); }
      .gbox-bow-knot { width: 18px; height: 18px; background: radial-gradient(circle, #ff4081, #c2185b); border-radius: 50%; position: absolute; top: 14px; left: 50%; transform: translateX(-50%); box-shadow: 0 2px 6px rgba(0,0,0,0.25); z-index: 1; }
      .gbox-bow-tail { position: absolute; bottom: -4px; width: 10px; height: 18px; background: #ff4081; border-radius: 0 0 5px 5px; }
      .gbox-bow-tail.l { left: 18px; transform: rotate(10deg); }
      .gbox-bow-tail.r { right: 18px; transform: rotate(-10deg); }
      .gbox-base { position: relative; width: 220px; height: 165px; margin-top: -2px; }
      .gbox-base-face { width: 100%; height: 100%; background: linear-gradient(180deg, #ad1457 0%, #880e4f 100%); border-radius: 0 0 8px 8px; box-shadow: 0 8px 32px rgba(0,0,0,0.4), inset 0 0 30px rgba(0,0,0,0.2); position: relative; overflow: hidden; }
      .gbox-base-face::after { content: ''; position: absolute; inset: 8%; background-image: radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px); background-size: 16px 16px; pointer-events: none; }
      .gbox-ribbon-v { position: absolute; left: 50%; top: 0; bottom: 0; width: 26px; transform: translateX(-50%); background: linear-gradient(90deg, #ff80ab, #ff4081, #ff80ab); box-shadow: 0 0 10px rgba(255,128,171,0.25); z-index: 1; }
      .gbox-ribbon-h { position: absolute; top: 50%; left: 0; right: 0; height: 26px; transform: translateY(-50%); background: linear-gradient(180deg, #ff80ab, #ff4081, #ff80ab); box-shadow: 0 0 10px rgba(255,128,171,0.25); z-index: 1; }
      .gbox-glow { position: absolute; inset: -30%; background: radial-gradient(circle, rgba(var(--theme-primary-rgb, 255,215,0), 0.12) 0%, transparent 70%); pointer-events: none; opacity: 0; transition: opacity 0.5s; }
      .gbox.opening .gbox-glow { opacity: 1; animation: glowP 1s ease-in-out infinite; }
      .gbox-shadow { width: 180px; height: 14px; background: radial-gradient(ellipse, rgba(0,0,0,0.35) 0%, transparent 70%); margin-top: 16px; animation: shadowP 3s ease-in-out infinite; }
      .gbox-cta { display: flex; align-items: center; gap: 8px; margin-top: 40px; padding: 14px 32px; background: linear-gradient(135deg, var(--theme-primary, #FFD700), var(--theme-secondary, #FF69B4)); color: #0a0a1a; border-radius: 999px; font-weight: 700; font-size: 1.05rem; cursor: pointer; border: none; font-family: inherit; animation: fadeInUp 600ms ease 0.6s both, gentlePulse 2s ease-in-out 1.6s infinite; box-shadow: 0 4px 24px rgba(0,0,0,0.4); transition: opacity 0.3s, transform 0.3s; }
      .gbox-cta.gone { opacity: 0; transform: scale(0.9); pointer-events: none; }
      .gbox-cta:hover { transform: translateY(-2px); }
      @keyframes gboxFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
      @keyframes glowP { 0%,100% { opacity: 0.5; } 50% { opacity: 1; } }
      @keyframes shadowP { 0%,100% { transform: scaleX(1); opacity: 0.5; } 50% { transform: scaleX(0.85); opacity: 0.3; } }
      @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      @keyframes gentlePulse { 0%,100% { opacity: 1; } 50% { opacity: 0.75; } }
    </style>
    <div class="gbox-scene">
      <div class="gbox" id="gbox">
        <div class="gbox-lid">
          <div class="gbox-lid-face"></div>
          <div class="gbox-bow">
            <div class="gbox-bow-loop l"></div>
            <div class="gbox-bow-loop r"></div>
            <div class="gbox-bow-knot"></div>
            <div class="gbox-bow-tail l"></div>
            <div class="gbox-bow-tail r"></div>
          </div>
        </div>
        <div class="gbox-base">
          <div class="gbox-base-face"></div>
          <div class="gbox-ribbon-v"></div>
          <div class="gbox-ribbon-h"></div>
          <div class="gbox-glow"></div>
        </div>
      </div>
      <div class="gbox-shadow"></div>
    </div>
    <button class="gbox-cta" id="gift-open-btn">
      <span style="font-size:1.3rem;">🎁</span>
      <span>Tap to Open</span>
    </button>
  `;
  
  container.appendChild(wrapper);
  
  const openBtn = wrapper.querySelector('#gift-open-btn');
  const giftBox = wrapper.querySelector('#gbox');
  
  openBtn.addEventListener('click', () => {
    openBtn.classList.add('gone');
    giftBox.classList.add('opening');
    
    setTimeout(() => {
      wrapper.classList.add('out');
      setTimeout(() => {
        wrapper.remove();
        if (onComplete) onComplete();
      }, 800);
    }, 1800);
  });
  
  return wrapper;
}
