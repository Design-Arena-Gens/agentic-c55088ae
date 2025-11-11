"use client";

import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RefObject, useMemo } from "react";

export function CameraRig({ targetRef, chaserRef, progressRef }: {
  targetRef: RefObject<THREE.Group>;
  chaserRef: RefObject<THREE.Group>;
  progressRef: RefObject<number>;
}) {
  const cameraState = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), up: new THREE.Vector3(0,1,0) }), []);
  const tmp = useMemo(() => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3() }), []);

  useFrame(({ camera }, dt) => {
    const t = progressRef.current ?? 0;

    const target = targetRef.current;
    const chaser = chaserRef.current;

    if (!target || !chaser) return;

    // Keyframed camera offsets for cinematic shots across time
    // 0.0 - 0.35: behind the chaser
    // 0.35 - 0.7: lateral tracking of the target
    // 0.7 - 1.0: close pursuit ride-along

    const ease = (x: number) => x * x * (3 - 2 * x);
    const lerp = THREE.MathUtils.lerp;

    if (t < 0.35) {
      // Behind chaser, slightly above
      cameraState.look.copy(target.position);
      tmp.a.copy(chaser.position);
      tmp.b.set(0, 1.6, -4.8);
      const k = ease(t / 0.35);
      cameraState.pos.copy(tmp.a).add(new THREE.Vector3(
        lerp(-0.6, 0.4, k),
        lerp(1.2, 1.8, k),
        lerp(-6.8, -4.0, k)
      ));
    } else if (t < 0.7) {
      // Side tracking, orbiting the midpoint
      const k = ease((t - 0.35) / 0.35);
      tmp.a.copy(target.position);
      tmp.b.copy(chaser.position);
      cameraState.look.lerp(tmp.a, 0.9).add(tmp.b.clone().multiplyScalar(0.1));
      const mid = tmp.a.clone().multiplyScalar(0.6).add(tmp.b.clone().multiplyScalar(0.4));
      const radius = 5.5;
      const angle = lerp(-Math.PI * 0.4, Math.PI * 0.6, k);
      cameraState.pos.set(
        mid.x + Math.cos(angle) * radius,
        mid.y + 1.4 + Math.sin(angle * 1.2) * 1.0,
        mid.z + Math.sin(angle) * radius
      );
    } else {
      // Ride along close to chaser, looking past it to target
      const k = ease((t - 0.7) / 0.3);
      cameraState.look.copy(target.position);
      tmp.a.copy(chaser.position);
      cameraState.pos.copy(tmp.a).add(new THREE.Vector3(
        lerp(-0.8, -0.2, k),
        lerp(0.9, 0.6, k),
        lerp(-2.8, -1.6, k)
      ));
    }

    camera.position.lerp(cameraState.pos, 0.12);
    camera.up.copy(cameraState.up);
    camera.lookAt(cameraState.look);
  });

  return null;
}
