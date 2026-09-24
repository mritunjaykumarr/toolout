"use client";

// WebGL hero backdrop: a distorted, floating brand orb wrapped in a slow
// wireframe shell, lit with tri-colour point lights and dusted with sparkles.
// Rendered client-only (dynamic import, ssr:false), DPR-clamped, and frozen
// via IntersectionObserver + tab-visibility so it never burns battery off-screen.

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Sparkles } from "@react-three/drei";
import { useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";

function Orb() {
  const solid = useRef<THREE.Mesh>(null);
  const shell = useRef<THREE.Mesh>(null);
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (solid.current) {
      solid.current.rotation.y += delta * 0.14;
      solid.current.rotation.z = Math.sin(t * 0.3) * 0.14;
    }
    if (shell.current) {
      shell.current.rotation.y -= delta * 0.08;
      shell.current.rotation.x += delta * 0.05;
    }
  });
  return (
    <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1.15}>
      <mesh ref={solid}>
        <icosahedronGeometry args={[1.25, 20]} />
        <MeshDistortMaterial
          color="#6f5cf6"
          emissive="#241a63"
          emissiveIntensity={0.55}
          roughness={0.12}
          metalness={0.9}
          distort={0.38}
          speed={1.8}
        />
      </mesh>
      <mesh ref={shell} scale={1.72}>
        <icosahedronGeometry args={[1.25, 2]} />
        <meshBasicMaterial color="#a99bff" wireframe transparent opacity={0.14} />
      </mesh>
    </Float>
  );
}

function Rig({ children }: { children: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const target = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      target.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      target.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  useFrame(() => {
    if (!group.current) return;
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, target.current.x * 0.5, 0.05);
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -target.current.y * 0.35, 0.05);
  });
  return <group ref={group}>{children}</group>;
}

export default function HeroScene() {
  const wrap = useRef<HTMLDivElement>(null);
  const [sparkles, setSparkles] = useState(72);
  const [active, setActive] = useState(true);

  useEffect(() => {
    setSparkles(window.innerWidth < 640 ? 34 : 84);
  }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { threshold: 0.01 });
    io.observe(el);
    const onVisibility = () => setActive(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div className="hero-canvas" ref={wrap} aria-hidden="true">
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={[1, 1.6]}
        camera={{ position: [0, 0, 4.4], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[3, 5, 4]} intensity={2.4} color="#c7ccff" />
        <pointLight position={[-4, -3, 2]} intensity={40} color="#ff6bd6" />
        <pointLight position={[4, 2, -3]} intensity={30} color="#54e6ff" />
        <Rig>
          <Orb />
        </Rig>
        <Sparkles count={sparkles} scale={[9, 7, 5]} size={2.4} speed={0.3} color="#c3b6ff" opacity={0.7} />
      </Canvas>
    </div>
  );
}
