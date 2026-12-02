import type { Todo } from '../lib/todos'

type Props = {
  todo: Todo
}

// 할 일 한 줄 (지금은 글자만. 체크박스와 × 버튼은 F2, F3에서 추가)
function TodoItem({ todo }: Props) {
  return (
    <li className="todo-item">
      <span className="todo-text">{todo.text}</span>
    </li>
  )
}

export default TodoItem
