"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Stars, Float, PerspectiveCamera } from "@react-three/drei";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import { Spacecraft } from "@/components/Spacecraft";
import { CameraRig } from "@/components/camera/CameraRig";
import { getTargetCurve, getChaserCurve } from "@/lib/curves";
import { EffectComposer, Bloom, Vignette, Noise } from "@react-three/postprocessing";

const SCENE_DURATION = 20; // seconds

function Scene() {
  const startTime = useRef<number>(0);
  const elapsed = useRef<number>(0);
  const targetCurve = useMemo(() => getTargetCurve(), []);
  const chaserCurve = useMemo(() => getChaserCurve(), []);

  const targetRef = useRef<THREE.Group>(null);
  const chaserRef = useRef<THREE.Group>(null);

  const tmp = useMemo(() => ({ pos: new THREE.Vector3(), tan: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), quat: new THREE.Quaternion() }), []);

  useFrame(({ clock }) => {
    if (startTime.current === 0) startTime.current = clock.getElapsedTime();
    const t = Math.min((clock.getElapsedTime() - startTime.current) / SCENE_DURATION, 1);
    elapsed.current = t;

    const leadT = t; // target progress
    const trailT = Math.max(0, t - 0.04); // chaser slightly behind

    // Target ship movement and orientation
    if (targetRef.current) {
      targetCurve.getPointAt(leadT, tmp.pos);
      targetCurve.getTangentAt(leadT, tmp.tan);
      targetRef.current.position.copy(tmp.pos);
      tmp.quat.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tmp.tan.clone().normalize());
      targetRef.current.quaternion.slerp(tmp.quat, 0.9);
      // slight banking based on curve curvature
      const bank = THREE.MathUtils.clamp(tmp.tan.x * 1.6 + tmp.tan.y * 0.8, -0.8, 0.8);
      targetRef.current.rotateZ(-bank * 0.02);
    }

    // Chaser ship movement and orientation
    if (chaserRef.current) {
      chaserCurve.getPointAt(trailT, tmp.pos);
      chaserCurve.getTangentAt(trailT, tmp.tan);
      chaserRef.current.position.copy(tmp.pos);
      tmp.quat.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tmp.tan.clone().normalize());
      chaserRef.current.quaternion.slerp(tmp.quat, 0.9);
      const bank = THREE.MathUtils.clamp(tmp.tan.x * 1.8 + tmp.tan.y * 0.9, -0.9, 0.9);
      chaserRef.current.rotateZ(-bank * 0.025);
    }

    const label = document.getElementById("timer");
    if (label) label.textContent = `${(t * SCENE_DURATION).toFixed(1).padStart(4, "0")} / ${SCENE_DURATION.toFixed(1)}s`;
  });

  return (
    <>
      <color attach="background" args={["#030712"]} />
      <fog attach="fog" args={["#030712", 40, 240]} />

      <ambientLight intensity={0.3} />
      <directionalLight position={[60, 40, 80]} intensity={0.5} color={0x8ec5ff} />
      <directionalLight position={[-80, -10, -60]} intensity={0.35} color={0xffa86b} />

      <group>
        <Float speed={0.2} floatIntensity={0.6} rotationIntensity={0.2}>
          <Stars radius={220} depth={80} count={12000} factor={2.4} saturation={0} fade speed={0.8} />
        </Float>
        <Environment preset="night" background={false} />
      </group>

      {/* Curves debug (hidden) */}
      {/* <line>
        <bufferGeometry attach="geometry" setFromPoints={targetCurve.getPoints(200)} />
        <lineBasicMaterial color="cyan" />
      </line> */}

      <group>
        <Spacecraft ref={targetRef} variant="target" color="#6bd4ff" engineColor="#7be2ff" />
        <Spacecraft ref={chaserRef} variant="chaser" color="#ff6b6b" engineColor="#ffd37b" />
      </group>

      <CameraRig targetRef={targetRef} chaserRef={chaserRef} progressRef={elapsed} />

      <EffectComposer disableNormalPass>
        <Bloom intensity={1.2} luminanceThreshold={0.15} luminanceSmoothing={0.2} mipmapBlur radius={0.7} />
        <Vignette eskil={false} offset={0.2} darkness={0.9} />
        <Noise opacity={0.025} />
      </EffectComposer>
    </>
  );
}

export function Experience() {
  return (
    <Canvas dpr={[1, 2]} gl={{ antialias: true }}>
      <Suspense fallback={null}>
        <PerspectiveCamera makeDefault fov={55} near={0.1} far={1000} />
        <Scene />
      </Suspense>
    </Canvas>
  );
}
