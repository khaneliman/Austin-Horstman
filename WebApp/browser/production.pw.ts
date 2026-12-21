import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Page } from '@playwright/test';

const publicOrigin = 'https://austinhorstman.khaneliman.com';

test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status === 'skipped') return;
  await expect(page.locator('h1')).toHaveCount(1);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

const pagesBlockingScripts = new WeakSet<Page>();

async function withBlockedScripts(page: Page, action: () => Promise<void>) {
  pagesBlockingScripts.add(page);
  await page.route(/\.js(?:\?|$)/, (route) => route.abort());
  try {
    await action();
  } finally {
    await page.unroute(/\.js(?:\?|$)/);
    pagesBlockingScripts.delete(page);
  }
}

const runtimeTest = test.extend<{ runtimeErrors: string[] }>({
  runtimeErrors: [
    async ({ page, baseURL }, use) => {
      const errors: string[] = [];
      const origin = baseURL ?? 'http://127.0.0.1';
      page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
      page.on('console', (message) => {
        if (message.type() === 'error') {
          const text = message.text();
          if (pagesBlockingScripts.has(page) && text.includes('ERR_FAILED')) return;
          errors.push(`console.error: ${text}`);
        }
      });
      page.on('requestfailed', (request) => {
        const url = request.url();
        if (!url.startsWith(origin)) return;
        if (pagesBlockingScripts.has(page) && /\.js(?:\?|$)/.test(url)) return;
        errors.push(`requestfailed: ${request.method()} ${url} (${request.failure()?.errorText ?? 'unknown'})`);
      });
      page.on('response', (response) => {
        const url = response.url();
        if (!url.startsWith(origin)) return;
        if (response.status() >= 400) {
          errors.push(`http ${response.status()}: ${url}`);
        }
      });
      await use(errors);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

runtimeTest('legacy redirects and company entry points', async ({ page }) => {
  for (const [path, destination] of [
    ['/home', '/'],
    ['/index.html', '/'],
    ['/personal', '/personal/about'],
    ['/experience', '/experience/nri-na'],
    ['/projects/professional/corebts/nope', '/experience/corebts'],
    ['/personal/resume/education', '/personal/resume/education/foxvalley'],
    ['/personal/resume/employment', '/personal/resume'],
  ] as const) {
    await page.goto(path);
    await expect(page).toHaveURL(destination);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
  for (const [company, legacy] of [
    ['bestbuy', 'geeksquad'],
    ['corebts', 'corebts'],
    ['skyline', 'skyline'],
    ['nri-na', 'nri-na'],
    ['west', 'west'],
  ]) {
    await page.goto('/personal/resume/employment/' + company);
    await expect(page).toHaveURL(new RegExp('/experience/' + company + '$'));
    await page.goto('/projects/professional/' + legacy);
    await expect(page).toHaveURL(new RegExp('/experience/' + company + '$'));
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
});

runtimeTest('missing addresses stay visible and search returns to an indexable page', async ({ page }) => {
  const robots = page.locator('meta[name="robots"]');
  for (const path of ['/missing', '/projects/personal/missing', '/experience/missing']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
    await expect(page).toHaveURL(path);
    await expect(page).toHaveTitle('Page not found | Austin Horstman');
    await expect(page.locator('app-navbar [aria-current="page"]')).toHaveCount(0);
    await expect(robots).toHaveAttribute('content', 'noindex');
  }

  await page.getByRole('button', { name: 'Search portfolio' }).click();
  const search = page.getByRole('combobox');
  await search.fill('Resume');
  await search.press('Enter');
  await expect(page).toHaveURL('/personal/resume');
  await expect(robots).toHaveAttribute('content', 'index, follow');
});

runtimeTest('employment counts projects without treating each as a separate client', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/personal/resume');
  const timeline = page.getByRole('list', { name: 'Career timeline' });
  const role = timeline.getByRole('link', { name: /NRI-NA/ });
  await expect(role).not.toContainText('clients');
  await role.click();
  const heading = page.getByRole('heading', { name: 'Projects', exact: true });
  await expect(heading).toBeFocused();
  await expect
    .poll(() =>
      heading.evaluate(
        (element) =>
          element.getBoundingClientRect().top >=
          parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) - 1
      )
    )
    .toBe(true);
  const stats = page.locator('main aside dl');
  await expect(stats).toBeVisible();
  await expect(stats).not.toContainText('Clients');
  const projects = await page.locator('main article.project').count();
  expect(projects).toBeGreaterThan(1);
  await expect(stats.locator('div').filter({ hasText: 'Projects' }).locator('dd')).toHaveText(String(projects));

  await page.goto('/experience/bestbuy');
  await expect(stats.locator('dt')).toHaveText(['Years', 'Projects']);
  await expect(stats.locator('div').filter({ hasText: 'Projects' }).locator('dd')).toHaveText('1');
  await expect(page.getByRole('link', { name: 'Stat Tracker' })).toBeVisible();
});

runtimeTest('direct case study and sibling navigation', async ({ page }) => {
  await page.goto('/projects/professional/nri-na/farmlink-modernization');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/FarmLink/i);
  const siblings = page.getByRole('navigation', { name: 'Project quick navigation' });
  const current = siblings.locator('[aria-current="page"]');
  await expect(current).toHaveText('FarmLink Modernization');
  await expect
    .poll(() =>
      current.evaluate((link) => {
        const navigation = link.closest('nav');
        if (!navigation) return false;
        const bounds = navigation.getBoundingClientRect();
        const tab = link.getBoundingClientRect();
        return tab.left >= bounds.left && tab.right <= bounds.right;
      })
    )
    .toBe(true);
  await siblings.getByRole('link', { name: /MuleSoft/i }).click();
  await expect(page).toHaveURL(/\/mulesoft-migrator$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/MuleSoft/i);
  await expect(current).toHaveText('MuleSoft Migrator');
});

runtimeTest('project navigation reveals hidden tabs by pointer and keyboard', async ({ page }, testInfo) => {
  await page.goto('/projects/professional/nri-na/underwriting-workbench');
  const navigation = page.getByRole('navigation', { name: 'Project quick navigation' });
  const right = page.getByRole('button', { name: 'Scroll projects right' });
  const offset = () => navigation.evaluate((element) => element.scrollLeft);
  const initial = await offset();
  await expect(right).toBeEnabled();
  if (testInfo.project.name === 'mobile') {
    await right.tap();
  } else {
    await right.focus();
    await page.keyboard.press('Enter');
  }
  await expect.poll(offset).toBeGreaterThan(initial);

  const last = navigation.getByRole('link', { name: 'Do It Best', exact: true });
  await last.focus();
  if (testInfo.project.name === 'desktop') {
    const beforeHover = await offset();
    await page.getByRole('button', { name: 'Scroll projects left' }).hover();
    await expect.poll(offset).toBeLessThan(beforeHover);
    await page.getByRole('heading', { level: 1 }).hover();
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const stopped = await offset();
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    expect(await offset()).toBe(stopped);
  }
  await last.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/nri-na\/doitbest$/);
  await expect(navigation.locator('[aria-current="page"]')).toHaveText('Do It Best');
  await page.getByRole('link', { name: 'Back to NRI-NA Experience', exact: true }).click();
  await expect(page).toHaveURL(/\/experience\/nri-na$/);
});

runtimeTest('skip link focuses the current page without losing project filters', async ({ page }) => {
  await page.goto('/projects?kind=personal');
  const skip = page.getByRole('link', { name: 'Skip to main content' });
  await expect(page.getByLabel('Project type')).toHaveValue('personal');
  await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page).toHaveURL(/\/projects\?kind=personal#main-content$/);
  await expect(page.getByLabel('Project type')).toHaveValue('personal');
});

runtimeTest('Orbit connects map labels, featured work and the repository finder', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/home');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('/');
  const search = page.getByRole('combobox');
  await search.fill('Orbit');
  await search.press('Enter');
  await expect(page).toHaveURL('/now');
  const story = page.getByRole('article', { name: 'Selected contribution' });
  const map = page.getByLabel('Orbit: repository planets and merge stars');
  const label = page.getByRole('button', { name: /^neotest-nix \d+$/ });
  await expect(label).toBeVisible();
  await expect(map).toHaveAccessibleDescription(/Arrow keys rotate.*Home resets/);
  const zoomOut = page.getByRole('button', { name: 'Zoom out' });
  await map.press('+');
  await expect(zoomOut).toBeEnabled();
  await zoomOut.press('Enter');
  await expect(zoomOut).toBeDisabled();
  await expect(page.getByRole('button', { name: /Zoom in/ })).toBeFocused();
  if (testInfo.project.name === 'mobile') await label.tap();
  else await label.click();
  await expect(story.getByRole('link', { name: 'View #21' })).toHaveAttribute(
    'href',
    'https://github.com/khaneliman/neotest-nix/pull/21'
  );
  const featured = page.getByRole('group', { name: 'Featured work' });
  await expect(featured.getByRole('button', { name: /neotest-nix/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('link', { name: 'View in archive' })).toHaveAttribute(
    'href',
    '/now?repo=khaneliman%2Fneotest-nix#archive'
  );

  const find = page.getByRole('button', { name: 'Find a repo' });
  await find.click();
  const picker = page.getByRole('dialog', { name: 'Find a repository' });
  const query = picker.getByRole('textbox');
  await expect(query).toBeFocused();
  await query.press('Escape');
  await expect(find).toBeFocused();
  await find.press('Enter');
  await query.fill('home-manager');
  await expect(picker.getByRole('button', { name: /khaneliman\/home-manager/ })).toBeVisible();
  await query.fill('nix-community/home-manager');
  await query.press('Enter');
  await expect(picker).toBeHidden();
  await expect(page.getByRole('link', { name: /nix-community.*Home Manager/ })).toBeFocused();
  await expect(story.getByRole('link', { name: 'View #10236' })).toHaveAttribute(
    'href',
    'https://github.com/nix-community/home-manager/pull/10236'
  );
  await story.getByRole('link', { name: 'Case study' }).click();
  await expect(page).toHaveURL('/projects/personal/home-manager');
});

runtimeTest('Orbit carries the chosen year into the archive and returns to the exact highlight', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/now');
  const work = page.getByRole('group', { name: 'Featured work' });
  await work.getByRole('button', { name: /Waybar/ }).click();
  const year = page.getByRole('button', { name: /^2024: / });
  await year.click();
  const story = page.getByRole('article', { name: 'Selected contribution' });
  const pr = story.getByRole('link', { name: /^View #/ });
  const first = await pr.innerText();
  await expect(year).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Newer merge' })).toBeDisabled();
  await page.getByRole('button', { name: 'Older merge' }).click();
  await expect(pr).not.toHaveText(first);
  await expect(story.locator('time')).toHaveAttribute('datetime', /^2024-/);
  const second = await pr.innerText();
  await page.getByRole('button', { name: 'Show all years' }).press('Enter');
  await expect(page.getByRole('link', { name: /^Browse \d+ merges/ })).toBeFocused();
  await expect(pr).toHaveText(second);
  await year.click();

  await page.getByRole('link', { name: /^Browse \d+ merges/ }).click();
  const archive = page.getByRole('region', { name: 'Merge archive' });
  const heading = archive.getByRole('heading');
  const repo = archive.getByRole('combobox');
  await expect(heading).toBeFocused();
  await expect(repo).toHaveValue('Alexays/Waybar');
  await expect(archive.getByRole('button', { name: /^Archive year 2024:/ })).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('link', { name: /^All \d+ highlights$/ }).click();
  await expect(repo).toHaveValue('');
  await expect(archive.getByRole('button', { name: /^Highlights/ })).toHaveAttribute('aria-pressed', 'true');
  const query = archive.getByRole('searchbox');
  await query.fill('Waybar');
  const planet = archive.getByRole('button', { name: 'Show Alexays/Waybar #4834 in Orbit' });
  await planet.press('Enter');
  await expect(story.getByRole('link', { name: 'View #4834' })).toHaveAttribute(
    'href',
    'https://github.com/Alexays/Waybar/pull/4834'
  );
  await expect(year).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('button', { name: 'Newer merge' })).toBeEnabled();
  await page.getByRole('button', { name: 'Older merge' }).click();
  await page.getByRole('button', { name: 'Back to results' }).press('Enter');
  await expect(planet).toBeFocused();
  await expect(planet).toBeInViewport();
  await expect(query).toHaveValue('Waybar');
});

runtimeTest('the merge archive keeps exact searches, repository and year in shareable links', async ({ page }) => {
  await page.goto('/home');
  await page.getByRole('button', { name: 'Open command palette' }).click();
  const search = page.getByRole('combobox');
  await search.fill('Merge archive');
  await search.press('Enter');
  await expect(page).toHaveURL('/now#archive');
  const archive = page.getByRole('region', { name: 'Merge archive' });
  const query = archive.getByRole('searchbox');
  const repo = archive.getByRole('combobox', { name: 'Repository' });
  const year = archive.getByRole('button', { name: /^Archive year 2023:/ });
  const rows = archive.getByRole('list', { name: 'Merged pull requests' });
  await query.fill('#1');
  await expect(rows.getByRole('link').nth(1)).toBeVisible();
  await query.press('Enter');
  await expect(rows.getByRole('link').first()).toBeFocused();
  await year.click();
  await repo.selectOption('khaneliman/dotfiles');
  await expect(rows.getByRole('link')).toHaveAttribute('href', 'https://github.com/khaneliman/dotfiles/pull/1');
  const scoped = page.url();
  await page.reload();
  await expect(query).toHaveValue('#1');
  await expect(year).toHaveAttribute('aria-pressed', 'true');
  await expect(repo).toHaveValue('khaneliman/dotfiles');
  await query.selectText();
  await query.pressSequentially('no/such/merge');
  await expect(archive.getByRole('status')).toContainText('No matching merges');
  await page.goBack();
  await expect(page).toHaveURL(scoped);
  await expect(rows.getByRole('link')).toHaveAttribute('href', 'https://github.com/khaneliman/dotfiles/pull/1');
  await page.goForward();
  await expect(query).toHaveValue('no/such/merge');
  await year.press('Enter');
  await expect(year).toBeDisabled();
  await expect(query).toBeFocused();
  await archive.getByRole('button', { name: 'Clear filters' }).click();
  await expect(query).toBeFocused();
  await expect(repo).toHaveValue('');
  await expect(year).toHaveAttribute('aria-pressed', 'false');
  await page.goBack();
  await expect(query).toHaveValue('no/such/merge');
  await expect(repo).toHaveValue('khaneliman/dotfiles');
});

runtimeTest('the merge archive pages to older work and focuses the first new result', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/now#archive');
  const pages = page.getByRole('navigation', { name: 'Archive pages' });
  const first = page.getByRole('list', { name: 'Merged pull requests' }).getByRole('link').first();
  const next = pages.getByRole('button', { name: 'Next page' });
  const newest = await first.innerText();
  await next.press('Enter');
  await expect(page).toHaveURL(/page=2#archive$/);
  await expect(first).not.toHaveText(newest);
  await expect(first).toBeFocused();
  await expect(first).toBeInViewport();
  await pages
    .getByRole('button', { name: /^Page \d+$/ })
    .last()
    .click();
  await expect(next).toBeDisabled();
  await expect(page.getByRole('link', { name: /2019-07-22.*Develop/ })).toHaveAttribute(
    'href',
    'https://github.com/khaneliman/Austin-Horstman/pull/1'
  );
});

runtimeTest('mobile menu navigation', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile');
  await page.goto('/home');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const toggle = page.getByRole('button', { name: 'Toggle navigation menu' });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const nav = page.getByRole('navigation', { name: 'Primary' });
  const home = nav.getByRole('link', { name: 'Home', exact: true });
  await expect(home).toBeFocused();
  await expect(home).toHaveAttribute('aria-current', 'page');
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.press('Enter');
  await nav.getByRole('link', { name: 'Contact', exact: true }).click();
  await expect(page).toHaveURL(/\/personal\/contact$/);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

runtimeTest('navbar opens a fresh terminal and restores focus on Escape', async ({ page }) => {
  await page.goto('/home');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const trigger = page.getByRole('button', { name: 'Open terminal' });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Terminal' });
  const input = dialog.getByRole('textbox');
  await expect(input).toBeFocused();
  await input.fill('help');
  await input.press('Enter');
  await expect(dialog).toContainText('available commands:');
  await input.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.press('Enter');
  await expect(input).toBeFocused();
  await expect(dialog).not.toContainText('available commands:');
  await input.press('Control+k');
  await expect(page.getByRole('dialog')).toHaveCount(1);
  await expect(page.getByRole('dialog', { name: 'Command palette' }).getByRole('combobox')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await trigger.press('Enter');
  await expect(input).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('?');
  const shortcuts = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
  await expect(shortcuts).toBeVisible();
  await expect.poll(() => shortcuts.evaluate((element) => element.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(shortcuts).toBeHidden();
  await expect(trigger).toBeFocused();
});

runtimeTest('command palette contains focus and restores its trigger', async ({ page }) => {
  await page.goto('/home');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const trigger = page.getByRole('button', { name: 'Open command palette' }).filter({ visible: true });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Command palette' });
  await expect(dialog.getByRole('combobox')).toBeFocused();
  await page.keyboard.press('ArrowUp');
  const last = dialog.getByRole('option').last();
  await expect(last).toHaveAttribute('aria-selected', 'true');
  await expect(last).toBeInViewport({ ratio: 0.95 });
  for (const key of ['Tab', 'Shift+Tab', 'Shift+Tab', 'Tab']) {
    await page.keyboard.press(key);
    await expect.poll(() => dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

runtimeTest('search opened from a menu link restores focus to the closed menu toggle', async ({ page }) => {
  await page.goto('/home');
  const toggle = page.getByRole('button', { name: 'Toggle navigation menu' });
  await toggle.click();
  await expect(page.locator('#navigation-menu a:visible').first()).toBeFocused();
  await page.keyboard.press('/');
  await expect(page.getByRole('dialog', { name: 'Command palette' }).getByRole('combobox')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();
});

runtimeTest('choosing a palette keeps focus in the navigation disclosure', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/home');
  const toggle = page.getByRole('button', { name: 'Toggle navigation menu' });
  await toggle.click();
  const picker = page.getByRole('button', { name: 'Choose color theme' });
  await picker.click();
  const theme = page.getByRole('button', { name: 'Tokyo Night' });
  await expect(theme).toBeInViewport();
  await theme.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'tokyo-night');
  await expect(picker).toHaveCSS('transition-duration', '0s');
  await expect(picker).toBeFocused();
  await picker.press('Enter');
  await expect(theme).toHaveAttribute('aria-pressed', 'true');
  await theme.press('Escape');
  await expect(picker).toBeFocused();
  await expect(picker).toHaveAttribute('aria-expanded', 'false');
  await picker.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

runtimeTest('theme persists and applies before application bootstrap', async ({ page }) => {
  await page.goto('/home');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'Primary' });
  await nav.getByRole('button', { name: 'Toggle navigation menu' }).click();
  await nav.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect.poll(() => page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');
  await page.evaluate(() => localStorage.setItem('theme-palette', 'catppuccin'));
  await withBlockedScripts(page, async () => {
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'catppuccin');
    await expect(page.locator('app-root')).toBeEmpty();
  });
  await page.reload();
});

runtimeTest('blocked storage still allows startup and in-memory theme choices', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Storage denied', 'SecurityError');
      },
    });
  });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/home');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const root = page.locator('html');
  await expect(root).toHaveClass(/dark/);
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(root).not.toHaveClass(/dark/);

  await page.getByRole('button', { name: 'Toggle navigation menu' }).click();
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(root).toHaveClass(/dark/);
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.getByRole('button', { name: 'Choose color theme' }).click();
  await page.emulateMedia({ colorScheme: 'light' });
  await page.getByRole('button', { name: 'Tokyo Night' }).click();
  await expect(root).toHaveAttribute('data-theme', 'tokyo-night');
  await expect(root).toHaveClass(/dark/);
});

async function openBeforeIdle(page: Page, path: string) {
  await page.addInitScript(() => {
    window.requestIdleCallback = () => 1;
  });
  await page.goto(path);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
}

runtimeTest('the first search shortcut works before the browser is idle', async ({ page }) => {
  await openBeforeIdle(page, '/home');
  await expect(page.locator('app-command-palette')).toHaveCount(0);
  await page.keyboard.press('Control+k');
  const search = page.getByRole('dialog', { name: 'Command palette' });
  await expect(search.getByRole('combobox')).toBeFocused();
  await page.keyboard.press('Meta+k');
  await expect(search).toBeHidden();
});

runtimeTest('link hints work before idle and clear when the page moves or a dialog opens', async ({ page }) => {
  await openBeforeIdle(page, '/personal/resume');
  const hints = page.locator('.link-hint-label');
  await page.keyboard.press('f');
  await expect(hints.first()).toBeVisible();
  await page.evaluate(() => window.scrollBy({ top: 300, behavior: 'instant' }));
  await expect(hints).toHaveCount(0);

  await page.keyboard.press('f');
  await expect(hints.first()).toBeVisible();
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('dialog', { name: 'Command palette' })).toBeVisible();
  await expect(hints).toHaveCount(0);
});

runtimeTest('keyboard help does not activate shortcuts on the page behind it', async ({ page }) => {
  await page.goto('/home');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('?');
  const help = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
  await expect(help.getByRole('button', { name: 'Close keyboard shortcuts' })).toBeFocused();
  await page.keyboard.press('f');
  await expect(page.locator('.link-hint-label')).toHaveCount(0);
  await page.keyboard.press('g');
  await page.keyboard.press('p');
  await page.keyboard.press('?');
  await expect(help).toBeHidden();
  await expect(page).toHaveURL('/');
});

runtimeTest('single-key preference persists without disabling modifier shortcuts', async ({ page }) => {
  await page.goto('/home');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('?');
  const help = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
  await help.getByRole('switch').uncheck();
  await page.keyboard.press('Escape');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('?');
  await expect(help).toBeHidden();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('single-key-shortcuts'))).toBe('off');
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('dialog', { name: 'Command palette' })).toBeVisible();
  await page.keyboard.press('Escape');
});

