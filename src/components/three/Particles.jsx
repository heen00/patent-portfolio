import { Sparkles } from '@react-three/drei';

/** 칩 주변을 떠다니는 시안·보라 빛 입자 */
export default function Particles({ count = 60, reducedMotion = false }) {
  const speed = reducedMotion ? 0 : 0.35;

  return (
    <>
      <Sparkles count={count} scale={[9, 5, 5]} size={2.2} speed={speed} noise={1} opacity={0.8} color="#22e5ff" />
      <Sparkles
        count={Math.round(count * 0.6)}
        scale={[7, 4, 4]}
        size={3}
        speed={speed * 0.7}
        noise={1.4}
        opacity={0.6}
        color="#8b5cf6"
      />
    </>
  );
}
