const { chromium } = require('playwright');
(async () => {
  require('fs').mkdirSync(__dirname + '/../docs/img', { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROME });
  try {
    const p = await browser.newPage({ offline: true });
    await p.goto(require('url').pathToFileURL(__dirname + '/index.html').href);
    for (const width of [1366, 1024, 768, 512, 360, 1440]) {
      await p.setViewportSize({ width, height: width === 512 ? 384 : 768 });
      for (const v of [0, 1]) {
        await p.getByLabel('Вариант').selectOption({ index: v });
        for (let i = 0; i < 14; i++) {
          await p.getByLabel('Сценарий').selectOption({ index: i });
          if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth))
            throw Error([width, v, i]);
          if (width === 1366 || width === 1024)
            await p.screenshot({
              path: __dirname + '/../docs/img/' + ['A', 'B'][v] + i + '-' + width + '.png',
              fullPage: true,
            });
        }
      }
    }
    await p.setViewportSize({ width: 1024, height: 768 });
    await p.getByLabel('Вариант').selectOption({ index: 0 });
    await p.evaluate(() => {
      games[0][1] = 'Новогодний ПК · Мастерская по ремонту компьютеров и ноутбуков для зимней экспедиции';
      go(0);
    });
    await p.addStyleTag({ content: 'body{zoom:2}' });
    if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw Error('zoom');
    await p
      .locator('style')
      .last()
      .evaluate((n) => n.remove());
    await p.getByLabel('Занятие').check();
    await p.getByText('Начать занятие').click();
    await p.getByText('Завершить занятие').click();
    await p.getByLabel('Вариант').selectOption({ index: 1 });
    await p.getByRole('button', { name: /Занятие/ }).focus();
    await p.keyboard.press('Enter');
    await p.keyboard.press('Tab');
    await p.locator('button:focus-visible').waitFor({ timeout: 2000 });
    await p.keyboard.press('Enter');
    await p.getByText('Начать занятие').click();
    await p.getByText('Завершить занятие').click();
    await p.getByText('Занятие завершено').waitFor();
    for (const mode of ['example', 'practice']) {
      await p.goto(require('url').pathToFileURL(__dirname + '/sample/index.html').href + '?mode=' + mode);
      if ((await p.locator('#model').isVisible()) !== (mode === 'example')) throw Error('Подсказка');
      await p.screenshot({ path: __dirname + '/../docs/img/' + mode + '.png' });
      const turns = p.getByRole('button', { name: 'Поворот' });
      await turns.last().click();
      await p.getByText('Здесь мост уже позади.').waitFor();
      await turns.first().click();
      await p.getByText('после', { exact: true }).waitFor();
      await turns.last().click();
      await p.getByText(/Готово!/).waitFor();
    }
    console.log('OK');
  } finally {
    await browser.close();
  }
})();
