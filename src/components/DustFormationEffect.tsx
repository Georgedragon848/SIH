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

    // Particle Geometry - start as a large, dispersed cloud
    const particleCount = 50000;
    const positions = new Float32Array(particleCount * 3);
    const radius = 10; // Start with a larger radius
    for (let i = 0; i < particleCount; i++) {
        const u = Math.random();
        const v = Math.random();
        const theta = 2 * Math.PI * u;
        const phi = Math.acos(2 * v - 1);
        const r = radius * Math.cbrt(Math.random()); // Distribute particles within the sphere volume
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Particle Material
    const material = new THREE.PointsMaterial({
      size: 0.025,
      color: 0x00BFFF,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0, // Start invisible
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // Animation Loop
    const clock = new THREE.Clock();
    const animate = () => {
      const elapsedTime = clock.getElapsedTime();
      particles.rotation.y = elapsedTime * 0.05; // Slow ambient rotation
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };
    animate();

    // GSAP Timeline for the convergence effect
    const tl = gsap.timeline({
      delay: 0.5, // A small delay before starting
      onComplete: () => {
        // Clean up Three.js resources
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        onComplete();
      }
    });

    // Phase 1: Particles fade into existence
    tl.to(material, {
        opacity: 0.7,
        duration: 2,
        ease: 'power2.out'
    });

    // Start revealing the UI as particles begin to converge
    tl.add(() => onConvergenceStart(), "-=1.5");

    // Phase 2: Particles converge towards the center
    tl.to(particles.scale, {
        x: 0.001,
        y: 0.001,
        z: 0.001,
        duration: 2.5,
        ease: 'power3.in'
    }, "-=0.5");

    // Phase 3: As they converge, create a bright flash and then fade
    tl.to(material, {
        color: '#ffffff', // Flash to white
        duration: 1,
        ease: 'power2.in'
    }, "<+=1");

    tl.to(material, {
        opacity: 0,
        duration: 1,
        ease: 'power2.in'
    }, "<+=0.5");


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