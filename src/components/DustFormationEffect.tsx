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

    camera.position.z = 5;

    // --- Particle Geometry Setup ---
    const particleCount = 50000;
    const globeRadius = 2.5;

    // These will be the final positions on the sphere
    const targetPositions = new Float32Array(particleCount * 3);
    // These will be the random starting positions
    const randomPositions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;

      // Create a point on a sphere (final position)
      const phi = Math.acos(-1 + (2 * i) / particleCount);
      const theta = Math.sqrt(particleCount * Math.PI) * phi;
      targetPositions[i3] = globeRadius * Math.cos(theta) * Math.sin(phi);
      targetPositions[i3 + 1] = globeRadius * Math.sin(theta) * Math.sin(phi);
      targetPositions[i3 + 2] = globeRadius * Math.cos(phi);

      // Create a random starting point in a larger box
      randomPositions[i3] = (Math.random() - 0.5) * 20;
      randomPositions[i3 + 1] = (Math.random() - 0.5) * 20;
      randomPositions[i3 + 2] = (Math.random() - 0.5) * 20;
    }

    const geometry = new THREE.BufferGeometry();
    // Start particles at their random positions
    geometry.setAttribute('position', new THREE.BufferAttribute(randomPositions, 3));

    const material = new THREE.PointsMaterial({
      size: 0.02,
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

    // 1. Fade in the dust cloud
    tl.to(material, { opacity: 1, duration: 2, ease: 'power2.in' });

    // 2. Animate particles from random positions to the globe shape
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

    // 3. Add a bright flash once the globe is formed
    const originalColor = new THREE.Color(0x00BFFF);
    tl.to(material.color, { 
      r: 1,
      g: 1,
      b: 1,
      duration: 0.2, 
      ease: 'power2.out' 
    }, "-=0.2");
    tl.to(material.color, { 
      r: originalColor.r,
      g: originalColor.g,
      b: originalColor.b,
      duration: 0.5, 
      ease: 'power2.in' 
    });

    // 4. Fade out the entire canvas
    tl.to(canvas, {
      opacity: 0,
      duration: 1,
      ease: 'power2.out'
    });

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