// Regression tests for the security-audit findings on the optional Enduro server.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, rm, writeFile, mkdir} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createEnduroServer} from '../server/server.mjs';

const password = 'A-long-test-password-123';
const course = {mode: 'race', r: 0, seed: 1, w: 'c', tod: 'd'};

async function setup(t, options = {}, seed) {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'enduro-limits-'));
  if (seed) { await mkdir(directory, {recursive: true}); await writeFile(path.join(directory, 'db.json'), JSON.stringify(seed)); }
  let now = 1793280000000;
  const server = await createEnduroServer({directory, clock: () => now, ...options});
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port;
  t.after(async () => { server.closeAllConnections(); await new Promise(r => server.close(r)); await rm(directory, {recursive: true, force: true}); });
  const request = async (route, method = 'GET', data, token = '', headers = {}) => {
    const r = await fetch(base + route, {method, headers: {'Content-Type': 'application/json', ...(token ? {Authorization: 'Bearer ' + token} : {}), ...headers}, ...(data ? {body: JSON.stringify(data)} : {})});
    return {status: r.status, data: await r.json().catch(() => ({}))};
  };
  return {request, tick: n => now += n};
}

test('reserved names cannot be registered', async t => {
  const x = await setup(t);
  for (const name of ['__proto__', 'constructor', 'prototype']) assert.equal((await x.request('/register', 'POST', {name, password})).status, 400);
});

test('a full user store recovers by pruning stale accounts that never saved', async t => {
  const users = {};
  for (let i = 0; i < 3; i++) users['old' + i] = {id: 'id' + i, name: 'old' + i, salt: 's', key: '00', revision: 0, seen: 0};
  const x = await setup(t, {maxUsers: 3}, {users, scores: []});
  assert.equal((await x.request('/register', 'POST', {name: 'NewPilot', password})).status, 200);
});

test('registrations per address per day are bounded and an invite code can be required', async t => {
  const x = await setup(t);
  for (let i = 0; i < 5; i++) assert.equal((await x.request('/register', 'POST', {name: 'pilot' + i, password})).status, 200);
  assert.equal((await x.request('/register', 'POST', {name: 'pilot9', password})).status, 429);
  const y = await setup(t, {invite: 'letmein-123'});
  assert.equal((await y.request('/register', 'POST', {name: 'NoCode', password})).status, 403);
  assert.equal((await y.request('/register', 'POST', {name: 'WithCode', password, invite: 'letmein-123'})).status, 200);
});

test('an account can delete itself', async t => {
  const x = await setup(t);
  const tok = (await x.request('/register', 'POST', {name: 'Leaver', password})).data.token;
  assert.equal((await x.request('/account', 'DELETE', null, tok)).status, 200);
  assert.equal((await x.request('/save', 'GET', null, tok)).status, 401);
  assert.equal((await x.request('/login', 'POST', {name: 'Leaver', password})).status, 401);
});

test('one host keeps at most two open rooms, and polling alone does not keep a room alive', async t => {
  const x = await setup(t);
  const tok = (await x.request('/register', 'POST', {name: 'Hoster', password})).data.token;
  const a = await x.request('/rooms', 'POST', {options: course}, tok);
  assert.equal(a.status, 201);
  assert.equal((await x.request('/rooms', 'POST', {options: course}, tok)).status, 201);
  assert.equal((await x.request('/rooms', 'POST', {options: course}, tok)).status, 429);
  for (let i = 0; i < 3; i++) { x.tick(20 * 60000); await x.request('/rooms/' + a.data.id, 'GET', null, tok); }
  assert.equal((await x.request('/rooms/' + a.data.id, 'GET', null, tok)).status, 404);
});

test('with a trusted proxy, rate limits key on the forwarded client address', async t => {
  const x = await setup(t, {trustProxy: true});
  for (let i = 0; i < 21; i++) await x.request('/login', 'POST', {name: 'nobody', password}, '', {'X-Forwarded-For': '203.0.113.7'});
  assert.equal((await x.request('/login', 'POST', {name: 'nobody', password}, '', {'X-Forwarded-For': '203.0.113.7'})).status, 429);
  assert.equal((await x.request('/register', 'POST', {name: 'Victim', password}, '', {'X-Forwarded-For': '198.51.100.9'})).status, 200);
});
