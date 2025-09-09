import React, { useState, useEffect, useRef, useMemo } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import Lenis from '@studio-freight/lenis';
import { Share2, User, Shield, MapPin, Cpu, LockKeyhole, X, QrCode, Gauge, AlertTriangle, Siren, Fingerprint, LogIn } from 'lucide-react';
import AINeuralCore from '../components/AINeuralCore';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import PanicButton from '@/components/PanicButton';


gsap.registerPlugin(ScrollTrigger);

// --- DATA FOR SIMULATION ---
const scenarios = {
  trekker: {
    title: "Geo-Fence Breach",
    threat: "Moderate",
    threatColor: "text-yellow-400",
    data: { identity: "Verified", signal: 76, responseTime: 12, agents: 4 },
    events: [
      { time: "00:01", text: "Geofence breach detected: Path deviation > 500m." },
      { time: "00:15", text: "Biometrics stable. Heart rate slightly elevated." },
      { time: "01:30", text: "No response to automated communication check." },
      { time: "02:00", text: "Dispatching drone for aerial reconnaissance." },
      { time: "05:12", text: "Visual contact established. Subject appears disoriented." },
      { time: "06:00", text: "Ground team dispatched to subject's location." }
    ]
  },
  biker: {
    title: "Danger Zone Alert",
    threat: "High",
    threatColor: "text-orange-400",
    data: { identity: "Verified", signal: 92, responseTime: 5, agents: 8 },
    events: [
        { time: "00:01", text: "Restricted zone geofence breached." },
        { time: "00:10", text: "High velocity detected. Subject is not slowing." },
        { time: "00:30", text: "Automated warning broadcast to subject's device." },
        { time: "01:00", text: "No change in trajectory. Alerting local authorities." },
        { time: "02:30", text: "Authorities have established a perimeter." },
        { time: "04:15", text: "Subject apprehended. Situation resolved." }
    ]
  },
  medical: {
    title: "SOS Panic Button",
    threat: "Critical",
    threatColor: "text-red-400",
    data: { identity: "Verified", signal: 45, responseTime: 2, agents: 12 },
    events: [
        { time: "00:01", text: "SOS signal received. Manual activation." },
        { time: "00:02", text: "Live tracking link sent to authorities & emergency contacts." },
        { time: "00:05", text: "Vitals dropping. Heart rate erratic." },
        { time: "00:15", text: "Pinpointing location. Signal weak." },
        { time: "00:45", text: "Location locked. Air ambulance dispatched." },
        { time: "01:30", text: "Local emergency services notified and en route." },
        { time: "02:00", text: "Air ambulance ETA: 3 minutes." }
    ]
  },
};

// --- MAIN PAGE COMPONENT ---
const Index = () => {
  const [simulation, setSimulation] = useState<{ isOpen: boolean; scenario: keyof typeof scenarios | null }>({ isOpen: false, scenario: null });

  // --- SMOOTH SCROLL & CURSOR ---
  useEffect(() => {
    const lenis = new Lenis();
    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    const cursor = document.getElementById('custom-cursor');
    const moveCursor = (e: MouseEvent) => {
      gsap.to(cursor, { duration: 0.3, x: e.clientX, y: e.clientY, ease: 'power3.out' });
    };
    window.addEventListener('mousemove', moveCursor);

    return () => {
      lenis.destroy();
      window.removeEventListener('mousemove', moveCursor);
    };
  }, []);

  const openSimulation = (scenario: keyof typeof scenarios) => {
    setSimulation({ isOpen: true, scenario });
  };

  const closeSimulation = () => {
    setSimulation({ isOpen: false, scenario: simulation.scenario });
  };

  return (
    <>
      <div id="custom-cursor" className="fixed top-0 left-0 w-4 h-4 bg-cyan-400 rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 mix-blend-difference"></div>
      <div className="bg-[#0A0A10] text-white font-manrope">
        <AuroraBackground />
        <HeroSection />
        <BentoGrid onSimulate={openSimulation} />
        <TechDiagrams />
        {simulation.isOpen && simulation.scenario && (
          <CommandCenterModal scenario={scenarios[simulation.scenario]} onClose={closeSimulation} />
        )}
      </div>
    </>
  );
};

