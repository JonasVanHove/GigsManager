import { expect, test } from '@playwright/test';
import { openAppTab } from './helpers/app';

test.describe('Dashboard keyboard shortcuts', () => {
  test('opens the shortcut guide with ? and closes it with Escape', async ({ page }) => {
    const tab = await openAppTab(page, 'gigs');

    await tab.evaluate(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: '?',
          shiftKey: true,
          bubbles: true,
          cancelable: true,
        })
      );
    });

    const guide = tab.getByRole('dialog', { name: 'Keyboard Shortcuts' });
    await expect(guide).toBeVisible();
    await tab.keyboard.press('Escape');
    await expect(guide).toHaveCount(0);
    await tab.close();
  });
});
