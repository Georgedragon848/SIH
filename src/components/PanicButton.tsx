"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Siren, X, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

type PanicButtonState = 'idle' | 'arming' | 'confirmed';

const ARMING_DURATION = 3000; // 3 seconds
const LONG_PRESS_DURATION = 1500; // 1.5 seconds

const PanicButton = () => {
  const [state, setState] = useState<PanicButtonState>('idle');
  const armingTimer = useRef<NodeJS.Timeout | null>(null);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);

  const triggerSOS = () => {
    setState('confirmed');
    console.log('SOS Confirmed!');
    setTimeout(() => setState('idle'), 2000); // Reset after 2s
  };

  const startArming = () => {
    if (state !== 'idle') return;
    setState('arming');
    armingTimer.current = setTimeout(triggerSOS, ARMING_DURATION);
  };

  const cancelArming = () => {
    if (armingTimer.current) {
      clearTimeout(armingTimer.current);
      armingTimer.current = null;
    }
    setState('idle');
  };

  const handlePressStart = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (state !== 'idle') return;
    longPressTimer.current = setTimeout(() => {
      if (armingTimer.current) clearTimeout(armingTimer.current);
      triggerSOS();
    }, LONG_PRESS_DURATION);
    startArming();
  };

  const handlePressEnd = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (armingTimer.current) clearTimeout(armingTimer.current);
      if (longPressTimer.current) clearTimeout(longPressTimer.current);
    };
  }, []);

  return (
    <div className="relative w-52 h-52 flex flex-col items-center justify-center">
      {/* Outer Glow / State Indicator */}
      <div className={cn(
        'absolute inset-0 rounded-full transition-all duration-500',
        {
          'bg-red-500/10 animate-sos-pulse-idle': state === 'idle',
          'bg-red-500/30 scale-110': state === 'arming',
          'bg-green-500/30 scale-110': state === 'confirmed',
        }
      )} />

      <div className="relative w-40 h-40">
        {/* Progress Circle */}
        <svg className="absolute inset-0" viewBox="0 0 100 100">
          <circle className="text-gray-700/50" stroke="currentColor" strokeWidth="5" fill="transparent" r="45" cx="50" cy="50" />
          {state === 'arming' && (
            <circle
              className="text-red-500 origin-center -rotate-90"
              style={{ animation: `sos-progress ${ARMING_DURATION / 1000}s linear forwards` }}
              stroke="currentColor" strokeWidth="5" strokeLinecap="round" fill="transparent" r="45" cx="50" cy="50"
            />
          )}
        </svg>

        {/* Main Button */}
        <button
          onMouseDown={handlePressStart}
          onMouseUp={handlePressEnd}
          onTouchStart={handlePressStart}
          onTouchEnd={handlePressEnd}
          disabled={state !== 'idle'}
          aria-label="Activate SOS Panic Button"
          className={cn(
            'w-full h-full rounded-full flex items-center justify-center transition-all duration-300 relative overflow-hidden',
            'focus:outline-none focus:ring-4 focus:ring-red-500/50',
            'bg-gradient-to-br from-gray-700 to-gray-900 shadow-2xl',
            'hover:from-gray-600 active:from-gray-800',
            {
              'cursor-pointer': state === 'idle',
              'cursor-default from-red-800 to-red-900': state === 'arming',
              'cursor-default from-green-600 to-green-800': state === 'confirmed',
            }
          )}
        >
          {/* Inner shadow for depth */}
          <div className="absolute inset-0 rounded-full shadow-[inset_0_4px_10px_rgba(0,0,0,0.5)]" />
          
          {/* Ripple effect for confirmed state */}
          {state === 'confirmed' && <div className="absolute inset-0 rounded-full bg-green-400 animate-ripple" />}
          
          {/* Icon */}
          <div className={cn("relative z-10 transition-transform duration-300", { "scale-110 animate-pulse": state === 'arming' })}>
            {state === 'idle' && <Siren className="w-16 h-16 text-red-400" />}
            {state === 'arming' && <Siren className="w-16 h-16 text-white" />}
            {state === 'confirmed' && <Check className="w-16 h-16 text-white" />}
          </div>
        </button>
      </div>

      {/* Text and Cancel Button */}
      <div className="absolute bottom-[-3rem] text-center w-full transition-opacity duration-300">
        {state === 'arming' && (
          <Button variant="secondary" onClick={cancelArming}>
            <X className="mr-2 h-4 w-4" /> Cancel
          </Button>
        )}
        {state === 'idle' && <p className="text-sm text-gray-400">Tap or Long-Press for SOS</p>}
        {state === 'confirmed' && <p className="text-lg text-green-400 font-bold">SOS Activated</p>}
      </div>
    </div>
  );
};

export default PanicButton;