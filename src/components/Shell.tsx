'use client';

import { useTheme } from 'next-themes';
import type { CSSProperties, ReactNode } from 'react';
import { FiMoon, FiSun } from 'react-icons/fi';
import { AppSidebar } from '@/components/AppSidebar';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { SearchDialog } from '@/features/search/components/SearchDialog';
import type { Me, NavItem } from '@/lib/types';

type Props = { me: Me; pages: NavItem[]; children: ReactNode };

export function Shell({ me, pages, children }: Props) {
  return (
    <SidebarProvider style={{ '--sidebar-width': '18rem' } as CSSProperties}>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-background focus:p-2"
      >
        Skip to the page
      </a>
      <AppSidebar me={me} pages={pages} />
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-10 flex h-12 shrink-0 items-center gap-2 border-b bg-background px-4 lg:px-6">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mx-1 data-[orientation=vertical]:h-4" />
          <span className="font-medium">LSCS Docs</span>
          <SearchDialog />
          <ThemeButton />
        </header>
        <div id="content" tabIndex={-1} className="min-w-0 px-4 py-6 outline-none lg:px-6">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

function ThemeButton() {
  const { resolvedTheme, setTheme } = useTheme();
  // CSS picks the icon, because the server doesn't know the reader's theme.
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="Switch between light and dark"
      onClick={() => setTheme(resolvedTheme === 'light' ? 'dark' : 'light')}
    >
      <FiSun aria-hidden className="hidden dark:block" />
      <FiMoon aria-hidden className="dark:hidden" />
    </Button>
  );
}