// --- SUB-COMPONENTS (SELF-CONTAINED) ---

const AuroraBackground = () => (
  <div className="fixed top-0 left-0 w-full h-full overflow-hidden z-[-1] pointer-events-none">
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-cyan-500/20 via-blue-500/10 to-transparent to-70% animate-[spin_20s_linear_infinite]"></div>
    <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-gradient-radial from-blue-500/20 to-transparent to-70% animate-[spin_25s_linear_infinite_reverse]"></div>
  </div>
);

const HeroSection = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current || !sceneRef.current) return;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 2.5;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    mountRef.current.appendChild(renderer.domElement);

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(1, 64, 64),
      new THREE.MeshStandardMaterial({ color: 0x00BFFF, wireframe: true })
    );
    scene.add(sphere);
    
    const light = new THREE.DirectionalLight(0xffffff, 2);
    light.position.set(5, 3, 5);
    scene.add(light);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.enableZoom = false;

    const animate = () => {
      requestAnimationFrame(animate);
      sphere.rotation.y += 0.0005;
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    gsap.timeline({
      scrollTrigger: {
        trigger: sceneRef.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
      }
    }).to(camera.position, { z: 1.5, y: 0.5 });

    gsap.from(".hero-text-line span", {
        y: 100,
        opacity: 0,
        stagger: 0.1,
        duration: 1,
        ease: 'expo.out',
        delay: 0.5
    });

    const handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);
    return () => {
        window.removeEventListener('resize', handleResize);
        if (mountRef.current) {
            mountRef.current.removeChild(renderer.domElement);
        }
    };
  }, []);

  return (
    <section ref={sceneRef} className="h-screen relative flex items-center justify-center">
      <div ref={mountRef} className="absolute top-0 left-0 w-full h-full"></div>
      <div className="z-10 text-center">
        <div className="pointer-events-none">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tighter">
            <div className="hero-text-line overflow-hidden"><span className="inline-block">Predictive Safety.</span></div>
            <div className="hero-text-line overflow-hidden"><span className="inline-block">Proactive Response.</span></div>
            <div className="hero-text-line overflow-hidden"><span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Absolute Peace of Mind.</span></div>
            </h1>
        </div>
        <div className="mt-8">
            <Button asChild size="lg" className="bg-white/10 border border-white/20 hover:bg-white/20 backdrop-blur-md">
                <Link to="/login">
                    <LogIn className="mr-2 h-4 w-4" /> Authority Login
                </Link>
            </Button>
        </div>
      </div>
    </section>
  );
};

