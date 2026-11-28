import { useLayoutEffect, useRef } from 'react';
import SectionTitle from '../components/ui/SectionTitle';
import { career, careerTypeLabel } from '../data/career';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { useReducedMotion } from '../hooks/useReducedMotion';
import './Career.css';

// 선의 끝과 항목 등장 시점을 같은 화면 높이에 맞춘다
const DRAW_LINE_AT = 'top 70%';

export default function Career() {
  const listRef = useRef(null);
  const progressRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    const list = listRef.current;
    const items = list.querySelectorAll('.timeline__item');

    const ctx = gsap.context(() => {
      // 세로 선: 스크롤 양에 비례해 위에서 아래로 그려짐 (모션 최소화면 처음부터 다 그려 둠)
      if (reducedMotion) gsap.set(progressRef.current, { scaleY: 1 });
      else gsap.fromTo(
        progressRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: list, start: DRAW_LINE_AT, end: 'bottom 70%', scrub: true },
        },
      );

      // 항목: 선이 닿으면 켜지고, 위로 되돌아가면 다시 꺼짐
      // (전환은 CSS — 모션 최소화면 CSS가 이동을 빼고 페이드만 남김)
      items.forEach((item) => {
        ScrollTrigger.create({
          trigger: item,
          start: DRAW_LINE_AT,
          onEnter: () => item.classList.add('is-active'),
          onLeaveBack: () => item.classList.remove('is-active'),
        });
      });
    }, list);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="career" className="section career" aria-labelledby="career-title">
      <div className="container">
        <SectionTitle index="02" label="Career" id="career-title">
          걸어온 길
        </SectionTitle>

        {/* <ol> 안에는 <li>만 올 수 있으므로 선은 바깥 래퍼에 둔다 */}
        <div ref={listRef} className="timeline">
          <span className="timeline__line" aria-hidden="true" />
          <span ref={progressRef} className="timeline__progress" aria-hidden="true" />
          <ol className="timeline__list">
          {career.map((item) => (
            <li key={item.title} className={`timeline__item${item.upcoming ? ' is-upcoming' : ''}`}>
              <span className="timeline__node" aria-hidden="true" />
              <p className="timeline__period">{item.period}</p>
              <div>
                <p className="timeline__type">{careerTypeLabel[item.type]}</p>
                <h3 className="timeline__title">{item.title}</h3>
                {item.desc && <p className="timeline__desc">{item.desc}</p>}
              </div>
            </li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
