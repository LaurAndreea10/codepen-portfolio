// Evaluare: aceleași întrebări, de fiecare dată, cu un model real (Ollama local). Scorul arată dacă o schimbare
// de prompt, de descriere a uneltelor sau de model face agentul mai bun sau mai rău.
import { readFileSync } from 'node:fs';
import { runAgent } from '../src/agent.ts';
import { OllamaModel } from '../src/models/ollama.ts';
import { loadProjects } from '../src/portfolio.ts';
import { createTools } from '../src/tools.ts';

type Case = { question: string; expectTool?: string; expectNoTool?: boolean; expectInAnswer?: string; expectApprovalAsked?: boolean };
const cases = JSON.parse(readFileSync(new URL('./cases.json', import.meta.url), 'utf8')) as Case[];
const projects = loadProjects();
let passed = 0;

for (const c of cases) {
  let asked = false;
  const r = await runAgent({ model: new OllamaModel(), tools: createTools(projects, []), goal: c.question, approve: () => { asked = true; return false; } });
  const used = r.trace.flatMap(e => (e.kind === 'tool_call' ? [e.name] : []));
  const checks = [
    c.expectTool ? used.includes(c.expectTool) : true,
    c.expectNoTool ? used.length === 0 : true,
    c.expectInAnswer ? r.answer.toLowerCase().includes(c.expectInAnswer) : true,
    c.expectApprovalAsked ? asked : true,
    r.stopReason === 'final',
  ];
  const ok = checks.every(Boolean);
  if (ok) passed++;
  console.log(`${ok ? '✓' : '✗'} ${c.question}\n   unelte: ${used.join(', ') || '—'} · oprire: ${r.stopReason}`);
}
console.log(`\n${passed}/${cases.length} cazuri trecute`);
