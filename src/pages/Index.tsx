import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Shield, BrainCircuit, BellRing } from 'lucide-react';
import * as THREE from 'three';
import Lenis from '@studio-freight/lenis';
import NeuralNet from '@/components/NeuralNet';
import CommandCenter from '@/components/CommandCenter';
import PhoneMockup from '@/components/PhoneMockup';
import DustFormationEffect from '@/components/DustFormationEffect';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


gsap.registerPlugin(ScrollTrigger);

const Index = () => {
  const mainContainerRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<HTMLDivElement>(null);
  const phoneCardRef = useRef<HTMLDivElement>(null);
  const aiCardRef = useRef<HTMLDivElement>(null);
  const sosCardRef = useRef<HTMLDivElement>(null);
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null);
  const [isAssembled, setIsAssembled] = useState(false);
  const mainContentRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const revealUI = () => {
    if (!mainContentRef.current) return;
    gsap.set(mainContentRef.current, { visibility: 'visible' });

    const uiTl = gsap.timeline();
    uiTl.to(mainContentRef.current, { opacity: 1, duration: 2, ease: 'power2.out' });
    
    uiTl.from(['.hero-line span'], {
        opacity: 0,
        y: 40,
        duration: 1.5,
        stagger: 0.1,
        ease: 'expo.out'
    }, "-=1.5");
  };

  useEffect(() => {
    if (selectedScenario) {
        lenisRef.current?.stop();
        document.body.style.overflow = 'hidden';
    } else {
        lenisRef.current?.start();
        document.body.style.overflow = '';
    }
  }, [selectedScenario]);

  useEffect(() => {
    document.body.style.overflow = isAssembled ? '' : 'hidden';

    if (!isAssembled) return;

    const lenis = new Lenis();
    lenisRef.current = lenis;
    function raf(time: number) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);

    const handleMouseMove = (e: MouseEvent) => {
      gsap.to(cursorRef.current, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.3,
        ease: 'power3.out',
      });
    };
    window.addEventListener('mousemove', handleMouseMove);

    gsap.from('.bento-card', {
      scrollTrigger: { trigger: '#bento-grid', start: 'top 80%' },
      opacity: 0, y: 50, scale: 0.95, stagger: 0.15, duration: 1, ease: 'expo.out',
    });

    let renderer: THREE.WebGLRenderer;
    let globeInteractionHandler: (event: MouseEvent) => void;
    let globeClickHandler: (event: MouseEvent) => void;
    let resizeHandler: () => void;
    let animationFrameId: number;

    const initGlobe = () => {
        if (!globeRef.current || globeRef.current.childElementCount > 0) return;
        const container = globeRef.current;
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
        camera.position.z = 5;

        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        container.appendChild(renderer.domElement);

        const globeRadius = 2.2;

        // Custom Shaders for the "Legendary" effect
        const vertexShader = `
          uniform float uTime;
          uniform vec3 uMouse;
          uniform float uPingTime;
          uniform vec3 uPingPosition;

          attribute float aRandom;
          attribute vec3 aFlowDirection;

          varying float vOpacity;
          varying float vGlow;

          // 3D Perlin Noise
          vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
          vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
          vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
          vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
          float snoise(vec3 v) {
            const vec2 C = vec2(1.0/6.0, 1.0/3.0);
            const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
            vec3 i = floor(v + dot(v, C.yyy));
            vec3 x0 = v - i + dot(i, C.xxx);
            vec3 g = step(x0.yzx, x0.xyz);
            vec3 l = 1.0 - g;
            vec3 i1 = min(g.xyz, l.zxy);
            vec3 i2 = max(g.xyz, l.zxy);
            vec3 x1 = x0 - i1 + C.xxx;
            vec3 x2 = x0 - i2 + C.yyy;
            vec3 x3 = x0 - D.yyy;
            i = mod289(i);
            vec4 p = permute(permute(permute(
                      i.z + vec4(0.0, i1.z, i2.z, 1.0))
                    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
                    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
            float n_ = 0.142857142857;
            vec3 ns = n_ * D.wyz - D.xzx;
            vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
            vec4 x_ = floor(j * ns.z);
            vec4 y_ = floor(j - 7.0 * x_);
            vec4 x = x_ * ns.x + ns.yyyy;
            vec4 y = y_ * ns.x + ns.yyyy;
            vec4 h = 1.0 - abs(x) - abs(y);
            vec4 b0 = vec4(x.xy, y.xy);
            vec4 b1 = vec4(x.zw, y.zw);
            vec4 s0 = floor(b0)*2.0 + 1.0;
            vec4 s1 = floor(b1)*2.0 + 1.0;
            vec4 sh = -step(h, vec4(0.0));
            vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
            vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
            vec3 p0 = vec3(a0.xy, h.x);
            vec3 p1 = vec3(a0.zw, h.y);
            vec3 p2 = vec3(a1.xy, h.z);
            vec3 p3 = vec3(a1.zw, h.w);
            vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
            p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
            vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
            m = m * m;
            return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
          }

          void main() {
            // Flowing animation
            float time = uTime * 0.2 + aRandom * 10.0;
            vec3 flowPosition = position + aFlowDirection * mod(time, 2.0);
            flowPosition = normalize(flowPosition) * ${globeRadius.toFixed(2)};

            // Mouse interaction: create a "gravitational well"
            float mouseDist = distance(flowPosition, uMouse);
            float mouseStrength = smoothstep(1.5, 0.0, mouseDist);
            vec3 displacement = normalize(uMouse - flowPosition) * mouseStrength * 0.5;
            vec3 finalPosition = flowPosition + displacement;

            // Add noise for a more organic feel
            finalPosition += snoise(finalPosition * 2.0 + uTime * 0.1) * 0.05;
            finalPosition = normalize(finalPosition) * ${globeRadius.toFixed(2)};

            // Ping shockwave effect
            float pingDist = distance(finalPosition, uPingPosition);
            float pingStrength = smoothstep(0.0, 2.0, uPingTime) * (1.0 - smoothstep(2.0, 4.0, uPingTime)); // Fade in and out
            float ripple = smoothstep(pingStrength - 0.1, pingStrength, pingDist) * (1.0 - smoothstep(pingStrength, pingStrength + 0.1, pingDist));
            
            vGlow = mouseStrength + ripple * 2.0;
            vOpacity = 0.5 + mouseStrength * 0.5 + ripple;

            vec4 modelPosition = modelMatrix * vec4(finalPosition, 1.0);
            vec4 viewPosition = viewMatrix * modelPosition;
            vec4 projectedPosition = projectionMatrix * viewPosition;
            gl_Position = projectedPosition;
            gl_PointSize = (2.0 + vGlow * 5.0) * (1.0 / -viewPosition.z);
          }
        `;

        const fragmentShader = `
          varying float vOpacity;
          varying float vGlow;
          void main() {
            float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
            float strength = 1.0 - (distanceToCenter * 2.0);
            
            vec3 color = mix(vec3(0.0, 0.2, 0.5), vec3(0.5, 1.0, 1.0), vGlow);
            
            gl_FragColor = vec4(color, strength * vOpacity);
          }
        `;

        // Particle Geometry
        const particleCount = 20000;
        const positions = new Float32Array(particleCount * 3);
        const randoms = new Float32Array(particleCount);
        const flowDirections = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount; i++) {
            const phi = Math.acos(-1 + (2 * i) / particleCount);
            const theta = Math.sqrt(particleCount * Math.PI) * phi;
            positions[i * 3] = globeRadius * Math.cos(theta) * Math.sin(phi);
            positions[i * 3 + 1] = globeRadius * Math.sin(theta) * Math.sin(phi);
            positions[i * 3 + 2] = globeRadius * Math.cos(phi);
            randoms[i] = Math.random();

            // Create a random tangent vector for flow
            let randomVec = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
            let normal = new THREE.Vector3(positions[i*3], positions[i*3+1], positions[i*3+2]).normalize();
            let tangent = randomVec.sub(normal.multiplyScalar(randomVec.dot(normal))).normalize();
            flowDirections[i * 3] = tangent.x;
            flowDirections[i * 3 + 1] = tangent.y;
            flowDirections[i * 3 + 2] = tangent.z;
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 1));
        geometry.setAttribute('aFlowDirection', new THREE.BufferAttribute(flowDirections, 3));

        const material = new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            uniforms: {
                uTime: { value: 0 },
                uMouse: { value: new THREE.Vector3(10, 10, 10) }, // Start mouse far away
                uPingTime: { value: 100 },
                uPingPosition: { value: new THREE.Vector3() },
            },
            blending: THREE.AdditiveBlending,
            transparent: true,
            depthWrite: false,
        });

        const particleGlobe = new THREE.Points(geometry, material);
        scene.add(particleGlobe);

        // Atmosphere
        const atmosphereMaterial = new THREE.ShaderMaterial({
            vertexShader: `
                varying vec3 vNormal;
                void main() {
                    vNormal = normalize(normalMatrix * normal);
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform vec3 uMouse;
                varying vec3 vNormal;
                void main() {
                    float baseIntensity = pow(0.6 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
                    
                    // Mouse glow effect on atmosphere
                    vec3 viewDirection = normalize(uMouse - vNormal);
                    float mouseGlow = pow(max(0.0, dot(vNormal, viewDirection)), 4.0);

                    gl_FragColor = vec4(0.0, 0.749, 1.0, 1.0) * (baseIntensity * 0.5 + mouseGlow * 0.5);
                }
            `,
            uniforms: {
                uMouse: { value: new THREE.Vector3(10, 10, 10) },
            },
            blending: THREE.AdditiveBlending,
            side: THREE.BackSide,
            transparent: true,
        });
        const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(globeRadius + 0.3, 40, 40), atmosphereMaterial);
        scene.add(atmosphere);

        // GSAP animation for appearance
        gsap.from(particleGlobe.scale, { x: 0, y: 0, z: 0, duration: 2, ease: 'expo.out', delay: 0.5 });
        gsap.from(atmosphere.scale, { x: 0, y: 0, z: 0, duration: 2, ease: 'expo.out', delay: 0.5 });

        // Interaction
        const raycaster = new THREE.Raycaster();
        const mouse = new THREE.Vector2();
        const interactionSphere = new THREE.Mesh(new THREE.SphereGeometry(globeRadius, 32, 32)); // Invisible sphere for raycasting

        globeInteractionHandler = (event: MouseEvent) => {
            mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
            raycaster.setFromCamera(mouse, camera);
            const intersects = raycaster.intersectObject(interactionSphere);
            if (intersects.length > 0) {
                const intersectPoint = intersects[0].point;
                gsap.to(material.uniforms.uMouse.value, {
                    x: intersectPoint.x, y: intersectPoint.y, z: intersectPoint.z,
                    duration: 1, ease: 'power3.out'
                });
                gsap.to(atmosphereMaterial.uniforms.uMouse.value, {
                    x: intersectPoint.x, y: intersectPoint.y, z: intersectPoint.z,
                    duration: 1, ease: 'power3.out'
                });
            }
        };
        window.addEventListener('mousemove', globeInteractionHandler);

        globeClickHandler = (event: MouseEvent) => {
            mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
            raycaster.setFromCamera(mouse, camera);
            const intersects = raycaster.intersectObject(interactionSphere);
            if (intersects.length > 0) {
                material.uniforms.uPingPosition.value.copy(intersects[0].point);
                material.uniforms.uPingTime.value = 0;
            }
        };
        container.addEventListener('click', globeClickHandler);

        const clock = new THREE.Clock();
        const animate = () => {
            animationFrameId = requestAnimationFrame(animate);
            const elapsedTime = clock.getElapsedTime();
            material.uniforms.uTime.value = elapsedTime;
            material.uniforms.uPingTime.value += 0.05;

            particleGlobe.rotation.y = elapsedTime * 0.05;
            atmosphere.rotation.y = elapsedTime * 0.05;

            renderer.render(scene, camera);
        };
        animate();

        resizeHandler = () => {
            camera.aspect = container.clientWidth / container.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.clientWidth, container.clientHeight);
        };
        window.addEventListener('resize', resizeHandler);
    };
    initGlobe();

    const phoneCard = phoneCardRef.current;
    const handlePhoneTilt = (e: MouseEvent) => {
        if (!phoneCard) return;
        const { left, top, width, height } = phoneCard.getBoundingClientRect();
        const x = e.clientX - left;
        const y = e.clientY - top;
        const rotateX = gsap.utils.mapRange(0, height, -10, 10)(y);
        const rotateY = gsap.utils.mapRange(0, width, 10, -10)(x);
        gsap.to(phoneCard.querySelector('.phone-frame'), {
            rotationX: rotateX, rotationY: rotateY, transformPerspective: 1000, duration: 0.5, ease: 'power2.out',
        });
    };
    const resetPhoneTilt = () => {
        if (!phoneCard) return;
        gsap.to(phoneCard.querySelector('.phone-frame'), {
            rotationX: 0, rotationY: 0, duration: 1, ease: 'elastic.out(1, 0.3)',
        });
    };
    phoneCard?.addEventListener('mousemove', handlePhoneTilt);
    phoneCard?.addEventListener('mouseleave', resetPhoneTilt);

    const sosCard = sosCardRef.current;
    const handleSosClick = (e: MouseEvent) => {
        if (!sosCard) return;
        const ripple = document.createElement('div');
        ripple.className = 'absolute rounded-full bg-red-500/50 pointer-events-none';
        sosCard.appendChild(ripple);
        const { left, top } = sosCard.getBoundingClientRect();
        gsap.set(ripple, { left: e.clientX - left, top: e.clientY - top, width: 0, height: 0, xPercent: -50, yPercent: -50 });
        gsap.to(ripple, {
            width: sosCard.clientWidth * 2, height: sosCard.clientWidth * 2, opacity: 0, duration: 1, ease: 'power3.out', onComplete: () => ripple.remove(),
        });
    };
    sosCard?.addEventListener('click', handleSosClick);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (globeInteractionHandler) window.removeEventListener('mousemove', globeInteractionHandler);
      if (globeRef.current && globeClickHandler) globeRef.current.removeEventListener('click', globeClickHandler);
      if (resizeHandler) window.removeEventListener('resize', resizeHandler);
      phoneCard?.removeEventListener('mousemove', handlePhoneTilt);
      phoneCard?.removeEventListener('mouseleave', resetPhoneTilt);
      sosCard?.removeEventListener('click', handleSosClick);
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (renderer) renderer.dispose();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isAssembled]);

  return (
    <div ref={mainContainerRef} className="bg-[#0A0A10] text-white font-manrope min-h-screen overflow-x-hidden selection:bg-[#00BFFF] selection:text-black">
      {selectedScenario && <CommandCenter scenario={selectedScenario} onClose={() => setSelectedScenario(null)} />}
      
      {!isAssembled && <DustFormationEffect onComplete={() => setIsAssembled(true)} onConvergenceStart={revealUI} />}

      <div ref={mainContentRef} style={{ opacity: 0, visibility: 'hidden' }}>
        <div ref={cursorRef} className="fixed top-0 left-0 w-3 h-3 bg-[#00BFFF] rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 shadow-[0_0_20px_5px_#00BFFF]"></div>

        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
          <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-gradient-radial from-[#00BFFF]/30 to-transparent to-70% animate-[pulse_10s_cubic-bezier(0.4,0,0.6,1)_infinite]"></div>
          <div className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-gradient-radial from-[#23D5AB]/30 to-transparent to-70% animate-[pulse_12s_cubic-bezier(0.4,0,6,1)_infinite_0.5s]"></div>
        </div>

        <main className="relative z-10 px-6 md:px-12 lg:px-24">
          <section className="min-h-screen flex flex-col items-center justify-center text-center relative">
            <div ref={globeRef} className="absolute inset-0 z-[-1] opacity-50"></div>
            <h1 className="text-4xl md:text-6xl lg:text-8xl font-extrabold tracking-tighter">
              <div className="hero-line overflow-hidden pb-2"><span className="inline-block">Predictive Safety.</span></div>
              <div className="hero-line overflow-hidden pb-2"><span className="inline-block">Proactive Response.</span></div>
              <div className="hero-line overflow-hidden"><span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-[#00BFFF] to-[#23D5AB]">Absolute Peace of Mind.</span></div>
            </h1>
            <p className="mt-8 max-w-2xl text-lg md:text-xl text-gray-400">
              Project Suraksha leverages next-generation technology to create a proactive safety net for citizens and tourists in Uttarakhand.
            </p>
          </section>

          <section id="bento-grid" className="py-20">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div ref={phoneCardRef} className="bento-card md:col-span-2 p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 flex flex-col justify-between">
                      <div>
                          <Shield className="w-10 h-10 text-[#00BFFF] mb-4" />
                          <h3 className="text-2xl font-bold mb-2">Blockchain Verified ID</h3>
                          <p className="text-gray-400">Tamper-proof digital identities for every individual, ensuring secure and verifiable information access for authorities.</p>
                      </div>
                      <div className="mt-8 flex-grow flex items-center justify-center">
                          <PhoneMockup />
                      </div>
                  </div>
                  <div ref={aiCardRef} className="bento-card p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10">
                      <BrainCircuit className="w-10 h-10 text-[#23D5AB] mb-4" />
                      <h3 className="text-2xl font-bold mb-2">AI-Powered Detection</h3>
                      <p className="text-gray-400">Real-time monitoring and anomaly detection to identify potential threats before they escalate.</p>
                      <div className="mt-8 h-48 text-[#23D5AB]"><NeuralNet /></div>
                  </div>
                  <div ref={sosCardRef} className="bento-card p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 group cursor-pointer relative overflow-hidden">
                      <div className="flex justify-between items-start">
                          <div>
                              <BellRing className="w-10 h-10 text-red-500 mb-4 animate-pulse" />
                              <h3 className="text-2xl font-bold mb-2">Instant SOS Beacon</h3>
                              <p className="text-gray-400">One-touch emergency alerts that broadcast location and critical data to the nearest response units.</p>
                          </div>
                          <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center relative group-hover:scale-110 transition-transform">
                              <div className="w-8 h-8 rounded-full bg-red-500"></div>
                          </div>
                      </div>
                  </div>
                   <div className="bento-card md:col-span-2 p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10">
                      <h3 className="text-2xl font-bold mb-2">Command Center Simulation</h3>
                      <p className="text-gray-400">Experience the core of Project Suraksha. Select a scenario to see how our system responds to threats in real-time.</p>
                      <div className="mt-8">
                        <Select onValueChange={(value) => setSelectedScenario(value)}>
                          <SelectTrigger className="w-full bg-black/20 border-white/20 ring-offset-black focus:ring-cyan-500">
                            <SelectValue placeholder="Select a Scenario..." />
                          </SelectTrigger>
                          <SelectContent className="bg-black/80 backdrop-blur-lg border-white/20 text-white">
                            <SelectItem value="trekker">Trekker Off-Route</SelectItem>
                            <SelectItem value="biker">Biker Enters Restricted Zone</SelectItem>
                            <SelectItem value="medical">Medical SOS at Pilgrimage Site</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                  </div>
              </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default Index;