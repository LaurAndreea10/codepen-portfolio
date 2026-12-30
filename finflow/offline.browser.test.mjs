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
  // Restore tests use only a disposable browser context and the application-generated demo.
  await page.locator('.nav [data-view="production"]').click();
  page.once('dialog',d=>d.accept());
  await page.locator('#loadDemoBtn').click();
  await page.locator('.nav [data-view="settings"]').click();
  const [backupDownload]=await Promise.all([page.waitForEvent('download'),page.locator('#backupBtn').click()]);
  const exported=await readFile(await backupDownload.path(),'utf8');
  const complete=JSON.parse(exported);
  const storedRaw=()=>page.evaluate(()=>localStorage.getItem('finflow-accounting-v1'));
  const baseline=await storedRaw();
  assert.deepEqual(JSON.parse(baseline),complete);
  const {invoices:_missing,...partial}=complete;
  const invalidMessage='Fișierul nu e un backup FinFlow complet și valid. Datele au rămas neschimbate.';
  const restore=async (json,message,answer)=>{
    await page.locator('#toast').evaluate(el=>{el.textContent='';});
    let preview=null;
    const onDialog=async d=>{preview=d.message();await (answer==='accept'?d.accept():d.dismiss());};
    page.on('dialog',onDialog);
    try{
      await page.locator('#restoreFile').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(json)});
      await page.waitForFunction(msg=>document.getElementById('toast').textContent===msg,message);
      assert.equal(await page.locator('#restoreFile').inputValue(),'');
      return preview;
    }finally{page.off('dialog',onDialog);}
  };
  const invalid=[
    ['{"foo":1}',invalidMessage],
    ['{','Fișierul nu e un JSON valid. Datele au rămas neschimbate.'],
    [JSON.stringify(partial),invalidMessage],
    [JSON.stringify({...complete,invoices:[null]}),invalidMessage],
    [JSON.stringify({...complete,invoices:[{...complete.invoices[0],amount:'invalid'}]}),invalidMessage],
    [JSON.stringify({...complete,transactions:[{...complete.transactions[0],date:'2026-02-31'}]}),invalidMessage],
    [JSON.stringify({...complete,settings:{...complete.settings,companyCurrency:'??'}}),invalidMessage],
    [JSON.stringify({...complete,products:null}),invalidMessage]
  ];
  for(const [json,message] of invalid){
    assert.equal(await restore(json,message),null);
    assert.equal(await storedRaw(),baseline);
  }
  const empty={...complete,invoices:[],contacts:[],products:[],transactions:[]};
  const {match:_match,...manualBankRow}=empty.bank[0];
  empty.bank=[manualBankRow];
  const emptyJson=JSON.stringify(empty);
  const cancelled=await restore(emptyJson,'Import anulat. Datele au rămas neschimbate.','dismiss');
  assert.match(cancelled,/5 tranzacții, 3 facturi/);
  assert.match(cancelled,/0 tranzacții, 0 facturi/);
  assert.equal(await storedRaw(),baseline);
  await page.evaluate(()=>{
    const original=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){
      if(key==='finflow-accounting-v1')throw new DOMException('Test quota','QuotaExceededError');
      return original.call(this,key,value);
    };
  });
  assert.match(await restore(emptyJson,'Backup-ul nu a putut fi restaurat. Datele au rămas neschimbate.','accept'),/0 tranzacții, 0 facturi/);
  assert.equal(await storedRaw(),baseline);
  await page.locator('.nav [data-view="transactions"]').click();
  assert.equal(await page.locator('#transactionsTable tbody tr').count(),5);
  await page.reload();
  await dashboard.waitFor();
  await page.locator('.nav [data-view="settings"]').click();
  assert.match(await restore(emptyJson,'Backup importat','accept'),/0 tranzacții, 0 facturi/);
  assert.equal(await storedRaw(),emptyJson);
  await page.reload();
  await dashboard.waitFor();
  await page.locator('.nav [data-view="invoices"]').click();
  assert.match(await page.locator('#invoicesTable').innerText(),/Nicio factură găsită/);
  await page.locator('.nav [data-view="settings"]').click();
  assert.match(await restore(exported,'Backup importat','accept'),/5 tranzacții, 3 facturi/);
  assert.deepEqual(JSON.parse(await storedRaw()),complete);
  await page.reload();
  await dashboard.waitFor();
  assert.deepEqual(JSON.parse(await storedRaw()),complete);
  console.log('PASS: FinFlow restore rejects 8 invalid backups, preserves data on Cancel and quota failure, restores empty lists exactly, and round-trips the exported demo');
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
