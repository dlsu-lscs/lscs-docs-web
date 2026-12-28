'use client';

import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Dialog } from 'radix-ui';
import { useEffect, useState } from 'react';
import { FiSearch, FiX } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { searchOptions } from '../queries/search';

export function SearchDialog() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setOpen((current) => !current);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button variant="outline" size="sm" className="ml-auto text-muted-foreground">
          <FiSearch aria-hidden />
          Search
          <kbd className="hidden font-sans text-xs sm:inline">Ctrl K</kbd>
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-4 top-4 z-50 mx-auto flex max-h-[calc(100dvh-2rem)] max-w-xl flex-col gap-3 rounded-lg border bg-background p-4 shadow-lg sm:top-[10vh] sm:max-h-[75vh]"
        >
          <div className="flex items-center justify-between">
            <Dialog.Title className="font-semibold">Search the docs</Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Close">
                <FiX aria-hidden />
              </Button>
            </Dialog.Close>
          </div>
          <SearchResults onOpenResult={() => setOpen(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function SearchResults({ onOpenResult }: { onOpenResult: () => void }) {
  const router = useRouter();
  const [text, setText] = useState('');
  const query = text.trim();
  const queryClient = useQueryClient();
  const { data, isLoading, isError, refetch, isPlaceholderData } = useQuery({
    ...searchOptions(query),
    enabled: query !== '',
    // Keeps the list from flashing while someone types.
    placeholderData: keepPreviousData,
  });
  const results = query && !isError ? (data ?? []) : [];

  const openFirst = async () => {
    if (!query) return;
    // Waits for the answer to what was typed, not to an earlier version of it.
    const [first] = await queryClient.ensureQueryData(searchOptions(query)).catch(() => []);
    if (!first) return;
    router.push(first.href);
    onOpenResult();
  };

  return (
    <>
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          void openFirst();
        }}
      >
        <Input
          autoFocus
          maxLength={200}
          type="search"
          aria-label="Search the docs"
          placeholder="Try “hotfix” or “naming”"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
      </form>
      {isLoading && <p role="status">Searching…</p>}
      {isError && (
        <div role="alert" className="grid justify-items-start gap-2">
          <p>The search isn’t working right now.</p>
          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      )}
      {data && query && !isError && !isPlaceholderData && (
        <p role="status" className="text-sm text-muted-foreground">
          {results.length === 0
            ? `Nothing found for “${query}”. Try fewer or different words.`
            : 'Press Enter to open the first result.'}
        </p>
      )}
      {results.length > 0 && (
        <ul className="-mx-2 min-h-0 overflow-y-auto">
          {results.map(({ href, page, heading, excerpt }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={onOpenResult}
                className="grid gap-0.5 rounded-md p-2 hover:bg-accent focus-visible:bg-accent"
              >
                <span className="font-medium">{heading || page}</span>
                {heading && <span className="text-xs text-blue-text">{page}</span>}
                <span className="text-sm break-words text-muted-foreground">{excerpt}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
