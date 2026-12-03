import { describe, expect, it } from 'vitest'
import { addTodo, countActive, deleteTodo, filterTodos, toggleTodo, type Todo } from './todos'

// 테스트에 쓸 기존 할 일 하나
const existing: Todo = {
  id: 'existing-1',
  text: '운동하기',
  done: false,
  createdAt: '2026-12-01T09:00:00.000Z',
}

describe('addTodo', () => {
  it('빈 목록에 새 할 일을 done: false로 추가한다', () => {
    const result = addTodo([], '장보기')

    expect(result).toHaveLength(1)
    expect(result[0].text).toBe('장보기')
    expect(result[0].done).toBe(false)
    expect(result[0].id).not.toBe('')
    // createdAt이 올바른 ISO 시각 문자열인지
    expect(new Date(result[0].createdAt).toISOString()).toBe(result[0].createdAt)
  })

  it('새 할 일을 목록 맨 앞에 추가한다', () => {
    const result = addTodo([existing], '장보기')

    expect(result).toHaveLength(2)
    expect(result[0].text).toBe('장보기')
    expect(result[1]).toBe(existing)
  })

  it('원래 목록을 고치지 않는다', () => {
    const original = [existing]
    addTodo(original, '장보기')

    expect(original).toEqual([existing])
  })

  it('앞뒤 공백을 지우고 저장한다', () => {
    const result = addTodo([], '  장보기 ')

    expect(result[0].text).toBe('장보기')
  })

  it('빈 문자열이면 목록이 그대로다', () => {
    const original = [existing]
    const result = addTodo(original, '')

    expect(result).toBe(original)
  })

  it('공백만 있으면 목록이 그대로다', () => {
    const original = [existing]
    const result = addTodo(original, '   ')

    expect(result).toBe(original)
  })

  it('두 번 추가하면 id가 서로 다르다', () => {
    const result = addTodo(addTodo([], '장보기'), '책 읽기')

    expect(result[0].id).not.toBe(result[1].id)
  })
})

// 진행 중 2개 + 완료 1개가 섞인 목록
const a: Todo = { id: 'a', text: '장보기', done: false, createdAt: '2026-12-01T09:00:00.000Z' }
const b: Todo = { id: 'b', text: '운동하기', done: true, createdAt: '2026-12-01T10:00:00.000Z' }
const c: Todo = { id: 'c', text: '책 읽기', done: false, createdAt: '2026-12-01T11:00:00.000Z' }
const mixed = [a, b, c]

describe('toggleTodo', () => {
  it('지정한 할 일의 done을 반대로 바꾼다', () => {
    const result = toggleTodo(mixed, 'a')

    expect(result[0].done).toBe(true)
  })

  it('두 번 부르면 원래대로 돌아온다', () => {
    const result = toggleTodo(toggleTodo(mixed, 'a'), 'a')

    expect(result[0].done).toBe(false)
    expect(result).toEqual(mixed)
  })

  it('다른 할 일은 그대로 둔다', () => {
    const result = toggleTodo(mixed, 'a')

    expect(result).toHaveLength(3)
    expect(result[1]).toBe(b)
    expect(result[2]).toBe(c)
  })

  it('원래 목록과 할 일을 고치지 않는다', () => {
    const original = [a, b, c]
    toggleTodo(original, 'a')

    expect(original).toEqual([a, b, c])
    expect(a.done).toBe(false)
  })
})

describe('deleteTodo', () => {
  it('가운데 할 일을 지우고 나머지 순서는 그대로 둔다', () => {
    const result = deleteTodo(mixed, 'b')

    expect(result).toEqual([a, c])
  })

  it('없는 id면 목록이 그대로다', () => {
    const result = deleteTodo(mixed, 'zzz')

    expect(result).toEqual([a, b, c])
  })

  it('원래 목록을 고치지 않는다', () => {
    const original = [a, b, c]
    deleteTodo(original, 'b')

    expect(original).toEqual([a, b, c])
  })

  it('하나뿐인 할 일을 지우면 빈 목록이다', () => {
    expect(deleteTodo([a], 'a')).toEqual([])
  })
})

describe('countActive', () => {
  it('빈 목록이면 0이다', () => {
    expect(countActive([])).toBe(0)
  })

  it('완료 안 된 할 일 개수를 센다', () => {
    expect(countActive(mixed)).toBe(2)
  })

  it('모두 완료됐으면 0이다', () => {
    const allDone = mixed.map((todo) => ({ ...todo, done: true }))

    expect(countActive(allDone)).toBe(0)
  })
})

describe('filterTodos', () => {
  // 순서 확인용으로 완료된 할 일을 하나 더: 진행 a, 완료 b, 진행 c, 완료 d
  const d: Todo = { id: 'd', text: '빨래하기', done: true, createdAt: '2026-12-01T12:00:00.000Z' }
  const four = [a, b, c, d]

  it('all이면 전부를 원래 순서대로 돌려준다', () => {
    expect(filterTodos(four, 'all')).toEqual([a, b, c, d])
  })

  it('active이면 완료 안 된 할 일만 순서대로 돌려준다', () => {
    expect(filterTodos(four, 'active')).toEqual([a, c])
  })

  it('done이면 완료된 할 일만 순서대로 돌려준다', () => {
    expect(filterTodos(four, 'done')).toEqual([b, d])
  })

  it('빈 목록이면 어떤 필터든 빈 목록이다', () => {
    expect(filterTodos([], 'all')).toEqual([])
    expect(filterTodos([], 'active')).toEqual([])
    expect(filterTodos([], 'done')).toEqual([])
  })

  it('원래 목록을 고치지 않는다', () => {
    const original = [a, b, c, d]
    filterTodos(original, 'active')

    expect(original).toEqual([a, b, c, d])
  })
})
