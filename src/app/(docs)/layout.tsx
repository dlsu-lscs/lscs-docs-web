import type { ReactNode } from 'react';
import { Shell } from '@/components/Shell';
import { getMe, getPages } from '@/lib/api';

export default async function DocsLayout({ children }: { children: ReactNode }) {
  const [me, pages] = await Promise.all([getMe(), getPages()]);
  return (
    <Shell me={me} pages={pages}>
      {children}
    </Shell>
  );
}
