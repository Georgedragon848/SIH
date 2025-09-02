import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { X, Bot, FileText, Send, ServerCrash } from 'lucide-react';
import { Button } from '@/components/ui/button';
import DataVisualization from './DataVisualization';
import { ScrollArea } from "@/components/ui/scroll-area";

interface CommandCenterProps {
  scenario: string;
  onClose: () => void;
}

// --- Data remains the same ---
const scenarioData: { [key: string]: { title: string; description: string } } = {
  trekker: {
    title: "Trekker Off-Route",
    description: "A registered trekker has deviated from the designated trail in a remote, high-altitude area. Their last known coordinates are being tracked, and a drone is being dispatched to establish visual contact."
  },
  biker: {
    title: "Biker Enters Restricted Zone",
    description: "A vehicle has entered a geo-fenced wildlife sanctuary. Authorities are being alerted, and the vehicle's path is being monitored to prevent potential human-wildlife conflict."
  },
  medical: {
    title: "Medical SOS at Pilgrimage Site",
    description: "An SOS beacon has been activated at a crowded pilgrimage site, indicating a medical emergency. The individual's blockchain ID is being accessed to retrieve vital health information, and the nearest medical team is being dispatched."
  }
};

const scenarioActions: { [key: string]: { label: string; icon: React.ElementType }[] } = {
  trekker: [
    { label: "Dispatch Drone", icon: Send },
    { label: "View Health Record", icon: FileText },
    { label: "Alert Ground Team", icon: Bot },
  ],
  biker: [
    { label: "Send Warning", icon: Send },
    { label: "Notify Forest Dept.", icon: Bot },
    { label: "Track Vehicle Path", icon: FileText },
  ],
  medical: [
    { label: "Dispatch Medical Unit", icon: Send },
    { label: "Access Vitals", icon: FileText },
    { label: "Notify Next of Kin", icon: Bot },
  ]
};

// --- Text Scramble Utility ---
const scrambleText = (element: HTMLElement, final_text: string, duration: number) => {
  let i = 0;
  const chars = '!<>-_\\/[]{}—=+*^?#________';
  const tl = gsap.timeline();

  const scramble = () => {
    const random_text = final_text.split('').map((_, index) => {
      if (index < i) return final_text[index];
      return chars[Math.floor(Math.random() * chars.length)];
    }).join('');
    element.textContent = random_text;
    i++;
  };

  tl.to({}, {
    duration: duration,
    onUpdate: scramble,
    repeat: final_text.length - 1,
    repeatDelay: 0.03,
    ease: 'power2.inOut'
  });
};


