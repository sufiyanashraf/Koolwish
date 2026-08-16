export class ParticleSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.running = false;
    this.type = 'sparkles';
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  setType(type) {
    this.type = type;
    this.particles = [];
  }

  start(type) {
    if (type) this.type = type;
    this.running = true;
    this.spawn();
    this.animate();
  }

  stop() {
    this.running = false;
    this.particles = [];
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  spawn() {
    const count = Math.min(40, Math.floor(this.canvas.width / 30));
    for (let i = 0; i < count; i++) {
      this.particles.push(this.createParticle());
    }
  }

  createParticle() {
    const x = Math.random() * this.canvas.width;
    const y = Math.random() * this.canvas.height;
    const size = Math.random() * 4 + 1;
    const speedY = -(Math.random() * 0.5 + 0.1);
    const speedX = (Math.random() - 0.5) * 0.3;
    const opacity = Math.random() * 0.6 + 0.2;
    const twinkleSpeed = Math.random() * 0.02 + 0.005;
    const twinkleOffset = Math.random() * Math.PI * 2;
    
    return { x, y, size, speedX, speedY, opacity, twinkleSpeed, twinkleOffset, life: 0 };
  }

  animate() {
    if (!this.running) return;
    
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    this.particles.forEach((p, i) => {
      p.x += p.speedX;
      p.y += p.speedY;
      p.life++;
      
      const twinkle = Math.sin(p.life * p.twinkleSpeed + p.twinkleOffset) * 0.3 + 0.7;
      const alpha = p.opacity * twinkle;
      
      if (p.y < -10 || p.x < -10 || p.x > this.canvas.width + 10) {
        this.particles[i] = this.createParticle();
        this.particles[i].y = this.canvas.height + 10;
      }
      
      this.drawParticle(p, alpha);
    });
    
    requestAnimationFrame(() => this.animate());
  }

  drawParticle(p, alpha) {
    this.ctx.save();
    this.ctx.globalAlpha = alpha;
    
    switch (this.type) {
      case 'stars':
        this.drawStar(p);
        break;
      case 'hearts':
        this.drawHeart(p);
        break;
      case 'snowflakes':
        this.drawSnowflake(p);
        break;
      case 'petals':
        this.drawPetal(p);
        break;
      case 'balloons':
        this.drawBalloon(p);
        break;
      case 'sparkles':
      default:
        this.drawSparkle(p);
        break;
    }
    
    this.ctx.restore();
  }

  drawSparkle(p) {
    const gradient = this.ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2);
    gradient.addColorStop(0, `rgba(255, 255, 200, 1)`);
    gradient.addColorStop(0.5, `rgba(255, 215, 0, 0.5)`);
    gradient.addColorStop(1, `rgba(255, 215, 0, 0)`);
    this.ctx.fillStyle = gradient;
    this.ctx.beginPath();
    this.ctx.arc(p.x, p.y, p.size * 2, 0, Math.PI * 2);
    this.ctx.fill();
    
    // Cross sparkle
    this.ctx.strokeStyle = 'rgba(255, 255, 220, 0.8)';
    this.ctx.lineWidth = 0.5;
    this.ctx.beginPath();
    this.ctx.moveTo(p.x - p.size * 1.5, p.y);
    this.ctx.lineTo(p.x + p.size * 1.5, p.y);
    this.ctx.moveTo(p.x, p.y - p.size * 1.5);
    this.ctx.lineTo(p.x, p.y + p.size * 1.5);
    this.ctx.stroke();
  }

  drawStar(p) {
    const spikes = 5;
    const outerRadius = p.size * 2;
    const innerRadius = p.size;
    
    this.ctx.fillStyle = `rgba(255, 215, 0, 1)`;
    this.ctx.beginPath();
    
    for (let i = 0; i < spikes * 2; i++) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const angle = (i * Math.PI) / spikes - Math.PI / 2;
      const x = p.x + Math.cos(angle) * radius;
      const y = p.y + Math.sin(angle) * radius;
      if (i === 0) this.ctx.moveTo(x, y);
      else this.ctx.lineTo(x, y);
    }
    
    this.ctx.closePath();
    this.ctx.fill();
  }

  drawHeart(p) {
    const s = p.size * 1.5;
    this.ctx.fillStyle = `rgba(255, 105, 180, 1)`;
    this.ctx.beginPath();
    this.ctx.moveTo(p.x, p.y + s * 0.3);
    this.ctx.bezierCurveTo(p.x, p.y - s * 0.3, p.x - s, p.y - s * 0.3, p.x - s, p.y + s * 0.1);
    this.ctx.bezierCurveTo(p.x - s, p.y + s * 0.6, p.x, p.y + s, p.x, p.y + s * 1.2);
    this.ctx.bezierCurveTo(p.x, p.y + s, p.x + s, p.y + s * 0.6, p.x + s, p.y + s * 0.1);
    this.ctx.bezierCurveTo(p.x + s, p.y - s * 0.3, p.x, p.y - s * 0.3, p.x, p.y + s * 0.3);
    this.ctx.fill();
  }

  drawSnowflake(p) {
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    this.ctx.lineWidth = 0.8;
    const s = p.size * 2;
    
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3;
      this.ctx.beginPath();
      this.ctx.moveTo(p.x, p.y);
      this.ctx.lineTo(p.x + Math.cos(angle) * s, p.y + Math.sin(angle) * s);
      this.ctx.stroke();
    }
    
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    this.ctx.beginPath();
    this.ctx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2);
    this.ctx.fill();
  }

  drawPetal(p) {
    this.ctx.fillStyle = 'rgba(255, 182, 193, 0.8)';
    this.ctx.beginPath();
    const s = p.size * 2;
    const angle = p.life * 0.02;
    this.ctx.save();
    this.ctx.translate(p.x, p.y);
    this.ctx.rotate(angle);
    this.ctx.ellipse(0, 0, s, s * 0.5, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();
  }

  drawBalloon(p) {
    const s = p.size * 3;
    const colors = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#FF69B4', '#87CEEB', '#C9B1FF'];
    const color = colors[Math.floor(p.twinkleOffset * 10) % colors.length];
    
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.ellipse(p.x, p.y, s * 0.6, s * 0.8, 0, 0, Math.PI * 2);
    this.ctx.fill();
    
    // Balloon knot
    this.ctx.beginPath();
    this.ctx.moveTo(p.x, p.y + s * 0.8);
    this.ctx.lineTo(p.x - s * 0.1, p.y + s * 0.95);
    this.ctx.lineTo(p.x + s * 0.1, p.y + s * 0.95);
    this.ctx.fill();
    
    // String
    this.ctx.strokeStyle = 'rgba(200, 200, 200, 0.5)';
    this.ctx.lineWidth = 0.5;
    this.ctx.beginPath();
    this.ctx.moveTo(p.x, p.y + s * 0.95);
    const sway = Math.sin(p.life * 0.03) * s * 0.3;
    this.ctx.quadraticCurveTo(p.x + sway, p.y + s * 1.5, p.x + sway * 0.5, p.y + s * 2);
    this.ctx.stroke();
    
    // Shine
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    this.ctx.beginPath();
    this.ctx.ellipse(p.x - s * 0.15, p.y - s * 0.2, s * 0.12, s * 0.2, -0.3, 0, Math.PI * 2);
    this.ctx.fill();
  }
}
