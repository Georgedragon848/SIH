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

const CommandCenter = ({ scenario, onClose }: CommandCenterProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const data = scenarioData[scenario];
  const actions = scenarioActions[scenario] || [];

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // --- Opening Animation ---
      const tl = gsap.timeline();
      
      tl.fromTo(containerRef.current, 
        { backdropFilter: 'blur(0px)', backgroundColor: 'rgba(10, 10, 16, 0)' },
        { backdropFilter: 'blur(16px)', backgroundColor: 'rgba(10, 10, 16, 0.8)', duration: 0.8, ease: 'power2.out' }
      );

      tl.from('.sim-content', { 
          opacity: 0, 
          scale: 0.9,
          y: 30,
          rotationX: -10,
          duration: 0.7, 
          ease: 'expo.out' 
      }, "-=0.6");
      
      tl.from('.sim-content-inner > *:not(.scroll-anim)', {
          opacity: 0,
          y: 20,
          stagger: 0.1,
          duration: 0.8,
          ease: 'expo.out'
      }, "-=0.4");

      // --- Scroll Animation ---
      const scrollViewport = containerRef.current?.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollViewport) {
        gsap.utils.toArray<HTMLElement>('.scroll-anim').forEach(el => {
          gsap.from(el, {
            opacity: 0,
            y: 50,
            duration: 1,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: el,
              scroller: scrollViewport,
              start: 'top 90%',
              toggleActions: 'play none none none',
            }
          });
        });
      }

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
      <div className="sim-content w-full max-w-4xl rounded-2xl border border-white/10 bg-black/20 text-white flex flex-col max-h-[90vh] overflow-hidden">
        <ScrollArea className="w-full flex-1 min-h-0">
          <div className="sim-content-inner p-4 md:p-8">
            <div className="flex justify-between items-center">
              <h2 className="text-xl md:text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#00BFFF] to-[#23D5AB]">
                Live Simulation: <span className="text-white">{data.title}</span>
              </h2>
              <Button variant="ghost" size="icon" onClick={handleClose}>
                <X className="h-6 w-6" />
              </Button>
            </div>
            <p className="mt-4 text-sm md:text-base text-gray-400">{data.description}</p>
            
            <div className="scroll-anim">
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
                  <p className="text-green-400">[14:28:59] - SOS Beacon Activated. Location: 30.3165° N, 78.0322° E</p>
                  <p>[14:29:01] - System initiated. Scenario: {data.title}.</p>
                  <p>[14:29:02] - Fetching Blockchain ID: 1234 5678 9012</p>
                  <p>[14:29:05] - ID Verified: Aarav Sharma.</p>
                  <p>[14:29:06] - Accessing medical records...</p>
                  <p className="text-red-400">[14:29:08] - ALERT: Known allergy to penicillin.</p>
                  <p>[14:29:10] - Nearest medical unit identified: Unit 7B (2.1km away).</p>
                  <p>[14:29:12] - Dispatching Unit 7B. ETA: 6 minutes.</p>
                  <p>[14:29:15] - Notifying next of kin: Priya Sharma.</p>
                  <p>[14:29:20] - Drone surveillance requested for crowd management.</p>
                  <p>[14:29:25] - All systems nominal. Monitoring vitals.</p>
                  <p>[14:29:30] - Vitals update: Heart rate elevated but stable.</p>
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