runtimeTest('arrow keys move through project links without single-key shortcuts', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('single-key-shortcuts', 'off'));
  await page.goto('/home');
  const first = page.getByRole('link', { name: 'MuleSoft Migrator', exact: true });
  const second = page.getByRole('link', { name: 'Underwriting Workbench', exact: true });
  await first.focus();
  for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowDown']) {
    await page.keyboard.press(key);
    await expect(key === 'ArrowLeft' ? first : second).toBeFocused();
  }
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/nri-na\/underwriting-workbench$/);
});

runtimeTest('contact prepares an exact draft without sending', async ({ page }) => {
  await page.goto('/personal/contact');
  await page.getByRole('button', { name: 'Prepare Message' }).click();
  await expect(page.getByText('Enter at least 2 characters.')).toBeVisible();
  await expect(page.getByText('Enter a valid email address.')).toBeVisible();
  await expect(page.getByText('Enter at least 10 characters.')).toBeVisible();
  await expect(page.getByLabel('Prepared message draft')).toHaveCount(0);
  await page.getByRole('textbox', { name: 'Your Name' }).fill('Smoke Visitor');
  await page.getByRole('textbox', { name: 'Email Address' }).fill('visitor@example.com');
  await page.getByRole('textbox', { name: /^Message/ }).fill('Discuss a portfolio project.');
  const outgoing: string[] = [];
  page.on('request', (request) => {
    if (request.method() !== 'GET') outgoing.push(request.url());
  });
  await page.getByRole('button', { name: 'Prepare Message' }).click();
  await expect(page.getByLabel('Prepared message draft')).toHaveText(
    'Name: Smoke Visitor\nEmail: visitor@example.com\n\nDiscuss a portfolio project.'
  );
  expect(outgoing).toEqual([]);
});

