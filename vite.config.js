import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages 프로젝트 사이트는 https://<사용자>.github.io/patent-portfolio/ 아래에서 서비스된다.
// base가 저장소 이름과 다르면 JS·CSS를 /assets/... 에서 찾다가 404 → 흰 화면이 된다.
export default defineConfig({
  base: '/patent-portfolio/',
  plugins: [react()],
  build: {
    // three.js 묶음(약 990KB, gzip 270KB)은 lazy 로드되는 의도된 크기
    chunkSizeWarningLimit: 1100,
  },
});
