import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';

let lenis = null;
let locked = false;

const tick = (time) => lenis?.raf(time * 1000);

/**
 * Lenis를 만들고 GSAP ticker 하나로 구동한다.
 * Lenis 스크롤 → ScrollTrigger.update 로 두 라이브러리의 스크롤 위치를 맞춘다.
 */
export function initLenis() {
  if (lenis) return lenis;

  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    autoRaf: false,
  });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  // 로딩 화면이 먼저 잠갔다면 그 상태를 이어받음
  if (locked) lenis.stop();

  return lenis;
}

export function destroyLenis() {
  if (!lenis) return;
  gsap.ticker.remove(tick);
  lenis.destroy();
  lenis = null;
}

/** 로딩 중 스크롤 잠금. Lenis가 아직 없어도(마운트 순서) 동작하도록 플래그로 기억 */
export function lockScroll() {
  locked = true;
  lenis?.stop();
  document.documentElement.classList.add('is-scroll-locked');
}

export function unlockScroll() {
  locked = false;
  lenis?.start();
  document.documentElement.classList.remove('is-scroll-locked');
  // 스크롤바가 다시 생기며 폭이 바뀌면 줄바꿈이 달라질 수 있으므로 트리거 위치 재계산
  ScrollTrigger.refresh();
}

/** 앵커 내비게이션용. Lenis가 꺼져 있으면(모션 최소화) 기본 스크롤로 이동 */
export function scrollToTarget(target) {
  if (locked) return;
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.6 });
    return;
  }
  const el = typeof target === 'number' ? null : document.querySelector(target);
  if (el) el.scrollIntoView();
  else window.scrollTo(0, typeof target === 'number' ? target : 0);
}
