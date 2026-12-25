import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createServer } from '../src/mcp-server.ts';

async function connect() {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  const server = createServer();
  await server.connect(serverSide);
  const client = new Client({ name: 'test', version: '1.0.0' });
  await client.connect(clientSide);
  return { client, close: () => client.close() };
}

test('serverul MCP expune cele 4 unelte, cu adnotări read-only corecte', async () => {
  const { client, close } = await connect();
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(t => t.name).sort(), ['get_project', 'portfolio_stats', 'save_note', 'search_projects']);
  assert.equal(tools.find(t => t.name === 'save_note')?.annotations?.readOnlyHint, false);
  assert.equal(tools.find(t => t.name === 'search_projects')?.annotations?.readOnlyHint, true);
  await close();
});

test('search_projects prin MCP întoarce proiecte reale', async () => {
  const { client, close } = await connect();
  const res = await client.callTool({ name: 'search_projects', arguments: { query: 'lead scoring' } });
  const content = res.content as Array<{ type: string; text: string }>;
  const found = JSON.parse(content[0].text);
  assert.equal(found[0].slug, 'lead-scoring-studio');
  await close();
});

test('argumentele invalide sunt refuzate de schema', async () => {
  const { client, close } = await connect();
  const res = await client.callTool({ name: 'search_projects', arguments: { query: 'x', limit: 500 } });
  assert.equal(res.isError, true);
  await close();
});
