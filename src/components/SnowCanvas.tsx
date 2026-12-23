import React, { useEffect, useRef } from 'react';

interface SnowCanvasProps {
  enabled?: boolean;
  sparkles?: boolean;
  density?: number;
  className?: string;
}

interface Flake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  driftX: number;
  phase: number;
  opacity: number;
  gold: boolean;
}

export const SnowCanvas: React.FC<SnowCanvasProps> = ({
  enabled = true,
  sparkles = true,
  density = 1,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!enabled && !sparkles) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = canvas.offsetWidth || window.innerWidth);
    let height = (canvas.height = canvas.offsetHeight || window.innerHeight);

    const resize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth || window.innerWidth;
      height = canvas.height = canvas.offsetHeight || window.innerHeight;
    };
    window.addEventListener('resize', resize);

    const baseCount = Math.min(95, Math.max(24, Math.floor((width / 16) * density)));
    const flakes: Flake[] = [];
    if (enabled) {
      for (let i = 0; i < baseCount; i++) {
        flakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.9 + Math.random() * 2.6,
          speedY: 0.35 + Math.random() * 1.15,
          driftX: (Math.random() - 0.5) * 0.45,
          phase: Math.random() * Math.PI * 2,
          opacity: 0.25 + Math.random() * 0.65,
          gold: false,
        });
      }
    }
    if (sparkles) {
      const sparkCount = Math.min(36, Math.max(12, Math.floor((width / 42) * density)));
      for (let i = 0; i < sparkCount; i++) {
        flakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1 + Math.random() * 2.2,
          speedY: -(0.12 + Math.random() * 0.38),
          driftX: (Math.random() - 0.5) * 0.28,
          phase: Math.random() * Math.PI * 2,
          opacity: 0.2 + Math.random() * 0.55,
          gold: true,
        });
      }
    }

    let t = 0;
    const render = () => {
      t += 0.015;
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.y += f.speedY;
        f.x += f.driftX + Math.sin(t + f.phase) * 0.28;

        if (f.y > height + 10) {
          f.y = -8;
          f.x = Math.random() * width;
        } else if (f.y < -12) {
          f.y = height + 8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -8;
        if (f.x < -10) f.x = width + 8;

        if (f.gold) {
          const pulse = 0.45 + 0.55 * Math.sin(t * 2.2 + f.phase);
          const alpha = f.opacity * pulse;
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 3.8);
          grad.addColorStop(0, `rgba(255, 224, 150, ${alpha})`);
          grad.addColorStop(0.5, `rgba(232, 190, 102, ${alpha * 0.4})`);
          grad.addColorStop(1, 'rgba(232, 190, 102, 0)');
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 3.8, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(251, 247, 239, ${f.opacity})`;
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [enabled, sparkles, density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none h-full w-full ${className}`}
    />
  );
};
