/**
 * 3D 품질 단계. 터치 기기·좁은 화면·저사양 CPU는 low.
 * 페이지 로드 시 한 번 판단한다 (회전 등으로 바뀌어도 다시 만들지 않음).
 */
export function getQuality() {
  const low =
    window.matchMedia('(pointer: coarse)').matches ||
    window.innerWidth < 768 ||
    (navigator.hardwareConcurrency ?? 8) <= 4;

  return low
    ? { tier: 'low', dpr: [1, 1.25], particles: 24, textureSize: 512, envResolution: 64, smoothness: 2 }
    : { tier: 'high', dpr: [1, 1.75], particles: 60, textureSize: 1024, envResolution: 256, smoothness: 4 };
}
