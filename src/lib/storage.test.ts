import { describe, expect, it } from 'vitest'
import { parseTodos } from './storage'
import type { Todo } from './todos'

describe('parseTodos', () => {
  it('저장된 값이 없으면(null) 빈 목록', () => {
    expect(parseTodos(null)).toEqual([])
  })

  it('깨진 JSON이면 멈추지 않고 빈 목록', () => {
    expect(parseTodos('abc')).toEqual([])
  })

  it('배열이 아닌 값이면 빈 목록', () => {
    expect(parseTodos('{"a":1}')).toEqual([])
    expect(parseTodos('"hello"')).toEqual([])
    expect(parseTodos('null')).toEqual([])
  })

  it('정상 값이면 저장했던 할 일 목록을 그대로 돌려준다', () => {
    const todos: Todo[] = [
      { id: '1', text: '장보기', done: false, createdAt: '2026-12-02T09:00:00.000Z' },
      { id: '2', text: '운동하기', done: true, createdAt: '2026-12-02T08:00:00.000Z' },
    ]
    expect(parseTodos(JSON.stringify(todos))).toEqual(todos)
  })
})
