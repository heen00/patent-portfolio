import { useEffect, useState } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

/** OS의 '동작 줄이기' 설정을 따른다. true면 스무스 스크롤·큰 모션을 끈다. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia(QUERY).matches);

  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}
