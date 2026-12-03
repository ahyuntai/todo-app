import { useState } from 'react'
import './App.css'
import TodoInput from './components/TodoInput'
import TodoList from './components/TodoList'
import { addTodo, countActive, deleteTodo, toggleTodo, type Todo } from './lib/todos'

function App() {
  // 할 일 목록 상태는 App 한 곳에서만 관리한다.
  const [todos, setTodos] = useState<Todo[]>([])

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

  return (
    <main className="app">
      <h1>할 일 목록</h1>
      <TodoInput onAdd={handleAdd} />
      <TodoList todos={todos} onToggle={handleToggle} onDelete={handleDelete} />
      <p className="todo-count">남은 할 일 {countActive(todos)}개</p>
    </main>
  )
}

export default App