const BentoGrid = ({ onSimulate }: { onSimulate: (scenario: keyof typeof scenarios) => void }) => {
    const gridRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const trigger = ScrollTrigger.create({
            trigger: gridRef.current,
            start: 'top 80%',
            onEnter: (self) => {
                gsap.from(gridRef.current!.children, {
                    opacity: 0,
                    y: 50,
                    stagger: 0.1,
                    duration: 0.8,
                    ease: 'expo.out',
                });
                self.kill(); // Run animation only once
            }
        });

        return () => {
            trigger.kill();
        };
    }, []);

    return (
        <section ref={gridRef} className="max-w-7xl mx-auto p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md flex flex-col justify-between">
                <h3 className="text-2xl font-bold">Digital Identity</h3>
                <p className="text-gray-400">An unbreakable digital ID on the blockchain, ensuring tamper-proof records for secure identity, KYC, and itinerary management.</p>
                <div className="mt-4 flex items-center justify-center">
                    <div className="w-48 h-96 bg-gray-800 rounded-3xl p-2 flex items-center justify-center">
                        <div className="w-full h-full bg-[#0D1117] rounded-2xl flex flex-col font-mono overflow-hidden relative border border-white/10">
                            {/* Glimmer Effect */}
                            <div className="absolute top-0 left-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-50 animate-glimmer pointer-events-none z-20"></div>
                            
                            {/* Background Data Stream */}
                            <div className="absolute inset-0 opacity-10 text-cyan-500 text-[8px] leading-3 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_20%,black_80%,transparent)]">
                                <div className="animate-data-stream">
                                    {Array.from({ length: 40 }).map((_, i) => (
                                        <p key={i}>0x5a...f3 0x8c...a1 0x2b...e4 0x9d...c7 0x1f...b9</p>
                                    ))}
                                </div>
                            </div>

                            <div className="relative z-10 flex flex-col h-full p-3">
                                {/* Header */}
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 bg-cyan-400/20 rounded-full flex items-center justify-center border border-cyan-400/30"><User className="w-4 h-4 text-cyan-300"/></div>
                                        <div>
                                            <p className="font-bold text-sm text-white">Aarav Sharma</p>
                                            <p className="text-xs text-gray-400">Tourist ID: Verified</p>
                                        </div>
                                    </div>
                                    <div className="w-6 h-6 flex items-center justify-center rounded-full bg-green-500/20 border border-green-500/30 animate-pulse">
                                        <Shield className="w-3 h-3 text-green-400"/>
                                    </div>
                                </div>

                                {/* Main Content */}
                                <div className="flex-grow grid grid-cols-2 gap-3 items-center my-4">
                                    {/* QR Code */}
                                    <div className="bg-white/90 rounded-lg p-1 w-full aspect-square mx-auto relative overflow-hidden flex items-center justify-center">
                                        <QrCode className="w-full h-full text-black"/>
                                        <div className="absolute top-0 left-0 w-full h-1 bg-cyan-300/80 animate-qr-scan shadow-[0_0_10px_2px_theme(colors.cyan.300)]"></div>
                                    </div>
                                    {/* Biometrics */}
                                    <div className="w-full aspect-square rounded-lg bg-cyan-500/5 border border-cyan-500/10 flex items-center justify-center relative">
                                        <Fingerprint className="w-1/2 h-1/2 text-cyan-400 opacity-50"/>
                                        <div className="absolute inset-0 rounded-lg [mask-image:radial-gradient(transparent,transparent_40%,black_90%)]">
                                            <div className="absolute inset-0 border-2 border-cyan-400 rounded-full animate-biometric-scan"></div>
                                        </div>
                                    </div>
                                </div>

                                {/* Footer Data */}
                                <div className="text-xs space-y-1 text-gray-400 p-2 bg-black/20 rounded-md border border-white/10">
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-500">ID HASH</span>
                                        <span className="text-white font-semibold truncate">0x5a...f3</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-500">BLOCK</span>
                                        <span className="text-white font-semibold">#8,456,133</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md flex flex-col justify-between text-center">
                <h3 className="text-2xl font-bold">AI-Powered Safety</h3>
                <p className="text-gray-400 mt-2">Neural core analyzing threats in real-time.</p>
                <div className="relative flex-grow flex items-center justify-center min-h-[160px] my-4">
                    <AINeuralCore />
                </div>
                <div className="p-2 bg-green-500/10 rounded-lg border border-green-500/20"><div className="flex items-center justify-center gap-2"><Cpu className="w-4 h-4 text-green-400"/><p className="text-sm font-semibold text-green-400">SYSTEM ONLINE</p></div></div>
            </div>
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md flex flex-col justify-center items-center text-center">
                <h3 className="text-2xl font-bold">Geo-Fencing & Danger Zones</h3>
                <p className="text-gray-400 mt-2">Alerts when tourists enter high-risk/restricted areas.</p>
                <div className="relative w-full h-48 mt-4 rounded-lg bg-black/20 border border-white/10 overflow-hidden p-2">
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,theme(colors.cyan.900/50)_1px,transparent_1px),linear-gradient(to_bottom,theme(colors.cyan.900/50)_1px,transparent_1px)] bg-[size:1rem_1rem] opacity-50"></div>
                    <div className="absolute inset-2 border-2 border-dashed border-green-500/50 rounded-md">
                        <span className="absolute top-1 left-2 text-xs text-green-400 font-mono">SAFE ZONE</span>
                    </div>
                    <div className="absolute top-[45%] left-[50%] w-1/3 h-1/3 bg-red-500/30 rounded-full animate-danger-pulse">
                        <div className="absolute inset-0 border border-red-500 rounded-full"></div>
                    </div>
                    <span className="absolute top-[55%] left-[58%] text-xs text-red-300 font-mono">DANGER</span>
                    <div className="absolute w-full h-full animate-tourist-path">
                        <div className="w-3 h-3 bg-cyan-400 rounded-full shadow-[0_0_8px_2px_theme(colors.cyan.400)]"></div>
                    </div>
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-5/6 animate-danger-alert">
                        <div className="bg-red-900/80 border border-red-500/50 rounded-md p-2 text-xs text-center flex items-center justify-center gap-2 backdrop-blur-sm">
                            <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                            <p className="font-mono text-red-300">DANGER ZONE BREACH</p>
                        </div>
                    </div>
                </div>
            </div>
            <div className="md:col-span-2 p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center h-full">
                    <div className="flex flex-col items-center justify-center text-center h-full">
                        <h3 className="text-2xl font-bold mb-2">SOS Panic Button</h3>
                        <p className="text-gray-400 mb-4 text-sm">
                            A direct line to safety. Tap or long-press to activate. A 3-second grace period allows for cancellation.
                        </p>
                        <PanicButton />
                    </div>
                    <div className="flex flex-col justify-center h-full">
                        <h3 className="text-2xl font-bold">Simulate a Response</h3>
                        <p className="text-gray-400 mb-4">See how our command center responds to different threat levels.</p>
                        <div className="grid grid-cols-1 gap-4">
                            <button onClick={() => onSimulate('trekker')} className="p-4 rounded-lg bg-yellow-500/10 hover:bg-yellow-500/20 transition-colors border border-yellow-500/20 hover:border-yellow-500/50 flex items-center text-left gap-3"><AlertTriangle className="w-6 h-6 text-yellow-400 flex-shrink-0"/><div><p className="font-bold">Geo-Fence Breach</p><p className="text-xs text-gray-400">Moderate Threat</p></div></button>
                            <button onClick={() => onSimulate('biker')} className="p-4 rounded-lg bg-orange-500/10 hover:bg-orange-500/20 transition-colors border border-orange-500/20 hover:border-orange-500/50 flex items-center text-left gap-3"><AlertTriangle className="w-6 h-6 text-orange-400 flex-shrink-0"/><div><p className="font-bold">Danger Zone Alert</p><p className="text-xs text-gray-400">High Threat</p></div></button>
                            <button onClick={() => onSimulate('medical')} className="p-4 rounded-lg bg-red-500/10 hover:bg-red-500/20 transition-colors border border-red-500/20 hover:border-red-500/50 flex items-center text-left gap-3"><Siren className="w-6 h-6 text-red-400 flex-shrink-0"/><div><p className="font-bold">SOS Panic Button</p><p className="text-xs text-gray-400">Critical Threat</p></div></button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

