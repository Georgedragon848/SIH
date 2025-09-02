import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { MapPin, HeartPulse, ShieldCheck } from 'lucide-react';

interface DataVisualizationProps {
  scenario: string;
}

const DataVisualization = ({ scenario }: DataVisualizationProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tl = gsap.timeline({ delay: 0.8 });
    tl.from(containerRef.current!.querySelectorAll('.data-card, .map-container'), {
      opacity: 0,
      y: 30,
      stagger: 0.15,
      duration: 0.8,
      ease: 'expo.out',
    })
    .from(containerRef.current!.querySelectorAll('.progress-bar-inner'), {
        scaleX: 0,
        duration: 1,
        stagger: 0.1,
        ease: 'power3.out',
    }, "-=0.5")
    .to(containerRef.current!.querySelectorAll('.counter'), {
        textContent: (i, target) => target.dataset.final,
        roundProps: "textContent",
        duration: 1.5,
        ease: 'expo.out',
    }, "<")
    .fromTo('.map-ping', { scale: 0, opacity: 1 }, { scale: 1, opacity: 0, duration: 1.5, repeat: -1, ease: 'power2.out' }, "<");

  }, [scenario]);

  return (
    <div ref={containerRef} className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
      {/* Data Cards */}
      <div className="lg:col-span-1 space-y-6">
        <div className="data-card p-4 rounded-lg bg-white/5 border border-white/10">
          <h4 className="text-sm font-semibold text-gray-400 flex items-center"><HeartPulse size={16} className="mr-2 text-red-500" /> Vitals</h4>
          <p className="text-2xl font-bold mt-2">Heart Rate: <span className="counter text-red-400" data-final="110">0</span> bpm</p>
          <div className="w-full bg-gray-700 rounded-full h-1.5 mt-2">
            <div className="progress-bar-inner bg-red-500 h-1.5 rounded-full" style={{ transformOrigin: 'left' }}></div>
          </div>
        </div>
        <div className="data-card p-4 rounded-lg bg-white/5 border border-white/10">
          <h4 className="text-sm font-semibold text-gray-400 flex items-center"><ShieldCheck size={16} className="mr-2 text-cyan-400" /> Identity</h4>
          <p className="text-2xl font-bold mt-2">Status: <span className="text-cyan-400">Verified</span></p>
           <div className="w-full bg-gray-700 rounded-full h-1.5 mt-2">
            <div className="progress-bar-inner bg-cyan-400 h-1.5 rounded-full" style={{ transformOrigin: 'left' }}></div>
          </div>
        </div>
      </div>

      {/* Map Area */}
      <div className="map-container lg:col-span-2 p-4 rounded-lg bg-black/20 border border-dashed border-white/20 min-h-[250px] flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 grid grid-cols-10 grid-rows-10">
            {Array.from({ length: 100 }).map((_, i) => (
                <div key={i} className="border-r border-b border-white/5"></div>
            ))}
        </div>
        <div className="relative">
            <MapPin className="w-10 h-10 text-cyan-400 z-10" />
            <div className="map-ping absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-cyan-400/50"></div>
        </div>
        <p className="absolute bottom-4 left-4 text-sm text-gray-400">Last Known Location: 30.3165° N, 78.0322° E</p>
      </div>
    </div>
  );
};

export default DataVisualization;