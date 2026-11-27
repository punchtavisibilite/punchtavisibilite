const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1300, height: 1600 } });
  await p.goto('file://' + __dirname + '/carrousel.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  for (let i=1;i<=9;i++) await p.locator('#c'+i).screenshot({ path: `slide${String(i).padStart(2,'0')}.png` });
  await b.close();
})();
