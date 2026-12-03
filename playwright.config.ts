import { defineConfig, devices } from '@playwright/test'

// 테스트할 주소. 환경변수 BASE_URL을 주면 그 주소(예: Vercel 배포 주소)를,
// 안 주면 내 컴퓨터의 개발 서버를 테스트한다.
//   예) BASE_URL=https://todo-app-eta-tan-65.vercel.app npm run test:e2e
const LOCAL_URL = 'http://localhost:5173'
const baseURL = process.env.BASE_URL || LOCAL_URL

// E2E 테스트 설정: 실제 브라우저(Chromium)로 앱을 열어 사람처럼 눌러 본다.
export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // 내 컴퓨터를 테스트할 때만 개발 서버를 자동으로 켠다 (이미 켜져 있으면 그대로 씀)
  // 배포 주소를 테스트할 때는 서버가 이미 인터넷에 있으므로 켜지 않는다.
  webServer:
    baseURL === LOCAL_URL
      ? {
          command: 'npm run dev',
          url: LOCAL_URL,
          reuseExistingServer: true,
        }
      : undefined,
})
