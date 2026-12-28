// Datele pe care lucrează agentul: lista de proiecte din portofoliu (projects.json din rădăcina repo-ului).
import { readFileSync } from 'node:fs';

export type Localized = { ro: string; en: string };
export type Project = {
  id: number;
  slug?: string;
  url: string;
  category: string;
  status?: string;
  tags?: string[];
  title: Localized;
  description: Localized;
};

const DEFAULT_PATH = new URL('../../../projects.json', import.meta.url);

export function loadProjects(path: URL | string = DEFAULT_PATH): Project[] {
  return JSON.parse(readFileSync(path, 'utf8')) as Project[];
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Caută după cuvinte în titlu, descriere și tag-uri (RO și EN), fără diacritice. Toate cuvintele trebuie să apară. */
export function searchProjects(projects: Project[], query: string, opts: { category?: string; limit?: number } = {}) {
  const words = norm(query).split(/\s+/).filter(Boolean);
  const limit = Math.min(Math.max(opts.limit ?? 5, 1), 20);
  return projects
    .filter(p => p.status !== 'archived')
    .filter(p => !opts.category || p.category === opts.category)
    .map(p => {
      const title = norm(`${p.title.ro} ${p.title.en} ${p.slug ?? ''}`);
      const hay = norm([p.description.ro, p.description.en, ...(p.tags ?? [])].join(' ')) + ' ' + title;
      const matches = words.every(w => hay.includes(w));
      const score = words.filter(w => title.includes(w)).length; // potrivirea în titlu contează mai mult
      return { p, matches, score };
    })
    .filter(x => x.matches)
    .sort((a, b) => b.score - a.score)
    .map(x => x.p)
    .slice(0, limit)
    .map(p => ({ id: p.id, slug: p.slug, title: p.title.ro, category: p.category, url: p.url }));
}

export function getProject(projects: Project[], idOrSlug: string | number): Project | undefined {
  const asNumber = Number(idOrSlug);
  return projects.find(p => (Number.isInteger(asNumber) && p.id === asNumber) || p.slug === String(idOrSlug));
}

export function portfolioStats(projects: Project[]) {
  const active = projects.filter(p => p.status !== 'archived');
  const byCategory: Record<string, number> = {};
  for (const p of active) byCategory[p.category] = (byCategory[p.category] ?? 0) + 1;
  return { total: projects.length, active: active.length, archived: projects.length - active.length, byCategory };
}
