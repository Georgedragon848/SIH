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
    // In a real app, this would dispatch an API call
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

  const handlePressStart = () => {
    if (state !== 'idle') return;
    // Start a long-press timer
    longPressTimer.current = setTimeout(() => {
      if (armingTimer.current) clearTimeout(armingTimer.current); // Stop the regular arming timer
      triggerSOS();
    }, LONG_PRESS_DURATION);
    // Also start the regular arming process on press down
    startArming();
  };

  const handlePressEnd = () => {
    // If the button is released before the long-press duration, clear the long-press timer
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  useEffect(() => {
    // Cleanup timers on component unmount
    return () => {
      if (armingTimer.current) clearTimeout(armingTimer.current);
      if (longPressTimer.current) clearTimeout(longPressTimer.current);
    };
  }, []);

  return (
    <div className="relative w-48 h-48 flex flex-col items-center justify-center gap-4">
      <div className="relative w-32 h-32">
        {/* Progress Circle */}
        <svg className="absolute inset-0" viewBox="0 0 100 100">
          <circle
            className="text-gray-700/50"
            stroke="currentColor"
            strokeWidth="5"
            fill="transparent"
            r="45"
            cx="50"
            cy="50"
          />
          {state === 'arming' && (
            <circle
              className="text-red-500 origin-center -rotate-90"
              style={{
                strokeDasharray: 282.7,
                animation: `sos-progress ${ARMING_DURATION / 1000}s linear forwards`,
              }}
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
              fill="transparent"
              r="45"
              cx="50"
              cy="50"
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
            'w-full h-full rounded-full flex items-center justify-center transition-all duration-300',
            'focus:outline-none focus:ring-4 focus:ring-red-500/50',
            {
              'bg-gray-800 hover:bg-gray-700 active:bg-gray-900 shadow-lg': state === 'idle',
              'bg-red-800 cursor-default': state === 'arming',
              'bg-green-500 animate-pulse cursor-default': state === 'confirmed',
            }
          )}
        >
          {state === 'idle' && <Siren className="w-12 h-12 text-red-500" />}
          {state === 'arming' && <Siren className="w-12 h-12 text-white animate-pulse" />}
          {state === 'confirmed' && <Check className="w-12 h-12 text-white" />}
        </button>
      </div>

      {state === 'arming' && (
        <Button variant="secondary" onClick={cancelArming} className="absolute bottom-[-2rem]">
          <X className="mr-2 h-4 w-4" /> Cancel
        </Button>
      )}
      {state === 'idle' && <p className="text-sm text-gray-400 text-center absolute bottom-[-2.5rem]">Tap or long-press to activate SOS</p>}
      {state === 'confirmed' && <p className="text-sm text-green-400 font-bold absolute bottom-[-2rem]">SOS Activated!</p>}
    </div>
  );
};

export default PanicButton;