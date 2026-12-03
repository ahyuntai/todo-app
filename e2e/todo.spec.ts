import { expect, test } from '@playwright/test'

// 전체 흐름: 추가 → 완료 체크 → "완료" 필터 → 삭제 → 새로고침 후 유지
// Playwright는 테스트마다 새 브라우저 저장소로 시작하므로 처음엔 빈 목록이다.
test('할 일 추가·체크·필터·삭제 후 새로고침해도 목록이 유지된다', async ({ page }) => {
  await page.goto('/')

  const input = page.getByRole('textbox', { name: '할 일 입력' })
  const items = page.getByRole('listitem')
  // 할 일 글자만 (한 줄 안의 × 버튼 글자는 빼고 읽기 위해)
  const texts = page.locator('.todo-text')
  const count = page.getByText(/남은 할 일 \d+개/)

  // 처음 화면: 빈 목록
  await expect(page.getByText('할 일이 없습니다')).toBeVisible()
  await expect(count).toHaveText('남은 할 일 0개')

  // 1) 할 일 3개 추가 (Enter와 "추가" 버튼 둘 다 사용)
  await input.fill('장보기')
  await input.press('Enter')
  await input.fill('운동하기')
  await page.getByRole('button', { name: '추가' }).click()
  await input.fill('책 읽기')
  await input.press('Enter')

  // 새 할 일이 맨 위, 입력창은 비워짐
  await expect(texts).toHaveText(['책 읽기', '운동하기', '장보기'])
  await expect(input).toHaveValue('')
  await expect(count).toHaveText('남은 할 일 3개')

  // 2) "운동하기" 완료 체크
  const exerciseCheckbox = page.getByRole('checkbox', { name: '운동하기 완료' })
  await exerciseCheckbox.check()
  await expect(exerciseCheckbox).toBeChecked()
  await expect(count).toHaveText('남은 할 일 2개')

  // 3) "완료" 필터: 체크한 1개만 보인다
  const doneFilter = page.getByRole('button', { name: '완료', exact: true })
  await doneFilter.click()
  await expect(doneFilter).toHaveAttribute('aria-pressed', 'true')
  await expect(texts).toHaveText(['운동하기'])

  // 4) "전체"로 돌아가 "장보기" 삭제
  await page.getByRole('button', { name: '전체' }).click()
  await items.filter({ hasText: '장보기' }).getByRole('button', { name: '삭제' }).click()
  await expect(texts).toHaveText(['책 읽기', '운동하기'])
  await expect(count).toHaveText('남은 할 일 1개')

  // 5) 새로고침해도 목록과 체크 상태가 그대로, 필터는 "전체"로 돌아감
  await page.reload()
  await expect(texts).toHaveText(['책 읽기', '운동하기'])
  await expect(page.getByRole('checkbox', { name: '운동하기 완료' })).toBeChecked()
  await expect(page.getByRole('checkbox', { name: '책 읽기 완료' })).not.toBeChecked()
  await expect(count).toHaveText('남은 할 일 1개')
  await expect(page.getByRole('button', { name: '전체' })).toHaveAttribute('aria-pressed', 'true')
})

// 같은 브라우저에서 탭 두 개를 열어 두고 써도 서로 덮어쓰지 않는다 (FIX-B1)
test('한 탭에서 바꾼 내용이 다른 탭에 바로 반영되고, 서로 덮어쓰지 않는다', async ({ context }) => {
  const tabA = await context.newPage()
  const tabB = await context.newPage()
  await tabA.goto('/')
  await tabB.goto('/')

  const add = async (tab: typeof tabA, text: string) => {
    const input = tab.getByRole('textbox', { name: '할 일 입력' })
    await input.fill(text)
    await input.press('Enter')
  }

  // B에서 추가하면 A에도 바로 보인다
  await add(tabB, '탭B 할 일')
  await expect(tabA.locator('.todo-text')).toHaveText(['탭B 할 일'])

  // A에서 추가해도 B의 할 일이 지워지지 않는다
  await add(tabA, '탭A 할 일')
  await expect(tabB.locator('.todo-text')).toHaveText(['탭A 할 일', '탭B 할 일'])

  // B에서 체크하면 A에도 체크·남은 개수가 반영된다
  await tabB.getByRole('checkbox', { name: '탭B 할 일 완료' }).check()
  await expect(tabA.getByRole('checkbox', { name: '탭B 할 일 완료' })).toBeChecked()
  await expect(tabA.getByText(/남은 할 일 \d+개/)).toHaveText('남은 할 일 1개')

  // 새 탭으로 열어도 두 할 일이 모두 저장돼 있다
  const tabC = await context.newPage()
  await tabC.goto('/')
  await expect(tabC.locator('.todo-text')).toHaveText(['탭A 할 일', '탭B 할 일'])
})

