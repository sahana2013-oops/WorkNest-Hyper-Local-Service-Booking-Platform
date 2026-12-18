import React, { useEffect, useRef } from 'react';

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  intensity: number;
  colorSplit: boolean;
}

interface ClickSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  hue: string;
}

interface TrailPoint {
  x: number;
  y: number;
  life: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  pulsePhase: number;
  pulseSpeed: number;
  type?: 'mote' | 'ember' | 'comet';
}

export default function InteractiveBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef({ x: -1000, y: -1000, lastX: -1000, lastY: -1000, vx: 0, vy: 0 });
  const lerpMouseRef = useRef({ x: -1000, y: -1000 });
  const shockwavesRef = useRef<Shockwave[]>([]);
  const sparksRef = useRef<ClickSpark[]>([]);
  const trailRef = useRef<TrailPoint[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const glitchTimeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animId: number;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
    };

    resize();
    window.addEventListener('resize', resize);

    // Initialize 45 theme-responsive particles
    const particleCount = 45;
    particlesRef.current = Array.from({ length: particleCount }, () => ({
      x: Math.random() * (window.innerWidth || 1200),
      y: Math.random() * (window.innerHeight || 800),
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      size: 1 + Math.random() * 2.2,
      alpha: 0.2 + Math.random() * 0.6,
      pulsePhase: Math.random() * Math.PI * 2,
      pulseSpeed: 0.02 + Math.random() * 0.03,
      type: Math.random() > 0.6 ? 'ember' : 'mote',
    }));

    const onMouseMove = (e: MouseEvent) => {
      const m = mouseRef.current;
      m.vx = e.clientX - m.lastX;
      m.vy = e.clientY - m.lastY;
      m.lastX = e.clientX;
      m.lastY = e.clientY;
      m.x = e.clientX;
      m.y = e.clientY;

      trailRef.current.push({ x: e.clientX, y: e.clientY, life: 1 });
      if (trailRef.current.length > 20) {
        trailRef.current.shift();
      }
    };

    // Trigger Chromatic Aberration Refraction Shockwave & Radial Spark Burst
    const onMouseDown = (e: MouseEvent) => {
      shockwavesRef.current.push({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        maxRadius: Math.min(width, height) * 0.55,
        intensity: 1.0,
        colorSplit: true,
      });

      if (shockwavesRef.current.length > 5) {
        shockwavesRef.current.shift();
      }

      const palette = ['rgba(16, 185, 129, ', 'rgba(245, 158, 11, ', 'rgba(56, 189, 248, '];
      for (let k = 0; k < 12; k++) {
        const angle = (Math.PI * 2 * k) / 12 + (Math.random() - 0.5) * 0.25;
        const speed = 2.6 + Math.random() * 3.4;
        sparksRef.current.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          size: 1.8 + Math.random() * 1.8,
          hue: palette[k % palette.length],
        });
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });

    const gridSize = 40;

    const render = () => {
      glitchTimeRef.current += 0.016;
      const time = glitchTimeRef.current;

      const m = mouseRef.current;
      lerpMouseRef.current.x += (m.x - lerpMouseRef.current.x) * 0.12;
      lerpMouseRef.current.y += (m.y - lerpMouseRef.current.y) * 0.12;

      ctx.clearRect(0, 0, width, height);

      const activeTheme = document.documentElement.getAttribute('data-theme') || 'woody';
      const isDark = document.documentElement.classList.contains('dark');
      const mx = lerpMouseRef.current.x;
      const my = lerpMouseRef.current.y;
      // Refined, focused cursor aura radius (decreased to compact 110px cluster)
      const spotRadius = 110;

      // Theme-specific kinetic styling
      let primaryHue = 'rgba(16, 185, 129, ';
      let glowColor = isDark ? 'rgba(16, 185, 129, 0.16)' : 'rgba(5, 150, 105, 0.10)';
      let emberRise = 0;
      let isCyber = activeTheme === 'cyber';
      let isSunset = activeTheme === 'sunset';
      let isMidnight = activeTheme === 'midnight';
      let isSlate = activeTheme === 'slate';

      if (isCyber) {
        primaryHue = 'rgba(0, 240, 255, ';
        glowColor = isDark ? 'rgba(0, 240, 255, 0.20)' : 'rgba(0, 119, 238, 0.14)';
      } else if (isSunset) {
        primaryHue = 'rgba(249, 115, 22, ';
        glowColor = isDark ? 'rgba(249, 115, 22, 0.18)' : 'rgba(234, 88, 12, 0.12)';
        emberRise = -0.4; // Embers float upward
      } else if (isMidnight) {
        primaryHue = 'rgba(56, 189, 248, ';
        glowColor = isDark ? 'rgba(56, 189, 248, 0.18)' : 'rgba(37, 99, 235, 0.12)';
      } else if (isSlate) {
        primaryHue = isDark ? 'rgba(226, 232, 240, ' : 'rgba(15, 23, 42, ';
        glowColor = isDark ? 'rgba(226, 232, 240, 0.10)' : 'rgba(15, 23, 42, 0.08)';
      }

      // 1. Draw Baseline Ambient Grid Points
      const baseDotColor = isDark ? `${primaryHue}0.07)` : `${primaryHue}0.05)`;
      ctx.fillStyle = baseDotColor;
      for (let x = gridSize; x < width; x += gridSize) {
        for (let y = gridSize; y < height; y += gridSize) {
          ctx.fillRect(x - 1, y - 1, 2, 2);
        }
      }

      // 2. Liquid Viscous Cursor Wake & Spotlight
      if (mx > -200 && mx < width + 200 && my > -200 && my < height + 200) {
        const glow = ctx.createRadialGradient(mx, my, 0, mx, my, spotRadius);
        glow.addColorStop(0, glowColor);
        glow.addColorStop(0.5, isCyber ? 'rgba(189, 0, 255, 0.08)' : `${primaryHue}0.04)`);
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(mx, my, spotRadius, 0, Math.PI * 2);
        ctx.fill();

        // Crosshairs in spotlight
        const startX = Math.max(gridSize, Math.floor((mx - spotRadius) / gridSize) * gridSize);
        const endX = Math.min(width, Math.ceil((mx + spotRadius) / gridSize) * gridSize);
        const startY = Math.max(gridSize, Math.floor((my - spotRadius) / gridSize) * gridSize);
        const endY = Math.min(height, Math.ceil((my + spotRadius) / gridSize) * gridSize);

        for (let x = startX; x <= endX; x += gridSize) {
          for (let y = startY; y <= endY; y += gridSize) {
            const dist = Math.hypot(x - mx, y - my);
            if (dist < spotRadius) {
              const intensity = 1 - dist / spotRadius;
              const alpha = intensity * intensity * (isDark ? 0.72 : 0.54);

              // Liquid wake displacement based on mouse movement speed
              const speed = Math.hypot(m.vx, m.vy);
              const push = Math.min(6, speed * 0.18) * intensity;
              const angle = Math.atan2(y - my, x - mx);
              const px = x + Math.cos(angle) * push;
              const py = y + Math.sin(angle) * push;

              ctx.strokeStyle = `${primaryHue}${alpha})`;
              ctx.lineWidth = 1;

              const arm = 3 + intensity * 3.5;
              ctx.beginPath();
              ctx.moveTo(px - arm, py);
              ctx.lineTo(px + arm, py);
              ctx.moveTo(px, py - arm);
              ctx.lineTo(px, py + arm);
              ctx.stroke();

              ctx.fillStyle = isDark ? '#FFFFFF' : `${primaryHue}0.9)`;
              ctx.beginPath();
              ctx.arc(px, py, 1.1 + intensity * 0.9, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Rotating Orbital Reticle Around Cursor
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(time * 0.9);
        ctx.strokeStyle = `${primaryHue}${isDark ? 0.34 : 0.28})`;
        ctx.lineWidth = 1.25;
        ctx.setLineDash([7, 9]);
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.stroke();

        ctx.rotate(-time * 1.6);
        ctx.strokeStyle = isDark ? 'rgba(245, 158, 11, 0.36)' : 'rgba(217, 119, 6, 0.28)';
        ctx.setLineDash([4, 10]);
        ctx.beginPath();
        ctx.arc(0, 0, 32, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 2b. Fluid Tapered Cursor Comet Ribbon Trail
      const trail = trailRef.current;
      for (let t = trail.length - 1; t >= 0; t--) {
        trail[t].life -= 0.045;
        if (trail[t].life <= 0) {
          trail.splice(t, 1);
        }
      }
      if (trail.length > 2) {
        for (let t = 1; t < trail.length; t++) {
          const prev = trail[t - 1];
          const curr = trail[t];
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          const ratio = t / trail.length;
          ctx.strokeStyle =
            ratio > 0.65
              ? `rgba(245, 158, 11, ${curr.life * 0.45})`
              : `${primaryHue}${curr.life * ratio * 0.42})`;
          ctx.lineWidth = Math.max(0.8, ratio * 3.5);
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }

      // 3. Chromatic Aberration Refraction Shockwave & Sparks
      const sparks = sparksRef.current;
      for (let s = sparks.length - 1; s >= 0; s--) {
        const sp = sparks[s];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.94;
        sp.vy *= 0.94;
        sp.life -= 0.032;
        if (sp.life <= 0) {
          sparks.splice(s, 1);
          continue;
        }
        ctx.fillStyle = `${sp.hue}${sp.life * 0.85})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * sp.life, 0, Math.PI * 2);
        ctx.fill();
      }

      const shockwaves = shockwavesRef.current;
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.radius += 8;
        sw.intensity = Math.max(0, 1 - sw.radius / sw.maxRadius);

        if (sw.intensity <= 0) {
          shockwaves.splice(i, 1);
          continue;
        }

        const alpha = sw.intensity * 0.45;

        // Red Channel Refraction Wave
        ctx.beginPath();
        ctx.arc(sw.x - 3, sw.y, sw.radius + 4, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 60, 110, ${alpha * 0.7})`;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Green/Cyan Channel Wave (Center)
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `${primaryHue}${alpha})`;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        // Blue/Violet Channel Refraction Wave
        ctx.beginPath();
        ctx.arc(sw.x + 3, sw.y, Math.max(1, sw.radius - 4), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(80, 140, 255, ${alpha * 0.7})`;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }

      // 4. Cyber Scanlines & Glitch Effect
      if (isCyber && isDark) {
        ctx.fillStyle = 'rgba(0, 240, 255, 0.015)';
        for (let y = 0; y < height; y += 4) {
          ctx.fillRect(0, y, width, 1);
        }
      }

      // 5. Kinetic Particles & Constellation Links
      const particles = particlesRef.current;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy + emberRise;
        p.pulsePhase += p.pulseSpeed;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        // Repel from cursor (focused tighter radius)
        const dMouse = Math.hypot(p.x - mx, p.y - my);
        if (dMouse < 65) {
          const repel = (1 - dMouse / 65) * 1.0;
          p.x += ((p.x - mx) / (dMouse || 1)) * repel;
          p.y += ((p.y - my) / (dMouse || 1)) * repel;
        }

        const currentAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.pulsePhase));

        // Velocity stretch for Midnight / Cyber
        if ((isMidnight || isCyber) && (Math.abs(p.vx) > 0.1 || Math.abs(p.vy) > 0.1)) {
          ctx.strokeStyle = `${primaryHue}${currentAlpha})`;
          ctx.lineWidth = p.size * 0.8;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 8, p.y - p.vy * 8);
          ctx.stroke();
        } else {
          ctx.fillStyle = isSunset
            ? `rgba(251, 191, 36, ${currentAlpha})`
            : `${primaryHue}${currentAlpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        // Constellation laser connections
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 90) {
            const lineAlpha = (1 - dist / 90) * (isDark ? 0.16 : 0.09);
            ctx.strokeStyle = `${primaryHue}${lineAlpha})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      // Reset mouse velocity
      m.vx *= 0.85;
      m.vy *= 0.85;

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none -z-10 w-full h-full block select-none"
      style={{ width: '100vw', height: '100vh' }}
    />
  );
}
