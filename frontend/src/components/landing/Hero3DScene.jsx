import React, { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { isWebGLAvailable, ThreeErrorBoundary, Static90DCLogoFallback } from './ThreeResilience';

const MILESTONE_DAYS = [1, 7, 15, 30, 45, 90];

function Transformation90Sculpture({ pointer, scrollProgress = 0, reducedMotion = false }) {
  const groupRef = useRef();
  const coreRef = useRef();

  const segments = useMemo(() => {
    const items = [];
    const radius = 1.85;
    for (let i = 0; i < 60; i++) {
      const ratio = i / 60;
      const angle = ratio * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      const dayNum = Math.round(ratio * 90) + 1;
      const isMilestone = MILESTONE_DAYS.some((m) => Math.abs(dayNum - m) <= 1);
      items.push({ pos: [x, y, 0], rot: [0, 0, angle], ratio, isMilestone });
    }
    return items;
  }, []);

  const activeThreshold = Math.min(1, 0.28 + scrollProgress * 1.4);

  useFrame((state) => {
    if (!groupRef.current || reducedMotion) return;
    const t = state.clock.elapsedTime;
    const targetX = 0.16 + pointer.y * 0.22 + scrollProgress * 0.24;
    const targetY = -0.18 + pointer.x * 0.38 + Math.sin(t * 0.4) * 0.08;
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, 0.06);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetY, 0.06);
    if (coreRef.current) {
      coreRef.current.rotation.y = THREE.MathUtils.lerp(coreRef.current.rotation.y, pointer.x * 0.5 + t * 0.15, 0.05);
    }
  });

  return (
    <Float speed={reducedMotion ? 0 : 1.0} rotationIntensity={0.06} floatIntensity={0.2}>
      <group ref={groupRef}>
        {/* 90-Day Progressive Milestone Arc */}
        {segments.map((seg, idx) => {
          const lit = seg.ratio <= activeThreshold;
          return (
            <mesh key={idx} position={seg.pos} rotation={seg.rot}>
              <boxGeometry args={seg.isMilestone ? [0.22, 0.08, 0.22] : [0.11, 0.045, 0.12]} />
              <meshStandardMaterial
                color={seg.isMilestone ? '#06b6d4' : lit ? '#2563eb' : '#cbd5e1'}
                emissive={seg.isMilestone ? '#0891b2' : lit ? '#1d4ed8' : '#000000'}
                emissiveIntensity={seg.isMilestone ? 0.35 : lit ? 0.2 : 0}
                metalness={0.45}
                roughness={0.22}
              />
            </mesh>
          );
        })}

        {/* Inner Discipline Ring */}
        <mesh rotation={[Math.PI / 2.5, 0.2, 0]}>
          <torusGeometry args={[1.32, 0.032, 20, 80]} />
          <meshStandardMaterial color="#4f46e5" metalness={0.55} roughness={0.2} />
        </mesh>

        {/* Central Faceted Transformation Core */}
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[0.78, 0]} />
          <meshPhysicalMaterial
            color="#2563eb"
            metalness={0.25}
            roughness={0.12}
            clearcoat={0.95}
            clearcoatRoughness={0.08}
          />
        </mesh>

        {/* Subtle Cyan Wireframe Halo */}
        <mesh scale={1.08}>
          <icosahedronGeometry args={[0.78, 0]} />
          <meshBasicMaterial color="#06b6d4" wireframe transparent opacity={0.32} />
        </mesh>
      </group>
    </Float>
  );
}

export default function Hero3DScene({ scrollProgress = 0, height = 340 }) {
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const webglOk = isWebGLAvailable();
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!webglOk) {
    return <Static90DCLogoFallback height={height} />;
  }

  return (
    <ThreeErrorBoundary height={height}>
      <div
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setPointer({
            x: ((e.clientX - r.left) / r.width) * 2 - 1,
            y: -(((e.clientY - r.top) / r.height) * 2 - 1),
          });
        }}
        onMouseLeave={() => setPointer({ x: 0, y: 0 })}
        style={{
          width: '100%',
          height,
          minHeight: 240,
          position: 'relative',
          cursor: 'grab',
          background: 'linear-gradient(145deg, #eff6ff 0%, #f5f3ff 55%, #ecfeff 100%)',
        }}
        className="rounded-4 overflow-hidden border"
        aria-label="Interactive 3D 90-Day Transformation Sculpture"
      >
        <Canvas
          camera={{ position: [0, 0.1, 5.2], fov: 40 }}
          dpr={[1, 1.75]}
          gl={{ antialias: true, powerPreference: 'high-performance', alpha: true }}
        >
          <ambientLight intensity={1.05} />
          <hemisphereLight args={['#ffffff', '#cbd5e1', 0.9]} />
          <directionalLight position={[5, 6, 5]} intensity={1.9} color="#ffffff" />
          <pointLight position={[-4, -2, 4]} intensity={1.2} color="#4f46e5" />
          <pointLight position={[4, 2, 3]} intensity={1.1} color="#06b6d4" />
          <Transformation90Sculpture pointer={pointer} scrollProgress={scrollProgress} reducedMotion={reducedMotion} />
          <ContactShadows position={[0, -1.75, 0]} opacity={0.22} scale={6} blur={2.4} />
        </Canvas>
      </div>
    </ThreeErrorBoundary>
  );
}
