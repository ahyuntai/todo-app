import { useState, type FormEvent } from 'react'

type Props = {
  onAdd: (text: string) => void
}

// 입력창 + "추가" 버튼
// 타이핑 중인 글자는 이 컴포넌트가 직접 갖고 있다가, 추가하면 App에 넘기고 비운다.
function TodoInput({ onAdd }: Props) {
  const [text, setText] = useState('')

  // form으로 감싸서 Enter와 "추가" 버튼 클릭이 모두 여기로 온다.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault() // 페이지가 새로고침되지 않게 막는다
    onAdd(text)
    setText('')
  }

  return (
    <form className="todo-input" onSubmit={handleSubmit}>
      <input
        type="text"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="할 일을 입력하세요"
        aria-label="할 일 입력"
      />
      <button type="submit">추가</button>
    </form>
  )
}

export default TodoInput
