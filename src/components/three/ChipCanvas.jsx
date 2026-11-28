import { useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float, Lightformer, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { getQuality } from '../../lib/device';
import { heroScroll } from '../../lib/heroScroll';
import Chip from './Chip';
import Particles from './Particles';
import './ChipCanvas.css';

const { damp, lerp } = THREE.MathUtils;

// 스크롤 진행도 1일 때의 상태
const SCROLLED = {
  scale: 0.5, // 원래 크기 대비
  x: 0.28, // 화면 너비 대비 오른쪽 이동량
  y: 0.15,
  camYaw: 0.08, // rad
  camRoll: -0.12, // rad
};
const BASE_Y = 0.5; // 칩 기본 높이 (Hero 문구 위로 띄움)
const FOLLOW = 6; // scrub 값을 따라가는 빠르기 (클수록 즉각적)

function Scene({ reducedMotion, quality }) {
  const groupRef = useRef();

  // 좁은 화면에서는 칩을 작게
  const width = useThree((s) => s.viewport.width);
  // 데스크톱 최대 0.72: 더 크면 아래 핀이 Hero 문구(PATENT ATTORNEY)를 가림
  const baseScale = Math.min(0.72, width / 4.6);

  // Hero 스크롤 진행도에 따라 칩은 작아지며 옆으로, 카메라는 살짝 회전.
  // ScrollTrigger scrub 값을 한 번 더 감쇠 보간해 3D 쪽 움직임을 매끄럽게.
  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.1);
    const p = reducedMotion ? 0 : heroScroll.progress;
    const g = groupRef.current;

    g.scale.setScalar(damp(g.scale.x, baseScale * lerp(1, SCROLLED.scale, p), FOLLOW, dt));
    g.position.x = damp(g.position.x, width * SCROLLED.x * p, FOLLOW, dt);
    g.position.y = damp(g.position.y, lerp(BASE_Y, SCROLLED.y, p), FOLLOW, dt);

    camera.rotation.y = damp(camera.rotation.y, SCROLLED.camYaw * p, FOLLOW, dt);
    camera.rotation.z = damp(camera.rotation.z, SCROLLED.camRoll * p, FOLLOW, dt);
  });

  return (
    <>
      <ambientLight intensity={0.15} />
      <pointLight position={[-3, 2.5, 3]} color="#22e5ff" intensity={40} />
      <pointLight position={[3.2, -1.5, 2.5]} color="#8b5cf6" intensity={36} />
      <directionalLight position={[0, 4, 2]} intensity={0.4} />

      {/* 외부 HDR 없이 Lightformer로 반사광 환경을 만든다 (금속 핀·코팅 반사용) */}
      <Environment resolution={quality.envResolution} frames={1}>
        <Lightformer form="rect" color="#22e5ff" intensity={3} position={[-4, 2, 2]} scale={[4, 1.5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" color="#8b5cf6" intensity={3} position={[4, -1, 2]} scale={[4, 1.5, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" color="#ffffff" intensity={1.5} position={[0, 5, -2]} scale={3} target={[0, 0, 0]} />
      </Environment>

      <group ref={groupRef} position={[0, BASE_Y, 0]} scale={baseScale}>
        <Float speed={reducedMotion ? 0 : 1.4} rotationIntensity={0.25} floatIntensity={0.5}>
          <Chip reducedMotion={reducedMotion} textureSize={quality.textureSize} smoothness={quality.smoothness} />
        </Float>
      </group>

      <Particles count={quality.particles} reducedMotion={reducedMotion} />
    </>
  );
}

/**
 * Hero 배경 3D 장면. 렌더 부담 조절:
 * - active=false(칩이 완전히 사라진 뒤): 렌더 루프 정지
 * - reducedMotion: 움직임이 없으므로 'demand' — 리사이즈 등 필요할 때만 그림
 * - 기기 품질 단계(low/high)에 따라 해상도·파티클·텍스처 크기 조절
 * - 실행 중 프레임이 계속 떨어지면 해상도를 1배로 낮춤
 */
export default function ChipCanvas({ active = true, reducedMotion = false }) {
  const [ready, setReady] = useState(false);
  const [quality] = useState(getQuality);
  const [dpr, setDpr] = useState(quality.dpr);

  const frameloop = !active ? 'never' : reducedMotion ? 'demand' : 'always';

  return (
    <div className={`chip-canvas${ready ? ' is-ready' : ''}`} aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 35 }}
        dpr={dpr}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        frameloop={frameloop}
        onCreated={() => setReady(true)}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <Scene reducedMotion={reducedMotion} quality={quality} />
      </Canvas>
    </div>
  );
}
