# Laborator: AI agents

Un agent scris de la zero, în TypeScript, peste datele reale ale portofoliului (`projects.json`), plus un server MCP cu aceleași unelte. Totul rulează local, fără servicii plătite.

## Ce e aici

```
src/agent.ts         bucla agentului: model → unealtă → rezultat → model … → răspuns
src/tools.ts         4 unelte: search_projects, get_project, portfolio_stats, save_note (cere aprobare)
src/models/          interfața Model + ScriptedModel (pentru teste) + OllamaModel (model local, gratuit)
src/mcp-server.ts    aceleași unelte ca server MCP, pentru Claude Code / Claude Desktop
src/cli.ts           rulezi agentul din terminal
test/                16 teste: bucla, uneltele, serverul MCP (fără rețea, fără model real)
evals/               întrebări fixe pentru a nota agentul cu un model real
```

## Pornire

Ai nevoie de Node 22.18 sau mai nou (rulează TypeScript direct, fără build).

```bash
cd labs/agents
npm ci
npm test            # testele, cu modelul scriptat
npm run typecheck
```

### Cu un model real, gratuit (Ollama)

```bash
ollama pull qwen2.5:7b      # o singură dată, câțiva GB
ollama serve
npm run agent -- "Ce jocuri cu Kygo am în portofoliu?"
npm run eval                # 6 întrebări fixe, cu scor
```

Alt model: `OLLAMA_MODEL=llama3.1:8b npm run agent -- "…"`. Modelele mici greșesc mai des alegerea uneltei; `npm run eval` arată cât de des.

### Serverul MCP în Claude Code

```bash
claude mcp add portofoliu -- node "$(pwd)/src/mcp-server.ts"
```

Apoi întrebi în Claude Code „câte jocuri am în portofoliu?”. Uneltele de citire sunt marcate `readOnlyHint`; pentru `save_note`, Claude Code îți cere aprobarea.

## Exerciții

1. Adaugă o unealtă `list_categories` și un test pentru ea.
2. Schimbă descrierea lui `search_projects` și vezi în `npm run eval` dacă scorul crește sau scade.
3. Adaugă un caz nou în `evals/cases.json` la care agentul greșește, apoi repară-l din prompt sau din descrieri.
4. Fă bucla să ruleze în paralel mai multe unelte cerute în același pas.
