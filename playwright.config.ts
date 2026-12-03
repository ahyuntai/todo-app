import { defineConfig, devices } from '@playwright/test'

// E2E 테스트 설정: 실제 브라우저(Chromium)로 앱을 열어 사람처럼 눌러 본다.
export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: 'http://localhost:5173',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // 테스트 전에 개발 서버를 자동으로 켠다 (이미 켜져 있으면 그대로 씀)
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
  },
})