// 다른 탭에서 저장소를 통째로 지우면(localStorage.clear) 이 탭도 빈 목록이 된다 (FIX-B2)
test('다른 탭에서 저장소를 비우면 이 탭도 비워지고, 지운 목록이 되살아나지 않는다', async ({ context }) => {
  const tabA = await context.newPage()
  const tabB = await context.newPage()
  await tabA.goto('/')
  await tabB.goto('/')

  const input = tabA.getByRole('textbox', { name: '할 일 입력' })
  await input.fill('지울 할 일')
  await input.press('Enter')
  await expect(tabB.locator('.todo-text')).toHaveText(['지울 할 일'])

  // B에서 저장소 전체를 지운다 → A도 빈 목록
  await tabB.evaluate(() => localStorage.clear())
  await expect(tabA.getByText('할 일이 없습니다')).toBeVisible()

  // A에서 새로 추가해도 지운 할 일이 다시 저장되지 않는다
  await input.fill('새 할 일')
  await input.press('Enter')
  await expect(tabA.locator('.todo-text')).toHaveText(['새 할 일'])
  await expect(tabB.locator('.todo-text')).toHaveText(['새 할 일'])
})

// 휴대폰에서 뒤로 가기로 돌아오거나 숨겨졌던 탭이 다시 보이면, 그동안 놓친 변경을 다시 읽어 온다 (FIX-B2)
for (const [name, wakeUp] of [
  ['숨겨졌던 탭이 다시 보일 때', () => document.dispatchEvent(new Event('visibilitychange'))],
  [
    '뒤로 가기로 페이지가 복원될 때',
    () => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })),
  ],
] as const) {
  test(`${name} 놓친 변경을 다시 읽어 와 덮어쓰지 않는다`, async ({ context }) => {
    const tabA = await context.newPage()
    const tabB = await context.newPage()
    // A가 잠들어 있어서 storage 알림을 못 받는 상황을 흉내 낸다:
    // 앱이 storage 알림을 듣는 함수를 감싸서, window.asleep이 true면 알림을 버린다.
    await tabA.addInitScript(() => {
      const w = window as Window & { asleep?: boolean }
      const original = window.addEventListener.bind(window)
      window.addEventListener = ((type: string, listener: EventListener, options?: unknown) => {
        const wrapped: EventListener =
          type === 'storage' ? (event) => !w.asleep && listener(event) : listener
        return original(type, wrapped, options as AddEventListenerOptions)
      }) as typeof window.addEventListener
    })
    await tabA.goto('/')
    await tabB.goto('/')
    await tabA.evaluate(() => ((window as Window & { asleep?: boolean }).asleep = true))

    const inputB = tabB.getByRole('textbox', { name: '할 일 입력' })
    await inputB.fill('B에서 추가')
    await inputB.press('Enter')
    await expect(tabA.getByText('할 일이 없습니다')).toBeVisible()

    // A가 다시 깨어나면 B의 할 일이 보인다
    await tabA.evaluate(() => ((window as Window & { asleep?: boolean }).asleep = false))
    await tabA.evaluate(wakeUp)
    await expect(tabA.locator('.todo-text')).toHaveText(['B에서 추가'])

    // A에서 추가해도 B의 할 일이 남는다
    const inputA = tabA.getByRole('textbox', { name: '할 일 입력' })
    await inputA.fill('A에서 추가')
    await inputA.press('Enter')
    await expect(tabB.locator('.todo-text')).toHaveText(['A에서 추가', 'B에서 추가'])
  })
}
