import { test, expect, type APIRequestContext } from '@playwright/test';

/**
 * Testare API pe projects.json: fișierul din care portofoliul își construiește lista de proiecte.
 * Pe GitHub Pages e un endpoint GET ca oricare altul, deci îl tratăm ca un contract.
 */
type Localized = { ro: string; en: string };
type Project = {
  id: number;
  slug?: string;
  url: string;
  category: string;
  status?: string;
  title: Localized;
  description: Localized;
  tags?: string[];
};

const SITE = 'https://laurandreea10.github.io/codepen-portfolio/';
const CATEGORIES = ['game', 'utility', 'challenge', 'tools', 'ui'];

async function getProjects(request: APIRequestContext): Promise<Project[]> {
  const res = await request.get('projects.json');
  expect(res.ok()).toBeTruthy();
  return res.json();
}

test('GET projects.json răspunde 200 cu JSON', async ({ request }) => {
  const res = await request.get('projects.json');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('application/json');
  const body = await res.json();
  expect(Array.isArray(body)).toBe(true);
  expect(body.length).toBeGreaterThan(50);
});

test('fiecare proiect are câmpurile obligatorii, în ambele limbi', async ({ request }) => {
  for (const p of await getProjects(request)) {
    // expect.soft continuă după o greșeală, ca să vezi toate proiectele cu probleme dintr-o rulare
    expect.soft(p, `proiectul ${p.id}`).toMatchObject({
      id: expect.any(Number),
      url: expect.stringMatching(/^https:\/\//),
      title: { ro: expect.any(String), en: expect.any(String) },
      description: { ro: expect.any(String), en: expect.any(String) },
    });
    expect.soft(CATEGORIES, `categoria proiectului ${p.id}`).toContain(p.category);
    expect.soft(p.title.ro.trim().length, `titlul RO al proiectului ${p.id}`).toBeGreaterThan(0);
  }
});

test('id-urile și slug-urile sunt unice', async ({ request }) => {
  const projects = await getProjects(request);
  const ids = projects.map(p => p.id);
  const slugs = projects.flatMap(p => (p.slug ? [p.slug] : []));
  expect(new Set(ids).size).toBe(ids.length);
  expect(new Set(slugs).size).toBe(slugs.length);
});

test('fiecare proiect din portofoliu are o pagină care răspunde 200', async ({ request }) => {
  const internal = (await getProjects(request)).filter(p => p.url.startsWith(SITE));
  expect(internal.length).toBeGreaterThan(0);
  const failures: string[] = [];
  for (const p of internal) {
    const path = p.url.slice(SITE.length).split('#')[0];
    const res = await request.get(path || './');
    if (res.status() !== 200) failures.push(`${res.status()} ${p.url}`);
  }
  expect(failures).toEqual([]);
});

test('Lead Scoring Studio e în listă și pagina lui se încarcă', async ({ request }) => {
  const project = (await getProjects(request)).find(p => p.slug === 'lead-scoring-studio');
  expect(project).toBeDefined();
  const res = await request.get('lead-scoring-studio/');
  expect(res.status()).toBe(200);
  expect(await res.text()).toContain('<title>');
});

test('o resursă inexistentă răspunde 404', async ({ request }) => {
  const res = await request.get('nu-exista-pagina-asta-12345/');
  expect(res.status()).toBe(404);
});
