import type { Metadata } from 'next';
import Image from 'next/image';
import { safeNext } from '@/lib/links';
import { SignIn } from './SignIn';

export const metadata: Metadata = { title: 'Sign in' };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function SignInPage({ searchParams }: Props) {
  const { error, next } = await searchParams;
  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-sm content-center gap-6 p-6">
      <div className="grid justify-items-center gap-2 text-center">
        <Image src="/lscs-logo.png" unoptimized alt="" width={56} height={56} priority />
        <h1 className="text-2xl font-bold">LSCS Docs</h1>
        <p className="text-muted-foreground">
          Sign in with your DLSU account to read the tech division’s docs.
        </p>
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          We couldn’t sign you in. Use your DLSU account, and ask your head to check that you’re on
          the tech division’s member list.
        </p>
      )}
      <SignIn next={safeNext(typeof next === 'string' ? next : undefined)} />
    </main>
  );
}
