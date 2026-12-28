'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiLock } from 'react-icons/fi';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { UserMenu } from '@/components/UserMenu';
import type { Me, NavItem } from '@/lib/types';

const PROJECTS: NavItem[] = [{ href: '/projects', label: 'Projects', access: 'tech' }];

export function AppSidebar({ me, pages }: { me: Me; pages: NavItem[] }) {
  const { setOpenMobile } = useSidebar();
  const isManual = ({ href }: NavItem) => href.startsWith('/manuals/');
  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/" onClick={() => setOpenMobile(false)}>
                <Image
                  src="/lscs-logo.png"
                  unoptimized
                  alt=""
                  width={32}
                  height={32}
                  className="size-8 shrink-0"
                />
                <span className="grid leading-tight">
                  <span className="font-semibold">LSCS Docs</span>
                  <span className="text-xs text-muted-foreground">Tech division</span>
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label="Main">
          <NavGroup label="Tech division" items={PROJECTS} />
          <NavGroup label="Manuals" items={pages.filter(isManual)} />
          <NavGroup label="About these docs" items={pages.filter((page) => !isManual(page))} />
        </nav>
      </SidebarContent>
      <SidebarFooter>
        <UserMenu me={me} />
      </SidebarFooter>
    </Sidebar>
  );
}

function NavGroup({ label, items }: { label: string; items: NavItem[] }) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu className="gap-1">
          {items.map(({ href, label, access }) => (
            <SidebarMenuItem key={href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === href}
                // The same marker as the dashboard's sidebar.
                className="relative data-[active=true]:before:absolute data-[active=true]:before:inset-y-0 data-[active=true]:before:left-0 data-[active=true]:before:w-[3px] data-[active=true]:before:bg-brand"
              >
                <Link
                  href={href}
                  onClick={() => setOpenMobile(false)}
                  aria-current={pathname === href ? 'page' : undefined}
                >
                  <span>{label}</span>
                  {access === 'heads' && <FiLock aria-label="Heads only" className="ml-auto" />}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
