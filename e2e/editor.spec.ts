import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const key = 'typearabic.settings';
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify({ state: { layoutChosen: true }, version: 1 }));
    }
  });
  await page.goto('/');
  await page.locator('.cm-content').waitFor();
  await page.locator('.cm-content').click();
});

test('types Arabic with the phonetic layout', async ({ page }) => {
  await page.keyboard.type('abt');
  await expect(page.locator('.cm-content')).toContainText('ابت');
});

test('separates ha from ha with the shift key', async ({ page }) => {
  await page.keyboard.type('h ');
  await page.keyboard.type('H');
  const text = await page.locator('.cm-content').innerText();
  expect(text).toContain('ه');
  expect(text).toContain('ح');
});

test('puts hamza carriers on Alt', async ({ page }) => {
  await page.keyboard.down('Alt');
  await page.keyboard.press('a');
  await page.keyboard.up('Alt');
  await expect(page.locator('.cm-content')).toContainText('أ');
});

test('finds a word regardless of harakat', async ({ page }) => {
  await page.keyboard.type('ktab');
  await expect(page.locator('.cm-content')).toContainText('كتاب');
  await page.keyboard.press('Control+f');

  // Query with harakat, document without: they must still match.
  const field = page.getByPlaceholder('Search text');
  await field.fill('كِتَاب');

  await expect(page.getByText(/1 of 1/)).toBeVisible();
});

test('inserts a glyph from the keyboard map sidebar', async ({ page }) => {
  await page.keyboard.press('Control+Shift+K');
  const sidebar = page.getByRole('complementary', { name: 'Keyboard map' });
  await expect(sidebar).toBeVisible();

  await sidebar.getByRole('button', { name: 'Insert س (sin)' }).click();
  await expect(page.locator('.cm-content')).toContainText('س');
});

test('collapses the keyboard map sidebar and remembers it', async ({ page }) => {
  await page.keyboard.press('Control+Shift+K');
  const sidebar = page.getByRole('complementary', { name: 'Keyboard map' });
  await expect(sidebar).toHaveAttribute('data-state', 'open');

  await page.keyboard.press('Control+Shift+K');
  await expect(sidebar).toHaveAttribute('data-state', 'closed');

  // The open state is a persisted setting, so it survives a reload.
  await page.keyboard.press('Control+Shift+K');
  await page.reload();
  await page.locator('.cm-content').waitFor();
  await expect(page.getByRole('complementary', { name: 'Keyboard map' })).toHaveAttribute(
    'data-state',
    'open',
  );
});

test('flashes the key that was typed', async ({ page }) => {
  await page.keyboard.press('Control+Shift+K');
  await page.locator('.cm-content').click();
  await page.keyboard.press('b');

  const key = page.getByRole('complementary', { name: 'Keyboard map' }).getByRole('button', {
    name: 'Insert ب (ba)',
  });
  await expect(key).toHaveClass(/border-gold/);
});

test('rebinds a key in the custom keymap editor', async ({ page }) => {
  await page.keyboard.press('Control+Shift+K');
  const sidebar = page.getByRole('complementary', { name: 'Keyboard map' });

  await sidebar.getByRole('button', { name: 'Customise keys' }).click();
  await sidebar.getByRole('button', { name: 'Move alif to another key' }).click();
  await page.keyboard.press('s');
  await sidebar.getByRole('button', { name: 'Done customising' }).click();

  await page.locator('.cm-content').click();
  await page.keyboard.press('s');
  await expect(page.locator('.cm-content')).toContainText('ا');
  // The old key no longer produces alif.
  await expect(page.locator('.cm-content')).not.toContainText('س');
});

test('switches to dark mode and persists it', async ({ page }) => {
  await page.keyboard.press('Control+,');

  await page.getByRole('group', { name: 'Theme' }).getByRole('button', { name: 'Dark' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);

  await page.reload();
  await page.locator('.cm-content').waitFor();
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('scales the interface and persists the choice', async ({ page }) => {
  const scale = () =>
    page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--ui-scale').trim());

  expect(await scale()).toBe('1.15');

  await page.keyboard.press('Control+,');
  await page.getByRole('group', { name: 'Interface size' }).getByRole('button', { name: 'Larger' }).click();
  expect(await scale()).toBe('1.3');

  await page.reload();
  await page.locator('.cm-content').waitFor();
  expect(await scale()).toBe('1.3');
});

test('has no WCAG A or AA violations in the main view', async ({ page }) => {
  // Scoped to WCAG: the app shell is a desktop chrome, so axe's best-practice
  // landmark rules (which assume a document page) do not apply to it.
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations).toEqual([]);
});