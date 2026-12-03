import type { Todo } from '../lib/todos'

type Props = {
  todo: Todo
  onToggle: (id: string) => void
  onDelete: (id: string) => void
}

// 할 일 한 줄 (체크박스 + 글자 + × 삭제 버튼)
function TodoItem({ todo, onToggle, onDelete }: Props) {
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
      {/* 삭제 버튼은 label 바깥에 둬서 눌러도 체크가 바뀌지 않게 한다 */}
      <button
        type="button"
        className="todo-delete"
        aria-label="삭제"
        onClick={() => onDelete(todo.id)}
      >
        ×
      </button>
    </li>
  )
}

export default TodoItem
