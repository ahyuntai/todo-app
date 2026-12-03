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

  // 아래부터: 배열 안 항목이 깨져 있어도 앱이 멈추지 않게 (FIX-A1)
  const ok: Todo = { id: '1', text: '장보기', done: false, createdAt: '2026-12-02T09:00:00.000Z' }

  it('null·숫자·문자열 같은 항목은 빼고 정상 항목만 남긴다', () => {
    expect(parseTodos(JSON.stringify([null, 1, 'abc', ok]))).toEqual([ok])
    expect(parseTodos('[null]')).toEqual([])
  })

  it('필드가 빠졌거나 종류가 틀린 항목은 뺀다', () => {
    const broken = [
      { text: 'id 없음', done: false, createdAt: ok.createdAt },
      { id: '2', done: false, createdAt: ok.createdAt },
      { id: '3', text: 123, done: false, createdAt: ok.createdAt },
      { id: '4', text: '완료가 글자', done: 'yes', createdAt: ok.createdAt },
      { id: '5', text: '시각 없음', done: false },
    ]
    expect(parseTodos(JSON.stringify([...broken, ok]))).toEqual([ok])
  })

  it('id가 겹치면 처음 나온 항목만 남긴다', () => {
    const dup: Todo = { ...ok, text: '중복' }
    expect(parseTodos(JSON.stringify([ok, dup]))).toEqual([ok])
  })
})
