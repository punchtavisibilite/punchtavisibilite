const { chromium } = require('playwright');
(async () => { const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1100, height: 1400 } });
  await p.goto('file://' + __dirname + '/v2.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  for (let i=1;i<=10;i++) await (await p.$('#s'+i)).screenshot({ path: __dirname + '/v2_slide'+String(i).padStart(2,'0')+'.png' });
  await b.close(); })();
