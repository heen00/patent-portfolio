import { useEffect } from 'react';
import { initLenis, destroyLenis } from '../lib/lenis';

/** 앱 전역 스무스 스크롤. enabled=false면 브라우저 기본 스크롤 */
export function useLenis(enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    initLenis();
    return destroyLenis;
  }, [enabled]);
}
