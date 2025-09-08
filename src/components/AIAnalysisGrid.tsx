import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { HeartPulse, MapPin, Users, CloudSun, Wifi, BatteryMedium } from 'lucide-react';
import { cn } from '@/lib/utils';

const dataPoints = [
  { Icon: HeartPulse, label: 'Biometrics', isThreat: false },
  { Icon: MapPin, label: 'Location', isThreat: false },
  { Icon: Users, label: 'Crowd Density', isThreat: false },
  { Icon: Wifi, label: 'Signal', isThreat: false },
  { Icon: CloudSun, label: 'Weather', isThreat: false },
  { Icon: BatteryMedium, label: 'Device', isThreat: false },
  { Icon: HeartPulse, label: 'Biometrics', isThreat: true }, // The anomaly
  { Icon: MapPin, label: 'Location', isThreat: false },
];

const AIAnalysisGrid = () => {
  const gridRef = useRef<HTMLDivElement>(null);
  const [isThreatDetected, setIsThreatDetected] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsThreatDetected(true);
    }, 4000); // Trigger threat after 4 seconds

    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!gridRef.current) return;
    const scanner = gridRef.current.querySelector('.scanner');

    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    tl.fromTo(scanner, 
      { y: '-10%' }, 
      { y: '110%', duration: 3, ease: 'none' }
    );

    if (isThreatDetected) {
      const threatItem = gridRef.current.querySelector('.threat-item');
      gsap.to(threatItem, {
        '--glow-color': 'hsl(0, 100%, 50%)',
        '--bg-color': 'hsla(0, 100%, 50%, 0.2)',
        '--border-color': 'hsla(0, 100%, 50%, 0.5)',
        scale: 1.1,
        duration: 0.5,
        ease: 'back.out(1.7)',
      });
      gsap.to(threatItem?.querySelector('svg'), {
        color: 'white',
        duration: 0.5,
      });
    }

  }, [isThreatDetected]);

  return (
    <div ref={gridRef} className="relative grid grid-cols-4 gap-4 p-4 w-full h-full bg-black/20 rounded-lg border border-white/10 overflow-hidden">
      <div className="scanner absolute top-0 left-0 w-full h-1 bg-cyan-300/80 shadow-[0_0_10px_2px_theme(colors.cyan.300)] z-10"></div>
      {dataPoints.map((point, index) => (
        <div
          key={index}
          className={cn(
            'aspect-square rounded-lg flex items-center justify-center transition-all duration-300',
            'bg-[--bg-color] border border-[--border-color] shadow-[0_0_10px_var(--glow-color)]',
            point.isThreat && 'threat-item'
          )}
          style={{
            '--bg-color': 'hsla(180, 100%, 50%, 0.1)',
            '--border-color': 'hsla(180, 100%, 50%, 0.2)',
            '--glow-color': 'transparent',
          } as React.CSSProperties}
        >
          <point.Icon className="w-1/2 h-1/2 text-cyan-400 transition-colors duration-300" />
        </div>
      ))}
    </div>
  );
};

export default AIAnalysisGrid;