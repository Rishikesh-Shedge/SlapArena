import { useEffect, useRef } from 'react';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils, Vector3 } from 'three';
import type { PerspectiveCamera as ThreePerspectiveCamera } from 'three';

interface StadiumCameraProps {
  isInMatch: boolean;
  trackTarget?: [number, number, number] | null;
  zoomAmount?: number;
  shakeIntensity?: number;
}

const HANDHELD_FREQ_HZ = 0.3;
const HANDHELD_AMP_M = 0.008;

/**
 * Dual-mode camera:
 * - Before match: 360-degree OrbitControls with slow idle auto-rotate and clamped pitch/zoom.
 * - During match: wide framing of both fighters + crowd, subtle 0.3 Hz handheld drift,
 *   and cinematic tracking during slaps.
 */
export function StadiumCamera({
  isInMatch,
  trackTarget = null,
  zoomAmount = 0,
  shakeIntensity = 0,
}: StadiumCameraProps) {
  const cameraRef = useRef<ThreePerspectiveCamera>(null);
  const { width, height } = useThree((s) => s.size);
  const lookVecRef = useRef(new Vector3(0, 2.3, 0));

  const aspect = width / Math.max(1, height);
  const halfWidth = Math.tan(MathUtils.degToRad(34));
  const fov = MathUtils.radToDeg(
    2 * Math.atan(halfWidth / Math.min(aspect, 1.9)),
  );

  useEffect(() => {
    if (isInMatch && cameraRef.current) {
      cameraRef.current.position.set(0, 4.4, 11.8);
      cameraRef.current.lookAt(0, 2.3, 0);
      cameraRef.current.updateProjectionMatrix();
    }
  }, [isInMatch, fov]);

  useFrame(({ clock }, delta) => {
    if (!isInMatch || !cameraRef.current) return;
    const cam = cameraRef.current;
    const t = clock.getElapsedTime();

    const targetX = trackTarget ? trackTarget[0] * 0.65 : 0;
    const targetY = trackTarget ? Math.max(4.4, trackTarget[1] + 1.4) : 4.4;
    const targetZ = 11.8 - zoomAmount * 2.4;

    // Subtle 0.3 Hz handheld drift (a few millimetres) so the shot feels filmed.
    const w = t * Math.PI * 2 * HANDHELD_FREQ_HZ;
    const driftX = Math.sin(w) * HANDHELD_AMP_M + Math.sin(w * 1.7 + 1.1) * (HANDHELD_AMP_M * 0.5);
    const driftY = Math.cos(w * 0.9 + 0.4) * HANDHELD_AMP_M;

    const shakeX =
      shakeIntensity > 0 ? Math.sin(t * 55) * shakeIntensity : 0;
    const shakeY =
      shakeIntensity > 0 ? Math.cos(t * 48) * shakeIntensity : 0;

    const lerpFactor = Math.min(1, delta * 5.5);
    cam.position.x = MathUtils.lerp(cam.position.x, targetX + driftX + shakeX, lerpFactor);
    cam.position.y = MathUtils.lerp(cam.position.y, targetY + driftY + shakeY, lerpFactor);
    cam.position.z = MathUtils.lerp(cam.position.z, targetZ, lerpFactor);

    const lookX = trackTarget ? trackTarget[0] * 0.75 : 0;
    const lookY = trackTarget ? Math.max(2.3, trackTarget[1]) : 2.3;
    const lookZ = trackTarget ? trackTarget[2] : 0;
    lookVecRef.current.set(
      MathUtils.lerp(lookVecRef.current.x, lookX, lerpFactor),
      MathUtils.lerp(lookVecRef.current.y, lookY, lerpFactor),
      MathUtils.lerp(lookVecRef.current.z, lookZ, lerpFactor),
    );
    cam.lookAt(lookVecRef.current);
  });

  return (
    <>
      <PerspectiveCamera
        ref={cameraRef}
        makeDefault
        position={[0, 4.8, 12.2]}
        fov={fov}
        near={0.1}
        far={160}
      />
      {!isInMatch && (
        <OrbitControls
          makeDefault
          target={[0, 2.2, 0]}
          enableDamping
          dampingFactor={0.06}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.55}
          minDistance={6.5}
          maxDistance={17.5}
          minPolarAngle={0.28}
          maxPolarAngle={Math.PI / 2 - 0.08}
        />
      )}
    </>
  );
}
