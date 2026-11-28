// GSAP 플러그인은 여기서 한 번만 등록하고, 다른 파일은 모두 이 모듈에서 import한다.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

// 웹폰트가 늦게 적용되면 글자 높이가 바뀌어 트리거 위치가 어긋나므로 다시 계산
document.fonts?.ready.then(() => ScrollTrigger.refresh());

export { gsap, ScrollTrigger, SplitText };
