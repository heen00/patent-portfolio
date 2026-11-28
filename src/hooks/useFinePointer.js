import { useReducedMotion } from './useReducedMotion';

const FINE_POINTER = '(hover: hover) and (pointer: fine)';

/** 마우스가 있는 기기이고 모션 최소화가 꺼져 있을 때만 true (커서·마그네틱용) */
export function useFinePointer() {
  const reducedMotion = useReducedMotion();
  return !reducedMotion && window.matchMedia(FINE_POINTER).matches;
}
