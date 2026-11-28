import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { scrollToTarget } from '../../lib/lenis';
import { profile } from '../../data/profile';
import './Header.css';

const NAV = [
  { id: 'about', label: 'About', index: '01' },
  { id: 'career', label: 'Career', index: '02' },
  { id: 'focus', label: 'Focus', index: '03' },
  { id: 'contact', label: 'Contact', index: '04' },
];

export default function Header() {
  const [active, setActive] = useState(null);
  const indicatorRef = useRef(null);
  const linkRefs = useRef({});

  // 화면 가운데를 지나는 섹션을 현재 섹션으로
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      NAV.forEach(({ id }) => {
        const section = document.getElementById(id);
        if (!section) return;
        ScrollTrigger.create({
          trigger: section,
          start: 'top center',
          end: 'bottom center',
          onToggle: (self) => {
            if (self.isActive) setActive(id);
            else setActive((cur) => (cur === id ? null : cur));
          },
        });
      });
    });
    return () => ctx.revert();
  }, []);

  // 활성 메뉴 아래로 밑줄이 미끄러지듯 이동
  useEffect(() => {
    const place = () => {
      const bar = indicatorRef.current;
      const link = active && linkRefs.current[active];
      if (!link) {
        bar.style.opacity = '0';
        return;
      }
      bar.style.opacity = '1';
      bar.style.width = `${link.offsetWidth}px`;
      bar.style.transform = `translateX(${link.offsetLeft}px)`;
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [active]);

  const go = (e, target) => {
    e.preventDefault();
    scrollToTarget(target);
  };

  return (
    <header className="header">
      <a href="#hero" className="header__logo" aria-label={`${profile.nameEn} — 맨 위로`} onClick={(e) => go(e, 0)}>
        <span className="header__mark" aria-hidden="true" />
        <span className="header__logo-full">{profile.nameEn}</span>
        <span className="header__logo-short" aria-hidden="true">
          HY
        </span>
      </a>
      <nav className="header__navwrap" aria-label="주요 섹션">
        <ul className="header__nav">
          {NAV.map(({ id, label, index }) => (
            <li key={id}>
              <a
                ref={(el) => (linkRefs.current[id] = el)}
                href={`#${id}`}
                aria-current={active === id ? 'true' : undefined}
                onClick={(e) => go(e, `#${id}`)}
              >
                <span className="header__index">{index}</span>
                {label}
              </a>
            </li>
          ))}
        </ul>
        <span ref={indicatorRef} className="header__indicator" aria-hidden="true" />
      </nav>
    </header>
  );
}
