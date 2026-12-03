import type { Todo } from './todos'

// localStorage에 저장할 때 쓰는 이름(키)
const STORAGE_KEY = 'todo-app.todos'

// 저장된 글자를 할 일 목록으로 바꾼다.
// 값이 없거나, JSON이 깨졌거나, 배열이 아니면 빈 목록으로 시작한다. (앱이 멈추지 않게)
export function parseTodos(raw: string | null): Todo[] {
  if (raw === null) {
    return []
  }
  try {
    const value: unknown = JSON.parse(raw)
    return Array.isArray(value) ? (value as Todo[]) : []
  } catch {
    return [] // 깨진 JSON
  }
}

// 브라우저에 저장된 할 일 목록을 읽어 온다.
export function loadTodos(): Todo[] {
  return parseTodos(localStorage.getItem(STORAGE_KEY))
}

// 할 일 목록 전체를 글자(JSON)로 바꿔 브라우저에 저장한다.
export function saveTodos(todos: Todo[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
}
