import { useRef } from 'react';
import SectionTitle from '../components/ui/SectionTitle';
import { profile } from '../data/profile';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { useSplitReveal } from '../hooks/useSplitReveal';
import './About.css';

export default function About() {
  const { headline, body } = profile.about;
  const headlineRef = useRef(null);
  const bodyRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useSplitReveal(headlineRef, { enabled: !reducedMotion, type: 'words', scroll: true, stagger: 0.06 });
  useScrollReveal(bodyRef, { enabled: !reducedMotion, targets: 'p', stagger: 0.15, start: 'top 80%' });

  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <div className="container">
        <SectionTitle index="01" label="About" />
        <div className="about__grid">
          <h2 ref={headlineRef} id="about-title" className="about__headline split-reveal">
            {headline}
          </h2>
          <div ref={bodyRef} className="about__body">
            {body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
