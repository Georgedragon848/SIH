import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';

interface DustFormationEffectProps {
  onComplete: () => void;
}

const DustFormationEffect: React.FC<DustFormationEffectProps> = ({ onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    camera.position.z = 8;

    // --- Particle Geometry Setup ---
    const particleCount = 60000;
    const targetPositions = new Float32Array(particleCount * 3);
    const randomPositions = new Float32Array(particleCount * 3);

    // --- Generate points for the lock shape ---
    const bodyWidth = 3.2;
    const bodyHeight = 2.6;
    const bodyCornerRadius = 0.4;
    const shackleRadius = bodyWidth / 2.1;
    const shackleCenterY = bodyHeight / 2;
    const bodyBottomY = shackleCenterY - bodyHeight;
    const depth = 0.5;

    let particleIndex = 0;
    const addParticle = (x: number, y: number, z: number) => {
      if (particleIndex >= particleCount) return;
      const i3 = particleIndex * 3;
      targetPositions[i3] = x;
      targetPositions[i3 + 1] = y;
      targetPositions[i3 + 2] = z;
      particleIndex++;
    };

    const shackleParticles = Math.floor(particleCount * 0.3);
    const bodyParticles = particleCount - shackleParticles;

    // 1. Shackle (semi-circle outline)
    for (let i = 0; i < shackleParticles; i++) {
      const angle = Math.PI * (0.05 + Math.random() * 0.9); // Keep ends from touching body
      addParticle(
        shackleRadius * Math.cos(angle),
        shackleCenterY + shackleRadius * Math.sin(angle),
        (Math.random() - 0.5) * depth
      );
    }

    // 2. Solid Body with rounded corners and keyhole cutout
    const keyholeRadius = 0.3;
    const keyholeCircleY = 0.1;
    const keyholeRectWidth = 0.2;
    const keyholeRectHeight = 0.7;
    const keyholeRectTopY = keyholeCircleY - keyholeRadius;
    const keyholeRectBottomY = keyholeRectTopY - keyholeRectHeight;

    const bodyHalfW = bodyWidth / 2;
    const bodyHalfH = bodyHeight / 2;
    const bodyCenterX = 0;
    const bodyCenterY = bodyBottomY + bodyHalfH;
    const cornerX = bodyHalfW - bodyCornerRadius;
    const cornerY = bodyHalfH - bodyCornerRadius;

    for (let i = 0; i < bodyParticles; i++) {
        let x, y, z;
        let isValidPoint = false;
        
        while(!isValidPoint) {
            x = (Math.random() - 0.5) * bodyWidth;
            y = bodyBottomY + Math.random() * bodyHeight;
            z = (Math.random() - 0.5) * depth;

            // Check if point is inside the rounded rectangle
            const px = x - bodyCenterX;
            const py = y - bodyCenterY;
            let isInsideBody = false;
            if (Math.abs(px) < cornerX || Math.abs(py) < cornerY) {
                isInsideBody = true;
            } else {
                const dx = Math.abs(px) - cornerX;
                const dy = Math.abs(py) - cornerY;
                if (dx*dx + dy*dy < bodyCornerRadius*bodyCornerRadius) {
                    isInsideBody = true;
                }
            }

            if (isInsideBody) {
                // Check if the point is inside the keyhole (and should be excluded)
                const inCircle = Math.sqrt(x*x + (y-keyholeCircleY)*(y-keyholeCircleY)) < keyholeRadius;
                const inRectangle = Math.abs(x) < keyholeRectWidth / 2 && y < keyholeRectTopY && y > keyholeRectBottomY;
                
                if (!inCircle && !inRectangle) {
                    isValidPoint = true;
                }
            }
        }
        addParticle(x!, y!, z!);
    }

    // --- Generate random starting positions ---
    for (let i = 0; i < particleCount * 3; i++) {
      randomPositions[i] = (Math.random() - 0.5) * 25;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(randomPositions, 3));

    const material = new THREE.PointsMaterial({
      size: 0.025,
      color: 0x00BFFF,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // --- Animation ---
    let animationFrameId: number;
    const clock = new THREE.Clock();
    const animate = () => {
      const elapsedTime = clock.getElapsedTime();
      particles.rotation.y = elapsedTime * 0.05;
      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };
    animate();

    const tl = gsap.timeline({
      onComplete: () => {
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        onComplete();
      }
    });

    const progress = { value: 0 };
    tl.to(material, { opacity: 1, duration: 2, ease: 'power2.in' });
    tl.to(progress, {
      value: 1,
      duration: 3,
      ease: 'power3.inOut',
      onUpdate: () => {
        const positions = geometry.attributes.position.array as Float32Array;
        for (let i = 0; i < particleCount; i++) {
          const i3 = i * 3;
          positions[i3] = randomPositions[i3] + (targetPositions[i3] - randomPositions[i3]) * progress.value;
          positions[i3 + 1] = randomPositions[i3 + 1] + (targetPositions[i3 + 1] - randomPositions[i3 + 1]) * progress.value;
          positions[i3 + 2] = randomPositions[i3 + 2] + (targetPositions[i3 + 2] - randomPositions[i3 + 2]) * progress.value;
        }
        geometry.attributes.position.needsUpdate = true;
      }
    }, "-=1");

    const originalColor = new THREE.Color(0x00BFFF);
    tl.to(material.color, { r: 1, g: 1, b: 1, duration: 0.2, ease: 'power2.out' }, "-=0.2");
    tl.to(material.color, { r: originalColor.r, g: originalColor.g, b: originalColor.b, duration: 0.5, ease: 'power2.in' });
    tl.to(canvas, { opacity: 0, duration: 1, ease: 'power2.out' });

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      tl.kill();
    };
  }, [onComplete]);

  return <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full z-[10000]" />;
};

export default DustFormationEffect;