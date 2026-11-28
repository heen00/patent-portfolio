import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Instance, Instances, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { createCircuitTexture } from './circuitTexture';

const BODY = { size: 2.4, height: 0.22 };
const PINS = { perSide: 12, span: 0.8, length: 0.26, thickness: 0.025, width: 0.06, drop: 0.12 };

const BASE_TILT = 0.55; // 윗면이 카메라를 향하도록 기본 기울기 (rad)
const TILT_RANGE = 0.22; // 마우스로 더 기울어지는 최대량 (rad)
const SPIN_SPEED = 0.18; // Y축 자전 속도 (rad/s)
const DAMPING = 3; // 클수록 마우스를 빨리 따라옴

const Y_AXIS = new THREE.Vector3(0, 1, 0);

/** 사방 4변의 걸윙(gull-wing) 핀: 바깥으로 뻗는 팔 + 아래로 꺾인 발 */
function buildPins() {
  const arms = [];
  const feet = [];
  const half = BODY.size / 2;
  const y = -BODY.height * 0.15;

  for (let side = 0; side < 4; side++) {
    const angle = (side * Math.PI) / 2;
    for (let i = 0; i < PINS.perSide; i++) {
      const along = ((i + 0.5) / PINS.perSide - 0.5) * BODY.size * PINS.span;
      const arm = new THREE.Vector3(half + PINS.length / 2, y, along).applyAxisAngle(Y_AXIS, angle);
      const foot = new THREE.Vector3(half + PINS.length - PINS.thickness / 2, y - PINS.drop / 2, along).applyAxisAngle(
        Y_AXIS,
        angle,
      );
      arms.push({ position: arm.toArray(), rotation: [0, angle, 0] });
      feet.push({ position: foot.toArray(), rotation: [0, angle, 0] });
    }
  }
  return { arms, feet };
}

export default function Chip({ reducedMotion = false, textureSize = 1024, smoothness = 4 }) {
  const tiltRef = useRef();
  const spinRef = useRef();
  const glowRef = useRef();
  const pointer = useRef({ x: 0, y: 0 });
  const time = useRef(0);

  const texture = useMemo(
    () => createCircuitTexture({ size: textureSize, pinsPerSide: PINS.perSide, pinSpan: PINS.span }),
    [textureSize],
  );
  useEffect(() => () => texture.dispose(), [texture]);

  const { arms, feet } = useMemo(buildPins, []);

  // 캔버스 위에 글자가 겹쳐 있으므로 window 기준으로 마우스를 추적
  useEffect(() => {
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1); // 탭 복귀 등으로 delta가 튀는 것 방지
    time.current += dt;

    if (!reducedMotion) spinRef.current.rotation.y += dt * SPIN_SPEED;

    // 목표 각도로 지수 감쇠 보간 → 마우스를 부드럽게 따라옴 (모션 최소화면 고정)
    const { x, y } = reducedMotion ? { x: 0, y: 0 } : pointer.current;
    const g = tiltRef.current;
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, BASE_TILT + y * TILT_RANGE, DAMPING, dt);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, -x * TILT_RANGE, DAMPING, dt);

    // 회로가 숨 쉬듯 은은하게 밝아졌다 어두워짐
    glowRef.current.opacity = reducedMotion ? 0.8 : 0.72 + Math.sin(time.current * 1.6) * 0.22;
  });

  return (
    <group ref={tiltRef} rotation={[BASE_TILT, 0, 0]}>
      <group ref={spinRef}>
        {/* 본체 */}
        <RoundedBox args={[BODY.size, BODY.height, BODY.size]} radius={0.03} smoothness={smoothness}>
          <meshPhysicalMaterial
            color="#0a0c14"
            roughness={0.42}
            metalness={0.25}
            clearcoat={1}
            clearcoatRoughness={0.28}
          />
        </RoundedBox>

        {/* 윗면 발광 회로 */}
        <mesh position={[0, BODY.height / 2 + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[BODY.size - 0.02, BODY.size - 0.02]} />
          <meshBasicMaterial
            ref={glowRef}
            map={texture}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>

        {/* 금속 핀 (인스턴싱으로 한 번에 그림) */}
        <Instances limit={arms.length + feet.length}>
          <boxGeometry />
          <meshStandardMaterial color="#c8ccd6" metalness={1} roughness={0.28} />
          {arms.map((p, i) => (
            <Instance key={`arm-${i}`} {...p} scale={[PINS.length, PINS.thickness, PINS.width]} />
          ))}
          {feet.map((p, i) => (
            <Instance key={`foot-${i}`} {...p} scale={[PINS.thickness, PINS.drop, PINS.width]} />
          ))}
        </Instances>
      </group>
    </group>
  );
}
