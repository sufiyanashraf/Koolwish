import confetti from 'canvas-confetti';

export function burstConfetti(options = {}) {
  const defaults = {
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#FFD700', '#FF69B4', '#4ECDC4', '#FF6B6B', '#C9B1FF'],
  };
  confetti({ ...defaults, ...options });
}

export function celebrationConfetti() {
  const duration = 5000;
  const end = Date.now() + duration;
  const colors = ['#FFD700', '#FF69B4', '#4ECDC4', '#FF6B6B', '#C9B1FF', '#87CEEB'];

  (function frame() {
    confetti({
      particleCount: 3,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors,
    });
    confetti({
      particleCount: 3,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  }());
}

export function fireworksConfetti() {
  const duration = 5000;
  const end = Date.now() + duration;
  const colors = ['#FFD700', '#FF0000', '#00FF00', '#0000FF', '#FF69B4', '#00FFFF'];

  (function frame() {
    confetti({
      particleCount: 30,
      startVelocity: 55,
      spread: 360,
      ticks: 80,
      origin: {
        x: Math.random(),
        y: Math.random() * 0.4,
      },
      colors,
      shapes: ['circle'],
    });
    if (Date.now() < end) setTimeout(frame, 300 + Math.random() * 500);
  }());
}

export function schoolPride(colors = ['#FFD700', '#4169E1']) {
  const end = Date.now() + 3000;
  (function frame() {
    confetti({
      particleCount: 2,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors,
    });
    confetti({
      particleCount: 2,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  }());
}
