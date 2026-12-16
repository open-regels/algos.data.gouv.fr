import { expect, test } from '@playwright/test'
import { findViolations } from './axe.ts'

test('the Dutch catalogue is in Dutch, links to the Dutch pages of the records and has no axe violation of WCAG 2.1 AA', async ({ page }) => {
  await page.goto('/nl')
  await expect(page.locator('html')).toHaveAttribute('lang', 'nl')
  const main = page.getByRole('main')
  await expect(main.getByRole('group', { name: 'Domein' })).toBeVisible()
  await expect(main.getByRole('combobox', { name: 'Sorteren op' })).toBeVisible()
  expect(await findViolations(page)).toEqual([])

  await main.getByRole('heading', { level: 2 }).first().getByRole('link').click()
  await expect(page).toHaveURL(/\/nl\/regles\//)
  await expect(page.locator('html')).toHaveAttribute('lang', 'nl')
  expect(await findViolations(page)).toEqual([])
})

test('a filter of the catalogue keeps its address in Dutch', async ({ page }) => {
  await page.goto('/nl?domaine=solidarity')
  const main = page.getByRole('main')
  await expect(main.getByRole('status')).toHaveText('1 regel')
  await expect(main.getByRole('group', { name: 'Domein' }).getByRole('radio', { name: /^Solidariteit/ })).toBeChecked()
})

test('the language selector leads to the same page in the other language', async ({ page }, testInfo) => {
  await page.goto('/regles/prestagri-aide-scolarite')
  if (testInfo.project.name === 'white-label') {
    await page.getByRole('navigation', { name: 'Langue du site' }).getByRole('link', { name: 'Nederlands' }).click()
  }
  else {
    // the generated page answers the selector once Vue has hydrated it
    await expect(async () => {
      await page.getByRole('button', { name: /^FR/ }).first().click()
      await page.getByRole('link', { name: 'NL - Nederlands' }).first().click({ timeout: 500 })
    }).toPass()
  }
  await expect(page).toHaveURL(/\/nl\/regles\/prestagri-aide-scolarite$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'nl')
})
