

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  BarChart2,
  Settings,
  PlusCircle,
  ImageIcon,
  CalendarClock,
  Users,
  MessageSquare,
  Mail,
  TrendingUp,
  DollarSign,
  Lock,
  History,
  ChevronDown,
  Book,
  Heart,
  Rocket,
  Shield,
  Link as LinkIcon,
  StickyNote,
  Newspaper,
  BookUser,
  Handshake,
  UploadCloud,
  CircleDollarSign,
  FileEdit,
} from 'lucide-react';
import {
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from '@/components/ui/sidebar';
import { AppLogo } from '@/components/app-logo';
import { Separator } from './ui/separator';
import { Zap } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import { cn } from '@/lib/utils';
import { Skeleton } from './ui/skeleton';

const contentItems = [
  { href: '/admin/posts', label: 'Posts', icon: FileText },
  { href: '/admin/posts/drafts', label: 'Drafts', icon: FileEdit },
  { href: '/admin/posts/new', label: 'New Post', icon: PlusCircle },
  { href: '/admin/media', label: 'Media', icon: ImageIcon },
  { href: '/admin/schedule', label: 'Schedule', icon: CalendarClock },
  { href: '/admin/comments', label: 'Comments', icon: MessageSquare },
  { href: '/admin/static-pages', label: 'Static Pages', icon: StickyNote },
];

const audienceItems = [
  { href: '/admin/authors', label: 'Authors', icon: Users },
  { href: '/admin/subscribers', label: 'Subscribers', icon: Mail },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart2 },
  { href: '/admin/subscriptions', label: 'Subscriptions', icon: BookUser },
  { href: '/admin/newsletter', label: 'Newsletter', icon: Newspaper },
];

const growthItems = [
    { href: '/admin/seo', label: 'SEO', icon: TrendingUp },
    { href: '/admin/monetization', label: 'Monetization', icon: DollarSign },
    { href: '/admin/paywall', label: 'Paywall', icon: Lock },
    { href: '/admin/integrations', label: 'Integrations', icon: Zap },
    { href: '/admin/affiliate', label: 'Affiliate Links', icon: LinkIcon },
    { href: '/admin/partnerships', label: 'Partnerships', icon: Handshake },
    { href: '/admin/affiliate-program', label: 'Affiliate Program', icon: Users },
    { href: '/admin/payouts', label: 'Payouts', icon: CircleDollarSign },
]

const platformItems = [
  { href: '/admin/backups', label: 'Backups', icon: History },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
  { href: '/admin/upload', label: 'Upload Test', icon: UploadCloud },
];

function NavLink({ href, icon, label }: { href: string, icon: React.ReactNode, label: string }) {
    const pathname = usePathname();
    const { setOpenMobile } = useSidebar();
    const isActive = pathname === href || (href.startsWith('/admin/monetization') && pathname.startsWith('/admin/monetization/'));

    return (
        <SidebarMenuItem>
            <Link href={href} onClick={() => setOpenMobile(false)}>
                <SidebarMenuButton isActive={isActive} icon={icon}
                tooltip={{children: label, side: 'right', align: 'center'}}
                >
                    <span>{label}</span>
                </SidebarMenuButton>
            </Link>
        </SidebarMenuItem>
    )
}

function NavCollapsibleSection({ title, items }: { title: string, items: { href: string, label: string, icon: React.ElementType }[]}) {
    const pathname = usePathname();
    const isAnyItemActive = items.some(item => pathname.startsWith(item.href));
    const [isOpen, setIsOpen] = useState(isAnyItemActive);
    
    return (
        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
            <CollapsibleTrigger asChild>
                 <SidebarMenuButton
                    className="w-full"
                    isActive={isAnyItemActive}
                >
                  <span className="flex-grow text-left">{title}</span>
                  <ChevronDown className={cn('transition-transform duration-200', isOpen && 'rotate-180')} />
                </SidebarMenuButton>
            </CollapsibleTrigger>
            <CollapsibleContent>
                 <SidebarMenu className="py-2 pl-6">
                    {items.map(item => <NavLink key={item.href} {...item} icon={<item.icon />} />)}
                </SidebarMenu>
            </CollapsibleContent>
        </Collapsible>
    )
}

export function Nav() {
  const { isMobile } = useSidebar();
  const pathname = usePathname();

  return (
    <>
      <SidebarHeader>
        <Link href="/admin/dashboard" className="flex items-center gap-2">
            <AppLogo className="w-8 h-8 text-primary" />
            <span className="text-lg font-semibold font-headline">Jaidyblog</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
            <NavLink href="/admin/dashboard" icon={<LayoutDashboard />} label="Dashboard" />
            
            <NavCollapsibleSection title="Content" items={contentItems} />
            <NavCollapsibleSection title="Audience" items={audienceItems} />
            <NavCollapsibleSection title="Growth" items={growthItems} />
            <NavCollapsibleSection title="Platform" items={platformItems} />

        </SidebarMenu>
      </SidebarContent>
    </>
  );
}
