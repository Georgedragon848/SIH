import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

const NeuralNet = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const pulsesRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const nodes = Array.from(svg.querySelectorAll<SVGCircleElement>('.node'));
    const lines = Array.from(svg.querySelectorAll<SVGLineElement>('.line'));

    gsap.set(nodes, { transformOrigin: 'center center' });

    // Subtle background pulsing animation
    const tl = gsap.timeline({ repeat: -1, yoyo: true });
    tl.to(nodes, {
      scale: 0.9,
      duration: 2,
      stagger: { each: 0.1, from: 'random' },
      ease: 'power2.inOut',
    });

    // Data flow simulation
    const createPulse = () => {
      if (!svg || !pulsesRef.current) return;

      const line = lines[Math.floor(Math.random() * lines.length)];
      const pulse = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      
      const startX = line.x1.baseVal.value;
      const startY = line.y1.baseVal.value;
      const endX = line.x2.baseVal.value;
      const endY = line.y2.baseVal.value;

      gsap.set(pulse, {
        attr: { cx: startX, cy: startY, r: 1.5, fill: '#23D5AB', class: 'pulse' },
        opacity: 0.8,
      });

      pulsesRef.current.appendChild(pulse);

      gsap.to(pulse, {
        attr: { cx: endX, cy: endY },
        duration: gsap.utils.random(1, 2.5),
        ease: 'power1.inOut',
        onComplete: () => {
          gsap.to(pulse, {
            opacity: 0,
            duration: 0.5,
            onComplete: () => pulse.remove(),
          });
        }
      });
    };

    const pulseInterval = setInterval(createPulse, 200);

    return () => {
      tl.kill();
      clearInterval(pulseInterval);
    };
  }, []);

  return (
    <svg ref={svgRef} viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
      <g className="lines">
        <line className="line" x1="10" y1="10" x2="50" y2="50" stroke="currentColor" strokeWidth="0.5" opacity="0.5" />
        <line className="line" x1="10" y1="50" x2="50" y2="10" stroke="currentColor" strokeWidth="0.5" opacity="0.5" />
        <line className="line" x1="10" y1="90" x2="50" y2="50" stroke="currentColor" strokeWidth="0.5" opacity="0.5" />
        <line className="line" x1="50" y1="10" x2="90" y2="10" stroke="currentColor" strokeWidth="0.5" opacity="0.5" />
        <line className="line" x1="50" y1="50" x2="90" y2="50" stroke="currentColor" strokeWidth="0.5" opacity="0.5" />
        <line className="line" x1="50" y1="90" x2="90" y2="90" stroke="currentColor" strokeWidth="0.5" opacity="0.5" />
        <line className="line" x1="10" y1="10" x2="50" y2="90" stroke="currentColor" strokeWidth="0.5" opacity="0.5" />
        <line className="line" x1="50" y1="10" x2="10" y2="90" stroke="currentColor" strokeWidth="0.5" opacity="0.5" />
        <line className="line" x1="90" y1="10" x2="50" y2="90" stroke="currentColor" strokeWidth="0.5" opacity="0.5" />
        <line className="line" x1="90" y1="50" x2="10" y2="50" stroke="currentColor" strokeWidth="0.5" opacity="0.5" />
      </g>
      
      <g ref={pulsesRef}></g>

      <g className="nodes">
        <circle className="node" data-original-cx="10" data-original-cy="10" cx="10" cy="10" r="3" fill="currentColor" />
        <circle className="node" data-original-cx="10" data-original-cy="50" cx="10" cy="50" r="3" fill="currentColor" />
        <circle className="node" data-original-cx="10" data-original-cy="90" cx="10" cy="90" r="3" fill="currentColor" />
        <circle className="node" data-original-cx="50" data-original-cy="10" cx="50" cy="10" r="4" fill="currentColor" />
        <circle className="node" data-original-cx="50" data-original-cy="50" cx="50" cy="50" r="4" fill="currentColor" />
        <circle className="node" data-original-cx="50" data-original-cy="90" cx="50" cy="90" r="4" fill="currentColor" />
        <circle className="node" data-original-cx="90" data-original-cy="10" cx="90" cy="10" r="3" fill="currentColor" />
        <circle className="node" data-original-cx="90" data-original-cy="50" cx="90" cy="50" r="3" fill="currentColor" />
        <circle className="node" data-original-cx="90" data-original-cy="90" cx="90" cy="90" r="3" fill="currentColor" />
      </g>
    </svg>
  );
};

export default NeuralNet;