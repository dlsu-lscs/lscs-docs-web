import { expect, test } from 'vitest';
import { resolveHref, safeNext } from './links';

test('links between files become page addresses, and other links stay as they are', () => {
  const from = 'manuals/backend.md';
  expect(resolveHref(from, './frontend.md')).toBe('/manuals/frontend');
  expect(resolveHref(from, '../index.md')).toBe('/');
  expect(resolveHref(from, 'frontend.md#speed')).toBe('/manuals/frontend#speed');
  expect(resolveHref('index.md', './manuals/index.md')).toBe('/manuals');
  expect(resolveHref(from, '#speed')).toBe('#speed');
  expect(resolveHref(from, 'https://example.com/a.md')).toBe('https://example.com/a.md');
});

test('signing in never sends someone to another site', () => {
  expect(safeNext('/manuals/backend')).toBe('/manuals/backend');
  for (const bad of [undefined, '', 'https://evil.example', '//evil.example', '/\\evil.example']) {
    expect(safeNext(bad)).toBe('/');
  }
});
