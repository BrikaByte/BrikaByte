import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const sizes = { phone: [360, 740], tablet: [820, 1180], landscape: [844, 390], laptop: [1280, 720], desktop: [1920, 1080] } as const;

/** Fail on anything the browser complains about, including missing files. */
function watch(page: Page) {
  const problems: string[] = [];
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push(m.text()));
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
  return problems;
}
const visit = async (page: Page, path = '') => { await page.goto(path); await page.waitForLoadState('networkidle'); };

for (const [name, [width, height]] of Object.entries(sizes)) {
  test(`${name}: loads clean, nothing spills sideways, no axe violations`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const problems = watch(page);
    await visit(page);
    // Lazy images only load when reached.
    for (const s of await page.locator('section').all()) await s.scrollIntoViewIfNeeded();
    await page.waitForLoadState('networkidle');
    for (const b of await page.locator('[data-service]').all()) await b.click();
    await page.waitForTimeout(1200); // he is celebrating
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
    expect(problems).toEqual([]);
  });
}

test('every link inside the page has a target', async ({ page }) => {
  await visit(page);
  for (const href of await page.locator('a[href^="#"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!)))
    await expect(page.locator(href), href).toHaveCount(1);
});

test('head points at files that exist under the subpath', async ({ page, request }) => {
  await visit(page);
  const icons = await page.locator('link[rel*="icon"]').evaluateAll((ls) => ls.map((l) => (l as HTMLLinkElement).href));
  for (const url of [...icons, new URL('og.png', page.url()).href]) expect((await request.get(url)).status(), url).toBe(200);
});

test('unknown address shows the 404 page with a way home', async ({ page }) => {
  await page.goto('nothing-here');
  await expect(page.locator('h1')).toBeVisible();
  await page.getByRole('link', { name: 'BrikaByte, home' }).click();
  await expect(page).toHaveURL(/\/BrikaByte\/$/);
});

test('the brik opens and closes from the keyboard, and he reacts', async ({ page }) => {
  await visit(page);
  const area = page.locator('#services');
  const him = area.locator('[data-rig]');
  const buttons = area.locator('[data-service]');
  await expect(buttons).toHaveCount(4);
  await expect(area.locator('#d-apps')).toBeHidden();

  await buttons.first().focus();
  await page.keyboard.press('Enter');
  await expect(buttons.first()).toHaveAttribute('aria-expanded', 'true');
  await expect(area.locator('#d-apps')).toBeVisible();
  await expect(him).toHaveAttribute('data-pose', 'surprised');
  await expect(him).toHaveAttribute('data-pose', 'think');

  for (let i = 1; i < 4; i++) { await page.keyboard.press('Tab'); await page.keyboard.press('Space'); }
  await expect(area.locator('[data-flap].is-open')).toHaveCount(4);
  await expect(him).toHaveAttribute('data-pose', 'celebrate');
  await page.keyboard.press('Space');
  await expect(area.locator('[data-flap].is-open')).toHaveCount(3);
});

test('a corner can be tapped or pulled, and a short pull springs back', async ({ page }) => {
  await visit(page);
  const brik = page.locator('[data-brik]');
  await brik.scrollIntoViewIfNeeded();
  const b = (await brik.boundingBox())!;
  const point = (x: number, y: number) => [b.x + b.width * x, b.y + b.height * y] as const;
  const pull = async (to: readonly [number, number]) => {
    await page.mouse.move(...point(0.4, 0.4));
    await page.mouse.down();
    await page.mouse.move(...to, { steps: 6 });
    await page.mouse.up();
  };
  const apps = page.locator('[data-service="apps"]');
  await pull(point(0.32, 0.32));
  await expect(apps).toHaveAttribute('aria-expanded', 'false');
  await pull(point(0.02, 0.02));
  await expect(apps).toHaveAttribute('aria-expanded', 'true');
  await page.waitForTimeout(500);
  await page.mouse.click(...point(0.1, 0.1));
  await expect(apps).toHaveAttribute('aria-expanded', 'false');
  await page.mouse.click(...point(0.6, 0.4));
  await expect(page.locator('[data-service="automation"]')).toHaveAttribute('aria-expanded', 'true');
});

test('the header fits narrow phones and the hero button is on the first screen', async ({ page }) => {
  for (const [width, height] of [[320, 640], [360, 640], [390, 844], [844, 390], [1280, 720], [1366, 768]]) {
    await page.setViewportSize({ width, height });
    await visit(page);
    for (const a of await page.locator('nav a:visible').all()) {
      const b = (await a.boundingBox())!;
      expect(b.x + b.width, `nav at ${width}`).toBeLessThanOrEqual(width);
    }
    const cta = (await page.locator('.hero .button').boundingBox())!;
    expect(cta.y + cta.height, `button at ${width}x${height}`).toBeLessThanOrEqual(height);
  }
});

test('the hero button opens the first corner', async ({ page }) => {
  await visit(page);
  await page.getByRole('link', { name: 'Open the brik' }).click();
  await expect(page.locator('[data-service="apps"]')).toHaveAttribute('aria-expanded', 'true');
});

test('a finger opens a corner along its fold and scrolls the page in other directions', async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage();
  await page.goto('http://localhost:4321/BrikaByte/');
  await page.waitForLoadState('networkidle');
  const cdp = await page.context().newCDPSession(page);
  const swipe = async (dx: number, dy: number) => {
    const b = (await page.locator('[data-brik]').boundingBox())!;
    const [x, y] = [b.x + b.width * 0.42, b.y + b.height * 0.42];
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', touchPoints: { x: number; y: number }[]) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    await touch('touchStart', [{ x, y }]);
    for (let i = 1; i <= 10; i++) await touch('touchMove', [{ x: x + (dx * i) / 10, y: y + (dy * i) / 10 }]);
    await touch('touchEnd', []);
    await page.waitForTimeout(600);
  };
  await page.locator('[data-brik]').evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const apps = page.locator('[data-service="apps"]');
  const top = () => page.evaluate(() => Math.round(scrollY));
  const before = await top();
  await swipe(0, -150);
  expect(await top()).toBeGreaterThan(before + 50);
  await expect(apps).toHaveAttribute('aria-expanded', 'false');

  await page.locator('[data-brik]').evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const still = await top();
  await swipe(-140, -140);
  await expect(apps).toHaveAttribute('aria-expanded', 'true');
  expect(Math.abs((await top()) - still)).toBeLessThan(5);
});

test('he settles back after a poke, with the right brik in hand', async ({ page }) => {
  await visit(page);
  const him = page.locator('[data-host] [data-rig]');
  await expect(him).toHaveAttribute('data-pose', 'wink', { timeout: 6000 });
  for (const pose of ['surprised', 'eat']) {
    await page.locator('[data-host]').click();
    await expect(him).toHaveAttribute('data-pose', pose);
    await expect(him).toHaveAttribute('data-pose', 'wink');
  }
  await expect(him.locator('.p-brik[data-in~="wink"]').last()).toBeVisible();
  await expect(him.locator('.p-brik[data-in="eat"]').last()).toBeHidden();
});

test('the contact form drafts a GitHub issue and refuses an empty one', async ({ page, context }) => {
  await context.route('https://github.com/**', (r) => r.fulfill({ body: 'ok' }));
  await visit(page);
  const need = page.getByLabel('What do you need?');
  const send = page.getByRole('button', { name: 'Write it up on GitHub' });
  await send.click();
  await expect(need).toBeFocused();
  await expect(need).toHaveAttribute('aria-invalid', 'true');

  await need.fill('é'.repeat(3000));
  await send.click();
  await expect(need).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('[data-error]')).toContainText(/long/i);

  await page.getByRole('radio', { name: 'Automation' }).check();
  await need.fill('Rename 400 files & send them');
  const [draft] = await Promise.all([context.waitForEvent('page'), send.click()]);
  const url = new URL(draft.url());
  expect(url.origin + url.pathname).toBe('https://github.com/BrikaByte/BrikaByte/issues/new');
  expect(url.searchParams.get('title')).toContain('Automation');
  expect(url.searchParams.get('body')).toContain('Rename 400 files & send them');
});

