# 할 일 목록

혼자 쓰는 간단한 할 일 관리 웹앱입니다. PC와 휴대폰 브라우저에서 설치 없이 바로 쓸 수 있습니다.

## 기능

- **할 일 추가**: 입력창에 쓰고 Enter 또는 "추가" 버튼. 새 할 일이 맨 위에 생깁니다.
- **완료 체크**: 체크박스를 누르면 취소선이 생기고, 아래 "남은 할 일 N개"가 바로 바뀝니다.
- **삭제**: 각 할 일 오른쪽의 × 버튼으로 바로 지웁니다.
- **필터**: 전체 / 진행 중 / 완료 중 골라서 봅니다.
- **자동 저장**: 새로고침하거나 탭을 닫았다 열어도 목록이 그대로입니다. 같은 브라우저의 여러 탭에서 써도 서로 덮어쓰지 않습니다.

데이터는 서버 없이 브라우저의 localStorage(브라우저 안의 작은 저장 공간)에 저장됩니다. 그래서 기기·브라우저마다 목록이 따로 있고, 사이트 데이터를 지우거나 시크릿 모드로 쓰면 사라집니다.

## 기술 스택

- React + Vite, TypeScript
- 스타일: 일반 CSS
- 테스트: Vitest(단위 테스트), Playwright(E2E 테스트)
- 배포: Vercel

## 실행 방법

Node.js가 필요합니다.

```bash
npm install
npm run dev
```

브라우저에서 http://localhost:5173 을 엽니다.

## 테스트 방법

| 명령 | 하는 일 |
|---|---|
| `npm test` | 단위 테스트. `src/lib`의 계산 로직(추가·체크·삭제·필터·저장값 해석)을 확인합니다. |
| `npm run test:e2e` | E2E 테스트. 실제 브라우저(Chromium)로 앱을 열어 처음부터 끝까지 사람처럼 써 봅니다. 개발 서버는 자동으로 켜집니다. |
| `npm run build` | 타입 검사 후 배포용 파일을 `dist/`에 만듭니다. |
| `npm run lint` | 코드 검사(oxlint). |

E2E 테스트를 처음 돌릴 때는 브라우저를 한 번 설치해야 합니다.

```bash
npx playwright install chromium
```

E2E 테스트는 기본으로 내 컴퓨터의 개발 서버(http://localhost:5173)를 테스트합니다. 환경변수 `BASE_URL`에 주소를 주면 그 주소를 테스트하며, 이때는 개발 서버를 켜지 않습니다. 배포한 사이트가 똑같이 동작하는지 볼 때 씁니다.

```bash
BASE_URL=https://todo-app-eta-tan-65.vercel.app npm run test:e2e
```

## 배포 (Vercel)

1. GitHub 저장소에 올립니다.
2. vercel.com에서 그 저장소를 새 프로젝트로 가져옵니다.
3. Framework Preset이 Vite인지 확인합니다. (Build Command `npm run build`, Output Directory `dist`)
4. Deploy를 누르면 `https://프로젝트명.vercel.app` 주소가 생깁니다. 이후 main 브랜치에 push할 때마다 자동으로 다시 배포됩니다.

## 문서

- [요구사항 (PRD)](docs/PRD.md)
- [설계 (ARCHITECTURE)](docs/ARCHITECTURE.md)
- [진행 상황 (TODO)](docs/TODO.md)
