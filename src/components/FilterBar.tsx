import type { Filter } from '../lib/todos'

type Props = {
  filter: Filter
  onChange: (filter: Filter) => void
}

// 버튼에 보일 이름과 필터 값의 짝
const options: { value: Filter; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'active', label: '진행 중' },
  { value: 'done', label: '완료' },
]

// 전체 / 진행 중 / 완료 필터 버튼
function FilterBar({ filter, onChange }: Props) {
  return (
    <div className="filter-bar">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          // aria-pressed: 지금 선택된 버튼인지 화면 읽기 프로그램에 알려 줌 (CSS 강조에도 사용)
          aria-pressed={filter === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export default FilterBar
