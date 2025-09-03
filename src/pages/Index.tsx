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

        const globeRadius = 2.8;

        const vertexShader = `
          uniform float uTime;
          uniform vec3 uMouse;
          uniform float uSupernovaTime;
          uniform vec3 uSupernovaPosition;
          uniform float uGenesis; // 0 = chaos, 1 = order

          attribute float aScale;
          attribute vec3 aVelocity;
          varying float vLuminosity;

          // Curl Noise for cosmic fluid dynamics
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
          vec3 snoiseVec3(vec3 x){ return vec3(snoise(vec3(x)), snoise(vec3(x.y - 19.1, x.z + 33.4, x.x + 47.2)), snoise(vec3(x.z + 74.2, x.x - 124.5, x.y + 99.4))); }
          vec3 curlNoise(vec3 p){
            const float e = .1;
            vec3 dx = vec3(e, 0.0, 0.0); vec3 dy = vec3(0.0, e, 0.0); vec3 dz = vec3(0.0, 0.0, e);
            vec3 p_x0 = snoiseVec3(p - dx); vec3 p_x1 = snoiseVec3(p + dx);
            vec3 p_y0 = snoiseVec3(p - dy); vec3 p_y1 = snoiseVec3(p + dy);
            vec3 p_z0 = snoiseVec3(p - dz); vec3 p_z1 = snoiseVec3(p + dz);
            float x = p_y1.z - p_y0.z - p_z1.y + p_z0.y;
            float y = p_z1.x - p_z0.x - p_x1.z + p_x0.z;
            float z = p_x1.y - p_x0.y - p_y1.x + p_y0.x;
            return normalize(vec3(x, y, z));
          }

          void main() {
            vec3 pos = position;
            vec3 velocity = aVelocity;
            
            // Genesis Engine: Gravitational Pull from the cursor singularity
            float mouseDist = distance(pos, uMouse);
            float gravity = pow(1.0 / (mouseDist + 0.1), 2.0) * 0.1 * uGenesis;
            velocity += normalize(uMouse - pos) * gravity;
            
            // Impart rotational velocity for the vortex effect
            vec3 tangent = cross(normalize(uMouse - pos), normalize(uMouse));
            velocity += tangent * gravity * 0.5;

            // Cosmic fluid dynamics
            vec3 curl = curlNoise(pos * 0.1 + uTime * 0.05);
            velocity += curl * 0.002 * uGenesis;

            // Supernova Event: Explosive force
            float supernovaDist = distance(pos, uSupernovaPosition);
            float supernovaFalloff = 1.0 - smoothstep(0.0, 1.5, uSupernovaTime);
            float supernovaStrength = uSupernovaTime * (1.0 - uSupernovaTime);
            velocity += normalize(pos - uSupernovaPosition) * supernovaStrength * 0.5 * supernovaFalloff;

            // Apply velocity and dampen
            pos += velocity;
            velocity *= 0.94;

            // Re-project to sphere for ordered state, or let them drift in chaos
            vec3 orderedPos = normalize(pos) * globeRadius;
            pos = mix(pos, orderedPos, uGenesis);

            vLuminosity = length(velocity) * 10.0 + (1.0 - uGenesis) * 0.1;

            vec4 modelPosition = modelMatrix * vec4(pos, 1.0);
            vec4 viewPosition = viewMatrix * modelPosition;
            gl_Position = projectionMatrix * viewPosition;
            gl_PointSize = aScale * (2.0 + vLuminosity * 5.0) * (1.0 / -viewPosition.z);
          }
        `;

        const fragmentShader = `
          varying float vLuminosity;
          void main() {
            float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
            float strength = 1.0 - (distanceToCenter * 2.0);
            
            vec3 deepSpace = vec3(0.1, 0.0, 0.2);
            vec3 nebula = vec3(0.3, 0.2, 0.8);
            vec3 star = vec3(0.9, 0.9, 1.0);
            
            vec3 color = mix(deepSpace, nebula, vLuminosity);
            color = mix(color, star, vLuminosity * 0.5);
            
            gl_FragColor = vec4(color, strength);
          }
        `;

        const particleCount = 40000;
        const positions = new Float32Array(particleCount * 3);
        const velocities = new Float32Array(particleCount * 3);
        const scales = new Float32Array(particleCount);
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 15;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 15;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 15;
            scales[i] = Math.random() * 0.5 + 0.5;
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('aVelocity', new THREE.BufferAttribute(velocities, 3));
        geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));

        const material = new THREE.ShaderMaterial({
            vertexShader, fragmentShader,
            uniforms: {
                uTime: { value: 0 },
                uMouse: { value: new THREE.Vector3(0, 0, 100) },
                uSupernovaTime: { value: 100 },
                uSupernovaPosition: { value: new THREE.Vector3() },
                uGenesis: { value: 0.0 }
            },
            blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
        });

        const particleSystem = new THREE.Points(geometry, material);
        scene.add(particleSystem);
        
        gsap.to(material.uniforms.uGenesis, { value: 1.0, duration: 10, ease: 'power2.inOut', delay: 2 });

        const raycaster = new THREE.Raycaster();
        const mouse = new THREE.Vector2();
        const interactionSphere = new THREE.Mesh(new THREE.SphereGeometry(globeRadius, 32, 32));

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
            }
        };
        window.addEventListener('mousemove', globeInteractionHandler);

        globeClickHandler = (event: MouseEvent) => {
            mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
            raycaster.setFromCamera(mouse, camera);
            const intersects = raycaster.intersectObject(interactionSphere);
            if (intersects.length > 0) {
                material.uniforms.uSupernovaPosition.value.copy(intersects[0].point);
                gsap.fromTo(material.uniforms.uSupernovaTime, { value: 0 }, { value: 1, duration: 2, ease: 'power3.out' });
            }
        };
        container.addEventListener('click', globeClickHandler);

        const clock = new THREE.Clock();
        const animate = () => {
            animationFrameId = requestAnimationFrame(animate);
            const elapsedTime = clock.getElapsedTime();
            material.uniforms.uTime.value = elapsedTime;
            
            const positions = particleSystem.geometry.attributes.position.array as Float32Array;
            const velocities = particleSystem.geometry.attributes.aVelocity.array as Float32Array;
            for (let i = 0; i < particleCount; i++) {
                const i3 = i * 3;
                positions[i3] += velocities[i3];
                positions[i3+1] += velocities[i3+1];
                positions[i3+2] += velocities[i3+2];
            }
            particleSystem.geometry.attributes.position.needsUpdate = true;

            particleSystem.rotation.y = elapsedTime * 0.02;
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
            <div ref={globeRef} className="absolute inset-0 z-[-1] opacity-75"></div>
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