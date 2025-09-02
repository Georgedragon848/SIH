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

    // Particle Geometry - arranged on the surface of a sphere for an explosive shell effect
    const particleCount = 50000;
    const positions = new Float32Array(particleCount * 3);
    const radius = 1;
    for (let i = 0; i < particleCount; i++) {
        const u = Math.random();
        const v = Math.random();
        const theta = 2 * Math.PI * u;
        const phi = Math.acos(2 * v - 1);
        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = radius * Math.cos(phi);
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
    });

    const particles = new THREE.Points(geometry, material);
    particles.scale.set(0.01, 0.01, 0.01); // Start very small
    scene.add(particles);

    // Animation Loop
    const animate = () => {
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };
    animate();

    // GSAP Timeline for the "Iron Man" burst effect
    const tl = gsap.timeline({
      onComplete: () => {
        // Clean up Three.js resources
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        onComplete();
      }
    });

    // Start revealing the UI early for a seamless transition
    tl.add(() => onConvergenceStart(), 0.3);

    // Phase 1: A quick, bright flash from the center.
    tl.fromTo(material, 
        { opacity: 0, color: '#ffffff' }, 
        { opacity: 1, duration: 0.2, ease: 'power2.out' }
    );

    // Phase 2: The explosion. Particles scale up rapidly and fade out.
    tl.to(particles.scale, { 
        x: 15, 
        y: 15, 
        z: 15, 
        duration: 2, 
        ease: 'expo.out' 
    }, 0);

    // Add chaotic rotation during the burst
    tl.to(particles.rotation, {
        x: Math.random() * Math.PI * 4,
        y: Math.random() * Math.PI * 4,
        z: Math.random() * Math.PI * 4,
        duration: 2,
        ease: 'power2.out'
    }, 0);

    // Phase 3: Fade out the particles towards the end of the explosion
    tl.to(material, { 
        opacity: 0, 
        duration: 1.5, 
        ease: 'power3.in' 
    }, ">-1.5");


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