import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runAgent } from '../src/agent.ts';
import { ScriptedModel } from '../src/models/scripted.ts';
import { loadProjects } from '../src/portfolio.ts';
import { createTools, type Note } from '../src/tools.ts';
import type { Message } from '../src/models/types.ts';

const projects = loadProjects();
const lastTool = (m: Message[]) => {
  const t = m.findLast(x => x.role === 'tool');
  return t && t.role === 'tool' ? JSON.parse(t.content) : undefined;
};

test('caută, citește rezultatul și răspunde', async () => {
  const model = new ScriptedModel([
    { type: 'tool', name: 'search_projects', args: { query: 'lead scoring' } },
    m => ({ type: 'final', text: `Am găsit: ${lastTool(m)[0].title}` }),
  ]);
  const r = await runAgent({ model, tools: createTools(projects), goal: 'Am un proiect de lead scoring?' });
  assert.equal(r.stopReason, 'final');
  assert.equal(r.steps, 2);
  assert.match(r.answer, /Lead Scoring/);
  assert.deepEqual(r.trace.map(e => e.kind), ['tool_call', 'tool_result', 'final']);
});

test('o unealtă inexistentă devine o eroare pe care modelul o vede', async () => {
  const model = new ScriptedModel([
    { type: 'tool', name: 'delete_everything', args: {} },
    m => ({ type: 'final', text: String(lastTool(m).error) }),
  ]);
  const r = await runAgent({ model, tools: createTools(projects), goal: 'x' });
  assert.match(r.answer, /nu există/);
  assert.match(r.answer, /search_projects/);
});

test('argumentele obligatorii lipsă sunt semnalate, unealta nu rulează', async () => {
  const model = new ScriptedModel([
    { type: 'tool', name: 'search_projects', args: {} },
    m => ({ type: 'final', text: String(lastTool(m).error) }),
  ]);
  const r = await runAgent({ model, tools: createTools(projects), goal: 'x' });
  assert.match(r.answer, /Lipsesc argumentele: query/);
});

test('fără aprobare, acțiunea cu efect nu se execută', async () => {
  const outbox: Note[] = [];
  const model = new ScriptedModel([
    { type: 'tool', name: 'save_note', args: { projectId: 1, text: 'idee' } },
    { type: 'final', text: 'gata' },
  ]);
  const r = await runAgent({ model, tools: createTools(projects, outbox), goal: 'x' }); // niciun approve = refuz
  assert.equal(outbox.length, 0);
  assert.ok(r.trace.some(e => e.kind === 'approval' && !e.approved));
});

test('cu aprobare, acțiunea se execută o singură dată', async () => {
  const outbox: Note[] = [];
  const asked: string[] = [];
  const model = new ScriptedModel([
    { type: 'tool', name: 'save_note', args: { projectId: 1, text: 'idee' } },
    { type: 'final', text: 'gata' },
  ]);
  await runAgent({ model, tools: createTools(projects, outbox), goal: 'x', approve: c => { asked.push(c.name); return true; } });
  assert.deepEqual(asked, ['save_note']);
  assert.deepEqual(outbox, [{ projectId: 1, text: 'idee' }]);
});

test('se oprește la limita de pași', async () => {
  let n = 0;
  const model = new ScriptedModel(Array.from({ length: 10 }, () => () => ({ type: 'tool' as const, name: 'search_projects', args: { query: `q${n++}` } })));
  const r = await runAgent({ model, tools: createTools(projects), goal: 'x', maxSteps: 4 });
  assert.equal(r.stopReason, 'max_steps');
  assert.equal(model.calls, 4);
});

test('se oprește când repetă aceeași acțiune', async () => {
  const same = { type: 'tool' as const, name: 'portfolio_stats', args: {} };
  const model = new ScriptedModel([same, same, same, same]);
  const r = await runAgent({ model, tools: createTools(projects), goal: 'x' });
  assert.equal(r.stopReason, 'repeated_call');
  assert.equal(r.steps, 3);
});

test('o unealtă care aruncă eroare nu oprește agentul', async () => {
  const tools = [...createTools(projects), { name: 'flaky', description: 'x', inputSchema: { type: 'object' as const, properties: {} }, run: () => { throw new Error('timeout'); } }];
  const model = new ScriptedModel([{ type: 'tool', name: 'flaky', args: {} }, m => ({ type: 'final', text: String(lastTool(m).error) })]);
  const r = await runAgent({ model, tools, goal: 'x' });
  assert.match(r.answer, /timeout/);
});
