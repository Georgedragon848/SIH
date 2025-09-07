"use client";

import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

const NUM_PARTICLES = 1200;
const LOCK_WIDTH = 80;
const LOCK_HEIGHT = 60;
const SHACKLE_RADIUS = 35;
const SHACKLE_THICKNESS = 12;
const KEYHOLE_RADIUS = 8;
const KEYHOLE_HEIGHT = 15;

// Helper function to generate more detailed points for the lock shape
const generateLockPoints = () => {
    const points = { body: [], shackle: [], keyhole: [] };
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    const bodyX = centerX - LOCK_WIDTH / 2;
    const bodyY = centerY - LOCK_HEIGHT / 2 + SHACKLE_RADIUS / 2;

    // Body (filled)
    for (let i = 0; i < 600; i++) {
        points.body.push({
            x: bodyX + Math.random() * LOCK_WIDTH,
            y: bodyY + Math.random() * LOCK_HEIGHT,
        });
    }

    // Shackle (thicker arc)
    for (let i = 0; i < 400; i++) {
        const angle = Math.PI + Math.random() * Math.PI;
        const radius = SHACKLE_RADIUS + (Math.random() - 0.5) * SHACKLE_THICKNESS;
        points.shackle.push({
            x: centerX + Math.cos(angle) * radius,
            y: centerY - SHACKLE_RADIUS / 2 + Math.sin(angle) * radius,
        });
    }
    
    // Keyhole (circle + rectangle)
    for (let i = 0; i < 100; i++) {
        const angle = Math.random() * 2 * Math.PI;
        const radius = Math.random() * KEYHOLE_RADIUS;
        points.keyhole.push({
            x: centerX + Math.cos(angle) * radius,
            y: bodyY + KEYHOLE_RADIUS + 5 + Math.sin(angle) * radius,
        });
    }
    for (let i = 0; i < 100; i++) {
        points.keyhole.push({
            x: centerX + (Math.random() - 0.5) * 4,
            y: bodyY + KEYHOLE_RADIUS + 5 + Math.random() * KEYHOLE_HEIGHT,
        });
    }

    return points;
};


export const DustIntro = () => {
    const [isVisible, setIsVisible] = useState(true);
    const containerRef = useRef<HTMLDivElement>(null);
    const particlesRef = useRef<(HTMLDivElement | null)[]>([]);

    useEffect(() => {
        if (!isVisible) return;

        const { body, shackle, keyhole } = generateLockPoints();
        const allPoints = [...body, ...shackle, ...keyhole];

        const tl = gsap.timeline({
            onComplete: () => {
                gsap.to(containerRef.current, {
                    opacity: 0,
                    duration: 0.5,
                    onComplete: () => setIsVisible(false),
                });
            },
        });

        // Set initial positions at the bottom
        particlesRef.current.forEach(p => {
            if (p) {
                gsap.set(p, {
                    x: Math.random() * window.innerWidth,
                    y: window.innerHeight + Math.random() * 100,
                    opacity: 0,
                    scale: Math.random() * 0.7 + 0.2,
                });
            }
        });

        // 1. Particles rise and swirl into view
        tl.to(particlesRef.current, {
            y: () => `+=${(Math.random() - 0.5) * 200}`,
            x: () => `+=${(Math.random() - 0.5) * 200}`,
            opacity: 1,
            duration: 2,
            stagger: 0.003,
            ease: 'power2.inOut',
        });

        // 2. Converge into the lock shape
        tl.to(particlesRef.current, {
            x: (i) => allPoints[i % allPoints.length].x,
            y: (i) => allPoints[i % allPoints.length].y,
            scale: 1,
            duration: 2.5,
            ease: 'power3.inOut',
            stagger: { amount: 1, from: 'random' },
        }, "-=1");
        
        // 3. Glow effect on the formed lock
        tl.to(particlesRef.current, {
            boxShadow: '0 0 15px 3px #06b6d4',
            filter: 'blur(0.5px)',
            repeat: 1,
            yoyo: true,
            duration: 1,
        });

        // 4. The "Unlock" sequence
        tl.to(particlesRef.current.slice(body.length + shackle.length), { // Target keyhole particles
            boxShadow: '0 0 30px 8px #fff',
            filter: 'blur(0px)',
            duration: 0.2,
        }, "+=0.5");
        tl.to(particlesRef.current.slice(body.length, body.length + shackle.length), { // Target shackle particles
            y: '-=5',
            repeat: 1,
            yoyo: true,
            duration: 0.1,
            ease: 'power2.inOut'
        }, "<");
        tl.to(particlesRef.current.slice(body.length + shackle.length), { // Dim keyhole
            boxShadow: '0 0 15px 3px #06b6d4',
            duration: 0.3,
        });

        // 5. Dissolve gracefully
        tl.to(particlesRef.current, {
            y: `+=${Math.random() * 100 + 50}`,
            opacity: 0,
            scale: 0,
            duration: 2,
            ease: 'power2.in',
            stagger: {
                amount: 1.5,
                from: 'center',
            },
        });

    }, [isVisible]);

    if (!isVisible) {
        return null;
    }

    return (
        <div ref={containerRef} className="fixed inset-0 bg-[#0A0A10] z-[10000] overflow-hidden">
            {Array.from({ length: NUM_PARTICLES }).map((_, i) => (
                <div
                    key={i}
                    ref={el => particlesRef.current[i] = el}
                    className="absolute w-1.5 h-1.5 bg-cyan-400 rounded-full"
                />
            ))}
        </div>
    );
};