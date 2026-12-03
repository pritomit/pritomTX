'use client';

import React, { Suspense, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Float, OrbitControls, Environment, MeshDistortMaterial } from '@react-three/drei';
import { useReducedMotion } from 'framer-motion';

function FloatingGeometries({ isReducedMotion }: { isReducedMotion: boolean }) {
  const motionScale = isReducedMotion ? 0 : 1;

  return (
    <group>
      {/* Central Distorted Icosahedron */}
      <Float
        speed={motionScale * 2.2}
        rotationIntensity={motionScale * 1.2}
        floatIntensity={motionScale * 1.5}
        floatingRange={[-0.15, 0.15]}
      >
        <mesh position={[0, 0.1, 0]}>
          <icosahedronGeometry args={[1.1, 24]} />
          <MeshDistortMaterial
            color="#8B5CF6"
            attach="material"
            distort={isReducedMotion ? 0 : 0.38}
            speed={motionScale * 2}
            roughness={0.12}
            metalness={0.88}
            clearcoat={1}
            clearcoatRoughness={0.1}
          />
        </mesh>
      </Float>

      {/* Orbiting Glass Torus */}
      <Float
        speed={motionScale * 1.8}
        rotationIntensity={motionScale * 1.4}
        floatIntensity={motionScale * 1.2}
      >
        <mesh position={[-1.7, 0.5, -0.8]} rotation={[0.4, 0.8, 0.2]}>
          <torusGeometry args={[0.75, 0.22, 32, 100]} />
          <meshPhysicalMaterial
            color="#06B6D4"
            roughness={0.15}
            metalness={0.7}
            transmission={0.6}
            ior={1.45}
            reflectivity={0.9}
          />
        </mesh>
      </Float>

      {/* Floating Monolith Cube */}
      <Float
        speed={motionScale * 2.5}
        rotationIntensity={motionScale * 1.0}
        floatIntensity={motionScale * 1.4}
      >
        <mesh position={[1.8, -0.4, 0.6]} rotation={[0.8, 0.3, 0.5]}>
          <boxGeometry args={[0.9, 0.9, 0.9]} />
          <meshStandardMaterial
            color="#EC4899"
            roughness={0.2}
            metalness={0.85}
          />
        </mesh>
      </Float>
    </group>
  );
}

function WebGLFallback() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-[20px] border border-white/10 bg-white/[0.02] p-8 text-center backdrop-blur-md">
      <div className="mb-3 h-16 w-16 rounded-full bg-gradient-to-tr from-violet-500 to-cyan-400 opacity-80 blur-sm" />
      <h3 className="font-black text-white text-lg tracking-wider">Interactive 3D Preview</h3>
      <p className="mt-2 max-w-sm text-sm text-gray-400">
        WebGL is unsupported or hardware-acceleration is limited on this browser. Experience optimized in standard 2D view.
      </p>
    </div>
  );
}

export default function ProductShowcase() {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [hasWebGL, setHasWebGL] = useState<boolean>(true);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setHasWebGL(false);
      }
    } catch {
      setHasWebGL(false);
    }
  }, []);

  if (!mounted) {
    return (
      <div className="flex h-[360px] md:h-[460px] w-full items-center justify-center rounded-[20px] border border-white/10 bg-white/[0.02]">
        <div className="flex items-center gap-3 text-cyan-400 text-sm font-medium">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
          <span>Initializing 3D runtime...</span>
        </div>
      </div>
    );
  }

  if (!hasWebGL) {
    return (
      <div className="h-[360px] md:h-[460px] w-full">
        <WebGLFallback />
      </div>
    );
  }

  return (
    <div className="relative h-[360px] md:h-[460px] w-full overflow-hidden rounded-[20px] border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent backdrop-blur-md shadow-2xl">
      {/* Background Ambience Glow */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="h-64 w-64 rounded-full bg-violet-600/20 blur-[80px]" />
        <div className="h-56 w-56 rounded-full bg-cyan-500/20 blur-[80px]" />
      </div>

      <div className="pointer-events-none absolute top-4 left-4 z-10 flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-cyan-300 backdrop-blur-md">
        <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
        Interactive R3F 3D Core
      </div>

      <div className="pointer-events-none absolute bottom-4 right-4 z-10 text-[10px] tracking-widest uppercase text-white/40">
        Drag to Rotate • Scroll to Zoom
      </div>

      <Suspense
        fallback={
          <div className="flex h-full w-full items-center justify-center">
            <div className="flex items-center gap-3 text-violet-400 text-sm font-medium">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
              <span>Loading 3D experience...</span>
            </div>
          </div>
        }
      >
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 5], fov: 48 }}
          gl={{ antialias: true, alpha: true }}
          className="cursor-grab active:cursor-grabbing"
        >
          <ambientLight intensity={0.7} />
          <directionalLight position={[10, 10, 5]} intensity={1.5} color="#ffffff" />
          <pointLight position={[-10, -10, -5]} intensity={1} color="#06B6D4" />
          <pointLight position={[5, -5, 5]} intensity={1} color="#8B5CF6" />

          <FloatingGeometries isReducedMotion={shouldReduceMotion} />

          <Environment preset="city" />
          <OrbitControls
            enableZoom={true}
            enablePan={false}
            autoRotate={!shouldReduceMotion}
            autoRotateSpeed={1.4}
            minDistance={3.5}
            maxDistance={7.5}
          />
        </Canvas>
      </Suspense>
    </div>
  );
}
