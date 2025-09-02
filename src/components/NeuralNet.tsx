import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

const NeuralNet = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const pulsesRef = useRef<SVGGElement>(null);
  const effectsRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const nodes = Array.from(svg.querySelectorAll<SVGCircleElement>('.node'));
    const lines = Array.from(svg.querySelectorAll<SVGLineElement>('.line'));

    gsap.set(nodes, { transformOrigin: 'center center' });

    // --- AMBIENT ANIMATIONS ---
    const ambientTl = gsap.timeline({ repeat: -1, yoyo: true });
    ambientTl.to(nodes, {
      scale: 0.9,
      duration: 2,
      stagger: { each: 0.1, from: 'random' },
      ease: 'power2.inOut',
    });

    const createPulse = () => {
      if (!svg || !pulsesRef.current) return;
      const line = lines[Math.floor(Math.random() * lines.length)];
      const pulse = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      gsap.set(pulse, { attr: { cx: line.x1.baseVal.value, cy: line.y1.baseVal.value, r: 1.5, fill: '#23D5AB' }, opacity: 0.8 });
      pulsesRef.current.appendChild(pulse);
      gsap.to(pulse, {
        attr: { cx: line.x2.baseVal.value, cy: line.y2.baseVal.value },
        duration: gsap.utils.random(1, 2.5),
        ease: 'power1.inOut',
        onComplete: () => gsap.to(pulse, { opacity: 0, duration: 0.5, onComplete: () => pulse.remove() }),
      });
    };
    const pulseInterval = setInterval(createPulse, 150);

    // --- INTERACTIVE ANIMATIONS ---
    const handleMouseMove = (e: MouseEvent) => {
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const { x: mouseX, y: mouseY } = pt.matrixTransform(svg.getScreenCTM()?.inverse());

      nodes.forEach(node => {
        const ox = parseFloat(node.dataset.originalCx!);
        const oy = parseFloat(node.dataset.originalCy!);
        const dx = mouseX - ox;
        const dy = mouseY - oy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxDist = 30;
        if (dist < maxDist) {
          const force = gsap.utils.mapRange(0, maxDist, 1, 0)(dist);
          const moveX = ox - (dx / dist) * force * 5;
          const moveY = oy - (dy / dist) * force * 5;
          gsap.to(node, { attr: { cx: moveX, cy: moveY }, scale: 1 + force * 0.5, duration: 0.3, ease: 'power2.out' });
        } else {
          gsap.to(node, { attr: { cx: ox, cy: oy }, scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.5)' });
        }
      });
    };

    const handleMouseLeave = () => {
      nodes.forEach(node => {
        gsap.to(node, { attr: { cx: node.dataset.originalCx, cy: node.dataset.originalCy }, scale: 1, duration: 1, ease: 'elastic.out(1, 0.3)' });
      });
    };

    const handleClick = (e: MouseEvent) => {
      if (!effectsRef.current) return;
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const { x, y } = pt.matrixTransform(svg.getScreenCTM()?.inverse());

      // Create shockwave
      const shockwave = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      effectsRef.current.appendChild(shockwave);
      gsap.fromTo(shockwave, 
        { attr: { cx: x, cy: y, r: 0, 'stroke-width': 4 }, stroke: '#FF4136', fill: 'none', opacity: 0.8 },
        { attr: { r: 100 }, opacity: 0, duration: 1, ease: 'power3.out', onComplete: () => shockwave.remove() }
      );

      // Trigger node reaction
      const detectionTl = gsap.timeline();
      detectionTl.to(nodes, { fill: '#FF4136', duration: 0.1 })
                 .to(nodes, { scale: 1.5, stagger: 0.02, ease: 'power2.in', duration: 0.2 })
                 .to(nodes, { scale: 1, ease: 'elastic.out(1, 0.3)', duration: 0.8 })
                 .to(nodes, { fill: 'currentColor', duration: 0.5 }, "-=0.5");
    };

    svg.addEventListener('mousemove', handleMouseMove);
    svg.addEventListener('mouseleave', handleMouseLeave);
    svg.addEventListener('click', handleClick);

    return () => {
      ambientTl.kill();
      clearInterval(pulseInterval);
      svg.removeEventListener('mousemove', handleMouseMove);
      svg.removeEventListener('mouseleave', handleMouseLeave);
      svg.removeEventListener('click', handleClick);
    };
  }, []);

  return (
    <svg ref={svgRef} viewBox="0 0 100 100" className="w-full h-full cursor-crosshair" preserveAspectRatio="xMidYMid meet">
      <g className="lines">
        <line className="line" x1="10" y1="10" x2="50" y2="50" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
        <line className="line" x1="10" y1="50" x2="50" y2="10" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
        <line className="line" x1="10" y1="90" x2="50" y2="50" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
        <line className="line" x1="50" y1="10" x2="90" y2="10" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
        <line className="line" x1="50" y1="50" x2="90" y2="50" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
        <line className="line" x1="50" y1="90" x2="90" y2="90" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
        <line className="line" x1="10" y1="10" x2="50" y2="90" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
        <line className="line" x1="50" y1="10" x2="10" y2="90" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
        <line className="line" x1="90" y1="10" x2="50" y2="90" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
        <line className="line" x1="90" y1="50" x2="10" y2="50" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
      </g>
      
      <g ref={pulsesRef}></g>
      <g ref={effectsRef}></g>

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