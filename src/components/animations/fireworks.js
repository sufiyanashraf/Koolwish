import { playFireworkSound } from '../music-player.js';

export class FireworksDisplay {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.fireworks = [];
    this.particles = [];
    this.running = false;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  start(duration = 5000) {
    this.running = true;
    this.endTime = Date.now() + duration;
    this.animate();
    this.launchInterval = setInterval(() => {
      if (Date.now() < this.endTime) {
        this.launch();
      } else {
        this.stop();
      }
    }, 400 + Math.random() * 600);
  }

  stop() {
    this.running = false;
    clearInterval(this.launchInterval);
    setTimeout(() => {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.fireworks = [];
      this.particles = [];
    }, 2000);
  }

  launch() {
    const x = Math.random() * this.canvas.width * 0.8 + this.canvas.width * 0.1;
    const targetY = Math.random() * this.canvas.height * 0.4 + this.canvas.height * 0.05;
    const colors = [
      ['#FF6B6B', '#FF8E8E', '#FFB4B4'],
      ['#4ECDC4', '#7EDDD6', '#B0EDE8'],
      ['#FFD700', '#FFE44D', '#FFF099'],
      ['#FF69B4', '#FF8DC7', '#FFB1DA'],
      ['#87CEEB', '#A8DDEF', '#C9ECF3'],
      ['#C9B1FF', '#D9C7FF', '#E9DDFF'],
    ];
    const colorSet = colors[Math.floor(Math.random() * colors.length)];
    
    this.fireworks.push({
      x,
      y: this.canvas.height,
      targetY,
      speed: 4 + Math.random() * 2,
      colorSet,
      trail: [],
    });
  }

  explode(firework) {
    playFireworkSound();
    const count = 60 + Math.floor(Math.random() * 40);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const speed = 1 + Math.random() * 3;
      const color = firework.colorSet[Math.floor(Math.random() * firework.colorSet.length)];
      this.particles.push({
        x: firework.x,
        y: firework.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        life: 1,
        decay: 0.01 + Math.random() * 0.015,
        size: 1.5 + Math.random() * 1.5,
      });
    }
  }

  animate() {
    if (!this.running && this.particles.length === 0) return;
    
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Update fireworks
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const fw = this.fireworks[i];
      fw.y -= fw.speed;
      fw.trail.push({ x: fw.x, y: fw.y });
      if (fw.trail.length > 8) fw.trail.shift();
      
      // Draw trail
      fw.trail.forEach((pos, j) => {
        const alpha = j / fw.trail.length;
        this.ctx.fillStyle = `rgba(255, 200, 100, ${alpha * 0.5})`;
        this.ctx.beginPath();
        this.ctx.arc(pos.x, pos.y, 1.5, 0, Math.PI * 2);
        this.ctx.fill();
      });
      
      if (fw.y <= fw.targetY) {
        this.explode(fw);
        this.fireworks.splice(i, 1);
      }
    }
    
    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.03; // gravity
      p.life -= p.decay;
      
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      
      this.ctx.globalAlpha = p.life;
      this.ctx.fillStyle = p.color;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      this.ctx.fill();
    }
    
    this.ctx.globalAlpha = 1;
    requestAnimationFrame(() => this.animate());
  }
}
