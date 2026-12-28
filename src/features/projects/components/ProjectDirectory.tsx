'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import type { Project } from '@/lib/types';
import { countable, visible } from '../filter';
import { isOlder, STATUSES } from '../statuses';
import { ProjectForm } from './ProjectForm';
import { ProjectRow } from './ProjectRow';

type Props = { projects: Project[]; canEdit: boolean };

export function ProjectDirectory({ projects, canEdit }: Props) {
  // The status and type are in the address, so a filtered list can be shared as a link.
  const params = useSearchParams();
  const [text, setText] = useState('');
  const filters = {
    status: params.get('status') ?? '',
    type: params.get('type') ?? '',
    project: params.get('project') ?? '',
    text,
  };
  const { project: linked, status: chosen } = filters;

  const [opened, setOpened] = useState(new Set([linked]));
  const [lastLinked, setLastLinked] = useState(linked);
  // Search can link to a project while this page is already showing.
  if (linked !== lastLinked) {
    setLastLinked(linked);
    setOpened(new Set([...opened, linked]));
  }
  useEffect(() => {
    if (linked) document.getElementById(linked)?.scrollIntoView({ block: 'center' });
  }, [linked]);

  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState('');
  const justSaved = useRef<string>(null);
  // A new status moves the project to another group, so follow it there once the list updates.
  useEffect(() => {
    const row = justSaved.current && document.getElementById(justSaved.current);
    justSaved.current = null;
    if (!row) return;
    row.scrollIntoView({ block: 'center' });
    row.querySelector('summary')?.focus({ preventScroll: true });
  }, [projects]);

  const onSaved = ({ slug, name, status }: Project) => {
    justSaved.current = slug;
    setAdding(false);
    setOpened((current) => new Set([...current, slug]));
    setNotice(`Saved. ${name} is listed under ${status}.`);
  };
  const toggle = (slug: string, open: boolean) =>
    setOpened((current) => {
      const next = new Set(current);
      if (open) next.add(slug);
      else next.delete(slug);
      return next;
    });

  const change = (name: 'status' | 'type', value: string) => {
    const next = new URLSearchParams(params);
    next.delete('project');
    if (value) next.set(name, value);
    else next.delete(name);
    window.history.replaceState(null, '', next.size > 0 ? `?${next}` : window.location.pathname);
  };
  const clear = () => {
    setText('');
    window.history.replaceState(null, '', window.location.pathname);
  };

  const counted = countable(projects, filters);
  const shown = visible(projects, filters);
  const types = [...new Set(projects.map(({ type }) => type))].sort();
  const current = counted.filter(({ status }) => !isOlder(status)).length;

  return (
    <div className="mx-auto grid max-w-5xl gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <h1 className="text-3xl font-semibold tracking-tight">Projects</h1>
          <p className="text-muted-foreground">
            What LSCS has built, what’s being built, and what has stopped.
          </p>
          <p role="status" className="text-sm">
            {notice}
          </p>
        </div>
        {canEdit && !adding && (
          <Button variant="outline" size="sm" onClick={() => setAdding(true)}>
            <FiPlus aria-hidden />
            Add project
          </Button>
        )}
      </div>
      {adding && (
        <section aria-label="New project" className="rounded-lg border bg-card p-4">
          <ProjectForm onSaved={onSaved} onCancel={() => setAdding(false)} />
        </section>
      )}

      <div className="grid gap-3">
        <div role="group" aria-label="Status" className="flex flex-wrap gap-2">
          <StatusButton
            label="Current"
            count={current}
            pressed={!chosen}
            onClick={() => change('status', '')}
          />
          {STATUSES.map(({ name, dot }) => (
            <StatusButton
              key={name}
              label={name}
              dot={dot}
              count={counted.filter(({ status }) => status === name).length}
              pressed={chosen === name}
              onClick={() => change('status', chosen === name ? '' : name)}
            />
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Input
            type="search"
            aria-label="Filter by name or repo"
            placeholder="Filter by name or repo"
            className="w-full sm:w-64"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <NativeSelect
            aria-label="Type"
            value={filters.type}
            onChange={(event) => change('type', event.target.value)}
          >
            <NativeSelectOption value="">All types</NativeSelectOption>
            {types.map((type) => (
              <NativeSelectOption key={type}>{type}</NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      </div>

      {shown.length === 0 && (
        <div role="status" className="grid justify-items-start gap-2">
          <p>{projects.length === 0 ? 'No projects are listed yet.' : 'No projects match.'}</p>
          {projects.length > 0 && (
            <Button variant="outline" size="sm" onClick={clear}>
              Clear the filters
            </Button>
          )}
        </div>
      )}
      {STATUSES.map(({ name, meaning, dot }) => {
        const group = shown.filter(({ status }) => status === name);
        if (group.length === 0) return null;
        return (
          <section key={name} aria-label={name} className="grid gap-2">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <h2 className="font-semibold">{name}</h2>
              <p className="text-sm text-muted-foreground">{meaning}</p>
            </div>
            <ul className="divide-y rounded-lg border bg-card">
              {group.map((project) => (
                <ProjectRow
                  key={project.slug}
                  project={project}
                  dot={dot}
                  open={opened.has(project.slug)}
                  onToggle={(open) => toggle(project.slug, open)}
                  canEdit={canEdit}
                  onSaved={onSaved}
                />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function StatusButton({
  label,
  count,
  dot,
  pressed,
  onClick,
}: {
  label: string;
  count: number;
  dot?: string;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      variant="outline"
      size="sm"
      aria-pressed={pressed}
      onClick={onClick}
      className="aria-pressed:border-ring aria-pressed:bg-accent dark:aria-pressed:border-ring dark:aria-pressed:bg-accent"
    >
      {dot && <span aria-hidden className={`size-2 rounded-full ${dot}`} />}
      {label}
      <span className="text-muted-foreground tabular-nums">{count}</span>
    </Button>
  );
}
