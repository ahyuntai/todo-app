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
