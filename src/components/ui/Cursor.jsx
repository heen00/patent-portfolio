import { useEffect, useRef } from 'react';
import { gsap } from '../../lib/gsap';
import { useFinePointer } from '../../hooks/useFinePointer';
import './Cursor.css';

// 이 요소들 위에서는 커서가 커진다
const HOVER_TARGETS = 'a, button, [data-cursor="hover"]';

/** 마우스를 부드럽게 따라오는 원형 커서 */
export default function Cursor() {
  const ref = useRef(null);
  const enabled = useFinePointer();

  useEffect(() => {
    if (!enabled) return;
    const el = ref.current;
    const html = document.documentElement;
    html.classList.add('has-cursor');

    gsap.set(el, { xPercent: -50, yPercent: -50 });
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });

    let shown = false;
    const onMove = (e) => {
      if (!shown) {
        // 첫 움직임에서는 (0,0)에서 날아오지 않도록 바로 그 자리에 둔다
        xTo(e.clientX, e.clientX);
        yTo(e.clientY, e.clientY);
        el.classList.add('is-visible');
        shown = true;
        return;
      }
      xTo(e.clientX);
      yTo(e.clientY);
    };
    const onOver = (e) => {
      if (e.target.closest?.(HOVER_TARGETS)) el.classList.add('is-hover');
    };
    const onOut = (e) => {
      if (!e.relatedTarget?.closest?.(HOVER_TARGETS)) el.classList.remove('is-hover');
    };
    const onDown = () => el.classList.add('is-down');
    const onUp = () => el.classList.remove('is-down');
    const onLeaveWindow = () => {
      el.classList.remove('is-visible');
      shown = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver);
    document.addEventListener('pointerout', onOut);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    html.addEventListener('mouseleave', onLeaveWindow);

    return () => {
      html.classList.remove('has-cursor');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('pointerout', onOut);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      html.removeEventListener('mouseleave', onLeaveWindow);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={ref} className="cursor" aria-hidden="true">
      <span className="cursor__dot" />
    </div>
  );
}