const running = (page: Page) => page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);

test('motion can be paused, and stays paused after a reload', async ({ page }) => {
  await visit(page);
  expect(await running(page)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Pause motion' }).click();
  await page.waitForTimeout(100);
  expect(await running(page)).toBe(0);
  await visit(page);
  await page.waitForTimeout(300);
  expect(await running(page)).toBe(0);
  await expect(page.getByRole('button', { name: 'Play motion' })).toBeVisible();
});

test('reduced motion: nothing moves, everything still works', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await visit(page);
  expect(await running(page)).toBe(0);
  await page.locator('[data-service="apps"]').click();
  await expect(page.locator('#d-apps')).toBeVisible();
  expect(await running(page)).toBe(0);
});

test('without JavaScript every word is readable and the form still points at GitHub', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto('http://localhost:4321/BrikaByte/');
  for (const id of ['apps', 'automation', 'open-source', 'services']) await expect(page.locator(`#d-${id} p`)).toBeVisible();
  await expect(page.locator('form')).toHaveAttribute('action', /github\.com\/BrikaByte\/BrikaByte\/issues\/new$/);
});

test('keyboard focus shows on the main buttons', async ({ page }) => {
  for (const path of ['', 'nope']) {
    await visit(page, path);
    const button = page.locator('.night .button').first();
    await button.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(button).toBeFocused();
    const [ring, ground] = await button.evaluate((b) => [getComputedStyle(b).outlineColor, getComputedStyle(b.closest('.night')!).backgroundColor]);
    expect(ring).not.toBe(ground);
  }
});

