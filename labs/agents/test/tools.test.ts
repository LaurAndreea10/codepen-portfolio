import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getProject, loadProjects, portfolioStats, searchProjects } from '../src/portfolio.ts';

const projects = loadProjects();

test('căutarea ignoră diacriticele și majusculele', () => {
  const a = searchProjects(projects, 'gradina curioasa');
  const b = searchProjects(projects, 'Grădina Curioasă');
  assert.ok(a.length > 0);
  assert.deepEqual(a, b);
});

test('căutarea filtrează după categorie și respectă limita', () => {
  const games = searchProjects(projects, 'joc', { category: 'game', limit: 3 });
  assert.ok(games.length <= 3);
  assert.ok(games.every(p => p.category === 'game'));
});

test('proiectele arhivate nu apar în căutare', () => {
  const archived = projects.filter(p => p.status === 'archived').map(p => p.id);
  const found = searchProjects(projects, '', { limit: 20 }).map(p => p.id);
  assert.ok(found.every(id => !archived.includes(id)));
});

test('get_project găsește după id și după slug', () => {
  const p = getProject(projects, 'lead-scoring-studio');
  assert.ok(p);
  assert.equal(getProject(projects, p.id)?.slug, 'lead-scoring-studio');
  assert.equal(getProject(projects, 'nu-exista'), undefined);
});

test('statisticile adună corect', () => {
  const s = portfolioStats(projects);
  assert.equal(s.total, projects.length);
  assert.equal(Object.values(s.byCategory).reduce((a, b) => a + b, 0), s.active);
});
