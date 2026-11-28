import { useRef } from 'react';
import SectionTitle from '../components/ui/SectionTitle';
import FocusIcon from '../components/ui/FocusIcon';
import { focus } from '../data/focus';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useScrollReveal } from '../hooks/useScrollReveal';
import './Focus.css';

const MAX_TILT = { x: 10, y: 12 }; // deg

/**
 * 마우스 위치에 따라 3D로 기울고, 테두리 빛이 커서를 따라간다.
 * 값은 CSS 변수로만 넘겨 리렌더 없이 동작 (보간은 CSS transition).
 */
function FocusCard({ item, tilt }) {
  const ref = useRef(null);

  const onPointerMove = (e) => {
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty('--mx', `${px * 100}%`);
    el.style.setProperty('--my', `${py * 100}%`);
    if (tilt && e.pointerType === 'mouse') {
      el.style.setProperty('--rx', `${(0.5 - py) * MAX_TILT.x}deg`);
      el.style.setProperty('--ry', `${(px - 0.5) * MAX_TILT.y}deg`);
    }
  };

  const onPointerLeave = () => {
    ref.current.style.setProperty('--rx', '0deg');
    ref.current.style.setProperty('--ry', '0deg');
  };

  return (
    <article
      ref={ref}
      className="focus-card"
      data-cursor="hover"
      onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
      <div className="focus-card__top">
        <span className="focus-card__icon">
          <FocusIcon name={item.icon} />
        </span>
        <span className="focus-card__index">{item.index}</span>
      </div>
      <p className="focus-card__en">{item.en}</p>
      <h3 className="focus-card__title">{item.title}</h3>
      <p className="focus-card__desc">{item.desc}</p>
      <ul className="focus-card__tags">
        {item.tags.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </article>
  );
}

export default function Focus() {
  const gridRef = useRef(null);
  const reducedMotion = useReducedMotion();

  // 바깥 li가 떠오르고(GSAP), 안쪽 카드가 기울어짐(CSS) → transform 충돌 없음
  useScrollReveal(gridRef, {
    enabled: !reducedMotion,
    targets: '.focus__item',
    y: 90,
    stagger: 0.15,
    duration: 1.2,
    start: 'top 80%',
  });

  return (
    <section id="focus" className="section focus" aria-labelledby="focus-title">
      <div className="container">
        <SectionTitle index="03" label="Focus" id="focus-title">
          관심 분야
        </SectionTitle>

        <ul ref={gridRef} className="focus__grid">
          {focus.map((f) => (
            <li key={f.id} className="focus__item">
              <FocusCard item={f} tilt={!reducedMotion} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