test('he celebrates on screen when the last corner opens, or on phones once scrolled to, and never floats', async ({ page }) => {
  for (const [width, height] of [[1920, 1200], [1920, 1080], [1366, 768], [1024, 700], [900, 1200], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await visit(page);
    for (const b of await page.locator('[data-service]').all()) await b.click();
    await page.waitForTimeout(500);
    const rig = page.locator('#services [data-rig]');
    await expect(rig).toHaveAttribute('data-pose', 'celebrate');
    if (width <= 896) await rig.scrollIntoViewIfNeeded(); // he stands under the list there
    await expect(rig).toBeInViewport({ ratio: 0.3 });
    await expect(rig).not.toHaveAttribute('data-off');
    // His cut edge is at the bottom of the window, below it, or on the counter
    const gap = await rig.evaluate((r) => { const s = r.closest('section')!.getBoundingClientRect(); return Math.min(innerHeight, s.bottom - 10) - r.getBoundingClientRect().bottom; });
    expect(gap).toBeLessThan(2);
    await visit(page, 'nope');
    expect(await page.locator('.rig').evaluate((r) => r.closest('.page')!.getBoundingClientRect().bottom - 10 - r.getBoundingClientRect().bottom)).toBeLessThan(2);
  }
});

test('the hero text keeps clear of his tassel and the brik he raises', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); // poses apply at once
  for (const [width, height] of [[900, 700], [1024, 768], [1100, 700], [1180, 620], [1180, 820], [1280, 660], [1366, 700], [1440, 740], [1536, 768], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    await visit(page);
    const overlap = await page.evaluate(() => {
      document.querySelector<HTMLElement>('.hero .rig')!.dataset.pose = 'wave';
      const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      const tassel = box('.hero .p-tassel img');
      const brik = box('.hero .p-brik[data-in~="wave"] img');
      // The tilted brik's box has empty corners that reach the heading, so it is only held against the paragraph
      return Math.max(...[['.words h1', tassel], ['.words p', tassel], ['.words p', brik]].flatMap(([s, t]: any) => {
        const e = document.querySelector(s)!;
        const r = document.createRange();
        r.selectNodeContents(e);
        return [...r.getClientRects()].filter((l) => l.bottom > t.top && l.top < t.bottom).map((l) => l.right - t.left);
      }));
    });
    expect(overlap, `${width}x${height}`).toBeLessThan(0);
  }
});

test('his arm never jumps, however fast he is poked', async ({ page }) => {
  await visit(page);
  await page.waitForTimeout(3200);
  for (const gap of [250, 400, 600, 900]) {
    const worst = await page.evaluate(async (gap) => {
      const host = document.querySelector<HTMLElement>('[data-host]')!;
      const arm = host.querySelector('.p-arm-l')!;
      const frame = () => new Promise<number>(requestAnimationFrame);
      let [worst, last, then, next, pokes] = [0, arm.getBoundingClientRect().top, await frame(), 0, 0];
      while (pokes < 8) {
        const now = await frame();
        const top = arm.getBoundingClientRect().top;
        // Speed, so that a slow machine dropping frames does not count as a jump
        worst = Math.max(worst, Math.abs(top - last) / Math.max(16, now - then));
        [last, then] = [top, now];
        if (now > next) { host.click(); pokes++; next = now + gap; }
      }
      return worst;
    }, gap);
    expect(worst, `${gap}ms between pokes`).toBeLessThan(3); // px per ms
  }
});