const TechDiagrams = () => {
    const sectionRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        gsap.from(sectionRef.current!.querySelectorAll('.tech-card'), {
            opacity: 0,
            y: 50,
            stagger: 0.2,
            scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top 80%',
            }
        });
    }, []);
    return (
        <section ref={sectionRef} className="max-w-7xl mx-auto p-8 mt-16">
            <h2 className="text-4xl font-bold text-center mb-12">Core Technology Stack</h2>
            <div className="grid md:grid-cols-3 gap-8">
                <div className="tech-card text-center p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                    <LockKeyhole className="w-12 h-12 mx-auto text-cyan-400"/>
                    <h3 className="text-2xl font-bold mt-4">Blockchain</h3>
                    <p className="mt-2 text-gray-400">Immutable, transparent, and secure data ledger for digital identities and event logging.</p>
                </div>
                <div className="tech-card text-center p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                    <Cpu className="w-12 h-12 mx-auto text-cyan-400"/>
                    <h3 className="text-2xl font-bold mt-4">Artificial Intelligence</h3>
                    <p className="mt-2 text-gray-400">Machine learning models for pattern recognition, anomaly detection, and predictive threat analysis.</p>
                </div>
                <div className="tech-card text-center p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                    <Share2 className="w-12 h-12 mx-auto text-cyan-400"/>
                    <h3 className="text-2xl font-bold mt-4">Secure APIs</h3>
                    <p className="mt-2 text-gray-400">Robust and encrypted APIs for seamless integration with IoT devices, drones, and emergency services.</p>
                </div>
            </div>
        </section>
    );
};

