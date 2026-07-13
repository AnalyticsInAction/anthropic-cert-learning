import { expect, test } from '@playwright/test';

test('home exposes the complete learning path', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: /Learn the decision/ })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open session' })).toHaveCount(4);
  await expect(page.getByRole('link', { name: 'Take the baseline' }).first()).toBeVisible();
});

test('session supports immediate retrieval and local progress', async ({ page }) => {
  await page.goto('./sessions/control-the-loop/');
  await expect(page.getByRole('heading', { name: 'Control the agentic loop' })).toBeVisible();
  await expect(page.locator('.lesson-card[data-atom-id]')).toHaveCount(4);
  await page.getByText('Test yourself immediately').first().click();
  await page.getByRole('button', { name: 'Yes, record correct' }).first().click();
  await expect(page.getByText(/Recorded as correct/)).toBeVisible();
  const saved = await page.evaluate(() => localStorage.getItem('anthropic-cert-learning-progress-v1'));
  expect(saved).toContain('loop-stop-reason');
});

test('voice session can be copied with a clipboard fallback', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./sessions/control-the-loop/');
  await page.getByRole('button', { name: 'Copy voice session' }).click();
  await expect(page.getByText('Complete voice session copied.')).toBeVisible();
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  expect(clipboard).toContain('You are my spoken tutor');
  expect(clipboard).toContain('ATOM 1');
});

test('baseline scores and explains answers', async ({ page }) => {
  await page.goto('./assessment/baseline/');
  for (const card of await page.locator('.question-card').all()) {
    await card.locator('input[type="radio"]').first().check();
  }
  await page.getByRole('button', { name: 'Score and explain' }).click();
  await expect(page.locator('[data-assessment-summary]')).toBeVisible();
  await expect(page.locator('.question-result:not([hidden])')).toHaveCount(8);
});

test('final scenario is distinct and fits the viewport', async ({ page }) => {
  await page.goto('./assessment/scenario/');
  await expect(page.getByRole('heading', { name: 'Integrated customer-support scenario' })).toBeVisible();
  await expect(page.locator('.question-card')).toHaveCount(8);
  const dimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
});

test('unsupported speech is explained without exposing broken controls', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: undefined, configurable: true });
  });
  await page.goto('./sessions/control-the-loop/');
  await expect(page.getByText('Read-aloud is not supported by this browser.')).toBeVisible();
  await expect(page.locator('[data-speech-controls]')).toBeHidden();
});

test('progress page imports and exports local state controls', async ({ page }) => {
  await page.goto('./progress/');
  await expect(page.getByRole('heading', { name: 'Your learning record' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Export progress' })).toBeVisible();
  await expect(page.getByText('Control the agentic loop')).toBeVisible();
});

test('packet JSON and catalogue are directly addressable', async ({ request }) => {
  const packet = await request.get('./packets/control-the-loop.json');
  expect(packet.ok()).toBeTruthy();
  const packetBody = await packet.json();
  expect(packetBody.atoms).toHaveLength(4);
  expect(packetBody.voiceSessionText).toContain('Begin now');

  const catalogue = await request.get('./data/catalog.json');
  expect(catalogue.ok()).toBeTruthy();
  const catalogueBody = await catalogue.json();
  expect(catalogueBody.packets).toHaveLength(4);
  expect(catalogueBody.atoms).toHaveLength(16);
  expect(catalogueBody.atoms[0].sourceUrl).toContain('/content/curriculum.json');

  const serviceWorker = await request.get('./sw.js');
  expect(serviceWorker.ok()).toBeTruthy();
  expect(await serviceWorker.text()).toContain("const CACHE_NAME = 'ccarf-learning-v1'");
});
