import type { Project } from '@/lib/types';

/** What the form holds. Repos are typed as one line, separated by commas. */
export type Details = Omit<Project, 'slug' | 'changedBy' | 'changedAt'>;

const list = (text: string) => [...new Set(text.split(/[\s,]+/).filter(Boolean))];

export function readForm(form: FormData): Details {
  const text = (name: string) => {
    const value = form.get(name);
    return typeof value === 'string' ? value.trim() : '';
  };
  return {
    name: text('name'),
    status: text('status'),
    type: text('type'),
    description: text('description'),
    owner: text('owner') || null,
    link: text('link') || null,
    repos: list(text('repos')),
    privateRepos: list(text('privateRepos')),
    notes: text('notes') || null,
  };
}

/** Only what's different is sent, so a change someone else just made to another detail stays. */
export const changesTo = (project: Project, details: Details) =>
  Object.fromEntries(
    Object.entries(details).filter(
      ([name, value]) => JSON.stringify(project[name as keyof Details]) !== JSON.stringify(value),
    ),
  );

/** An error whose message was written for the person reading it. */
export class SaveError extends Error {}

/** Changes a project, or adds one when there isn't one yet. */
export async function saveProject(project: Project | undefined, details: Details) {
  const changes = project && changesTo(project, details);
  if (changes && Object.keys(changes).length === 0) return project;
  const response = await fetch(`/api/v1/projects${project ? `/${project.slug}` : ''}`, {
    method: project ? 'PATCH' : 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(changes ?? details),
  });
  if (response.ok) return (await response.json()) as Project;
  const problem = (await response.json().catch(() => null)) as { title?: unknown } | null;
  throw new SaveError(
    response.status < 500 && typeof problem?.title === 'string'
      ? problem.title
      : 'We couldn’t save that. Please try again.',
  );
}
