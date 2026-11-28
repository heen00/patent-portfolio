import { useLayoutEffect, useState } from 'react';
import { useLenis } from './hooks/useLenis';
import { useReducedMotion } from './hooks/useReducedMotion';
import Loader from './components/layout/Loader';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import Cursor from './components/ui/Cursor';
import Hero from './sections/Hero';
import About from './sections/About';
import Career from './sections/Career';
import Focus from './sections/Focus';
import Contact from './sections/Contact';

export default function App() {
  const reducedMotion = useReducedMotion();
  // 모션 최소화면 로딩 화면 없이 바로 시작
  const [intro, setIntro] = useState(reducedMotion);
  const [loaderDone, setLoaderDone] = useState(reducedMotion);

  useLenis(!reducedMotion);

  // html.is-intro: 헤더·Hero의 CSS 등장 애니메이션 시작 신호
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('is-intro', intro);
  }, [intro]);

  return (
    <>
      {!loaderDone && <Loader onReveal={() => setIntro(true)} onComplete={() => setLoaderDone(true)} />}
      <Cursor />
      <div className="grain" aria-hidden="true" />
      <Header />
      <main>
        <Hero intro={intro} />
        <About />
        <Career />
        <Focus />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
