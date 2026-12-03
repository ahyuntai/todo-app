# 할 일 관리 웹앱 설계 (ARCHITECTURE)

- 기준 문서: docs/PRD.md
- 원칙: 입문자가 파일 이름만 보고 역할을 알 수 있을 만큼 단순하게.

## 1. 폴더/파일 구조

```
src/
├── main.tsx              앱 시작점. App을 화면에 붙인다 (이미 있음, 수정 안 함)
├── App.tsx               상태(할 일 목록, 필터)를 갖고 화면 조각을 조립한다
├── App.css               화면 배치·모양
├── index.css             전체 기본 글꼴·여백
├── lib/                  화면과 상관없는 "계산" 코드 (테스트 대상)
│   ├── todos.ts          Todo 타입 + 추가·체크·삭제·필터·개수 함수
│   ├── todos.test.ts     todos.ts 단위 테스트
│   ├── storage.ts        localStorage 읽기·쓰기
│   └── storage.test.ts   저장값 해석(parseTodos) 단위 테스트
└── components/           화면 조각 (파일 하나 = 컴포넌트 하나)
    ├── TodoInput.tsx     입력창 + 추가 버튼
    ├── FilterBar.tsx     전체 / 진행 중 / 완료 버튼
    ├── TodoList.tsx      목록, 비었으면 "할 일이 없습니다"
    └── TodoItem.tsx      할 일 한 줄 (체크박스, 글자, × 버튼)
```

핵심 나눔: **lib = 계산(테스트로 확인)**, **components = 보여 주기(브라우저로 확인)**, **App = 둘을 연결**.

## 2. 데이터 모델

```ts
// src/lib/todos.ts
export type Todo = {
  id: string        // crypto.randomUUID()로 만든 고유값
  text: string      // 할 일 내용 (앞뒤 공백 제거됨)
  done: boolean     // 완료 여부
  createdAt: string // 만든 시각, ISO 문자열 예) "2026-12-02T09:00:00.000Z"
}

export type Filter = 'all' | 'active' | 'done'  // 전체 / 진행 중 / 완료
```

`lib/todos.ts`의 함수는 모두 "기존 목록을 받아 새 목록을 돌려주는" 순수 함수다 (원래 배열을 고치지 않음).

| 함수 | 하는 일 |
|---|---|
| `addTodo(todos, text)` | 공백 제거 후 비어 있으면 그대로 반환, 아니면 새 할 일을 **맨 앞**에 추가 |
| `toggleTodo(todos, id)` | 해당 할 일의 `done`을 반대로 |
| `deleteTodo(todos, id)` | 해당 할 일을 뺀 목록 반환 |
| `filterTodos(todos, filter)` | 필터에 맞는 할 일만 반환 |
| `countActive(todos)` | 완료 안 된 할 일 개수 ("남은 할 일 N개") |

## 3. 컴포넌트 구성과 상태 관리

```
App  ← 상태: todos(할 일 목록), filter(현재 필터)
├── TodoInput   props: onAdd(text)          ← 입력 중인 글자만 자기 상태로 가짐
├── FilterBar   props: filter, onChange(filter)
├── TodoList    props: todos(필터 적용된 목록), onToggle(id), onDelete(id)
│   └── TodoItem  props: todo, onToggle, onDelete
└── (App 안에서 바로) "남은 할 일 N개"
```

- **상태는 App 한 곳에서만** 관리한다. 자식 컴포넌트는 받은 값을 보여 주고, 버튼이 눌리면 App이 준 함수(`onAdd` 등)를 부른다.
- 예외: 입력창에 타이핑 중인 글자는 `TodoInput`이 스스로 가진다 (제출하면 비움. 공백만 입력해도 비우고, 추가 여부 판단은 `addTodo`가 맡음).
- 필터 버튼 강조는 `aria-pressed`로 표시하고 CSS에서 같은 속성으로 색을 바꾼다.

## 4. localStorage 저장/불러오기

- 키: `todo-app.todos`, 값: `Todo[]`를 `JSON.stringify`한 문자열.
- `lib/storage.ts`
  - `parseTodos(raw: string | null): Todo[]` — 값이 없거나, JSON이 깨졌거나, 배열이 아니면 `[]`. 배열 안에서는 모양이 맞는 항목(`id`·`text`·`createdAt`는 문자열, `done`은 true/false)만 남기고, id가 이미 나온 항목은 뺀다. (순수 함수라 테스트하기 쉬움)
  - `STORAGE_KEY` — 저장 키 이름. App이 다른 탭의 저장 알림을 구분할 때도 쓴다.
  - `loadTodos(): Todo[]` — `parseTodos(localStorage.getItem(키))`
  - `saveTodos(todos: Todo[]): void` — `localStorage.setItem(키, JSON.stringify(todos))`
- 불러오기: App에서 `useState(loadTodos)` — 앱을 처음 그릴 때 한 번만 읽는다.
- 저장하기: App에서 `useEffect(() => saveTodos(todos), [todos])` — 목록이 바뀔 때마다 자동 저장. 추가·체크·삭제 함수마다 저장 코드를 넣지 않아도 된다.
- 다른 탭과 맞추기: App에서 `useEffect`로 브라우저의 `storage` 이벤트(다른 탭이 저장하면 오는 알림)를 듣고, 키가 `todo-app.todos`이거나 `null`(다른 탭이 저장소를 통째로 지움)이면 `loadTodos()`로 목록을 다시 읽는다. 받은 값을 다시 저장해도 내용이 같아 알림이 또 오지 않으므로 무한 반복되지 않는다.
- 알림을 놓친 탭: 휴대폰에서 뒤로 가기로 복원된 페이지(`pageshow`의 `persisted`)나 숨겨졌다 다시 보이는 탭(`visibilitychange`)은 그동안 알림을 못 받았을 수 있으므로 `loadTodos()`로 다시 읽는다.
- 필터는 저장하지 않는다 (새로고침하면 "전체").

## 5. 고르지 않은 더 복잡한 선택지

| 선택지 | 포기한 이유 |
|---|---|
| useReducer / Context | 상태가 App 하나에만 있어 useState로 충분하다. |
| Redux, Zustand 같은 상태 관리 라이브러리 | 화면 하나짜리 앱에는 설치·개념 부담이 더 크다. |
| useLocalStorage 같은 커스텀 훅 | 감싸는 층이 하나 늘어 흐름을 따라가기 어려워진다. |
| 기능별 폴더(features/add, features/filter …) | 파일이 10개 남짓이라 lib/components 두 폴더로 충분하다. |
| 화면 컴포넌트 자동 테스트 (Testing Library) | 라이브러리 추가 없이 로직 테스트 + 브라우저 확인으로 충분하고, 전체 흐름은 5단계 E2E가 맡는다. |
