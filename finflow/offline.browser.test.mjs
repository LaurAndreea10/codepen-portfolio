import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = new URL('./',import.meta.url);
const scope = '/codepen-portfolio/finflow/';
const files = new Map([
  [scope,['index.html','text/html; charset=utf-8']],
  [scope+'index.html',['index.html','text/html; charset=utf-8']],
  [scope+'finflow-sw.js',['finflow-sw.js','text/javascript; charset=utf-8']],
  [scope+'finflow-manifest.json',['finflow-manifest.json','application/manifest+json']],
  [scope+'finflow-manual-ro-en.md',['finflow-manual-ro-en.md','text/plain; charset=utf-8']]
]);
const server = createServer(async (req,res)=>{
  const item=files.get(new URL(req.url,'http://localhost').pathname);
  if(!item){res.writeHead(404).end('Not found');return;}
  try{res.writeHead(200,{'Content-Type':item[1],'Cache-Control':'no-store'}).end(await readFile(fileURLToPath(new URL(item[0],root))));}
  catch{res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
let browser;
try{
  browser=await chromium.launch();
  const context=await browser.newContext();
  const page=await context.newPage();
  const manual=await context.request.get(origin+scope+'finflow-manual-ro-en.md');
  assert.equal(manual.status(),200);
  assert.match(await manual.text(),/## Română[\s\S]*## English/);
  const dashboard=page.getByRole('heading',{name:'Dashboard financiar',exact:true});
  await page.goto(origin+scope);
  await dashboard.waitFor();
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
  const cache=await page.evaluate(async()=>{const c=await caches.open('finflow-v4');return (await c.keys()).map(r=>r.url);});
  assert.ok(cache.includes(origin+scope+'index.html'));
  await context.setOffline(true);
  await page.reload();
  await dashboard.waitFor();
  await page.goto(origin+scope+'index.html');
  await dashboard.waitFor();
  assert.ok(await page.evaluate(()=>navigator.serviceWorker.controller!==null));
  // A second tab, same disposable profile, is an actual fresh offline navigation.
  const second=await context.newPage();
  await second.goto(origin+scope+'?offline=1');
  await second.getByRole('heading',{name:'Dashboard financiar',exact:true}).waitFor();
  await context.close();
  console.log('PASS: RO/EN manual, service-worker activation, offline reload, explicit index, and new offline tab');
}finally{
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}
