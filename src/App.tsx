import { useState } from 'react'
import './App.css'
import TodoInput from './components/TodoInput'
import TodoList from './components/TodoList'
import { addTodo, type Todo } from './lib/todos'

function App() {
  // 할 일 목록 상태는 App 한 곳에서만 관리한다.
  const [todos, setTodos] = useState<Todo[]>([])

  // 입력창에서 받은 글자로 새 할 일을 추가 (공백 제거·빈 입력 처리는 addTodo가 맡음)
  function handleAdd(text: string) {
    setTodos((prev) => addTodo(prev, text))
  }

  return (
    <main className="app">
      <h1>할 일 목록</h1>
      <TodoInput onAdd={handleAdd} />
      <TodoList todos={todos} />
    </main>
  )
}

export default App
