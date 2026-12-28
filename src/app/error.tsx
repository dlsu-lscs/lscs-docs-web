'use client';

import { useRouter } from 'next/navigation';
import { startTransition } from 'react';
import { Button } from '@/components/ui/button';

/** Shown when the API can't be reached. */
export default function LoadError({ reset }: { reset: () => void }) {
  const router = useRouter();
  return (
    <main className="mx-auto grid min-h-dvh max-w-md content-center justify-items-start gap-3 p-6">
      <h1 className="text-2xl font-semibold">We couldn’t load the docs</h1>
      <p>Please try again in a minute. If it keeps happening, tell a tech head.</p>
      <Button
        variant="outline"
        onClick={() =>
          startTransition(() => {
            router.refresh();
            reset();
          })
        }
      >
        Try again
      </Button>
    </main>
  );
}
