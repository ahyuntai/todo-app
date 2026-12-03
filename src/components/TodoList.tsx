import type { Todo } from '../lib/todos'
import TodoItem from './TodoItem'

type Props = {
  todos: Todo[]
  onToggle: (id: string) => void
  onDelete: (id: string) => void
}

// 할 일 목록. 보여 줄 할 일이 없으면 안내 문구를 보여 준다.
function TodoList({ todos, onToggle, onDelete }: Props) {
  if (todos.length === 0) {
    return <p className="todo-empty">할 일이 없습니다</p>
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        // key: React가 각 줄을 구분하는 이름표
        <TodoItem key={todo.id} todo={todo} onToggle={onToggle} onDelete={onDelete} />
      ))}
    </ul>
  )
}

export default TodoList
