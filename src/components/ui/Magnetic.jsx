import { useEffect, useRef } from 'react';
import { gsap } from '../../lib/gsap';
import { useFinePointer } from '../../hooks/useFinePointer';
import './Magnetic.css';

/**
 * 마우스가 가까이 오면 자식이 커서 쪽으로 끌려온다.
 * - 바깥(span): 움직이지 않는 기준 위치 → 거리 측정용
 * - 안쪽(span): 실제로 끌려가는 부분
 * 같은 요소를 측정하면서 움직이면 위치가 되먹임되어 떨리므로 둘을 나눈다.
 *
 * strength: 커서와의 거리 중 얼마만큼 따라갈지 (0~1)
 * range: 요소 가장자리에서 몇 px 안쪽부터 반응할지
 */
export default function Magnetic({ children, strength = 0.35, range = 90 }) {
  const outerRef = useRef(null);
  const innerRef = useRef(null);
  const enabled = useFinePointer();

  useEffect(() => {
    if (!enabled) return;
    const outer = outerRef.current;
    const inner = innerRef.current;
    const xTo = gsap.quickTo(inner, 'x', { duration: 0.7, ease: 'power3.out' });
    const yTo = gsap.quickTo(inner, 'y', { duration: 0.7, ease: 'power3.out' });
    let wasNear = false;

    const onMove = (e) => {
      const r = outer.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const near = Math.abs(dx) < r.width / 2 + range && Math.abs(dy) < r.height / 2 + range;

      if (near) {
        xTo(dx * strength);
        yTo(dy * strength);
      } else if (wasNear) {
        xTo(0);
        yTo(0);
      }
      wasNear = near;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      gsap.killTweensOf(inner);
      gsap.set(inner, { clearProps: 'transform' });
    };
  }, [enabled, strength, range]);

  return (
    <span ref={outerRef} className="magnetic">
      <span ref={innerRef} className="magnetic__inner">
        {children}
      </span>
    </span>
  );
}
