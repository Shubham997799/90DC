import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, ContactShadows, RoundedBox } from '@react-three/drei';
import { isWebGLAvailable, ThreeErrorBoundary, Static90DCLogoFallback } from './ThreeResilience';

function DumbbellMesh({ pointer }) {
  const group = useRef();
  useFrame((state) => {
    if (!group.current) return;
    const targetX = pointer.y * 0.25;
    const targetY = pointer.x * 0.45 + Math.sin(state.clock.elapsedTime * 0.4) * 0.08;
    group.current.rotation.x += (targetX - group.current.rotation.x) * 0.06;
    group.current.rotation.y += (targetY - group.current.rotation.y) * 0.06;
  });

  return (
    <Float speed={1.2} rotationIntensity={0.12} floatIntensity={0.3}>
      <group ref={group} rotation={[0.22, -0.35, 0.18]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.14, 0.14, 2.2, 32]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[-0.9, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.68, 0.68, 0.24, 36]} />
          <meshStandardMaterial color="#2563eb" metalness={0.4} roughness={0.28} />
        </mesh>
        <mesh position={[-1.16, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.54, 0.54, 0.18, 36]} />
          <meshStandardMaterial color="#06b6d4" metalness={0.45} roughness={0.25} />
        </mesh>
        <mesh position={[0.9, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.68, 0.68, 0.24, 36]} />
          <meshStandardMaterial color="#2563eb" metalness={0.4} roughness={0.28} />
        </mesh>
        <mesh position={[1.16, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.54, 0.54, 0.18, 36]} />
          <meshStandardMaterial color="#06b6d4" metalness={0.45} roughness={0.25} />
        </mesh>
      </group>
    </Float>
  );
}

function NutritionBowlMesh({ pointer }) {
  const group = useRef();
  useFrame((state) => {
    if (!group.current) return;
    const targetX = 0.35 + pointer.y * 0.2;
    const targetY = pointer.x * 0.4 + Math.sin(state.clock.elapsedTime * 0.35) * 0.06;
    group.current.rotation.x += (targetX - group.current.rotation.x) * 0.06;
    group.current.rotation.y += (targetY - group.current.rotation.y) * 0.06;
  });

  return (
    <Float speed={1.1} rotationIntensity={0.1} floatIntensity={0.26}>
      <group ref={group}>
        {/* Ceramic Plate Base & Rim */}
        <mesh position={[0, -0.25, 0]}>
          <cylinderGeometry args={[1.32, 0.96, 0.22, 48]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.18} metalness={0.08} />
        </mesh>
        <mesh position={[0, -0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.3, 0.05, 16, 48]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.25} metalness={0.15} />
        </mesh>
        {/* Greens, Protein & Whole Grains */}
        <mesh position={[-0.42, 0.05, 0.18]}>
          <sphereGeometry args={[0.36, 28, 28]} />
          <meshStandardMaterial color="#10b981" roughness={0.4} />
        </mesh>
        <mesh position={[0.36, 0.03, 0.24]}>
          <sphereGeometry args={[0.3, 28, 28]} />
          <meshStandardMaterial color="#f97316" roughness={0.38} />
        </mesh>
        <mesh position={[0.04, 0.04, -0.36]}>
          <sphereGeometry args={[0.34, 28, 28]} />
          <meshStandardMaterial color="#facc15" roughness={0.42} />
        </mesh>
        {/* Hydration Bottle */}
        <group position={[1.45, 0.2, -0.15]} rotation={[0, 0, -0.08]}>
          <mesh>
            <cylinderGeometry args={[0.26, 0.26, 1.32, 32]} />
            <meshPhysicalMaterial color="#38bdf8" opacity={0.88} transparent roughness={0.15} metalness={0.1} clearcoat={0.9} />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <cylinderGeometry args={[0.16, 0.18, 0.18, 24]} />
            <meshStandardMaterial color="#0f172a" roughness={0.35} />
          </mesh>
        </group>
      </group>
    </Float>
  );
}

function TrophyBadgeMesh({ pointer }) {
  const group = useRef();
  useFrame((state) => {
    if (!group.current) return;
    const targetX = pointer.y * 0.22;
    const targetY = pointer.x * 0.5 + Math.sin(state.clock.elapsedTime * 0.45) * 0.12;
    group.current.rotation.x += (targetX - group.current.rotation.x) * 0.06;
    group.current.rotation.y += (targetY - group.current.rotation.y) * 0.06;
  });

  return (
    <Float speed={1.2} rotationIntensity={0.14} floatIntensity={0.3}>
      <group ref={group}>
        <RoundedBox args={[1.25, 0.35, 1.25]} radius={0.08} position={[0, -0.85, 0]}>
          <meshStandardMaterial color="#0f172a" metalness={0.45} roughness={0.3} />
        </RoundedBox>
        <mesh position={[0, -0.35, 0]}>
          <cylinderGeometry args={[0.14, 0.24, 0.7, 28]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.8} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.68, 0.32, 0.85, 36]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0.4, 0]} rotation={[Math.PI / 3, 0.3, 0]}>
          <torusGeometry args={[1.05, 0.05, 20, 64]} />
          <meshStandardMaterial color="#2563eb" metalness={0.6} roughness={0.2} />
        </mesh>
      </group>
    </Float>
  );
}

export function Wellness3DCard({ variant = 'fitness', height = 270 }) {
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion || !isWebGLAvailable()) {
    return <Static90DCLogoFallback height={height} />;
  }

  return (
    <ThreeErrorBoundary height={height}>
      <div
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setPointer({
            x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
            y: -(((e.clientY - rect.top) / rect.height) * 2 - 1),
          });
        }}
        onMouseLeave={() => setPointer({ x: 0, y: 0 })}
        style={{ height, minHeight: height, width: '100%', cursor: 'grab', background: '#f8fafc' }}
        className="rounded-4 overflow-hidden position-relative border"
      >
        <Canvas shadows camera={{ position: [0, 0.35, 4.3], fov: 40 }} dpr={[1, 1.75]}>
          <ambientLight intensity={1.0} />
          <hemisphereLight args={['#ffffff', '#cbd5e1', 0.85]} />
          <directionalLight position={[4, 6, 4]} intensity={1.6} castShadow />
          <pointLight position={[-4, -2, 3]} intensity={0.8} color="#3b82f6" />
          {variant === 'fitness' && <DumbbellMesh pointer={pointer} />}
          {variant === 'nutrition' && <NutritionBowlMesh pointer={pointer} />}
          {variant === 'trophy' && <TrophyBadgeMesh pointer={pointer} />}
          <ContactShadows position={[0, -1.2, 0]} opacity={0.24} scale={5} blur={2.4} />
        </Canvas>
      </div>
    </ThreeErrorBoundary>
  );
}
