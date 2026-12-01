const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.fill('#myName', 'DM'); await p.click('#createBtn'); await p.waitForSelector('#table:not(.hidden)');
  await p.click('#tabs button[data-tab=sheets]'); await p.click('text=+ New character'); await p.waitForSelector('.sheet'); await p.waitForTimeout(300);
  await p.click('.editbtn'); await p.waitForTimeout(200);
  await p.locator('.skgroup').first().scrollIntoViewIfNeeded(); await p.screenshot({ path: '/tmp/sk-locked.png' });
  const groups = await p.$$eval('.skgroup .skhead b', x => x.map(e => e.textContent)); console.log('groups:', groups.join(', '));
  await p.click('.editbtn'); await p.waitForTimeout(200);
  // move Athletics to DEX, add a Dexterity skill
  await p.selectOption('.skgroup:has-text("Strength") select.s', 'DEX'); await p.waitForTimeout(500);
  await p.click('.skgroup:has(.skhead b:text("Dexterity")) .skhead button'); await p.waitForTimeout(300);
  await p.keyboard.type('Piloting'); await p.keyboard.press('Tab'); await p.waitForTimeout(500);
  await p.locator('.skgroup').first().scrollIntoViewIfNeeded(); await p.screenshot({ path: '/tmp/sk-edit.png' });
  await p.click('.editbtn'); await p.waitForTimeout(400);
  const dex = await p.textContent('.skgroup:has(.skhead b:text("Dexterity"))'); console.log('DEX group:', dex.replace(/\s+/g, ' '));
  await p.locator('.skgroup').first().scrollIntoViewIfNeeded(); await p.screenshot({ path: '/tmp/sk-after.png' });
  console.log(errs.length ? errs : 'no errors'); await b.close();
})();
