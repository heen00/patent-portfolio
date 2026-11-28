import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { profile } from '../data/profile';
import { gsap } from '../lib/gsap';
import { heroScroll } from '../lib/heroScroll';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useSplitReveal } from '../hooks/useSplitReveal';
import './Hero.css';

// three.js 번들은 따로 불러와 첫 화면 글자가 먼저 뜨게 한다
const ChipCanvas = lazy(() => import('../components/three/ChipCanvas'));

/** intro: 로딩 화면이 걷히기 시작하면 true → 이름·소개 등장 */
export default function Hero({ intro = true }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const nameRef = useRef(null);
  const taglineRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const [canvasActive, setCanvasActive] = useState(true);

  useSplitReveal(nameRef, { enabled: !reducedMotion, play: intro, delay: 0.35, stagger: 0.1, duration: 1.3 });
  useSplitReveal(taglineRef, { enabled: !reducedMotion, play: intro, delay: 0.85, stagger: 0.035, duration: 1 });

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // ① Hero를 지나는 동안: 칩 진행도 0→1 (3D 장면이 읽음), 글자는 위로 흐려지며 퇴장
      gsap
        .timeline({
          scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: true },
        })
        .to(heroScroll, { progress: 1, ease: 'none', duration: 1 }, 0)
        // 모션 최소화면 위로 밀리지 않고 흐려지기만
        .to('.hero__copy', { yPercent: reducedMotion ? 0 : -30, autoAlpha: 0, ease: 'none', duration: 0.6 }, 0)
        .to('.hero__scroll', { autoAlpha: 0, ease: 'none', duration: 0.15 }, 0);

      // ② About을 읽는 동안 칩이 완전히 사라지고, 사라진 뒤에는 렌더 루프 정지
      const about = document.getElementById('about');
      if (about) {
        const syncActive = (self) => setCanvasActive(self.progress < 1);
        gsap.to(canvasRef.current, {
          autoAlpha: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: about,
            start: 'top 35%',
            end: 'center 35%',
            scrub: true,
            onUpdate: syncActive,
            onRefresh: syncActive,
          },
        });
      }
    }, sectionRef);

    return () => {
      ctx.revert();
      heroScroll.progress = 0;
    };
  }, [reducedMotion]);

  return (
    <section id="hero" ref={sectionRef} className="hero" aria-label="소개">
      <div ref={canvasRef} className="hero__canvas">
        <Suspense fallback={null}>
          <ChipCanvas active={canvasActive} reducedMotion={reducedMotion} />
        </Suspense>
      </div>

      <div className="hero__copy">
        <p className="hero__role">{profile.role}</p>
        <h1 ref={nameRef} className="hero__name split-reveal">
          {profile.name}
        </h1>
        <p ref={taglineRef} className="hero__tagline split-reveal">
          {profile.tagline}
        </p>
      </div>

      {/* 바깥: 스크롤 시 GSAP 페이드 / 안쪽: CSS 등장 + 위아래 흔들림 (같은 요소에 두면 CSS 애니메이션이 이김) */}
      <div className="hero__scroll" aria-hidden="true">
        <div className="hero__scroll-inner">
          <span className="hero__scroll-label">Scroll</span>
          <span className="hero__scroll-line" />
        </div>
      </div>
    </section>
  );
}