const CommandCenter = ({ scenario, onClose }: CommandCenterProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const data = scenarioData[scenario];
  const actions = scenarioActions[scenario] || [];

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const masterTl = gsap.timeline();

      // --- PHASE 1: BOOT-UP SEQUENCE ---
      masterTl.fromTo(containerRef.current, 
        { backdropFilter: 'blur(0px) saturate(1)', backgroundColor: 'rgba(10, 10, 16, 0)' },
        { backdropFilter: 'blur(16px) saturate(1.5)', backgroundColor: 'rgba(10, 10, 16, 0.8)', duration: 1, ease: 'power2.out' }
      );

      masterTl.from('.sim-content', { 
          opacity: 0, 
          scale: 0.9,
          filter: 'blur(10px)',
          duration: 0.8, 
          ease: 'expo.out' 
      }, "-=0.8");

      // --- PHASE 2: DATA DECRYPTION ---
      masterTl.call(() => {
        const titleEl = document.querySelector('.sim-title');
        const descEl = document.querySelector('.sim-description');
        if (titleEl) scrambleText(titleEl as HTMLElement, data.title, 0.8);
        if (descEl) {
            gsap.from(descEl, { opacity: 0, y: 10, delay: 1, duration: 0.5 });
        }
      }, [], "+=0.2");

      // --- PHASE 3: HOLOGRAPHIC ASSEMBLY (ON SCROLL) ---
      const scrollViewport = containerRef.current?.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollViewport) {
        gsap.utils.toArray<HTMLElement>('.scroll-anim').forEach(el => {
          gsap.from(el, {
            opacity: 0,
            y: 60,
            rotationX: -15,
            skewX: -5,
            transformOrigin: 'top left',
            duration: 1.2,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: el,
              scroller: scrollViewport,
              start: 'top 95%',
              toggleActions: 'play none none none',
            }
          });
        });
      }

      // --- PHASE 4: LIVE LOG TYPEWRITER ---
      const logLines = gsap.utils.toArray<HTMLElement>('.log-line');
      logLines.forEach(line => {
        const chars = line.textContent?.split('') || [];
        line.textContent = ''; // Clear original text
        chars.forEach(char => {
            const span = document.createElement('span');
            span.textContent = char;
            span.style.opacity = '0';
            line.appendChild(span);
        });

        gsap.to(line.children, {
            opacity: 1,
            duration: 0.05,
            stagger: 0.02,
            ease: 'power1.in',
            scrollTrigger: {
                trigger: line,
                scroller: scrollViewport,
                start: 'top 98%',
            }
        });
      });

    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handleClose = () => {
    gsap.to(containerRef.current, { 
      opacity: 0, 
      duration: 0.5, 
      ease: 'expo.in', 
      onComplete: onClose 
    });
  };

  if (!data) return null;

  return (
    <div ref={containerRef} className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8">
      <div className="sim-content w-full max-w-4xl rounded-2xl border border-white/10 bg-black/20 text-white flex flex-col max-h-[90vh] overflow-hidden [transform-style:preserve-3d]">
        <ScrollArea className="w-full flex-1 min-h-0">
          <div className="sim-content-inner p-4 md:p-8">
            <div className="flex justify-between items-center">
              <h2 className="text-xl md:text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#00BFFF] to-[#23D5AB]">
                Live Simulation: <span className="text-white sim-title">{data.title}</span>
              </h2>
              <Button variant="ghost" size="icon" onClick={handleClose}>
                <X className="h-6 w-6" />
              </Button>
            </div>
            <p className="mt-4 text-sm md:text-base text-gray-400 sim-description">{data.description}</p>
            
            <div className="scroll-anim mt-4">
              <DataVisualization scenario={scenario} />
            </div>
            
            <div className="scroll-anim mt-6 pt-6 border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2">
                    <h3 className="text-lg font-semibold mb-3">Recommended Actions</h3>
                    <div className="flex flex-wrap gap-3">
                        {actions.map((action, index) => (
                            <Button key={index} variant="outline" className="bg-white/5 border-white/20 hover:bg-white/10">
                                <action.icon className="w-4 h-4 mr-2" />
                                {action.label}
                            </Button>
                        ))}
                    </div>
                </div>
                <div>
                    <h3 className="text-lg font-semibold mb-3">E-FIR Status</h3>
                    <div className="p-3 rounded-lg bg-yellow-500/10 text-yellow-400 flex items-center">
                        <FileText className="w-5 h-5 mr-3" />
                        <div>
                            <p className="font-bold">Drafting...</p>
                            <p className="text-xs">Auto-generating based on incident data.</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="scroll-anim mt-6 pt-6 border-t border-white/10">
              <h3 className="text-lg font-semibold mb-3 flex items-center"><ServerCrash size={18} className="mr-2 text-gray-400" /> Live Event Log</h3>
              <div className="p-4 rounded-lg bg-black/40 text-sm font-mono text-gray-400 h-48 border border-white/10">
                <ScrollArea className="h-full">
                  <p className="log-line text-green-400">[14:28:59] - SOS Beacon Activated. Location: 30.3165° N, 78.0322° E</p>
                  <p className="log-line">[14:29:01] - System initiated. Scenario: {data.title}.</p>
                  <p className="log-line">[14:29:02] - Fetching Blockchain ID: 1234 5678 9012</p>
                  <p className="log-line">[14:29:05] - ID Verified: Aarav Sharma.</p>
                  <p className="log-line">[14:29:06] - Accessing medical records...</p>
                  <p className="log-line text-red-400">[14:29:08] - ALERT: Known allergy to penicillin.</p>
                  <p className="log-line">[14:29:10] - Nearest medical unit identified: Unit 7B (2.1km away).</p>
                  <p className="log-line">[14:29:12] - Dispatching Unit 7B. ETA: 6 minutes.</p>
                  <p className="log-line">[14:29:15] - Notifying next of kin: Priya Sharma.</p>
                  <p className="log-line">[14:29:20] - Drone surveillance requested for crowd management.</p>
                  <p className="log-line">[14:29:25] - All systems nominal. Monitoring vitals.</p>
                  <p className="log-line">[14:29:30] - Vitals update: Heart rate elevated but stable.</p>
                </ScrollArea>
              </div>
            </div>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};

export default CommandCenter;