for (const mode of ['copied', 'denied', 'unavailable'] as const) {
  async function mockClipboard(page: Page) {
    await page.addInitScript((mode) => {
      let copied = '';
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value:
          mode === 'unavailable'
            ? undefined
            : {
                writeText: (text: string) => {
                  if (mode === 'denied') return Promise.reject(new DOMException('Denied', 'NotAllowedError'));
                  copied = text;
                  return Promise.resolve();
                },
                readText: () => Promise.resolve(copied),
              },
      });
    }, mode);
  }

  runtimeTest(`command palette link copying: ${mode}`, async ({ page }) => {
    await mockClipboard(page);
    await page.goto('/projects?kind=personal');
    await page.getByRole('button', { name: 'Open command palette' }).click();
    const search = page.getByRole('combobox', { name: 'Search pages, case studies, and projects' });
    await search.fill('Copy link to this page');
    if (mode === 'copied') {
      await page.getByRole('option', { name: /Copy link to this page/ }).click();
      await expect(page.getByText('Link copied.')).toBeVisible();
      await expect(search).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(search).toBeFocused();
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url());
    } else {
      await search.press('Enter');
      const link = page.getByRole('textbox', { name: 'Page link' });
      await expect(link).toBeFocused();
      await expect(link).toHaveValue(page.url());
      expect(await link.evaluate((input: HTMLInputElement) => [input.selectionStart, input.selectionEnd])).toEqual([
        0,
        page.url().length,
      ]);
      await page.keyboard.press('Shift+Tab');
      await expect(search).toBeFocused();
    }
    await page.keyboard.press('Control+a');
    await page.keyboard.type('Home');
    await expect(search).toHaveValue('Home');
    await expect(page.getByText(/Link copied|Could not copy automatically/)).toBeHidden();
  });

  runtimeTest(`contact draft copying: ${mode}`, async ({ page }) => {
    await mockClipboard(page);
    await page.goto('/personal/contact');
    await page.getByRole('textbox', { name: 'Your Name' }).fill('Smoke Visitor');
    await page.getByRole('textbox', { name: 'Email Address' }).fill('visitor@example.com');
    await page.getByRole('textbox', { name: /^Message/ }).fill('Context with <markup> & punctuation.\nSecond line.');
    const outgoing: string[] = [];
    page.on('request', (request) => {
      if (request.method() !== 'GET') outgoing.push(request.url());
    });
    await page.getByRole('button', { name: 'Prepare Message' }).click();
    const expected =
      'Name: Smoke Visitor\nEmail: visitor@example.com\n\nContext with <markup> & punctuation.\nSecond line.';
    const draft = page.getByLabel('Prepared message draft');
    await expect(draft).toHaveText(expected);
    await page.getByRole('button', { name: 'Copy draft', exact: true }).focus();
    await page.keyboard.press('Enter');
    if (mode === 'copied') {
      await expect(page.getByText('Draft copied.', { exact: false })).toBeVisible();
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(expected);
    } else {
      await expect(page.getByText("Copying wasn't available.", { exact: false })).toBeVisible();
      await expect(draft).toBeFocused();
      expect(await page.evaluate(() => document.getSelection()?.toString())).toBe(expected);
    }
    await page.getByRole('textbox', { name: /^Message/ }).fill('A different prepared draft.');
    await page.getByRole('button', { name: 'Prepare Message' }).click();
    await expect(page.getByText('Draft copied.', { exact: false })).toBeHidden();
    await expect(page.getByText("Copying wasn't available.", { exact: false })).toBeHidden();
    expect(outgoing).toEqual([]);
  });
}

