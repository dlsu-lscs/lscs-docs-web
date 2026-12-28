import { FiLock } from 'react-icons/fi';
import type { Doc, Heading } from '@/lib/types';
import { Markdown } from './Markdown';

export function DocPage({ doc }: { doc: Doc }) {
  const headings = doc.headings.filter(({ depth }) => depth <= 3);
  return (
    <div className="mx-auto flex max-w-6xl gap-10">
      <article className="min-w-0 flex-1">
        <h1 className="text-3xl font-semibold tracking-tight text-balance">{doc.title}</h1>
        {doc.access === 'heads' && (
          <p className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
            <FiLock aria-hidden />
            Only heads can open this page
          </p>
        )}
        {doc.version && <ManualDetails doc={doc} />}
        {headings.length > 1 && (
          <details className="mt-6 rounded-md border p-3 xl:hidden">
            <summary className="cursor-pointer font-medium">On this page</summary>
            <nav aria-label="On this page" className="mt-3">
              <HeadingLinks headings={headings} />
            </nav>
          </details>
        )}
        <Markdown doc={doc} />
      </article>
      {headings.length > 1 && (
        <aside className="hidden w-60 shrink-0 xl:block">
          <nav
            aria-label="On this page"
            className="sticky top-18 max-h-[calc(100dvh-6rem)] overflow-y-auto"
          >
            <p className="mb-3 text-sm font-medium">On this page</p>
            <HeadingLinks headings={headings} />
          </nav>
        </aside>
      )}
    </div>
  );
}

function HeadingLinks({ headings }: { headings: Heading[] }) {
  return (
    <ul className="grid gap-2 text-sm">
      {headings.map(({ id, text, depth }) => (
        <li key={id} className={depth === 3 ? 'pl-3' : undefined}>
          <a href={`#${id}`} className="text-muted-foreground hover:text-foreground">
            {text}
          </a>
        </li>
      ))}
    </ul>
  );
}

function ManualDetails({ doc }: { doc: Doc }) {
  return (
    <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm [&_dt]:text-muted-foreground [&>div]:flex [&>div]:gap-1.5">
      <div>
        <dt>Version</dt>
        <dd>
          {doc.version}
          {doc.edition && ` (${doc.edition})`}
        </dd>
      </div>
      <div>
        <dt>Owner</dt>
        <dd>{doc.owner ?? 'Not named in the manual'}</dd>
      </div>
      {doc.original && (
        <div>
          <dt>Original</dt>
          <dd>
            <a href={doc.original} className="text-blue-text underline underline-offset-4">
              Google Doc
            </a>
          </dd>
        </div>
      )}
    </dl>
  );
}
