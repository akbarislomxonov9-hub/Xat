import { test, expect } from '@playwright/test';

/**
 * Asosiy foydalanuvchi oqimi testi:
 * yaratish -> tayyor link -> qabul qiluvchi sahifasini ochish -> javob yuborish
 *
 * Ishga tushirish:
 *   npm i -D @playwright/test && npx playwright install chromium
 *   npx playwright test tests/e2e/main-flow.spec.ts
 * (Server port 3000 da ishlab turishi kerak.)
 */
const BASE_URL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3000';

test('xat yaratish -> link -> ochish -> javob yuborish', async ({ page }) => {
  await page.goto(BASE_URL);

  // Kirish animatsiyasini o‘tkazib yuborish (agar ko‘rinsa).
  const skipBtn = page.getByRole('button', { name: /o‘tkazib yuborish|пропустить|skip/i });
  if (await skipBtn.isVisible({ timeout: 2500 }).catch(() => false)) {
    await skipBtn.click();
  }

  // Katalogga o‘tish va birinchi xat turini tanlash.
  await page.getByRole('button', { name: /xat yaratish|создать письмо|create letter/i }).first().click();
  await expect(page).toHaveURL(/\/create/);

  await page.getByRole('button', { name: /sevgi izhori|признание в любви|love confession/i }).click();
  await expect(page).toHaveURL(/\/create\/sevgi-izhori/);

  await page.getByRole('button', { name: /tahrirlashga o‘tish|перейти к редактору|continue to edit/i }).click();
  await expect(page).toHaveURL(/\/create\/sevgi-izhori\/edit/);

  // Formani to‘ldirish.
  await page.locator('#xat-from').fill('Aziz');
  await page.locator('#xat-to').fill('Madina');
  await page.locator('#xat-message').fill('Salom Madina! Bu avtomatik sinov xati.');

  // Xatni yaratish (yuklash animatsiyasi kamida 3 s davom etadi).
  await page.getByRole('button', { name: /uz xatimni yaratish|создать письмо|create my letter/i }).click();
  await expect(page).toHaveURL(/\/ready\//, { timeout: 15000 });

  // Tayyor sahifadan qabul qiluvchi havolasini olish.
  const letterUrlInput = page.locator('input[readonly]').first();
  const letterUrl = await letterUrlInput.inputValue();
  expect(letterUrl).toMatch(/\/x\//);

  // Qabul qiluvchi sahifasini ochish.
  await page.goto(letterUrl);
  await expect(page.getByText(/Madina, sizga xat keldi/i)).toBeVisible();

  // Konvertni ochish.
  await page.getByRole('button', { name: /konvertni ochish/i }).click();
  await expect(page.getByText(/Hammasini ko‘rsatish/i).or(page.getByText(/Bu avtomatik sinov xati/i))).toBeVisible();

  // Javob yozish va yuborish.
  await page.getByRole('button', { name: /^Javob yozish$/i }).click();
  await page.getByPlaceholder(/Ismingiz/i).fill('Madina');
  await page.getByPlaceholder(/iliq javobingizni/i).fill('Rahmat, Aziz! Juda xursand bo‘ldim.');
  await page.getByRole('button', { name: /javobni yuborish/i }).click();

  await expect(page.getByText(/Javobingiz yuborildi!/i)).toBeVisible();
});
