import 'server-only';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';
import { API_URL } from './api-url';
import type { Doc, Me, NavItem, Project } from './types';

/** Reads from the API as the person viewing the page. The API decides what they can see. */
async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}/api/v1${path}`, {
    headers: { cookie: (await cookies()).toString() },
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  });
  if (response.status === 401) redirect('/sign-in');
  if (response.status === 403) redirect('/sign-in?error=not_a_member');
  // A 400 is an address the API won't accept, such as one that's far too long.
  if (response.status === 404 || response.status === 400) notFound();
  if (!response.ok) throw new Error(`GET ${path.split('?')[0]} failed: ${response.status}`);
  return (await response.json()) as T;
}

// "cache" keeps an answer for the length of one request, where two places need it.
export const getMe = cache(() => get<Me>('/me'));
export const getPages = () => get<NavItem[]>('/pages');
export const getProjects = () => get<Project[]>('/projects');
export const getDoc = cache((href: string) => get<Doc>(`/page?path=${encodeURIComponent(href)}`));
