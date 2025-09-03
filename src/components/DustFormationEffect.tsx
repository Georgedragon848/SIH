import React, { useRef, useEffect } from 'react';
import { gsap } from 'gsap';

interface DustFormationEffectProps {
  onComplete: () => void;
  onConvergenceStart: () => void;
}

const DustFormationEffect: React.FC<DustFormationEffectProps> = ({ onComplete, onConvergenceStart }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const particles: any[] = [];
    const particleCount = 2000;
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 1.5 + 0.5,
        color: `rgba(255, 255, 255, ${Math.random() * 0.5 + 0.2})`,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
      });
    }

    const draw = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      });
      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.to(canvas, {
          opacity: 0,
          duration: 1,
          onComplete: () => {
            cancelAnimationFrame(animationFrameId);
            onComplete();
          }
        });
      }
    });

    tl.to({}, { 
      duration: 3, 
      onStart: onConvergenceStart 
    });

    particles.forEach(p => {
      tl.to(p, {
        x: centerX,
        y: centerY,
        duration: 2,
        ease: 'power2.in',
      }, "-=1.95");
    });

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      tl.kill();
    };
  }, [onComplete, onConvergenceStart]);

  return <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full z-[10000]" />;
};

export default DustFormationEffect;