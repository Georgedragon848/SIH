"use client";

import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

const NUM_PARTICLES = 1500;
const LOCK_WIDTH = 80;
const LOCK_HEIGHT = 60;
const SHACKLE_RADIUS = 35;
const SHACKLE_THICKNESS = 12;
const KEYHOLE_RADIUS = 8;
const KEYHOLE_HEIGHT = 15;
const INITIAL_3D_RADIUS = Math.min(window.innerWidth, window.innerHeight) * 0.6;

// Helper function to generate more detailed points for the lock shape
const generateLockPoints = () => {
    const points = { body: [], shackle: [], keyhole: [] };
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    const bodyX = centerX - LOCK_WIDTH / 2;
    const bodyY = centerY - LOCK_HEIGHT / 2 + SHACKLE_RADIUS / 2;

    // Body (filled)
    for (let i = 0; i < 800; i++) {
        points.body.push({
            x: bodyX + Math.random() * LOCK_WIDTH,
            y: bodyY + Math.random() * LOCK_HEIGHT,
        });
    }

    // Shackle (thicker arc)
    for (let i = 0; i < 500; i++) {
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
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;

        const tl = gsap.timeline({
            onComplete: () => {
                gsap.to(containerRef.current, {
                    opacity: 0,
                    duration: 0.5,
                    onComplete: () => setIsVisible(false),
                });
            },
        });

        // Set initial 3D spherical positions
        particlesRef.current.forEach(p => {
            if (p) {
                const angle = Math.random() * Math.PI * 2;
                const theta = Math.acos(Math.random() * 2 - 1);
                gsap.set(p, {
                    x: centerX + INITIAL_3D_RADIUS * Math.sin(theta) * Math.cos(angle),
                    y: centerY + INITIAL_3D_RADIUS * Math.sin(theta) * Math.sin(angle),
                    z: INITIAL_3D_RADIUS * Math.cos(theta),
                    opacity: 0,
                    scale: Math.random() * 0.5 + 0.1,
                });
            }
        });

        // 1. 3D Implosion into lock shape
        tl.to(particlesRef.current, {
            x: (i) => allPoints[i % allPoints.length].x,
            y: (i) => allPoints[i % allPoints.length].y,
            z: 0,
            opacity: 1,
            scale: 1,
            duration: 2.5,
            ease: 'power3.in',
            stagger: { amount: 0.8, from: 'random' },
        });

        // 2. Glitchy solidification
        tl.to(particlesRef.current, {
            x: (i, target) => Number(gsap.getProperty(target, "x")) + gsap.utils.random(-3, 3),
            y: (i, target) => Number(gsap.getProperty(target, "y")) + gsap.utils.random(-3, 3),
            duration: 0.05,
            repeat: 8,
            yoyo: true,
            ease: 'power1.inOut'
        }, "-=0.5");

        // 3. Intense Glow
        tl.to(particlesRef.current, {
            boxShadow: '0 0 20px 4px #06b6d4, 0 0 5px 1px #ffffff',
            filter: 'blur(1px)',
            repeat: 1,
            yoyo: true,
            duration: 0.8,
        });

        // 4. The "Unlock" sequence with shockwave
        tl.to(particlesRef.current.slice(body.length + shackle.length), { // Keyhole flash
            boxShadow: '0 0 40px 10px #fff, 0 0 10px 2px #06b6d4',
            duration: 0.1,
        }, "+=0.5");
        tl.to(particlesRef.current.slice(0, 100), { // Shockwave particles
            x: (i) => centerX + Math.cos(i/100 * Math.PI * 2) * 200,
            y: (i) => centerY + Math.sin(i/100 * Math.PI * 2) * 200,
            opacity: 0,
            scale: 1.5,
            duration: 0.4,
            ease: 'power2.out'
        }, "<");
        tl.to(particlesRef.current.slice(body.length, body.length + shackle.length), { // Shackle jolt
            y: '-=8',
            repeat: 1,
            yoyo: true,
            duration: 0.1,
            ease: 'power2.inOut'
        }, "<0.05");
        tl.to(particlesRef.current.slice(body.length + shackle.length), { // Dim keyhole
            boxShadow: '0 0 15px 3px #06b6d4',
            duration: 0.3,
        });

        // 5. Vortex Collapse
        tl.to(particlesRef.current, {
            x: centerX,
            y: centerY,
            rotationZ: '+=720',
            scale: 0,
            opacity: 0,
            duration: 1.5,
            ease: 'power2.in',
            stagger: {
                amount: 1,
                from: 'random',
            },
        });

    }, [isVisible]);

    if (!isVisible) {
        return null;
    }

    return (
        <div ref={containerRef} className="fixed inset-0 bg-[#0A0A10] z-[10000] overflow-hidden" style={{ perspective: '800px' }}>
            {Array.from({ length: NUM_PARTICLES }).map((_, i) => (
                <div
                    key={i}
                    ref={el => particlesRef.current[i] = el}
                    className="absolute w-1.5 h-1.5 bg-cyan-400 rounded-full"
                    style={{ transformStyle: 'preserve-3d' }}
                />
            ))}
        </div>
    );
};