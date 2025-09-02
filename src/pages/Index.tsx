import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Shield, BrainCircuit, BellRing } from 'lucide-react';
import * as THREE from 'three';
import Lenis from '@studio-freight/lenis';
import NeuralNet from '@/components/NeuralNet';
import CommandCenter from '@/components/CommandCenter';
import PhoneMockup from '@/components/PhoneMockup';
import PreloaderGrid from '@/components/PreloaderGrid';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


gsap.registerPlugin(ScrollTrigger);

const SurakshaLogo = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 200 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <text x="10" y="30" fontFamily="Manrope, sans-serif" fontSize="28" fontWeight="800" fill="white">
      SURAKSHA
    </text>
  </svg>
);

const ThrottledSoulsLogo = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 200 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <text x="15" y="30" fontFamily="Manrope, sans-serif" fontSize="28" fontWeight="800" fill="white" letterSpacing="2">
            THROTTLED
        </text>
    </svg>
);

const Index = () => {
  const mainContainerRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<HTMLDivElement>(null);
  const phoneCardRef = useRef<HTMLDivElement>(null);
  const sosCardRef = useRef<HTMLDivElement>(null);
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null);

  useEffect(() => {
    const lenis = new Lenis();
    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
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

    // --- NEXT LEVEL PRELOADER ANIMATION ---
    const preloaderTl = gsap.timeline({
        onComplete: () => { 
            document.body.style.overflowY = 'auto';
            const preloader = document.getElementById('preloader');
            if (preloader) preloader.style.display = 'none';
        }
    });

    // Phase 1: Digital Genesis
    preloaderTl.fromTo('.grid-item::before', 
        { scale: 0 },
        { 
            scale: 1, 
            opacity: 1,
            duration: 1, 
            ease: 'expo.out',
            stagger: { each: 0.01, from: 'center', grid: [20,20] }
        }
    );

    // Phase 2: Identity Flux (Throttled Logo)
    preloaderTl.from('.throttled-logo', { opacity: 0, scale: 0.8, duration: 1, ease: 'expo.out' }, "-=0.5");
    preloaderTl.to('.throttled-logo', { 
        opacity: 0, 
        scale: 1.5, 
        filter: 'blur(10px)', 
        duration: 1, 
        ease: 'expo.in' 
    }, "+=1");

    // Grid reacts to the "shatter"
    preloaderTl.to('.grid-item::before', {
        keyframes: [
            { scale: 1.5, opacity: 0.5, duration: 0.5, ease: 'power2.out' },
            { scale: 1, opacity: 1, duration: 0.5, ease: 'power2.in' }
        ],
        stagger: { each: 0.01, from: 'center', grid: [20,20] }
    }, "<");

    // Phase 3: System Synthesis (Suraksha Logo)
    preloaderTl.from('.suraksha-logo', {
        opacity: 0,
        scale: 0.5,
        filter: 'blur(10px)',
        duration: 1,
        ease: 'expo.out'
    }, "-=0.5");

    // Phase 4: Quantum Tunnel
    preloaderTl.to(['.suraksha-logo', '.grid-item::before'], {
        scale: 0,
        opacity: 0,
        duration: 1.2,
        ease: 'expo.in',
        stagger: {
            each: 0.01,
            from: 'center',
            grid: [20,20]
        }
    }, "+=1.5");

    preloaderTl.to('#preloader', { opacity: 0, duration: 0.5 }, "-=0.5");


    const heroTl = gsap.timeline({ delay: preloaderTl.duration() - 1.5 });
    heroTl.from('.hero-line span', { y: 100, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out' })
          .from(globeRef.current, { opacity: 0, scale: 0.5, duration: 1.5, ease: 'expo.out' }, "-=1");

    gsap.from('.bento-card', {
      scrollTrigger: { trigger: '#bento-grid', start: 'top 80%' },
      opacity: 0, y: 50, scale: 0.95, stagger: 0.15, duration: 1, ease: 'expo.out',
    });

    let renderer: THREE.WebGLRenderer;
    const initGlobe = () => {
        if (!globeRef.current || globeRef.current.childElementCount > 0) return;
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, globeRef.current.clientWidth / globeRef.current.clientHeight, 0.1, 1000);
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(globeRef.current.clientWidth, globeRef.current.clientHeight);
        globeRef.current.appendChild(renderer.domElement);

        const geometry = new THREE.SphereGeometry(2, 32, 32);
        const material = new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: 0x23D5AB, wireframe: true, shininess: 100 });
        const globe = new THREE.Mesh(geometry, material);
        scene.add(globe);
        
        const light = new THREE.DirectionalLight(0x00BFFF, 2);
        light.position.set(5, 3, 5);
        scene.add(light);

        camera.position.z = 4;

        const animate = () => {
            requestAnimationFrame(animate);
            globe.rotation.y += 0.001;
            renderer.render(scene, camera);
        };
        animate();
    };
    initGlobe();

    const handlePhoneTilt = (e: MouseEvent) => {
        if (!phoneCardRef.current) return;
        const card = phoneCardRef.current;
        const { left, top, width, height } = card.getBoundingClientRect();
        const x = e.clientX - left;
        const y = e.clientY - top;
        const rotateX = gsap.utils.mapRange(0, height, -10, 10)(y);
        const rotateY = gsap.utils.mapRange(0, width, 10, -10)(x);
        gsap.to(card.querySelector('.phone-frame'), {
            rotationX: rotateX, rotationY: rotateY, transformPerspective: 1000, duration: 0.5, ease: 'power2.out',
        });
    };
    const resetPhoneTilt = () => {
        if (!phoneCardRef.current) return;
        gsap.to(phoneCardRef.current.querySelector('.phone-frame'), {
            rotationX: 0, rotationY: 0, duration: 1, ease: 'elastic.out(1, 0.3)',
        });
    };
    phoneCardRef.current?.addEventListener('mousemove', handlePhoneTilt);
    phoneCardRef.current?.addEventListener('mouseleave', resetPhoneTilt);

    const handleSosClick = (e: MouseEvent) => {
        if (!sosCardRef.current) return;
        const card = sosCardRef.current;
        const ripple = document.createElement('div');
        ripple.className = 'absolute rounded-full bg-red-500/50 pointer-events-none';
        card.appendChild(ripple);
        const { left, top } = card.getBoundingClientRect();
        gsap.set(ripple, { left: e.clientX - left, top: e.clientY - top, width: 0, height: 0, xPercent: -50, yPercent: -50 });
        gsap.to(ripple, {
            width: card.clientWidth * 2, height: card.clientWidth * 2, opacity: 0, duration: 1, ease: 'power3.out', onComplete: () => ripple.remove(),
        });
    };
    sosCardRef.current?.addEventListener('click', handleSosClick);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      phoneCardRef.current?.removeEventListener('mousemove', handlePhoneTilt);
      phoneCardRef.current?.removeEventListener('mouseleave', resetPhoneTilt);
      sosCardRef.current?.removeEventListener('click', handleSosClick);
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
      if (renderer) renderer.dispose();
      lenis.destroy();
    };
  }, []);

  return (
    <div ref={mainContainerRef} className="bg-[#0A0A10] text-white font-manrope min-h-screen overflow-x-hidden selection:bg-[#00BFFF] selection:text-black">
      {selectedScenario && <CommandCenter scenario={selectedScenario} onClose={() => setSelectedScenario(null)} />}
      
      <div id="preloader" className="fixed inset-0 bg-[#0A0A10] z-[100] flex items-center justify-center">
        <PreloaderGrid />
        <div className="relative w-64 h-16 z-10">
            <ThrottledSoulsLogo className="throttled-logo absolute inset-0 w-full h-full opacity-0" />
            <SurakshaLogo className="suraksha-logo absolute inset-0 w-full h-full opacity-0" />
        </div>
      </div>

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
                <div className="bento-card p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10">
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
  );
};

export default Index;