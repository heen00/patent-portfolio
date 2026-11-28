import { useLayoutEffect } from 'react';
import { gsap } from '../lib/gsap';

/**
 * 요소(또는 그 안의 targets)가 화면에 들어오면 아래에서 떠오르며 나타난다.
 * targets는 ref 요소 안에서 찾는 선택자. 여러 개면 stagger로 순서대로.
 * enabled=false(모션 최소화)면 이동 없이 페이드만.
 */
export function useScrollReveal(
  ref,
  { targets, enabled = true, y = 40, stagger = 0.12, duration = 1.1, start = 'top 85%', ease = 'power3.out' } = {},
) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.from(targets ?? el, {
        y: enabled ? y : 0,
        autoAlpha: 0,
        duration: enabled ? duration : 0.8,
        ease: enabled ? ease : 'power1.out',
        stagger: enabled ? stagger : 0.05,
        scrollTrigger: { trigger: el, start, once: true },
      });
    }, el);

    return () => ctx.revert();
  }, [ref, targets, enabled, y, stagger, duration, start, ease]);
}
