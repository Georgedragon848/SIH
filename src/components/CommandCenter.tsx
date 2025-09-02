import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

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

const CommandCenter = ({ scenario, onClose }: CommandCenterProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const data = scenarioData[scenario];

  useEffect(() => {
    gsap.fromTo(containerRef.current, 
      { backdropFilter: 'blur(0px)', backgroundColor: 'rgba(10, 10, 16, 0)' },
      { backdropFilter: 'blur(16px)', backgroundColor: 'rgba(10, 10, 16, 0.8)', duration: 1, ease: 'expo.out' }
    );
    gsap.from('.sim-content', { opacity: 0, y: 50, duration: 1, ease: 'expo.out', delay: 0.5 });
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
    <div ref={containerRef} className="fixed inset-0 z-50 flex items-center justify-center p-8">
      <div className="sim-content w-full max-w-4xl rounded-2xl border border-white/10 bg-black/20 p-8 text-white">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#00BFFF] to-[#23D5AB]">
            Live Simulation: <span className="text-white">{data.title}</span>
          </h2>
          <Button variant="ghost" size="icon" onClick={handleClose}>
            <X className="h-6 w-6" />
          </Button>
        </div>
        <p className="mt-4 text-gray-400">{data.description}</p>
        <div className="mt-8 h-64 rounded-lg border border-dashed border-white/20 flex items-center justify-center text-gray-500">
          [ Animated Data Visualizations and Live Map Area ]
        </div>
      </div>
    </div>
  );
};

export default CommandCenter;