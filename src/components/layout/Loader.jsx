import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../../lib/gsap';
import { lockScroll, unlockScroll } from '../../lib/lenis';
import { profile } from '../../data/profile';
import './Loader.css';

const MIN_COUNT_TIME = 1.4; // 90%까지 세는 최소 시간(초)

/**
 * 첫 진입 로딩 화면.
 * 0→90%를 세는 동안 웹폰트와 3D 번들을 실제로 미리 받고, 둘 다 끝나면 100%로 마무리한 뒤 위로 걷힌다.
 * onReveal: 걷히기 시작하는 순간 (Hero 등장 시작)
 * onComplete: 완전히 걷힌 뒤 (컴포넌트 제거)
 */
export default function Loader({ onReveal, onComplete }) {
  const rootRef = useRef(null);
  const countRef = useRef(null);
  const barRef = useRef(null);

  useLayoutEffect(() => {
    // 새로고침 시 이전 스크롤 위치로 돌아가지 않고 항상 Hero부터
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    lockScroll();

    let cancelled = false;
    const counter = { value: 0 };
    const render = () => {
      const n = Math.round(counter.value);
      countRef.current.textContent = n;
      barRef.current.style.transform = `scaleX(${n / 100})`;
    };

    const assets = Promise.all([document.fonts?.ready, import('../three/ChipCanvas')]).catch(() => {});

    const ctx = gsap.context(() => {
      const count = gsap.to(counter, { value: 90, duration: MIN_COUNT_TIME, ease: 'power2.out', onUpdate: render });

      Promise.all([assets, count]).then(() => {
        if (cancelled) return;
        ctx.add(() => {
          gsap
            .timeline({
              onComplete: () => {
                unlockScroll();
                onComplete?.();
              },
            })
            .to(counter, { value: 100, duration: 0.45, ease: 'power1.out', onUpdate: render })
            .to('.loader__inner', { yPercent: -30, autoAlpha: 0, duration: 0.6, ease: 'power3.in' }, '+=0.15')
            .add(() => onReveal?.(), '-=0.15')
            .to(rootRef.current, { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '<');
        });
      });
    }, rootRef);

    return () => {
      cancelled = true;
      ctx.revert();
      unlockScroll();
    };
    // 콜백은 App의 setState라 바뀌지 않음 — 한 번만 실행
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={rootRef} className="loader" role="status" aria-label="페이지를 불러오는 중">
      <div className="loader__inner">
        <p className="loader__brand">
          {profile.nameEn}
          <span> — {profile.role}</span>
        </p>
        <p className="loader__count" aria-hidden="true">
          <span ref={countRef}>0</span>
          <span className="loader__pct">%</span>
        </p>
        <div className="loader__bar" aria-hidden="true">
          <span ref={barRef} />
        </div>
      </div>
    </div>
  );
}
