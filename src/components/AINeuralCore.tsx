import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { HeartPulse, MapPin, Users, Wifi } from 'lucide-react';

const particles = [
  { id: 1, Icon: HeartPulse, animation: 'animate-particle-1', size: 'w-4 h-4' },
  { id: 2, Icon: MapPin, animation: 'animate-particle-2', size: 'w-3 h-3' },
  { id: 3, Icon: Users, animation: 'animate-particle-3', size: 'w-5 h-5' },
  { id: 4, Icon: Wifi, animation: 'animate-particle-4', size: 'w-4 h-4' },
];

const AINeuralCore = () => {
  const [isThreatDetected, setIsThreatDetected] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsThreatDetected(true);
    }, 4000); // Trigger threat after 4 seconds

    return () => clearTimeout(timeout);
  }, []);

  const threatParticleId = 1; // Let's make the HeartPulse the threat

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Central Core */}
      <div
        className={cn(
          'w-24 h-24 rounded-full flex items-center justify-center transition-all duration-500',
          isThreatDetected
            ? 'bg-red-500/30 shadow-[0_0_40px_15px_theme(colors.red.500/40)] animate-pulse'
            : 'bg-cyan-500/20 shadow-[0_0_30px_10px_theme(colors.cyan.500/30)] animate-pulse-glow'
        )}
      >
        <div
          className={cn(
            'w-12 h-12 rounded-full transition-all duration-500',
            isThreatDetected ? 'bg-red-500/50' : 'bg-cyan-500/30'
          )}
        />
      </div>

      {/* Orbiting Particles */}
      <div className="absolute w-full h-full">
        {particles.map((p) => {
          const isThreat = isThreatDetected && p.id === threatParticleId;
          return (
            <div
              key={p.id}
              className={cn(
                'absolute top-1/2 left-1/2 rounded-full flex items-center justify-center transition-all duration-500',
                p.size,
                isThreat
                  ? 'bg-red-500 shadow-[0_0_10px_3px_theme(colors.red.400)] animate-ping'
                  : 'bg-cyan-400/50 border border-cyan-300',
                !isThreat && p.animation
              )}
            >
              <p.Icon
                className={cn(
                  'transition-colors duration-500',
                  isThreat ? 'w-2/3 h-2/3 text-white' : 'w-1/2 h-1/2 text-cyan-200'
                )}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AINeuralCore;