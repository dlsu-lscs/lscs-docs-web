import { useState } from 'react';
import { FiChevronRight, FiEdit2, FiLock } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import type { Project } from '@/lib/types';
import { ProjectForm } from './ProjectForm';

const GITHUB = 'https://github.com/dlsu-lscs';

type Props = {
  project: Project;
  dot: string;
  open: boolean;
  onToggle: (open: boolean) => void;
  canEdit: boolean;
  onSaved: (project: Project) => void;
};

/** One project. Its status and type always show, and the rest opens below it. */
export function ProjectRow({ project, dot, open, onToggle, canEdit, onSaved }: Props) {
  const { slug, name, description, status, type } = project;
  const [editing, setEditing] = useState(false);
  return (
    <li id={slug}>
      <details
        open={open}
        onToggle={(event) => onToggle(event.currentTarget.open)}
        className="group"
      >
        <summary className="flex cursor-pointer list-none items-start gap-3 rounded-lg px-4 py-3 outline-none hover:bg-accent/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
          <FiChevronRight
            aria-hidden
            className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90"
          />
          <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="grid min-w-0 flex-[1_1_16rem]">
              <span className="font-medium break-words">{name}</span>
              <span className="text-sm text-muted-foreground">{description}</span>
            </span>
            <span className="flex gap-2 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5">
                <span aria-hidden className={`size-2 rounded-full ${dot}`} />
                {status}
              </span>
              <span className="rounded-full border px-2 py-0.5 text-muted-foreground">{type}</span>
            </span>
          </span>
        </summary>
        <div className="grid gap-4 px-4 pb-4 sm:pl-11 [&>button]:justify-self-start">
          {editing ? (
            <ProjectForm
              project={project}
              onCancel={() => setEditing(false)}
              onSaved={(saved) => {
                setEditing(false);
                onSaved(saved);
              }}
            />
          ) : (
            <>
              <ProjectDetails project={project} />
              {canEdit && (
                <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                  <FiEdit2 aria-hidden />
                  Edit
                  <span className="sr-only">{name}</span>
                </Button>
              )}
            </>
          )}
        </div>
      </details>
    </li>
  );
}

function ProjectDetails({ project }: { project: Project }) {
  const { owner, link, notes, changedBy, changedAt } = project;
  const repos = [
    ...project.repos.map((repo) => ({ repo, isPrivate: false })),
    ...project.privateRepos.map((repo) => ({ repo, isPrivate: true })),
  ];
  return (
    <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[6rem_1fr] [&_a]:text-blue-text [&_a]:underline [&_a]:underline-offset-4 [&_dd]:min-w-0 [&_dd]:break-words [&_dt]:text-muted-foreground">
      {link && (
        <>
          <dt>Site</dt>
          <dd>
            <a href={link}>{link.replace('https://', '')}</a>
          </dd>
        </>
      )}
      <dt>Owner</dt>
      <dd>{owner ?? 'Not set'}</dd>
      {repos.length > 0 && (
        <>
          <dt>{repos.length === 1 ? 'Repo' : 'Repos'}</dt>
          <dd>
            <ul className="grid gap-1">
              {repos.map(({ repo, isPrivate }) => (
                <li key={repo}>
                  <a href={`${GITHUB}/${repo}`}>{repo}</a>
                  {isPrivate && (
                    <span className="ml-2 inline-flex items-center gap-1 text-muted-foreground">
                      <FiLock aria-hidden className="size-3" />
                      Private
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </dd>
        </>
      )}
      {notes && (
        <>
          <dt>Notes</dt>
          <dd className="whitespace-pre-line">{notes}</dd>
        </>
      )}
      {changedBy && changedAt && (
        <>
          <dt>Changed</dt>
          <dd>
            {formatDate(changedAt)} by {changedBy}
          </dd>
        </>
      )}
    </dl>
  );
}

const formatDate = (date: string) =>
  new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'Asia/Manila' }).format(
    new Date(date),
  );
