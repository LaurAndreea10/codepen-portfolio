// Rulează agentul cu un model local (Ollama). Exemplu: npm run agent -- "Ce jocuri 3D am în portofoliu?"
import { createInterface } from 'node:readline/promises';
import { stdin, stdout, argv } from 'node:process';
import { runAgent } from './agent.ts';
import { OllamaModel } from './models/ollama.ts';
import { loadProjects } from './portfolio.ts';
import { createTools, type Note } from './tools.ts';

const goal = argv.slice(2).join(' ') || 'Ce proiecte CRM am în portofoliu?';
const outbox: Note[] = [];
const rl = createInterface({ input: stdin, output: stdout });

const result = await runAgent({
  model: new OllamaModel(),
  tools: createTools(loadProjects(), outbox),
  goal,
  approve: async ({ name, args }) => (await rl.question(`\nAgentul vrea să ruleze ${name} ${JSON.stringify(args)}. Aprobi? (da/nu) `)).trim().toLowerCase().startsWith('d'),
  onEvent: e => {
    if (e.kind === 'tool_call') console.log(`→ [${e.step}] ${e.name} ${JSON.stringify(e.args)}`);
    if (e.kind === 'tool_result') console.log(`  ${e.ok ? '✓' : '✗'} ${JSON.stringify(e.result).slice(0, 160)}`);
  },
}).catch((err: Error) => {
  rl.close();
  console.error(err.message);
  process.exit(1);
});
rl.close();
console.log(`\n${result.answer}\n\n(${result.steps} pași, oprire: ${result.stopReason}${outbox.length ? `, notițe salvate: ${outbox.length}` : ''})`);
