"use client";

import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

const NUM_PARTICLES = 800;
const LOCK_WIDTH = 60;
const LOCK_HEIGHT = 50;
const SHACKLE_RADIUS = 30;
const SHACKLE_THICKNESS = 10;

// Helper function to generate points for the lock shape
const generateLockPoints = () => {
    const points = [];
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    const bodyX = centerX - LOCK_WIDTH / 2;
    const bodyY = centerY - LOCK_HEIGHT / 2 + SHACKLE_RADIUS / 2;

    // Body
    for (let i = 0; i < 200; i++) {
        const side = Math.floor(Math.random() * 4);
        switch (side) {
            case 0: points.push({ x: bodyX + Math.random() * LOCK_WIDTH, y: bodyY }); break; // Top
            case 1: points.push({ x: bodyX + Math.random() * LOCK_WIDTH, y: bodyY + LOCK_HEIGHT }); break; // Bottom
            case 2: points.push({ x: bodyX, y: bodyY + Math.random() * LOCK_HEIGHT }); break; // Left
            case 3: points.push({ x: bodyX + LOCK_WIDTH, y: bodyY + Math.random() * LOCK_HEIGHT }); break; // Right
        }
    }

    // Shackle
    for (let i = 0; i < 200; i++) {
        const angle = Math.PI + Math.random() * Math.PI; // Semicircle
        const radius = SHACKLE_RADIUS + (Math.random() - 0.5) * SHACKLE_THICKNESS;
        points.push({
            x: centerX + Math.cos(angle) * radius,
            y: centerY - SHACKLE_RADIUS / 2 + Math.sin(angle) * radius,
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

        const lockPoints = generateLockPoints();
        const tl = gsap.timeline({
            onComplete: () => {
                gsap.to(containerRef.current, {
                    opacity: 0,
                    duration: 0.5,
                    onComplete: () => setIsVisible(false),
                });
            },
        });

        // Set initial random positions
        particlesRef.current.forEach(p => {
            if (p) {
                gsap.set(p, {
                    x: Math.random() * window.innerWidth,
                    y: Math.random() * window.innerHeight,
                    opacity: 0,
                    scale: Math.random() * 0.5 + 0.1,
                });
            }
        });

        // 1. Particles appear and drift
        tl.to(particlesRef.current, {
            opacity: 1,
            duration: 1.5,
            stagger: 0.002,
            ease: 'power1.inOut',
        });

        // 2. Converge into lock shape
        tl.to(particlesRef.current, {
            x: (i) => lockPoints[i % lockPoints.length].x,
            y: (i) => lockPoints[i % lockPoints.length].y,
            scale: 1,
            boxShadow: '0 0 10px 2px #06b6d4',
            duration: 2,
            ease: 'power3.inOut',
            stagger: {
                amount: 0.8,
                from: 'random',
            },
        }, "-=0.5");

        // 3. Hold the lock shape and glow
        tl.to(particlesRef.current, {
            boxShadow: '0 0 25px 5px #06b6d4',
            repeat: 1,
            yoyo: true,
            duration: 0.8,
        });

        // 4. Explode outwards
        tl.to(particlesRef.current, {
            x: `+=${Math.random() * 400 - 200}`,
            y: `+=${Math.random() * 400 - 200}`,
            opacity: 0,
            scale: 0,
            duration: 1,
            ease: 'power2.out',
            stagger: {
                amount: 0.5,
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
                    className="absolute w-1 h-1 bg-cyan-400 rounded-full"
                />
            ))}
        </div>
    );
};