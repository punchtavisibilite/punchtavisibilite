const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1300, height: 1600 } });
  await p.goto('file://' + __dirname + '/post.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  for (const id of ['a','b']) {
    const r = await p.locator('#'+id+' .txt').boundingBox(), f = await p.locator('#'+id).boundingBox();
    console.log(id, 'bas du texte =', Math.round(r.y + r.height - f.y));
    await p.locator('#'+id).screenshot({ path: `post_${id}.png` });
  }
  await b.close();
})();
