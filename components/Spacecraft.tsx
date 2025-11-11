"use client";

import * as THREE from "three";
import { forwardRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";

export type SpacecraftProps = {
  color?: string;
  engineColor?: string;
  variant?: "target" | "chaser";
};

export const Spacecraft = forwardRef<THREE.Group, SpacecraftProps>(function Spacecraft(
  { color = "#7bb9ff", engineColor = "#77ddff", variant = "target" },
  ref
) {
  const geom = useMemo(() => {
    const group = new THREE.Group();
    return group;
  }, []);

  const bodyGeometry = useMemo(() => new THREE.CapsuleGeometry(0.35, 1.2, 8, 16), []);
  const noseGeometry = useMemo(() => new THREE.ConeGeometry(0.35, 0.7, 24), []);
  const finGeometry = useMemo(() => new THREE.BoxGeometry(0.06, 0.5, 0.8), []);
  const engineGeometry = useMemo(() => new THREE.CylinderGeometry(0.18, 0.28, 0.4, 16), []);

  const bodyMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color, metalness: 0.6, roughness: 0.35, envMapIntensity: 1.0 }), [color]);
  const accentMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: new THREE.Color(color).offsetHSL(0, 0.1, -0.2), metalness: 0.8, roughness: 0.25 }), [color]);
  const engineMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: engineColor, emissive: engineColor, emissiveIntensity: 2.2, metalness: 0.2, roughness: 0.8 }), [engineColor]);

  const spriteMap = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 128; canvas.height = 128;
    const ctx = canvas.getContext("2d")!;
    const grad = ctx.createRadialGradient(64,64,4,64,64,60);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.2, "rgba(255,230,200,0.9)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad; ctx.fillRect(0,0,128,128);
    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  }, []);

  const spriteMaterial = useMemo(() => new THREE.SpriteMaterial({ map: spriteMap, color: engineColor, depthWrite: false, transparent: true, opacity: 0.8 }), [spriteMap, engineColor]);

  useFrame((_s, dt) => {
    // Subtle engine flicker
    const t = performance.now() * 0.001;
    const pulse = 1 + Math.sin(t * 20 + (variant === "chaser" ? 1.2 : 0)) * 0.06 + Math.sin(t * 6.3) * 0.04;
    spriteMaterial.sizeAttenuation = true;
    spriteMaterial.opacity = 0.65 + (variant === "chaser" ? 0.2 : 0.1) + (pulse - 1) * 0.3;
  });

  return (
    <group ref={ref as any}>
      {/* Body */}
      <mesh geometry={bodyGeometry} material={bodyMaterial} position={[0, 0, 0]} castShadow receiveShadow />
      {/* Nose */}
      <mesh geometry={noseGeometry} material={accentMaterial} position={[0, 0, 1.1]} rotation={[Math.PI, 0, 0]} />
      {/* Fins */}
      <mesh geometry={finGeometry} material={accentMaterial} position={[0.38, 0, -0.2]} rotation={[0, 0, 0.2]} />
      <mesh geometry={finGeometry} material={accentMaterial} position={[-0.38, 0, -0.2]} rotation={[0, 0, -0.2]} />
      <mesh geometry={finGeometry} material={accentMaterial} position={[0, 0.38, -0.2]} rotation={[0, 0, -0.2]} />
      <mesh geometry={finGeometry} material={accentMaterial} position={[0, -0.38, -0.2]} rotation={[0, 0, 0.2]} />
      {/* Engine */}
      <mesh geometry={engineGeometry} material={engineMaterial} position={[0, 0, -0.9]} />
      {/* Plume */}
      <sprite material={spriteMaterial} position={[0, 0, -1.2]} scale={[0.8, 0.8, 0.8]} />
    </group>
  );
});
