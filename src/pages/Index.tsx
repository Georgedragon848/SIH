import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cn } from '@/lib/utils';
import { Shield, BrainCircuit, BellRing } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

// Placeholder SVG for the Project Suraksha Logo
const SurakshaLogo = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 200 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <text x="10" y="30" fontFamily="Manrope, sans-serif" fontSize="28" fontWeight="800" fill="white">
      SURAKSHA
    </text>
  </svg>
);

// Placeholder for a fictional "Throttled Souls" logo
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

  useEffect(() => {
    // --- Custom Cursor Logic ---
    const handleMouseMove = (e: MouseEvent) => {
      gsap.to(cursorRef.current, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.3,
        ease: 'power3.out',
      });
    };
    window.addEventListener('mousemove', handleMouseMove);

    // --- Preloader Animation ---
    const preloaderTl = gsap.timeline({
        onComplete: () => {
            document.body.style.overflowY = 'auto';
        }
    });
    preloaderTl
      .fromTo('.throttled-logo', { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 1.5, ease: 'expo.out' })
      .to('.throttled-logo', { opacity: 0, filter: 'blur(10px)', duration: 1, ease: 'expo.in' }, "+=1")
      .fromTo('.suraksha-logo', { opacity: 0, scale: 1.2, filter: 'blur(10px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.5, ease: 'expo.out' })
      .to('#preloader', { yPercent: -100, duration: 1.2, ease: 'expo.inOut' }, "+=1");

    // --- Hero Animation ---
    const heroTl = gsap.timeline({ delay: preloaderTl.duration() - 1 });
    heroTl.from('.hero-line span', {
        y: 100,
        opacity: 0,
        stagger: 0.1,
        duration: 1,
        ease: 'expo.out',
    });

    // --- Bento Grid Animation ---
    gsap.from('.bento-card', {
      scrollTrigger: {
        trigger: '#bento-grid',
        start: 'top 80%',
      },
      opacity: 0,
      y: 50,
      scale: 0.95,
      stagger: 0.15,
      duration: 1,
      ease: 'expo.out',
    });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []);

  return (
    <div ref={mainContainerRef} className="bg-[#0A0A10] text-white font-manrope min-h-screen overflow-x-hidden selection:bg-[#00BFFF] selection:text-black">
      {/* --- Preloader --- */}
      <div id="preloader" className="fixed inset-0 bg-[#0A0A10] z-[100] flex items-center justify-center">
        <div className="relative w-64 h-16">
            <ThrottledSoulsLogo className="throttled-logo absolute inset-0 w-full h-full opacity-0" />
            <SurakshaLogo className="suraksha-logo absolute inset-0 w-full h-full opacity-0" />
        </div>
      </div>

      {/* --- Custom Cursor --- */}
      <div ref={cursorRef} className="fixed top-0 left-0 w-3 h-3 bg-[#00BFFF] rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 shadow-[0_0_20px_5px_#00BFFF]"></div>

      {/* --- Aurora Background --- */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-gradient-radial from-[#00BFFF]/30 to-transparent to-70% animate-[pulse_10s_cubic-bezier(0.4,0,0.6,1)_infinite]"></div>
        <div className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-gradient-radial from-[#23D5AB]/30 to-transparent to-70% animate-[pulse_12s_cubic-bezier(0.4,0,0.6,1)_infinite_0.5s]"></div>
      </div>

      <main className="relative z-10 px-6 md:px-12 lg:px-24">
        {/* --- Hero Section --- */}
        <section className="min-h-screen flex flex-col items-center justify-center text-center">
          <h1 className="text-4xl md:text-6xl lg:text-8xl font-extrabold tracking-tighter">
            <div className="hero-line overflow-hidden pb-2"><span className="inline-block">Predictive Safety.</span></div>
            <div className="hero-line overflow-hidden pb-2"><span className="inline-block">Proactive Response.</span></div>
            <div className="hero-line overflow-hidden"><span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-[#00BFFF] to-[#23D5AB]">Absolute Peace of Mind.</span></div>
          </h1>
          <p className="mt-8 max-w-2xl text-lg md:text-xl text-gray-400">
            Project Suraksha leverages next-generation technology to create a proactive safety net for citizens and tourists in Uttarakhand.
          </p>
        </section>

        {/* --- Bento Grid Features --- */}
        <section id="bento-grid" className="py-20">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bento-card md:col-span-2 p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 flex flex-col justify-between">
                    <div>
                        <Shield className="w-10 h-10 text-[#00BFFF] mb-4" />
                        <h3 className="text-2xl font-bold mb-2">Blockchain Verified ID</h3>
                        <p className="text-gray-400">Tamper-proof digital identities for every individual, ensuring secure and verifiable information access for authorities.</p>
                    </div>
                    <div className="mt-8 h-48 bg-black/20 rounded-xl flex items-center justify-center text-gray-500">3D Phone Mockup Area</div>
                </div>
                <div className="bento-card p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10">
                    <BrainCircuit className="w-10 h-10 text-[#23D5AB] mb-4" />
                    <h3 className="text-2xl font-bold mb-2">AI-Powered Detection</h3>
                    <p className="text-gray-400">Real-time monitoring and anomaly detection to identify potential threats before they escalate.</p>
                    <div className="mt-8 h-48 bg-black/20 rounded-xl flex items-center justify-center text-gray-500">Neural Net Animation</div>
                </div>
                <div className="bento-card p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 group cursor-pointer">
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
                    <div className="mt-4 h-24 bg-black/20 rounded-xl flex items-center justify-center text-gray-500">Interactive Dropdown Area</div>
                </div>
            </div>
        </section>
      </main>
    </div>
  );
};

export default Index;