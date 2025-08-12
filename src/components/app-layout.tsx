
"use client";

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  BarChart2,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sun,
  Moon,
  Trophy,
  Gift,
  BrainCircuit,
  MessageCircle,
  Lightbulb,
  Rocket,
  Landmark,
  GraduationCap,
  FlaskConical,
  CalendarCheck,
  FolderClock,
  ShieldAlert,
  ListChecks,
  Sparkles,
  Clipboard,
  Repeat,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from 'next-themes';
import React, { useState, useEffect } from 'react';
import { SidebarProvider, Sidebar, SidebarTrigger, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter, SidebarInset } from './ui/sidebar';

function DragonflyIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M10 10l6 6" />
            <path d="M16 10l-6 6" />
            <path d="M12 22a2 2 0 0 0 2-2V10" />
            <path d="M12 2a2 2 0 0 0-2 2v8" />
            <path d="M2 10h2.5" />
            <path d="M19.5 10H22" />
            <path d="m5 6.5 1-1.1" />
            <path d="m18 7.6 1-1.1" />
            <path d="m5 13.5 1 1.1" />
            <path d="m18 12.4 1 1.1" />
        </svg>
    )
}

const navItems = [
  { href: '/', icon: LayoutDashboard, label: 'داشبورد' },
  { href: '/reports', icon: BarChart2, label: 'گزارش‌ها' },
  { href: '/consistency', icon: ShieldCheck, label: 'قهرمان پیوستگی' },
  { href: '/smart-police', icon: ShieldAlert, label: 'پلیس هوشمند' },
  { href: '/routines', icon: Repeat, label: 'روتین‌ها' },
  { href: '/shop', icon: ShoppingBag, label: 'فروشگاه' },
  { href: '/bank', icon: Landmark, label: 'بانک ویژه' },
  { href: '/basic-sciences', icon: Sparkles, label: 'یادگیرنده هوشمند' },
  { href: '/exams', icon: Clipboard, label: 'آزمون‌ها' },
  { href: '/hall-of-fame', icon: Sparkles, label: 'ویترین افتخارات' },
  { href: '/settings', icon: Settings, label: 'تنظیمات' },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-muted/40">
        <Sidebar side="right" collapsible="icon">
            <SidebarHeader className="border-b border-sidebar-border">
                 <Link href="/" className="flex items-center gap-2 font-semibold text-sidebar-foreground p-2">
                    <ShieldCheck className="h-6 w-6 text-primary" />
                    <span className="group-data-[collapsible=icon]:hidden">Victory Log</span>
                </Link>
            </SidebarHeader>
            <SidebarContent>
              <SidebarMenu>
                {navItems.map(({ href, icon: Icon, label }) => {
                  const isActive = isClient && pathname === href;
                  return (
                    <SidebarMenuItem key={href}>
                      <SidebarMenuButton asChild isActive={isActive} tooltip={label}>
                          <Link href={href}>
                            <Icon/>
                            <span>{label}</span>
                          </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarContent>
            <SidebarFooter>
               <div className="flex items-center justify-between border-t border-sidebar-border pt-4 mt-4 p-2">
                <Button variant="ghost" size="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
                  <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                  <span className="sr-only">Toggle theme</span>
                </Button>
              </div>
            </SidebarFooter>
        </Sidebar>
        <div className="flex flex-col flex-1">
             <header className="flex h-14 items-center gap-4 border-b bg-background px-4 lg:h-[60px] lg:px-6">
                 <div className="w-full flex-1">
                    {/* Header content can go here */}
                 </div>
                 <SidebarTrigger />
            </header>
            <SidebarInset>{children}</SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  );
}
