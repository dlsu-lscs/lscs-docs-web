import { expect, test } from 'vitest';
import type { Project } from '@/lib/types';
import { countable, visible, type Filters } from './filter';

const make = (name: string, status: string, type: string, repos: string[] = []): Project => ({
  slug: name.toLowerCase(),
  name,
  status,
  type,
  description: `About ${name}`,
  repos,
  privateRepos: [],
  owner: null,
  link: null,
  notes: null,
  changedBy: null,
  changedAt: null,
});
const projects = [
  make('Shop', 'Live', 'App', ['shop-web']),
  make('Login', 'On hold', 'Service'),
  make('Fair', 'Archived', 'Event'),
];
const names = (filters: Partial<Filters>) =>
  visible(projects, { status: '', type: '', text: '', project: '', ...filters }).map((p) => p.name);

test('older projects stay hidden until someone picks, searches for, or links to them', () => {
  expect(names({})).toEqual(['Shop', 'Login']);
  expect(names({ status: 'Archived' })).toEqual(['Fair']);
  expect(names({ text: 'fair' })).toEqual(['Fair']);
  expect(names({ project: 'fair' })).toEqual(['Shop', 'Login', 'Fair']);
});
test('status, type, and text work together', () => {
  expect(names({ type: 'App' })).toEqual(['Shop']);
  expect(names({ type: 'App', status: 'On hold' })).toEqual([]);
  expect(names({ text: 'WEB  shop' })).toEqual(['Shop']);
});
test('the status counts ignore the chosen status', () => {
  const filters = { status: 'Live', type: '', text: '', project: '' };
  expect(countable(projects, filters)).toHaveLength(3);
});
