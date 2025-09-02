import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';

interface DustFormationEffectProps {
  onComplete: () => void;
  onConvergenceStart: () => void;
}

const DustFormationEffect: React.FC<DustFormationEffectProps> = ({ onComplete, onConvergenceStart }) => {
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

    // Particle Geometry
    const particleCount = 50000;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 20;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Particle Material
    const material = new THREE.PointsMaterial({
      size: 0.02,
      color: 0x00BFFF,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // Animation Loop
    const clock = new THREE.Clock();
    const animate = () => {
      const elapsedTime = clock.getElapsedTime();
      particles.rotation.y = elapsedTime * 0.1;
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };
    animate();

    // GSAP Timeline for the effect
    const tl = gsap.timeline({
      onComplete: () => {
        // Clean up Three.js resources
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        onComplete();
      }
    });

    // Phase 1: Particles form from nothing
    tl.from(material, { opacity: 0, duration: 2, ease: 'power2.inOut' });
    // Phase 2: Particles swirl
    tl.to(particles.rotation, { y: Math.PI * 2, duration: 3, ease: 'power2.inOut' }, "-=1.5");
    
    // Add callback right before convergence starts
    tl.add(() => onConvergenceStart(), "-=1.5");

    // Phase 3: Particles converge and fade
    tl.to(particles.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 2, ease: 'expo.in' }, "-=1.5");
    tl.to(material, { opacity: 0, duration: 1.5, ease: 'expo.in' }, "<");


    // Handle window resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      tl.kill();
    };
  }, [onComplete, onConvergenceStart]);

  return <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full z-[100]" />;
};

export default DustFormationEffect;