// Uneltele agentului. Același set e folosit de bucla proprie (agent.ts) și de serverul MCP (mcp-server.ts).
import { getProject, portfolioStats, searchProjects, type Project } from './portfolio.ts';

export type JsonSchema = { type: 'object'; properties: Record<string, unknown>; required?: string[] };

export type Tool = {
  name: string;
  description: string; // modelul alege unealta DOAR după descriere: scrie când s-o folosească, nu doar ce face
  inputSchema: JsonSchema;
  /** true = acțiune cu efect în afară (trimite, scrie, șterge): cere aprobarea unui om înainte. */
  needsApproval?: boolean;
  run(args: Record<string, unknown>): unknown | Promise<unknown>;
};

export type Note = { projectId: number; text: string };

export function createTools(projects: Project[], outbox: Note[] = []): Tool[] {
  return [
    {
      name: 'search_projects',
      description:
        'Caută proiecte în portofoliul Laurei după cuvinte (titlu, descriere, tag-uri). Folosește-o când utilizatorul întreabă ce proiecte există pe o temă. Întoarce id, slug, titlu, categorie, url.',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Cuvinte de căutat, de exemplu "3D joc" sau "CRM".' },
          category: { type: 'string', enum: ['game', 'utility', 'challenge', 'tools', 'ui'] },
          limit: { type: 'integer', minimum: 1, maximum: 20 },
        },
        required: ['query'],
      },
      run: a => searchProjects(projects, String(a.query ?? ''), { category: a.category as string | undefined, limit: a.limit as number | undefined }),
    },
    {
      name: 'get_project',
      description: 'Detaliile complete ale unui proiect, după id numeric sau slug. Folosește-o după search_projects, când ai nevoie de descriere sau tag-uri.',
      inputSchema: { type: 'object', properties: { id: { type: ['string', 'integer'], description: 'Id-ul sau slug-ul proiectului.' } }, required: ['id'] },
      run: a => getProject(projects, a.id as string | number) ?? { error: `Nu există proiectul ${String(a.id)}. Caută-l întâi cu search_projects.` },
    },
    {
      name: 'portfolio_stats',
      description: 'Câte proiecte are portofoliul, câte sunt arhivate și câte sunt pe fiecare categorie. Folosește-o pentru întrebări de tipul „câte…”.',
      inputSchema: { type: 'object', properties: {} },
      run: () => portfolioStats(projects),
    },
    {
      name: 'save_note',
      description: 'Salvează o notiță de lucru pentru un proiect (de exemplu o idee de îmbunătățire). Are efect în afara conversației, deci cere aprobare.',
      inputSchema: {
        type: 'object',
        properties: { projectId: { type: 'integer' }, text: { type: 'string', maxLength: 500 } },
        required: ['projectId', 'text'],
      },
      needsApproval: true,
      run: a => {
        const project = getProject(projects, a.projectId as number);
        if (!project) return { error: `Nu există proiectul ${String(a.projectId)}.` };
        outbox.push({ projectId: project.id, text: String(a.text).slice(0, 500) });
        return { saved: true, notes: outbox.length };
      },
    },
  ];
}
