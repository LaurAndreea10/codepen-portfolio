// Server MCP (stdio) cu aceleași unelte, ca să le poată folosi Claude Code, Claude Desktop sau orice client MCP.
// În Claude Code: claude mcp add portofoliu -- node /cale/spre/labs/agents/src/mcp-server.ts
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { loadProjects, type Project } from './portfolio.ts';
import { createTools, type Note } from './tools.ts';

export function createServer(projects: Project[] = loadProjects(), outbox: Note[] = []) {
  const server = new McpServer({ name: 'portofoliu-laura', version: '1.0.0' });
  const tools = Object.fromEntries(createTools(projects, outbox).map(t => [t.name, t]));
  const reply = (value: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(value, null, 2) }] });

  server.registerTool(
    'search_projects',
    {
      description: tools.search_projects.description,
      inputSchema: { query: z.string(), category: z.enum(['game', 'utility', 'challenge', 'tools', 'ui']).optional(), limit: z.number().int().min(1).max(20).optional() },
      annotations: { readOnlyHint: true },
    },
    async args => reply(await tools.search_projects.run(args)),
  );
  server.registerTool(
    'get_project',
    { description: tools.get_project.description, inputSchema: { id: z.union([z.string(), z.number()]) }, annotations: { readOnlyHint: true } },
    async args => reply(await tools.get_project.run(args)),
  );
  server.registerTool(
    'portfolio_stats',
    { description: tools.portfolio_stats.description, annotations: { readOnlyHint: true } },
    async () => reply(await tools.portfolio_stats.run({})),
  );
  // În MCP, aprobarea o cere clientul (Claude Code te întreabă înainte de unelte fără readOnlyHint).
  server.registerTool(
    'save_note',
    {
      description: tools.save_note.description,
      inputSchema: { projectId: z.number().int(), text: z.string().max(500) },
      annotations: { readOnlyHint: false, destructiveHint: false },
    },
    async args => reply(await tools.save_note.run(args)),
  );
  server.registerResource('lista-proiecte', 'portfolio://projects', { description: 'projects.json complet', mimeType: 'application/json' }, async uri => ({
    contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify(projects) }],
  }));
  return server;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await createServer().connect(new StdioServerTransport());
}
