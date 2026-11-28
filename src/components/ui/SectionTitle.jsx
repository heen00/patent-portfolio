import { useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { useSplitReveal } from '../../hooks/useSplitReveal';
import './SectionTitle.css';

/** "01 — About" 라벨 + 큰 제목. 화면에 들어오면 라벨은 떠오르고 제목은 단어 단위로 등장 */
export default function SectionTitle({ index, label, children, id }) {
  const labelRef = useRef(null);
  const headingRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useScrollReveal(labelRef, { enabled: !reducedMotion, y: 16, duration: 0.9 });
  useSplitReveal(headingRef, { enabled: !reducedMotion, type: 'words', scroll: true });

  return (
    <div className="section-title">
      <p ref={labelRef} className="section-title__label">
        <span className="section-title__index">{index}</span>
        <span aria-hidden="true">—</span>
        {label}
      </p>
      {children && (
        <h2 ref={headingRef} className="section-title__heading split-reveal" id={id}>
          {children}
        </h2>
      )}
    </div>
  );
}
