import type { Todo } from '../lib/todos'

type Props = {
  todo: Todo
  onToggle: (id: string) => void
}

// 할 일 한 줄 (체크박스 + 글자. × 버튼은 F3에서 추가)
function TodoItem({ todo, onToggle }: Props) {
  return (
    // 완료된 할 일에는 done 클래스를 붙여 CSS에서 취소선을 긋는다
    <li className={todo.done ? 'todo-item done' : 'todo-item'}>
      {/* label로 감싸면 글자를 눌러도 체크된다 */}
      <label>
        <input
          type="checkbox"
          checked={todo.done}
          onChange={() => onToggle(todo.id)}
          aria-label={`${todo.text} 완료`}
        />
        <span className="todo-text">{todo.text}</span>
      </label>
    </li>
  )
}

export default TodoItem
