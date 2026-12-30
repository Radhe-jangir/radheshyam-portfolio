import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

interface StarNode {
  x: number;
  y: number;
  z: number;
  size: number;
  accent: boolean;
}

export const Backdrop3D: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const isDark = theme === 'dark';

    const nodeColor = isDark ? '154, 168, 191' : '89, 102, 123';
    const accentColor = isDark ? '187, 243, 107' : '77, 118, 20';

    let width = window.innerWidth;
    let height = window.innerHeight;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, isTouch ? 1.25 : 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const count = isTouch || width < 700 ? 18 : 44;
    const nodes: StarNode[] = Array.from({ length: count }, (_, i) => ({
      x: (Math.random() - 0.5) * 2.2,
      y: (Math.random() - 0.5) * 2.2,
      z: Math.random() * 1.6 + 0.2,
      size: Math.random() * 1.5 + 0.8,
      accent: i % 5 === 0,
    }));

    let scrollOffset = window.scrollY;
    const onScroll = () => {
      scrollOffset = window.scrollY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    let pointerX = 0;
    let pointerY = 0;
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerX = (e.clientX / width - 0.5) * 0.14;
      pointerY = (e.clientY / height - 0.5) * 0.14;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const horizonY = height * 0.72;
      const gridAlpha = isDark ? 0.045 : 0.04;
      ctx.strokeStyle = `rgba(${accentColor}, ${gridAlpha})`;
      ctx.lineWidth = 1;

      const vLines = isTouch ? 7 : 12;
      for (let i = -vLines; i <= vLines; i++) {
        ctx.beginPath();
        const topX = width * 0.5 + i * (isTouch ? 48 : 32) - pointerX * 140;
        const botX = width * 0.5 + i * (isTouch ? 240 : 190) - pointerX * 320;
        ctx.moveTo(topX, horizonY);
        ctx.lineTo(botX, height + 20);
        ctx.stroke();
      }

      const hShift = ((scrollOffset * 0.12) % 1) / 8;
      for (let j = 0; j < 7; j++) {
        const t = Math.min(1, j / 7 + hShift);
        const y = horizonY + t * t * (height - horizonY + 20);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      const cx = width * 0.5;
      const cy = height * 0.5;
      const scale = Math.max(width, height) * 0.55;

      nodes.forEach((n) => {
        if (!reducedMotion && !isTouch) {
          n.z -= 0.0006;
          if (n.z <= 0.18) {
            n.z = 1.8;
            n.x = (Math.random() - 0.5) * 2.2;
            n.y = (Math.random() - 0.5) * 2.2;
          }
        }
        const px = cx + (n.x - pointerX) * (scale / n.z);
        const py = cy + (n.y - pointerY) * (scale / n.z);
        if (px < -10 || px > width + 10 || py < -10 || py > height + 10) return;
        const alpha = Math.max(0.05, Math.min(0.42, (1.8 - n.z) * 0.25));
        const r = Math.max(0.7, (n.size / n.z) * 0.85);
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fillStyle = n.accent
          ? `rgba(${accentColor}, ${(alpha * 1.1).toFixed(3)})`
          : `rgba(${nodeColor}, ${alpha.toFixed(3)})`;
        ctx.fill();
      });

      if (!reducedMotion && !isTouch) {
        rafId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
    };
  }, [theme]);

  return <canvas ref={canvasRef} className="backdrop3d-canvas" aria-hidden="true" />;
};
