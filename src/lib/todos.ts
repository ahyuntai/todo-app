// 할 일 하나의 모양
export type Todo = {
  id: string // crypto.randomUUID()로 만든 고유값
  text: string // 할 일 내용 (앞뒤 공백 제거됨)
  done: boolean // 완료 여부
  createdAt: string // 만든 시각, ISO 문자열 예) "2026-12-02T09:00:00.000Z"
}

// 필터 종류: 전체 / 진행 중 / 완료
export type Filter = 'all' | 'active' | 'done'

// 새 할 일을 목록 맨 앞에 추가한 "새 목록"을 돌려준다. (원래 목록은 그대로 둠)
// 앞뒤 공백을 지운 결과가 비어 있으면 아무것도 추가하지 않는다.
export function addTodo(todos: Todo[], text: string): Todo[] {
  const trimmed = text.trim()
  if (trimmed === '') {
    return todos
  }

  const newTodo: Todo = {
    id: crypto.randomUUID(),
    text: trimmed,
    done: false,
    createdAt: new Date().toISOString(),
  }
  return [newTodo, ...todos]
}

// id가 같은 할 일만 done을 반대로 바꾼 "새 목록"을 돌려준다. 나머지는 그대로 둔다.
export function toggleTodo(todos: Todo[], id: string): Todo[] {
  return todos.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo))
}

// id가 같은 할 일만 뺀 "새 목록"을 돌려준다. 나머지 순서는 그대로 둔다.
export function deleteTodo(todos: Todo[], id: string): Todo[] {
  return todos.filter((todo) => todo.id !== id)
}

// 필터에 맞는 할 일만 골라 "새 목록"으로 돌려준다. 순서는 그대로 둔다.
export function filterTodos(todos: Todo[], filter: Filter): Todo[] {
  if (filter === 'active') {
    return todos.filter((todo) => !todo.done)
  }
  if (filter === 'done') {
    return todos.filter((todo) => todo.done)
  }
  return todos // 'all'이면 전부
}

// 완료 안 된 할 일 개수 ("남은 할 일 N개"에 사용)
export function countActive(todos: Todo[]): number {
  return todos.filter((todo) => !todo.done).length
}
