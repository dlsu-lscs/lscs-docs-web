'use client';

import { useMutation } from '@tanstack/react-query';
import { FcGoogle } from 'react-icons/fc';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';

export function SignIn({ next }: { next: string }) {
  const signIn = useMutation({
    mutationFn: async () => {
      const { error } = await authClient.signIn.social({
        provider: 'google',
        callbackURL: next,
        errorCallbackURL: '/sign-in',
      });
      if (error) throw new Error('Sign-in did not start');
    },
  });
  return (
    <>
      <Button
        variant="outline"
        size="lg"
        className="w-full"
        onClick={() => signIn.mutate()}
        disabled={signIn.isPending}
      >
        <FcGoogle aria-hidden className="size-5" />
        Continue with Google
      </Button>
      {signIn.isError && (
        <p role="alert" className="text-sm text-destructive">
          We couldn’t reach LSCS Docs. Please try again.
        </p>
      )}
    </>
  );
}
