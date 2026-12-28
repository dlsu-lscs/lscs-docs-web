'use client';

import { useMutation } from '@tanstack/react-query';
import { FiLogOut } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
import type { Me } from '@/lib/types';

export function UserMenu({ me }: { me: Me }) {
  const signOut = useMutation({
    mutationFn: async () => {
      const { error } = await authClient.signOut();
      if (error) throw new Error('Sign-out failed');
    },
    // A full page load, so nothing from this session stays in memory.
    onSuccess: () => window.location.assign('/sign-in'),
  });
  return (
    <div className="grid gap-1 p-2 text-sm">
      <div className="flex items-center gap-2">
        <span className="grid min-w-0 flex-1 leading-tight">
          <span className="truncate font-medium">{me.name}</span>
          <span className="text-xs text-muted-foreground">
            {me.isHead ? 'Tech head' : 'Tech member'}
          </span>
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Sign out"
          title="Sign out"
          onClick={() => signOut.mutate()}
          disabled={signOut.isPending}
        >
          <FiLogOut aria-hidden />
        </Button>
      </div>
      {signOut.isError && (
        <p role="alert" className="text-destructive">
          We couldn’t sign you out. Please try again.
        </p>
      )}
    </div>
  );
}
