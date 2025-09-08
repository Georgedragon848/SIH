import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { HeartPulse, MapPin, Wifi, UserX, ShieldCheck, ShieldAlert } from 'lucide-react';

const particles = [
  { id: 1, Icon: HeartPulse, animation: 'animate-particle-1', size: 'w-5 h-5', label: 'Biometrics' },
  { id: 2, Icon: MapPin, animation: 'animate-particle-2', size: 'w-5 h-5', label: 'GPS Data' },
  { id: 3, Icon: UserX, animation: 'animate-particle-3', size: 'w-5 h-5', label: 'Activity Log' },
  { id: 4, Icon: Wifi, animation: 'animate-particle-4', size: 'w-5 h-5', label: 'Network Signal' },
];

const AINeuralCore = () => {
  const [status, setStatus] = useState('initializing'); // 'initializing', 'analyzing', 'threat'
  const [safetyScore, setSafetyScore] = useState(98);
  const scoreCircleRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const t1 = setTimeout(() => setStatus('analyzing'), 1000);
    const t2 = setTimeout(() => {
      setStatus('threat');
      setSafetyScore(23); // Score drops when threat is detected
    }, 5000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    if (scoreCircleRef.current) {
      const radius = 45;
      const circumference = 2 * Math.PI * radius;
      const offset = circumference - (safetyScore / 100) * circumference;
      scoreCircleRef.current.style.strokeDashoffset = offset.toString();
    }
  }, [safetyScore]);

  const isAnalyzing = status === 'analyzing' || status === 'threat';
  const isThreatDetected = status === 'threat';
  const threatParticleId = 3; // Activity Log is the threat

  return (
    <div className="relative w-full h-full flex items-center justify-center scale-90">
      {/* Central Core with Safety Score */}
      <div className="relative w-40 h-40">
        <svg className="absolute inset-0" viewBox="0 0 100 100">
          <circle
            className="text-gray-700/50"
            stroke="currentColor"
            strokeWidth="7"
            fill="transparent"
            r="45"
            cx="50"
            cy="50"
          />
          <circle
            ref={scoreCircleRef}
            className={cn(
              'transition-all duration-1000 ease-out',
              isThreatDetected ? 'text-red-500' : 'text-green-400'
            )}
            stroke="currentColor"
            strokeWidth="7"
            fill="transparent"
            r="45"
            cx="50"
            cy="50"
            strokeDasharray={2 * Math.PI * 45}
            strokeDashoffset={2 * Math.PI * 45}
            strokeLinecap="round"
            transform="rotate(-90 50 50)"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {isThreatDetected ? (
            <ShieldAlert className="w-8 h-8 text-red-400 mb-1" />
          ) : (
            <ShieldCheck className="w-8 h-8 text-green-400 mb-1" />
          )}
          <span className="text-3xl font-bold">{safetyScore}</span>
          <p className="text-xs text-gray-400">Safety Score</p>
        </div>
      </div>

      {/* Threat Details */}
      <div
        className={cn(
          'absolute top-1/2 left-1/2 -translate-x-1/2 mt-24 text-center bg-red-900/60 border border-red-500/50 rounded-lg p-2 text-sm transition-opacity duration-500',
          isThreatDetected ? 'opacity-100 animate-pulse' : 'opacity-0'
        )}
      >
        <p className="text-red-300 font-semibold">AI FLAG: INACTIVITY</p>
        <p className="text-white">No movement for 30+ minutes.</p>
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
                transform: isThreat ? 'translate(-50%, -280%)' : undefined,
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