const CommandCenterModal = ({ scenario, onClose }: { scenario: typeof scenarios[keyof typeof scenarios], onClose: () => void }) => {
    const modalRef = useRef<HTMLDivElement>(null);
    const counterRefs = useRef<{ [key: string]: (HTMLSpanElement | SVGTSpanElement) | null }>({});
    const eventLogRef = useRef<HTMLDivElement>(null);
    const signalCircleRef = useRef<SVGCircleElement>(null);

    useEffect(() => {
        const modal = modalRef.current;
        const tl = gsap.timeline();

        tl.fromTo(modal, { opacity: 0, scale: 0.95 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'expo.out' });
        
        const counters = scenario.data;
        const { signal, responseTime, agents } = counters;

        // Animate counters
        tl.fromTo(counterRefs.current.responseTime, { textContent: 0 }, { textContent: responseTime, duration: 1, ease: 'power3.out', roundProps: 'textContent' }, ">");
        tl.fromTo(counterRefs.current.agents, { textContent: 0 }, { textContent: agents, duration: 1, ease: 'power3.out', roundProps: 'textContent' }, "<0.2");
        
        // Animate signal radial progress
        if (signalCircleRef.current) {
            const radius = 40;
            const circumference = 2 * Math.PI * radius;
            const finalOffset = circumference - (signal / 100) * circumference;
            tl.fromTo(signalCircleRef.current, { strokeDashoffset: circumference }, { strokeDashoffset: finalOffset, duration: 1, ease: 'power3.out' }, "<");
            tl.fromTo(counterRefs.current.signal, { textContent: 0 }, { textContent: signal, duration: 1, ease: 'power3.out', roundProps: 'textContent' }, "<");
        }

        // Animate event log
        const logItems = eventLogRef.current?.children;
        if (logItems) {
            tl.fromTo(logItems, { opacity: 0, y: 10 }, { opacity: 1, y: 0, stagger: 0.5, duration: 0.5 }, "-=0.5");
        }

    }, [scenario]);

    const handleClose = () => {
        gsap.to(modalRef.current, { opacity: 0, scale: 0.95, duration: 0.3, ease: 'expo.in', onComplete: onClose });
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-[5000] flex items-center justify-center p-4 font-mono">
            <div ref={modalRef} className="w-full max-w-7xl h-[90vh] bg-[#0A0A10]/80 border border-cyan-400/20 rounded-2xl p-6 flex flex-col">
                <div className="flex justify-between items-start mb-4 flex-shrink-0">
                    <div>
                        <h2 className="text-2xl font-bold text-cyan-300">{scenario.title}</h2>
                        <p className={`font-semibold ${scenario.threatColor}`}>Threat Level: {scenario.threat}</p>
                    </div>
                    <button onClick={handleClose} className="p-2 rounded-full hover:bg-white/10 transition-colors"><X className="text-gray-400"/></button>
                </div>
                
                <div className="flex-grow flex gap-6 min-h-0">
                    {/* Left Column: Stats */}
                    <div className="w-1/4 flex flex-col gap-4">
                        <div className="bg-black/20 p-4 rounded-lg border border-white/10">
                            <p className="text-sm text-gray-400">Identity</p>
                            <span className="text-xl font-bold text-green-400 flex items-center gap-2"><Shield size={18}/>{scenario.data.identity}</span>
                        </div>
                        <div className="bg-black/20 p-4 rounded-lg border border-white/10 text-center">
                            <p className="text-sm text-gray-400 mb-2">Signal Strength</p>
                            <svg width="120" height="120" viewBox="0 0 100 100" className="mx-auto">
                                <circle className="text-cyan-500/10" stroke="currentColor" strokeWidth="8" fill="transparent" r="40" cx="50" cy="50"/>
                                <circle ref={signalCircleRef} className="text-cyan-400" stroke="currentColor" strokeWidth="8" fill="transparent" r="40" cx="50" cy="50" strokeDasharray={2 * Math.PI * 40} strokeDashoffset={2 * Math.PI * 40} strokeLinecap="round" transform="rotate(-90 50 50)"/>
                                <text x="50%" y="50%" textAnchor="middle" dy=".3em" className="text-2xl font-bold fill-white">
                                    <tspan ref={el => counterRefs.current.signal = el}>0</tspan><tspan className="text-base">%</tspan>
                                </text>
                            </svg>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-black/20 p-4 rounded-lg border border-white/10 text-center">
                                <p className="text-sm text-gray-400">Response</p>
                                <span ref={el => counterRefs.current.responseTime = el} className="text-3xl font-bold text-cyan-300">0</span>
                                <p className="text-xs text-gray-500">MINS</p>
                            </div>
                            <div className="bg-black/20 p-4 rounded-lg border border-white/10 text-center">
                                <p className="text-sm text-gray-400">Agents</p>
                                <span ref={el => counterRefs.current.agents = el} className="text-3xl font-bold text-cyan-300">0</span>
                                <p className="text-xs text-gray-500">DISPATCHED</p>
                            </div>
                        </div>
                        <div className="bg-black/20 p-4 rounded-lg border border-white/10 mt-auto">
                            <Button className="w-full bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/30 text-cyan-300">
                                <Share2 className="mr-2 h-4 w-4" />
                                Share Live Tracking
                            </Button>
                        </div>
                    </div>

                    {/* Center Column: Map */}
                    <div className="w-1/2 bg-black/20 p-4 rounded-lg border border-white/10 flex-grow relative overflow-hidden">
                        <p className="absolute top-4 left-4 text-sm text-gray-400">Geolocation Tracking</p>
                        <MapPin className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 text-red-500 z-10"/>
                        <div className="absolute top-1/2 left-1/2 w-24 h-24 -mt-12 -ml-12 rounded-full bg-red-500/20 animate-ping z-0"></div>
                        <svg className="absolute inset-0 w-full h-full stroke-cyan-500/10" fill="none">
                            <defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" strokeWidth="0.5"/></pattern></defs>
                            <rect width="100%" height="100%" fill="url(#grid)" />
                            <circle cx="50%" cy="50%" r="25%" strokeWidth="0.5"/>
                            <circle cx="50%" cy="50%" r="40%" strokeWidth="0.5"/>
                        </svg>
                        <div className="absolute top-1/2 left-1/2 w-[80%] h-[80%] origin-center border-t-2 border-cyan-400/50 rounded-full animate-[spin_3s_linear_infinite]"></div>
                    </div>

                    {/* Right Column: Log */}
                    <div className="w-1/4 bg-black/20 p-4 rounded-lg border border-white/10 flex flex-col min-h-0">
                        <p className="text-sm text-gray-400 mb-2 flex-shrink-0">EVENT LOG</p>
                        <div ref={eventLogRef} className="space-y-2 overflow-y-auto pr-2 flex-grow">
                            {scenario.events.map((event, index) => (
                                <div key={index} className="flex gap-4 text-sm opacity-0">
                                    <span className="text-gray-500">{event.time}</span>
                                    <p className="text-gray-300 flex-1">{event.text}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Index;