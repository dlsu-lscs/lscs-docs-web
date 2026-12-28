import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useId, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import type { Project } from '@/lib/types';
import { readForm, SaveError, saveProject, type Details } from '../services/save';
import { STATUSES, TYPES } from '../statuses';

type Props = {
  /** Left out when adding a new one. */
  project?: Project;
  onSaved: (project: Project) => void;
  onCancel: () => void;
};

export function ProjectForm({ project, onSaved, onCancel }: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: (details: Details) => saveProject(project, details),
    onSuccess: async (saved) => {
      await queryClient.invalidateQueries({ queryKey: ['search'] });
      router.refresh();
      onSaved(saved);
    },
  });
  return (
    <form
      aria-label={project ? `Edit ${project.name}` : 'Add a project'}
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate(readForm(new FormData(event.currentTarget)));
      }}
    >
      <Field label="Status">
        {(id) => (
          <NativeSelect id={id} name="status" defaultValue={project?.status ?? 'Ongoing'}>
            {STATUSES.map(({ name }) => (
              <NativeSelectOption key={name}>{name}</NativeSelectOption>
            ))}
          </NativeSelect>
        )}
      </Field>
      <Field label="Type">
        {(id) => (
          <NativeSelect id={id} name="type" defaultValue={project?.type ?? 'App'}>
            {TYPES.map((type) => (
              <NativeSelectOption key={type}>{type}</NativeSelectOption>
            ))}
          </NativeSelect>
        )}
      </Field>
      <Field label="Name">
        {(id) => (
          <Input id={id} name="name" required maxLength={100} defaultValue={project?.name} />
        )}
      </Field>
      <Field label="Owner" hint="A role, not a person’s name">
        {(id) => <Input id={id} name="owner" maxLength={100} defaultValue={project?.owner ?? ''} />}
      </Field>
      <Field label="What it is" wide>
        {(id) => (
          <Input
            id={id}
            name="description"
            required
            maxLength={300}
            defaultValue={project?.description}
          />
        )}
      </Field>
      <Field label="Public repos" hint="Separate them with commas">
        {(id) => <Input id={id} name="repos" defaultValue={project?.repos.join(', ')} />}
      </Field>
      <Field label="Private repos" hint="All of tech can see these names">
        {(id) => (
          <Input id={id} name="privateRepos" defaultValue={project?.privateRepos.join(', ')} />
        )}
      </Field>
      <Field label="Site" hint="Starts with https://" wide>
        {(id) => (
          <Input
            id={id}
            name="link"
            type="url"
            pattern="https://.+"
            title="An address that starts with https://"
            maxLength={500}
            defaultValue={project?.link ?? ''}
          />
        )}
      </Field>
      <Field label="Notes" hint="No passwords, keys, or member data" wide>
        {(id) => (
          <Textarea id={id} name="notes" maxLength={1000} defaultValue={project?.notes ?? ''} />
        )}
      </Field>
      <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
        <Button type="submit" size="sm" disabled={save.isPending}>
          {save.isPending ? 'Saving…' : 'Save'}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        {save.isError && (
          <p role="alert" className="text-sm text-red-text">
            {save.error instanceof SaveError
              ? save.error.message
              : 'We couldn’t reach LSCS Docs. Please try again.'}
          </p>
        )}
      </div>
    </form>
  );
}

type FieldProps = {
  label: string;
  hint?: string;
  wide?: boolean;
  children: (id: string) => ReactNode;
};

function Field({ label, hint, wide, children }: FieldProps) {
  const id = useId();
  return (
    <div className={`grid content-start gap-1.5 ${wide ? 'sm:col-span-2' : ''}`}>
      <Label htmlFor={id} className="flex-wrap gap-y-0.5">
        {label}
        {hint && <span className="font-normal text-muted-foreground">{hint}</span>}
      </Label>
      {children(id)}
    </div>
  );
}
