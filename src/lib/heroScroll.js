/**
 * Hero 스크롤 진행도(0 → 1)를 DOM과 3D 장면이 공유하는 값.
 * Hero.jsx의 ScrollTrigger(scrub)가 쓰고, ChipCanvas의 useFrame이 매 프레임 읽는다.
 * React state가 아니므로 스크롤 중에 리렌더가 일어나지 않는다.
 */
export const heroScroll = { progress: 0 };
