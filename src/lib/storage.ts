import type { Todo } from './todos'

// localStorage에 저장할 때 쓰는 이름(키)
export const STORAGE_KEY = 'todo-app.todos'

// 할 일 하나의 모양이 맞는지 검사한다. (id·text·createdAt는 글자, done은 true/false)
function isTodo(value: unknown): value is Todo {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  const item = value as Record<string, unknown>
  return (
    typeof item.id === 'string' &&
    typeof item.text === 'string' &&
    typeof item.done === 'boolean' &&
    typeof item.createdAt === 'string'
  )
}

// 저장된 글자를 할 일 목록으로 바꾼다.
// 값이 없거나, JSON이 깨졌거나, 배열이 아니면 빈 목록으로 시작한다. (앱이 멈추지 않게)
// 배열 안에서는 모양이 맞고 id가 처음 나온 항목만 남긴다.
export function parseTodos(raw: string | null): Todo[] {
  if (raw === null) {
    return []
  }
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    return [] // 깨진 JSON
  }
  if (!Array.isArray(value)) {
    return []
  }

  const seenIds = new Set<string>()
  const todos: Todo[] = []
  for (const item of value) {
    if (isTodo(item) && !seenIds.has(item.id)) {
      seenIds.add(item.id)
      todos.push(item)
    }
  }
  return todos
}

// 브라우저에 저장된 할 일 목록을 읽어 온다.
export function loadTodos(): Todo[] {
  return parseTodos(localStorage.getItem(STORAGE_KEY))
}

// 할 일 목록 전체를 글자(JSON)로 바꿔 브라우저에 저장한다.
export function saveTodos(todos: Todo[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
}
