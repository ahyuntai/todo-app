import { useEffect, useState } from 'react'
import './App.css'
import FilterBar from './components/FilterBar'
import TodoInput from './components/TodoInput'
import TodoList from './components/TodoList'
import { loadTodos, saveTodos, STORAGE_KEY } from './lib/storage'
import {
  addTodo,
  countActive,
  deleteTodo,
  filterTodos,
  toggleTodo,
  type Filter,
  type Todo,
} from './lib/todos'

function App() {
  // 할 일 목록 상태는 App 한 곳에서만 관리한다.
  // 처음 그릴 때 한 번만 브라우저에 저장된 목록을 읽어 온다.
  const [todos, setTodos] = useState<Todo[]>(loadTodos)
  // 지금 고른 필터. 처음엔 "전체" (저장하지 않아서 새로고침하면 다시 "전체")
  const [filter, setFilter] = useState<Filter>('all')

  // 목록이 바뀔 때마다(추가·체크·삭제) 자동으로 저장한다.
  useEffect(() => {
    saveTodos(todos)
  }, [todos])

  // 다른 탭에서 바꾼 목록을 받아 와서, 탭끼리 서로 덮어쓰지 않게 한다.
  useEffect(() => {
    // 다른 탭이 저장하면 브라우저가 "storage" 알림을 보내 준다.
    // 키가 null이면 다른 탭이 저장소를 통째로 지운 것(localStorage.clear)이라 다시 읽는다.
    function handleStorage(event: StorageEvent) {
      if (event.key === STORAGE_KEY || event.key === null) {
        setTodos(loadTodos())
      }
    }
    // 휴대폰에서 뒤로 가기로 돌아온 페이지(persisted)나 숨겨졌다 다시 보이는 탭은
    // 그동안 알림을 놓쳤을 수 있으니 저장된 목록을 다시 읽어 온다.
    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) {
        setTodos(loadTodos())
      }
    }
    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') {
        setTodos(loadTodos())
      }
    }
    window.addEventListener('storage', handleStorage)
    window.addEventListener('pageshow', handlePageShow)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    // 화면이 사라질 때 알림 듣기를 그만둔다
    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener('pageshow', handlePageShow)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  // 입력창에서 받은 글자로 새 할 일을 추가 (공백 제거·빈 입력 처리는 addTodo가 맡음)
  function handleAdd(text: string) {
    setTodos((prev) => addTodo(prev, text))
  }

  // 체크박스를 누르면 그 할 일의 완료 여부를 반대로
  function handleToggle(id: string) {
    setTodos((prev) => toggleTodo(prev, id))
  }

  // × 버튼을 누르면 그 할 일을 목록에서 뺀다 (확인 창 없이 바로)
  function handleDelete(id: string) {
    setTodos((prev) => deleteTodo(prev, id))
  }

  // 화면을 그릴 때마다 필터에 맞는 할 일만 다시 고른다.
  // 그래서 "진행 중"에서 체크하면 그 할 일이 바로 목록에서 빠진다.
  const visibleTodos = filterTodos(todos, filter)

  return (
    <main className="app">
      <h1>할 일 목록</h1>
      <TodoInput onAdd={handleAdd} />
      <FilterBar filter={filter} onChange={setFilter} />
      <TodoList todos={visibleTodos} onToggle={handleToggle} onDelete={handleDelete} />
      {/* 남은 개수는 필터와 상관없이 전체 목록 기준 */}
      <p className="todo-count">남은 할 일 {countActive(todos)}개</p>
    </main>
  )
}

export default App
