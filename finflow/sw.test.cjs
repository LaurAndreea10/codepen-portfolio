const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const scope = 'https://example.test/codepen-portfolio/finflow/';
const app = scope + 'index.html';
const manifest = scope + 'finflow-manifest.json';

function fixture(source = fs.readFileSync(__dirname + '/finflow-sw.js','utf8')) {
  const handlers = {}, stores = new Map(), deleted = [];
  let online = true, status = 200, skip = false, claimed = false;
  const assets = new Set([app, manifest]);
  const response = (body, code = 200) => ({body, status: code, ok: code >= 200 && code < 300, redirected:false, clone(){return response(body, code)}});
  const caches = {
    async open(name) {
      if (!stores.has(name)) stores.set(name, new Map());
      const map = stores.get(name);
      return {
        async addAll(paths) {
          const normalized = paths.map(p => new URL(p,scope).href);
          if (!normalized.every(p => assets.has(p))) throw Error('missing asset');
          normalized.forEach(p => map.set(p,response('precache:' + p)));
        },
        async put(k,v){ map.set(k,v); }, async match(k){return map.get(k);}
      };
    },
    async delete(name){deleted.push(name);return stores.delete(name);}
  };
  const self = {registration:{scope},clients:{async claim(){claimed=true}},async skipWaiting(){skip=true},addEventListener(n,f){handlers[n]=f}};
  vm.runInNewContext(source,{URL, self, caches, fetch: async req => {if(!online)throw Error('offline');return response('network:'+req.url,status);}});
  const lifecycle = async name => {let work;handlers[name]({waitUntil(p){work=p}});await work;};
  const fetchEvent = (url,mode='navigate',method='GET') => {let work;handlers.fetch({request:{url,method,mode},respondWith(p){work=p}});return work;};
  return {stores,deleted,caches,lifecycle,fetchEvent,offline(){online=false;},status(n){status=n;},get skip(){return skip;},get claimed(){return claimed;}};
}

test('install precaches the actual hosted index and manifest',async()=>{const f=fixture();await f.lifecycle('install');assert.equal(f.skip,true);assert.ok(f.stores.get('finflow-v4').has(app));assert.ok(f.stores.get('finflow-v4').has(manifest));});
test('activate only removes previous FinFlow cache',async()=>{const f=fixture();await f.caches.open('finflow-v3');await f.caches.open('partida-v1');await f.lifecycle('activate');assert.deepEqual(f.deleted,['finflow-v3']);assert.equal(f.claimed,true);assert.ok(f.stores.has('partida-v1'));});
test('offline directory and explicit index use same actual cached app',async()=>{const f=fixture();await f.lifecycle('install');f.offline();for(const url of [scope,app,scope+'?demo=1'])assert.equal((await f.fetchEvent(url)).body,'precache:'+app);});
test('online navigation refreshes cache used offline',async()=>{const f=fixture();await f.lifecycle('install');assert.equal((await f.fetchEvent(scope)).body,'network:'+scope);f.offline();assert.equal((await f.fetchEvent(app)).body,'network:'+scope);});
test('404 is never cached as app',async()=>{const f=fixture();await f.lifecycle('install');f.status(404);assert.equal((await f.fetchEvent(scope)).status,404);f.offline();assert.equal((await f.fetchEvent(app)).body,'precache:'+app);});
test('offline manifest is available, unrelated routes and POST bypass worker',async()=>{const f=fixture();await f.lifecycle('install');f.offline();assert.equal((await f.fetchEvent(manifest,'cors')).body,'precache:'+manifest);for(const [url,mode,method] of [[scope+'finflow-manual-ro-en.md','navigate','GET'],['https://example.test/codepen-portfolio/partida/','navigate','GET'],[app,'cors','GET'],[app,'navigate','POST']])assert.equal(f.fetchEvent(url,mode,method),undefined);});
