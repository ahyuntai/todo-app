import { describe, expect, it } from 'vitest'
import { addTodo, type Todo } from './todos'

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
