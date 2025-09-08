import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { HeartPulse, MapPin, Users, Wifi } from 'lucide-react';

const particles = [
  { id: 1, Icon: HeartPulse, animation: 'animate-particle-1', size: 'w-5 h-5', label: 'Biometrics' },
  { id: 2, Icon: MapPin, animation: 'animate-particle-2', size: 'w-5 h-5', label: 'GPS Data' },
  { id: 3, Icon: Users, animation: 'animate-particle-3', size: 'w-5 h-5', label: 'Social Feed' },
  { id: 4, Icon: Wifi, animation: 'animate-particle-4', size: 'w-5 h-5', label: 'Network Signal' },
];

const AINeuralCore = () => {
  const [status, setStatus] = useState('initializing'); // 'initializing', 'analyzing', 'threat'

  useEffect(() => {
    const t1 = setTimeout(() => setStatus('analyzing'), 1000);
    const t2 = setTimeout(() => setStatus('threat'), 5000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const isAnalyzing = status === 'analyzing' || status === 'threat';
  const isThreatDetected = status === 'threat';
  const threatParticleId = 1; // HeartPulse is the threat

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Central Core */}
      <div
        className={cn(
          'w-28 h-28 rounded-full flex items-center justify-center transition-all duration-500',
          isThreatDetected
            ? 'bg-red-500/30 shadow-[0_0_40px_15px_theme(colors.red.500/40)]'
            : 'bg-cyan-500/20 shadow-[0_0_30px_10px_theme(colors.cyan.500/30)] animate-pulse-glow'
        )}
      >
        <div
          className={cn(
            'w-14 h-14 rounded-full transition-all duration-500',
            isThreatDetected ? 'bg-red-500/50' : 'bg-cyan-500/30'
          )}
        />
        <div className="absolute text-center transition-opacity duration-500">
          <p className="text-xs text-cyan-200 uppercase">Status</p>
          <p
            className={cn(
              'font-bold transition-all duration-300',
              isThreatDetected ? 'text-red-400' : 'text-green-400'
            )}
          >
            {isThreatDetected ? 'CRITICAL' : 'NOMINAL'}
          </p>
        </div>
      </div>

      {/* Threat Details */}
      <div
        className={cn(
          'absolute top-1/2 left-1/2 -translate-x-1/2 mt-20 text-center bg-red-900/60 border border-red-500/50 rounded-lg p-2 text-sm transition-opacity duration-500',
          isThreatDetected ? 'opacity-100 animate-pulse' : 'opacity-0'
        )}
      >
        <p className="text-red-300 font-semibold">ANOMALY DETECTED</p>
        <p className="text-white">Heart Rate Spike: 182 BPM</p>
      </div>

      {/* Orbiting Particles */}
      <div className="absolute w-full h-full">
        {particles.map((p) => {
          const isThreat = isThreatDetected && p.id === threatParticleId;
          return (
            <div
              key={p.id}
              className={cn(
                'absolute top-1/2 left-1/2',
                !isThreat && p.animation
              )}
              style={{
                transition: 'transform 0.5s ease-out',
                transform: isThreat ? 'translate(-50%, -250%)' : undefined,
              }}
            >
              <div className="relative flex flex-col items-center" style={{ transform: 'translate(-50%, -50%)' }}>
                <div
                  className={cn(
                    'rounded-full flex items-center justify-center transition-all duration-500',
                    p.size,
                    isThreat
                      ? 'bg-red-500 shadow-[0_0_10px_3px_theme(colors.red.400)] animate-ping'
                      : 'bg-cyan-400/50 border border-cyan-300'
                  )}
                >
                  <p.Icon
                    className={cn(
                      'transition-colors duration-500',
                      isThreat ? 'w-2/3 h-2/3 text-white' : 'w-1/2 h-1/2 text-cyan-200'
                    )}
                  />
                </div>
                <p
                  className={cn(
                    'text-xs whitespace-nowrap mt-2 transition-opacity duration-500',
                    isThreat ? 'text-red-300' : 'text-cyan-200',
                    isAnalyzing ? 'opacity-100' : 'opacity-0'
                  )}
                >
                  {p.label}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AINeuralCore;