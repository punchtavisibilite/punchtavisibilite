const { chromium } = require('playwright');
(async () => { const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1100, height: 2800 } });
  await p.goto('file://' + __dirname + '/post.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  for (const id of ['A','B']) {
    const f = await (await p.$('#'+id)).boundingBox();
    const t = await p.$eval('#t'+id, e => { const rg=document.createRange(); rg.selectNodeContents(e); let r={x1:0,y1:0}; [...rg.getClientRects()].forEach(q=>{r.x1=Math.max(r.x1,q.right);r.y1=Math.max(r.y1,q.bottom);}); return r; });
    const x1=t.x1-f.x, y1=t.y1-f.y;
    console.log(id, 'text right', Math.round(x1), 'bottom', Math.round(y1), (x1<590 && y1<790)?'OK':'OVERLAP');
    await (await p.$('#'+id)).screenshot({ path: __dirname + '/post_'+id+'.png' });
  }
  await b.close(); })();
