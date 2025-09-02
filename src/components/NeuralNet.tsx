import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

const NeuralNet = () => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const nodes = Array.from(svg.querySelectorAll('circle'));
    const lines = Array.from(svg.querySelectorAll('line'));

    gsap.set(nodes, { transformOrigin: 'center center' });

    const tl = gsap.timeline({ repeat: -1 });

    tl.to(lines, {
      opacity: 0.2,
      duration: 1.5,
      stagger: { each: 0.05, from: 'random' },
      ease: 'power2.inOut',
    })
    .to(nodes, {
        scale: 0.8,
        duration: 1.5,
        stagger: { each: 0.1, from: 'random' },
        ease: 'power2.inOut',
    }, "-=1.5")
    .to(lines, {
        opacity: 1,
        duration: 1.5,
        stagger: { each: 0.05, from: 'random' },
        ease: 'power2.inOut',
    })
    .to(nodes, {
        scale: 1,
        duration: 1.5,
        stagger: { each: 0.1, from: 'random' },
        ease: 'power2.inOut',
    }, "-=1.5");


    return () => {
      tl.kill();
    };
  }, []);

  return (
    <svg ref={svgRef} viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
      {/* Lines */}
      <line x1="10" y1="10" x2="50" y2="50" stroke="currentColor" strokeWidth="0.5" />
      <line x1="10" y1="50" x2="50" y2="10" stroke="currentColor" strokeWidth="0.5" />
      <line x1="10" y1="90" x2="50" y2="50" stroke="currentColor" strokeWidth="0.5" />
      <line x1="50" y1="10" x2="90" y2="10" stroke="currentColor" strokeWidth="0.5" />
      <line x1="50" y1="50" x2="90" y2="50" stroke="currentColor" strokeWidth="0.5" />
      <line x1="50" y1="90" x2="90" y2="90" stroke="currentColor" strokeWidth="0.5" />
      <line x1="10" y1="10" x2="50" y2="90" stroke="currentColor" strokeWidth="0.5" />
      <line x1="50" y1="10" x2="10" y2="90" stroke="currentColor" strokeWidth="0.5" />
      <line x1="90" y1="10" x2="50" y2="90" stroke="currentColor" strokeWidth="0.5" />
      <line x1="90" y1="50" x2="10" y2="50" stroke="currentColor" strokeWidth="0.5" />

      {/* Nodes */}
      <circle cx="10" cy="10" r="3" fill="currentColor" />
      <circle cx="10" cy="50" r="3" fill="currentColor" />
      <circle cx="10" cy="90" r="3" fill="currentColor" />
      <circle cx="50" cy="10" r="4" fill="currentColor" />
      <circle cx="50" cy="50" r="4" fill="currentColor" />
      <circle cx="50" cy="90" r="4" fill="currentColor" />
      <circle cx="90" cy="10" r="3" fill="currentColor" />
      <circle cx="90" cy="50" r="3" fill="currentColor" />
      <circle cx="90" cy="90" r="3" fill="currentColor" />
    </svg>
  );
};

export default NeuralNet;