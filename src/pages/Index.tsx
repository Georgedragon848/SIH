import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Shield, BrainCircuit, BellRing } from 'lucide-react';
import * as THREE from 'three';
import Lenis from '@studio-freight/lenis';
import NeuralNet from '@/components/NeuralNet';
import CommandCenter from '@/components/CommandCenter';
import PhoneMockup from '@/components/PhoneMockup';
import DustFormationEffect from '@/components/DustFormationEffect';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


gsap.registerPlugin(ScrollTrigger);

const Index = () => {
  const mainContainerRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<HTMLDivElement>(null);
  const phoneCardRef = useRef<HTMLDivElement>(null);
  const aiCardRef = useRef<HTMLDivElement>(null);
  const sosCardRef = useRef<HTMLDivElement>(null);
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null);
  const [isAssembled, setIsAssembled] = useState(false);
  const mainContentRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const revealUI = () => {
    if (!mainContentRef.current) return;
    gsap.set(mainContentRef.current, { visibility: 'visible' });

    const uiTl = gsap.timeline();
    uiTl.to(mainContentRef.current, { opacity: 1, duration: 2, ease: 'power2.out' });
    
    uiTl.from(['.hero-line span', globeRef.current], {
        opacity: 0,
        y: 40,
        scale: 0.8,
        duration: 1.5,
        stagger: 0.1,
        ease: 'expo.out'
    }, "-=1.5");
  };

  useEffect(() => {
    if (selectedScenario) {
        lenisRef.current?.stop();
        document.body.style.overflow = 'hidden';
    } else {
        lenisRef.current?.start();
        document.body.style.overflow = '';
    }
  }, [selectedScenario]);

  useEffect(() => {
    document.body.style.overflow = isAssembled ? '' : 'hidden';

    if (!isAssembled) return;

    const lenis = new Lenis();
    lenisRef.current = lenis;
    function raf(time: number) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);

    const handleMouseMove = (e: MouseEvent) => {
      gsap.to(cursorRef.current, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.3,
        ease: 'power3.out',
      });
    };
    window.addEventListener('mousemove', handleMouseMove);

    gsap.from('.bento-card', {
      scrollTrigger: { trigger: '#bento-grid', start: 'top 80%' },
      opacity: 0, y: 50, scale: 0.95, stagger: 0.15, duration: 1, ease: 'expo.out',
    });

    let renderer: THREE.WebGLRenderer;
    let globeMouseMoveHandler: (event: MouseEvent) => void;
    let resizeHandler: () => void;

    const initGlobe = () => {
        if (!globeRef.current || globeRef.current.childElementCount > 0) return;
        const container = globeRef.current;
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
        camera.position.z = 5;

        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        container.appendChild(renderer.domElement);

        // Particle Globe
        const particleCount = 10000;
        const positions = new Float32Array(particleCount * 3);
        const globeRadius = 2.2;
        for (let i = 0; i < particleCount; i++) {
            const phi = Math.acos(-1 + (2 * i) / particleCount);
            const theta = Math.sqrt(particleCount * Math.PI) * phi;
            positions[i * 3] = globeRadius * Math.cos(theta) * Math.sin(phi);
            positions[i * 3 + 1] = globeRadius * Math.sin(theta) * Math.sin(phi);
            positions[i * 3 + 2] = globeRadius * Math.cos(phi);
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const material = new THREE.PointsMaterial({
            size: 0.015,
            color: 0x00BFFF,
            blending: THREE.AdditiveBlending,
            transparent: true,
            opacity: 0,
        });
        const particleGlobe = new THREE.Points(geometry, material);
        particleGlobe.scale.set(0, 0, 0);
        scene.add(particleGlobe);

        // Atmosphere
        const atmosphereGeometry = new THREE.SphereGeometry(globeRadius + 0.3, 32, 32);
        const atmosphereMaterial = new THREE.ShaderMaterial({
            vertexShader: `
                varying vec3 vNormal;
                void main() {
                    vNormal = normalize(normalMatrix * normal);
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                varying vec3 vNormal;
                void main() {
                    float intensity = pow(0.6 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
                    gl_FragColor = vec4(0.0, 0.749, 1.0, 1.0) * intensity * 0.5;
                }
            `,
            blending: THREE.AdditiveBlending,
            side: THREE.BackSide,
            transparent: true,
        });
        const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
        atmosphere.scale.set(0, 0, 0);
        scene.add(atmosphere);

        // GSAP animation for appearance
        const globeTl = gsap.timeline({ delay: 0.5 });
        globeTl.to(particleGlobe.scale, { x: 1, y: 1, z: 1, duration: 2, ease: 'expo.out' })
          .to(material, { opacity: 0.8, duration: 1.5, ease: 'power2.inOut' }, "<")
          .to(atmosphere.scale, { x: 1, y: 1, z: 1, duration: 2, ease: 'expo.out' }, "<");

        const mouse = { x: 0, y: 0 };
        globeMouseMoveHandler = (event: MouseEvent) => {
            mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        };
        window.addEventListener('mousemove', globeMouseMoveHandler);

        const clock = new THREE.Clock();
        const animate = () => {
            requestAnimationFrame(animate);
            const elapsedTime = clock.getElapsedTime();

            // Base rotation + mouse influence
            const targetRotationY = elapsedTime * 0.1 + mouse.x * 0.5;
            const targetRotationX = -mouse.y * 0.3;

            // Smoothly interpolate to target rotation
            particleGlobe.rotation.y += (targetRotationY - particleGlobe.rotation.y) * 0.05;
            particleGlobe.rotation.x += (targetRotationX - particleGlobe.rotation.x) * 0.05;
            atmosphere.rotation.copy(particleGlobe.rotation);

            // Breathing effect
            material.size = 0.015 + Math.sin(elapsedTime * 0.8) * 0.002;

            renderer.render(scene, camera);
        };
        animate();

        resizeHandler = () => {
            camera.aspect = container.clientWidth / container.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.clientWidth, container.clientHeight);
        };
        window.addEventListener('resize', resizeHandler);
    };
    initGlobe();

    const phoneCard = phoneCardRef.current;
    const handlePhoneTilt = (e: MouseEvent) => {
        if (!phoneCard) return;
        const { left, top, width, height } = phoneCard.getBoundingClientRect();
        const x = e.clientX - left;
        const y = e.clientY - top;
        const rotateX = gsap.utils.mapRange(0, height, -10, 10)(y);
        const rotateY = gsap.utils.mapRange(0, width, 10, -10)(x);
        gsap.to(phoneCard.querySelector('.phone-frame'), {
            rotationX: rotateX, rotationY: rotateY, transformPerspective: 1000, duration: 0.5, ease: 'power2.out',
        });
    };
    const resetPhoneTilt = () => {
        if (!phoneCard) return;
        gsap.to(phoneCard.querySelector('.phone-frame'), {
            rotationX: 0, rotationY: 0, duration: 1, ease: 'elastic.out(1, 0.3)',
        });
    };
    phoneCard?.addEventListener('mousemove', handlePhoneTilt);
    phoneCard?.addEventListener('mouseleave', resetPhoneTilt);

    const sosCard = sosCardRef.current;
    const handleSosClick = (e: MouseEvent) => {
        if (!sosCard) return;
        const ripple = document.createElement('div');
        ripple.className = 'absolute rounded-full bg-red-500/50 pointer-events-none';
        sosCard.appendChild(ripple);
        const { left, top } = sosCard.getBoundingClientRect();
        gsap.set(ripple, { left: e.clientX - left, top: e.clientY - top, width: 0, height: 0, xPercent: -50, yPercent: -50 });
        gsap.to(ripple, {
            width: sosCard.clientWidth * 2, height: sosCard.clientWidth * 2, opacity: 0, duration: 1, ease: 'power3.out', onComplete: () => ripple.remove(),
        });
    };
    sosCard?.addEventListener('click', handleSosClick);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (globeMouseMoveHandler) window.removeEventListener('mousemove', globeMouseMoveHandler);
      if (resizeHandler) window.removeEventListener('resize', resizeHandler);
      phoneCard?.removeEventListener('mousemove', handlePhoneTilt);
      phoneCard?.removeEventListener('mouseleave', resetPhoneTilt);
      sosCard?.removeEventListener('click', handleSosClick);
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
      if (renderer) renderer.dispose();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isAssembled]);

  return (
    <div ref={mainContainerRef} className="bg-[#0A0A10] text-white font-manrope min-h-screen overflow-x-hidden selection:bg-[#00BFFF] selection:text-black">
      {selectedScenario && <CommandCenter scenario={selectedScenario} onClose={() => setSelectedScenario(null)} />}
      
      {!isAssembled && <DustFormationEffect onComplete={() => setIsAssembled(true)} onConvergenceStart={revealUI} />}

      <div ref={mainContentRef} style={{ opacity: 0, visibility: 'hidden' }}>
        <div ref={cursorRef} className="fixed top-0 left-0 w-3 h-3 bg-[#00BFFF] rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 shadow-[0_0_20px_5px_#00BFFF]"></div>

        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
          <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-gradient-radial from-[#00BFFF]/30 to-transparent to-70% animate-[pulse_10s_cubic-bezier(0.4,0,0.6,1)_infinite]"></div>
          <div className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-gradient-radial from-[#23D5AB]/30 to-transparent to-70% animate-[pulse_12s_cubic-bezier(0.4,0,6,1)_infinite_0.5s]"></div>
        </div>

        <main className="relative z-10 px-6 md:px-12 lg:px-24">
          <section className="min-h-screen flex flex-col items-center justify-center text-center relative">
            <div ref={globeRef} className="absolute inset-0 z-[-1] opacity-20"></div>
            <h1 className="text-4xl md:text-6xl lg:text-8xl font-extrabold tracking-tighter">
              <div className="hero-line overflow-hidden pb-2"><span className="inline-block">Predictive Safety.</span></div>
              <div className="hero-line overflow-hidden pb-2"><span className="inline-block">Proactive Response.</span></div>
              <div className="hero-line overflow-hidden"><span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-[#00BFFF] to-[#23D5AB]">Absolute Peace of Mind.</span></div>
            </h1>
            <p className="mt-8 max-w-2xl text-lg md:text-xl text-gray-400">
              Project Suraksha leverages next-generation technology to create a proactive safety net for citizens and tourists in Uttarakhand.
            </p>
          </section>

          <section id="bento-grid" className="py-20">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div ref={phoneCardRef} className="bento-card md:col-span-2 p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 flex flex-col justify-between">
                      <div>
                          <Shield className="w-10 h-10 text-[#00BFFF] mb-4" />
                          <h3 className="text-2xl font-bold mb-2">Blockchain Verified ID</h3>
                          <p className="text-gray-400">Tamper-proof digital identities for every individual, ensuring secure and verifiable information access for authorities.</p>
                      </div>
                      <div className="mt-8 flex-grow flex items-center justify-center">
                          <PhoneMockup />
                      </div>
                  </div>
                  <div ref={aiCardRef} className="bento-card p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10">
                      <BrainCircuit className="w-10 h-10 text-[#23D5AB] mb-4" />
                      <h3 className="text-2xl font-bold mb-2">AI-Powered Detection</h3>
                      <p className="text-gray-400">Real-time monitoring and anomaly detection to identify potential threats before they escalate.</p>
                      <div className="mt-8 h-48 text-[#23D5AB]"><NeuralNet /></div>
                  </div>
                  <div ref={sosCardRef} className="bento-card p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 group cursor-pointer relative overflow-hidden">
                      <div className="flex justify-between items-start">
                          <div>
                              <BellRing className="w-10 h-10 text-red-500 mb-4 animate-pulse" />
                              <h3 className="text-2xl font-bold mb-2">Instant SOS Beacon</h3>
                              <p className="text-gray-400">One-touch emergency alerts that broadcast location and critical data to the nearest response units.</p>
                          </div>
                          <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center relative group-hover:scale-110 transition-transform">
                              <div className="w-8 h-8 rounded-full bg-red-500"></div>
                          </div>
                      </div>
                  </div>
                   <div className="bento-card md:col-span-2 p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10">
                      <h3 className="text-2xl font-bold mb-2">Command Center Simulation</h3>
                      <p className="text-gray-400">Experience the core of Project Suraksha. Select a scenario to see how our system responds to threats in real-time.</p>
                      <div className="mt-8">
                        <Select onValueChange={(value) => setSelectedScenario(value)}>
                          <SelectTrigger className="w-full bg-black/20 border-white/20 ring-offset-black focus:ring-cyan-500">
                            <SelectValue placeholder="Select a Scenario..." />
                          </SelectTrigger>
                          <SelectContent className="bg-black/80 backdrop-blur-lg border-white/20 text-white">
                            <SelectItem value="trekker">Trekker Off-Route</SelectItem>
                            <SelectItem value="biker">Biker Enters Restricted Zone</SelectItem>
                            <SelectItem value="medical">Medical SOS at Pilgrimage Site</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                  </div>
              </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default Index;