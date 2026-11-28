import { useRef } from 'react';
import SectionTitle from '../components/ui/SectionTitle';
import Button from '../components/ui/Button';
import Magnetic from '../components/ui/Magnetic';
import { profile } from '../data/profile';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { useSplitReveal } from '../hooks/useSplitReveal';
import './Contact.css';

export default function Contact() {
  const { closing, email, links } = profile.contact;
  const closingRef = useRef(null);
  const actionsRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useSplitReveal(closingRef, { enabled: !reducedMotion, type: 'words', scroll: true, stagger: 0.08, duration: 1.3 });
  useScrollReveal(actionsRef, { enabled: !reducedMotion, targets: '.btn', y: 24, stagger: 0.1, start: 'top 92%' });

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="container">
        <SectionTitle index="04" label="Contact" />
        <h2 ref={closingRef} id="contact-title" className="contact__closing split-reveal">
          {closing}
        </h2>

        <div ref={actionsRef} className="contact__actions">
          <Magnetic strength={0.4}>
            <Button href={`mailto:${email}`} variant="solid">
              {email}
            </Button>
          </Magnetic>
          {links.map((l) => (
            <Magnetic key={l.label}>
              <Button href={l.href}>{l.label}</Button>
            </Magnetic>
          ))}
        </div>
      </div>
    </section>
  );
}