runtimeTest('Home gateways have working destinations', async ({ page }) => {
  for (const [label, destination] of [
    ['Résumé', '/personal/resume'],
    ['Browse projects', '/projects'],
    ['About me', '/personal/about'],
    ['Contact', '/personal/contact'],
  ]) {
    await page.goto('/home');
    const gateway = page.locator('app-home').getByRole('link', { name: label, exact: true });
    await gateway.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`${destination}$`));
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
});

runtimeTest('public URLs are correct before and after Angular starts', async ({ page }) => {
  await withBlockedScripts(page, async () => {
    await page.goto('/');
    await expect(page.locator('app-root')).toBeEmpty();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${publicOrigin}/`);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', `${publicOrigin}/`);
    for (const selector of ['[property="og:image"]', '[name="twitter:image"]']) {
      await expect(page.locator(selector)).toHaveAttribute('content', `${publicOrigin}/assets/images/austin2.jpg`);
    }
    const person = await page.locator('script[type="application/ld+json"]').innerText();
    const { name, jobTitle, url } = JSON.parse(person) as { name: string; jobTitle: string; url: string };
    expect(url).toBe(publicOrigin);
    expect(jobTitle).toBe('Solution Architect');
    await expect(page).toHaveTitle(`${name} | ${jobTitle}`);
  });
  await page.goto('/personal/resume');
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', `${publicOrigin}/personal/resume`);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    `${publicOrigin}/assets/images/austin2.jpg`
  );
});

runtimeTest('Home chronology and case-study metadata survive navigation', async ({ page }) => {
  await page.goto('/home');
  const cards = page.locator('a[href^="/projects/professional/nri-na/"] h3');
  await expect(cards).toHaveText([
    'MuleSoft Migrator',
    'Underwriting Workbench',
    'FarmLink Modernization',
    'Accident & Health',
  ]);
  await page.getByRole('link', { name: /Accident & Health/ }).click();
  await expect(page).toHaveTitle('Accident & Health | Austin Horstman');
  const description = page.locator('meta[name="description"]');
  await expect(description).toHaveAttribute('content', /new agent-facing quote interface/);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    'content',
    'Accident & Health | Austin Horstman'
  );
  await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute(
    'content',
    'Accident & Health | Austin Horstman'
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    `${publicOrigin}/projects/professional/nri-na/accident-health`
  );
  await expect(page.getByRole('heading', { name: 'Technology Stack', exact: true })).toHaveCount(0);
  await page.locator('app-footer').getByRole('link', { name: 'Austin Horstman', exact: true }).click();
  await expect(page).toHaveURL('/');
  const homeTitle = 'Austin Horstman | Solution Architect';
  await expect(page).toHaveTitle(homeTitle);
  await expect(description).toHaveAttribute('content', /solution architect/);
  for (const selector of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) {
    await expect(page.locator(selector)).toHaveAttribute('content', homeTitle);
  }
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${publicOrigin}/`);
});

runtimeTest('production app-shell caching and security headers', async ({ page, request }) => {
  await page.goto('/home');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const bundle = await page
    .locator('script[src]')
    .first()
    .evaluate((script: HTMLScriptElement) => script.src);

  const bundleResponse = await request.head(bundle);
  expect(bundleResponse.status()).toBe(200);
  expect(bundleResponse.headers()['cache-control']).toBe('public, max-age=31536000, immutable');
  expect(bundleResponse.headers()['x-content-type-options']).toBe('nosniff');
  expect(bundleResponse.headers()['x-frame-options']).toBe('SAMEORIGIN');

  for (const [path, maxAge] of [
    ['/assets/images/skyline.webp', 3600],
    ['/favicon.ico', 3600],
  ] as const) {
    const response = await request.head(path);
    expect(response.status()).toBe(200);
    expect(response.headers()['cache-control']).toBe(`max-age=${maxAge}`);
  }

  const healthResponse = await request.get('/health');
  expect(healthResponse.status()).toBe(200);
  expect(await healthResponse.text()).toBe('healthy\n');
  expect(healthResponse.headers()['content-type']).toContain('text/plain');
  expect(healthResponse.headers()['x-content-type-options']).toBe('nosniff');
  expect(healthResponse.headers()['x-frame-options']).toBe('SAMEORIGIN');

  for (const path of ['/', '/index.html', '/projects/professional/nri-na/farmlink-modernization']) {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    const headers = response.headers();
    expect(headers['cache-control']).toContain('no-cache');
    expect(headers['x-frame-options']).toBe('SAMEORIGIN');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-xss-protection']).toBe('0');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['permissions-policy']).toBe('geolocation=(), microphone=(), camera=()');
    expect(headers['strict-transport-security']).toBe('max-age=31536000; includeSubDomains');
    const csp = headers['content-security-policy'] ?? '';
    expect(csp).toContain("frame-ancestors 'self'");
    expect(csp).toContain("form-action 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("img-src 'self' data: https://ghchart.rshah.org");
    expect(csp).toMatch(/script-src 'self' 'sha256-[^']+'/);
    expect(csp).not.toMatch(/script-src[^;]*'unsafe-inline'/);
  }
});

runtimeTest('catalogue entry defaults and canonical URLs', async ({ page }) => {
  for (const [entry, kind] of [
    ['/projects', 'all'],
    ['/projects/professional', 'professional'],
    ['/projects/personal', 'personal'],
  ] as const) {
    await page.goto(entry);
    await expect(page.getByLabel('Project type')).toHaveValue(kind);
    await expect(page.locator('article').filter({ hasText: 'Professional ·' })).toHaveCount(
      kind === 'personal' ? 0 : 19
    );
    await expect(page.locator('article').filter({ hasText: 'Personal ·' })).toHaveCount(
      kind === 'professional' ? 0 : 6
    );
    await page.getByLabel('Project type').selectOption('all');
    await expect(page.getByRole('heading', { name: 'MuleSoft Migrator', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Khanelinix', exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByLabel('Project type')).toHaveValue('all');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${publicOrigin}${entry}`);
  }
});

runtimeTest('catalogue filters restore through refresh, sharing, and Back', async ({ page }) => {
  await page.goto('/projects');
  await page.getByLabel('Company', { exact: true }).selectOption('NRI-NA');
  await expect(page.getByRole('heading', { name: 'Underwriting Workbench', exact: true })).toBeVisible();
  const technology = page.getByRole('checkbox', { name: '.NET APIs', exact: true });
  await page.getByRole('searchbox', { name: 'Search technologies' }).fill('.net api');
  await technology.check();
  await expect(page.locator('article h2')).toHaveText(['MuleSoft Migrator']);
  const sharedUrl = page.url();
  await page.reload();
  await expect(page.getByLabel('Company', { exact: true })).toHaveValue('NRI-NA');
  await expect(technology).toBeChecked();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${publicOrigin}/projects`);
  await page.goBack();
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Underwriting Workbench', exact: true })).toBeVisible();
  await page.goto(sharedUrl);
  await expect(page.locator('article h2')).toHaveText(['MuleSoft Migrator']);
  const project = page.getByRole('link', { name: 'MuleSoft Migrator', exact: true });
  await project.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/nri-na\/mulesoft-migrator$/);
  await page.getByRole('link', { name: 'Back to projects', exact: true }).click();
  await expect(page).toHaveURL(sharedUrl);
  await expect(page.locator('article h2')).toHaveText(['MuleSoft Migrator']);
});

runtimeTest('catalogue combines checked technologies, including across searches and reloads', async ({ page }) => {
  await page.goto('/projects');
  const search = page.getByRole('searchbox', { name: 'Search technologies' });
  const skill = (name: string) => page.getByRole('checkbox', { name, exact: true });
  const titles = page.locator('article h2');
  await page.getByRole('button', { name: /Show all \d+ technologies/ }).click();
  await expect(skill('C++')).toBeVisible();
  await skill('React').check();
  await search.fill('.net core');
  await skill('.NET Core').press('Space');
  await expect(titles).toHaveText(['ClearTrend']);
  await search.fill('no-such-skill');
  await expect(page.getByText('No matching technologies.')).toBeVisible();
  await expect(titles).toHaveText(['ClearTrend']);

  await page.getByRole('radio', { name: 'Any' }).check();
  await expect(page.getByRole('heading', { name: 'Tax Document Analysis' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Express Scripts' })).toBeVisible();
  expect(new URL(page.url()).searchParams.getAll('technology')).toEqual(['React', '.NET Core']);
  await page.reload();
  await expect(page.getByRole('radio', { name: 'Any' })).toBeChecked();
  await expect(skill('React')).toBeChecked();
  await expect(skill('.NET Core')).toBeChecked();
  await page.getByRole('button', { name: 'Remove React' }).press('Enter');
  await expect(page.getByRole('button', { name: 'Remove .NET Core' })).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Tax Document Analysis' })).toHaveCount(0);
  await expect(skill('.NET Core')).toBeChecked();
  await page.getByRole('button', { name: 'Reset filters' }).click();
  await expect(page).toHaveURL('/projects');
  await expect(page.getByRole('radio', { name: 'All', exact: true })).toBeChecked();
});

runtimeTest('catalogue handles personal child technologies and empty results', async ({ page }) => {
  await page.goto('/projects?technology=REST+API');
  const rest = page.getByRole('checkbox', { name: 'REST API' });
  await rest.press('Space');
  await expect(page).toHaveURL('/projects');
  await expect(page.getByRole('searchbox', { name: 'Search technologies' })).toBeFocused();
  await expect(page.getByRole('heading', { name: 'MuleSoft Migrator', exact: true })).toBeVisible();

  await page.goto('/projects/personal?technology=REST+API');
  await expect(page.locator('article h2')).toHaveText(['Personal Portfolio Website']);
  await expect(rest).toBeChecked();
  await page.getByLabel('Company', { exact: true }).selectOption('NRI-NA');
  await expect(page.getByText('No projects match these filters.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Reset filters' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/projects\/personal$/);
  await expect(page.getByRole('heading', { name: 'Khanelinix', exact: true })).toBeVisible();
  await page.goto('/projects?kind=invalid&company=invalid&technology=invalid');
  await expect(page.getByLabel('Project type')).toHaveValue('all');
  await expect(page.getByLabel('Company', { exact: true })).toHaveValue('');
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(0);
});

runtimeTest('Stack trace switches projects and finds a child technology by keyboard', async ({ page }) => {
  await page.goto('/personal/resume/technology');
  const view = page.getByRole('link', { name: 'View project', exact: true });
  await view.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kroger');
  await expect(page.getByRole('main')).toContainText('Angular');
  await page.goBack();

  const project = page.getByRole('button', { name: 'Express Scripts' });
  await project.click();
  await expect(project).toHaveAttribute('aria-pressed', 'true');
  await expect(view).toHaveAttribute('href', '/projects/professional/skyline/express-scripts');

  await page.getByRole('button', { name: 'Find technology' }).press('Enter');
  const dialog = page.getByRole('dialog');
  const search = dialog.getByRole('searchbox', { name: 'Search technologies' });
  await expect(search).toBeFocused();
  await search.fill('no-such-skill');
  await expect(dialog).toContainText('No matches');
  await search.fill('wsl');
  await search.press('ArrowDown');
  await expect(dialog.getByRole('button', { name: /^WSL / })).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(search).toBeFocused();
  // Send both events before the next render so Enter cannot rely on a frame between keystrokes.
  await search.evaluate((field: HTMLInputElement) => {
    field.value = 'REST API';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  });
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL((url) => url.searchParams.get('technology') === 'REST API');
  const connections = page.locator('.circuit > svg .lit path');
  await expect(connections).toHaveCount(2);
  expect(
    await connections.evaluateAll((paths) => paths.every((p) => p instanceof SVGPathElement && p.getTotalLength() > 0))
  ).toBe(true);
  await expect(page.getByRole('link', { name: 'View on GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/khaneliman/Austin-Horstman'
  );
});

runtimeTest('resume tracks scrolling and keyboard jumps, including short final sections', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/personal/resume#employment');
  const nav = page.getByRole('navigation', { name: 'Resume sections' });
  const current = nav.locator('[aria-current="location"]');
  await expect(current).toHaveText('Employment');
  await expect
    .poll(() =>
      nav.evaluate((bar) => {
        const section = document.getElementById('employment');
        return (
          section && window.scrollY > 0 && section.getBoundingClientRect().top >= bar.getBoundingClientRect().bottom
        );
      })
    )
    .toBe(true);

  await page.locator('#projects').evaluate((section) => section.scrollIntoView());
  await expect(current).toHaveText('Projects');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(current).toHaveText('Education');
  await page.evaluate(() => window.scrollBy(0, -40));
  await expect(current).toHaveText('Technology');

  await page.setViewportSize({ width: 1440, height: 1100 });
  for (const name of ['Education', 'Technology', 'Employment']) {
    await nav.getByRole('button', { name }).press('Enter');
    await expect(current).toHaveText(name);
    await expect(page.getByRole('heading', { name, exact: true })).toBeFocused();
  }
});

runtimeTest('résumé skyline keeps the selected role in the URL and the full history in print', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/personal/resume?role=unknown#employment');
  const timeline = page.getByRole('list', { name: 'Career timeline' });
  const current = timeline.getByRole('button', { name: /^NRI-NA/ });
  await expect(current).toHaveAttribute('aria-pressed', 'true');
  const highlights = page.locator('#highlights');
  await expect(highlights).toBeHidden();
  await page.getByRole('button', { name: /^FarmLink Modernization/ }).click();
  await expect(highlights).toBeVisible();
  await expect(highlights).toContainText('1,369');

  const viewport = page.viewportSize();
  await page.setViewportSize({ width: 768, height: 384 });
  await current.press('ArrowRight');
  const core = timeline.getByRole('button', { name: /^Core BTS/ });
  await expect(core).toBeFocused();
  await core.press('Enter');
  await expect(page).toHaveURL('/personal/resume?role=corebts#employment');
  await expect(core).toBeFocused();
  expect(
    await core.evaluate((button) => {
      const { x, y, width, height } = button.getBoundingClientRect();
      return button.contains(document.elementFromPoint(x + width / 2, y + height / 2));
    })
  ).toBe(true);
  if (viewport) await page.setViewportSize(viewport);
  await expect(highlights).toBeHidden();
  await page.reload();
  await expect(core).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { name: /^Core BTS/ })).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(highlights).toBeVisible();
  await page.emulateMedia({ media: 'screen' });
  await page.getByRole('link', { name: 'View role', exact: true }).click();
  await expect(page).toHaveURL('/experience/corebts');
  await page.locator('main').getByRole('link', { name: 'Résumé', exact: true }).click();
  await expect(core).toHaveAttribute('aria-pressed', 'true');
});

runtimeTest(
  'résumé previews open independently without hiding work in print or intercepting case studies',
  async ({ page }) => {
    await page.goto('/personal/resume#projects');
    const projects = page.locator('#projects');
    const preview = projects.getByRole('button', { name: 'Preview FarmLink Modernization' });
    const description = projects.getByText(/40-year-old FarmLink/);
    await expect(description).toBeHidden();
    await preview.press('Enter');
    await expect(preview).toHaveAttribute('aria-expanded', 'true');
    await expect(description).toBeVisible();
    await expect(projects.getByRole('button', { name: 'Preview Home Manager' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    await preview.click();
    await expect(description).toBeHidden();
    await page.emulateMedia({ media: 'print' });
    await expect(description).toBeVisible();
    await expect(preview).toBeHidden();
    await page.emulateMedia({ media: 'screen' });
    await projects.getByRole('link', { name: 'FarmLink Modernization' }).click();
    await expect(page).toHaveURL('/projects/professional/nri-na/farmlink-modernization');
  }
);

runtimeTest('résumé skill links only trace technologies with project evidence', async ({ page }) => {
  await page.goto('/personal/resume#technology');
  const skills = page.locator('#technology');
  const rust = skills.getByRole('listitem').filter({ hasText: /^\s*Rust/ });
  await expect(rust).toBeVisible();
  await expect(rust.getByRole('link')).toHaveCount(0);
  await skills.getByRole('link', { name: /^C\+\+:/ }).click();
  await expect(page).toHaveURL(
    (url) => url.pathname === '/personal/resume/technology' && url.searchParams.get('technology') === 'C++'
  );
  const inputs = page.getByRole('group', { name: 'Technologies', exact: true });
  await expect(inputs.getByRole('button', { name: 'C++', pressed: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Waybar' })).toHaveAttribute('href', '/projects/personal/waybar');
});

runtimeTest('Resume keeps detail links and visible print history', async ({ page }, testInfo) => {
  await page.goto('/personal/resume');
  await expect(page.getByRole('heading', { name: 'Education', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Employment', exact: true })).toBeVisible();
  const coursework = page.getByText('Object-oriented programming', { exact: true });
  await expect(coursework).toBeHidden();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.skip-to-content')).toBeHidden();
  await expect(page.getByRole('link', { name: publicOrigin, exact: true })).toBeVisible();
  await expect(coursework).toBeVisible();
  await expect(page.locator('#technology').getByRole('link')).toHaveCount(0);
  await expect(page.locator('#technology').getByText('5 out of 5').first()).toBeVisible();
  const entries = page.locator('.career-timeline__entry');
  await expect(entries).toHaveCount(3);
  const tenure = entries.first();
  await expect(tenure).toContainText('Oct 2017 - Current');
  await expect(tenure).toContainText('two acquisitions');
  await expect(tenure.getByRole('link')).toHaveText([/NRI-NA/, /Core BTS/, /Skyline Technologies/]);
  for (const entry of await entries.all()) {
    await expect(entry).toHaveCSS('opacity', '1');
    await expect(entry).toHaveCSS('transform', 'none');
    await expect(entry).toBeVisible();
  }
  await testInfo.attach('Resume print', {
    body: await page.pdf({ format: 'A4', printBackground: true }),
    contentType: 'application/pdf',
  });
  await page.emulateMedia({ media: 'screen' });
  await page.getByRole('link', { name: 'View technology details', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/personal\/resume\/technology$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

runtimeTest('representative routes pass axe WCAG 2 A/AA checks in light and dark modes', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const routes = [
    '/',
    '/personal/resume',
    '/projects',
    '/personal/contact',
    '/now',
    '/projects/professional/nri-na/farmlink-modernization',
    '/experience/nri-na',
  ];

  for (const mode of ['light', 'dark'] as const) {
    await page.addInitScript((theme) => localStorage.setItem('theme', theme), mode);
    for (const route of routes) {
      await page.goto(route);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      expect(
        results.violations.map(
          (v) =>
            `${mode} ${route}: ${v.id} (${v.impact ?? 'unknown'}) -> ${v.nodes.map((n) => `${n.html} [${n.failureSummary ?? ''}]`).join(' | ')}`
        ),
        `Axe violations on ${route} (${mode})`
      ).toEqual([]);
    }
  }
});
