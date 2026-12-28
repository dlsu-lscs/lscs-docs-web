import type { Project } from '@/lib/types';
import { isOlder } from './statuses';

export type Filters = { status: string; type: string; text: string; project: string };

const matchesText = (project: Project, text: string) => {
  const { name, description, repos, privateRepos } = project;
  const all = [name, description, ...repos, ...privateRepos].join(' ').toLowerCase();
  return text
    .toLowerCase()
    .split(/\s+/)
    .every((word) => all.includes(word));
};

/** What matches the type and text, before a status is chosen. The status buttons count these. */
export const countable = (projects: Project[], { type, text }: Filters) =>
  projects.filter((p) => (!type || p.type === type) && matchesText(p, text));

/**
 * Without a chosen status, older projects are left out, unless someone is looking for one by name
 * or followed a link to it.
 */
export const visible = (projects: Project[], filters: Filters) =>
  countable(projects, filters).filter((p) =>
    filters.status
      ? p.status === filters.status
      : !isOlder(p.status) || filters.text.trim() !== '' || p.slug === filters.project,
  );
