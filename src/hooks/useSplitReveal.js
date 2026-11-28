import { useLayoutEffect } from 'react';
import { gsap, SplitText } from '../lib/gsap';

/**
 * 텍스트를 글자(chars) 또는 단어(words) 단위로 잘라 아래에서 위로 올리며 등장시킨다.
 * 대상 요소에는 처음에 보이지 않도록 .split-reveal 클래스를 붙여 둔다.
 *
 * - type: 'chars' | 'words'
 * - scroll: true면 요소가 화면에 들어올 때(start) 한 번 재생, false면 페이지 로드 시 재생
 * - mask           → 글자/단어마다 잘라내는 틀을 씌워 아래에서 올라오는 느낌
 * - autoSplit      → 폰트 로딩·리사이즈로 줄바꿈이 바뀌면 다시 분할 (진행도 유지)
 * - enabled=false  → 모션 최소화: 분할 없이 페이드만
 * - play=false     → 아직 시작하지 않고 숨긴 채 대기 (로딩 화면이 걷힐 때 true로)
 */
export function useSplitReveal(
  ref,
  {
    enabled = true,
    play = true,
    type = 'chars',
    scroll = false,
    start = 'top 85%',
    delay = 0,
    stagger = type === 'chars' ? 0.05 : 0.07,
    duration = 1.1,
    ease = 'expo.out',
  } = {},
) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !play) return;

    const scrollTrigger = scroll ? { trigger: el, start, once: true } : undefined;

    const ctx = gsap.context(() => {
      // 모션 최소화: 분할·이동 없이 단순한 페이드만
      if (!enabled) {
        gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8, ease: 'power1.out', delay, scrollTrigger });
        return;
      }

      SplitText.create(el, {
        type: type === 'chars' ? 'words,chars' : 'words',
        mask: type,
        autoSplit: true,
        onSplit(self) {
          gsap.set(el, { autoAlpha: 1 });
          return gsap.from(self[type], {
            yPercent: 110,
            duration,
            ease,
            stagger,
            delay,
            scrollTrigger,
          });
        },
      });
    }, el);

    return () => ctx.revert();
  }, [ref, enabled, play, type, scroll, start, delay, stagger, duration, ease]);
}
