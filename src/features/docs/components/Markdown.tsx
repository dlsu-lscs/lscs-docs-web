import Link from 'next/link';
import { isValidElement, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { resolveHref } from '@/lib/links';
import type { Doc } from '@/lib/types';
import { Diagram } from './Diagram';

/** Shows a page's markdown. Any HTML in it is left out, so a page can't run code. */
export function Markdown({ doc }: { doc: Doc }) {
  return (
    <div className="markdown mt-6">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug]}
        skipHtml
        components={{
          a: ({ href = '', children }) => {
            const address = resolveHref(doc.file, href);
            return address.startsWith('/') ? (
              <Link href={address}>{children}</Link>
            ) : (
              <a href={address}>{children}</a>
            );
          },
          pre: ({ children }) => {
            const diagram = mermaidSource(children);
            return diagram ? <Diagram source={diagram} /> : <pre tabIndex={0}>{children}</pre>;
          },
          table: ({ children }) => <Table>{children}</Table>,
          thead: ({ children }) => <TableHeader>{children}</TableHeader>,
          tbody: ({ children }) => <TableBody>{children}</TableBody>,
          tr: ({ children }) => <TableRow>{children}</TableRow>,
          th: ({ children }) => <TableHead>{children}</TableHead>,
          td: ({ children }) => (
            <TableCell className="min-w-36 align-top whitespace-normal">{children}</TableCell>
          ),
        }}
      >
        {doc.body}
      </ReactMarkdown>
    </div>
  );
}

function mermaidSource(children: ReactNode): string | null {
  if (!isValidElement<{ className?: string; children?: ReactNode }>(children)) return null;
  const { className, children: source } = children.props;
  return className === 'language-mermaid' && typeof source === 'string' ? source : null;
}
