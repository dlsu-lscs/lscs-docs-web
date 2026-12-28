import { expect, test } from 'vitest';
import { changesTo, readForm } from './save';

const project = {
  slug: 'shop',
  name: 'Shop',
  status: 'Ongoing',
  type: 'App',
  description: 'Sells things',
  owner: 'VP',
  link: null,
  repos: ['shop-web', 'shop-api'],
  privateRepos: [],
  notes: null,
  changedBy: null,
  changedAt: null,
};
const form = (values: Record<string, string>) => {
  const data = new FormData();
  const all = { ...project, repos: 'shop-web, shop-api', privateRepos: '', link: '', notes: '' };
  for (const [name, value] of Object.entries({ ...all, ...values })) data.set(name, String(value));
  return readForm(data);
};

test('only what changed is sent', () => {
  expect(changesTo(project, form({}))).toEqual({});
  expect(changesTo(project, form({ status: 'Live' }))).toEqual({ status: 'Live' });
  expect(changesTo(project, form({ owner: ' ' }))).toEqual({ owner: null });
});
test('repos can be separated by commas, spaces, or lines', () => {
  expect(form({ repos: 'a,b  c,\nd, a' }).repos).toEqual(['a', 'b', 'c', 'd']);
});
