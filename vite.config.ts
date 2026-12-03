import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    // 단위 테스트는 src 안에서만 찾는다 (e2e 폴더는 Playwright가 맡음)
    include: ['src/**/*.test.ts'],
  },
})
