'use client';

import {
  BookMarked,
  BookOpen,
  FileDown,
  GraduationCap,
  Settings,
  ShoppingCart,
  Users,
} from 'lucide-react';
import * as React from 'react';

import { NavMain } from '@/components/app-bar/nav-main';
import { NavUser } from '@/components/app-bar/nav-user';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar';

const data = {
  user: {
    name: 'ADMIN',
  },
  navMain: [
    {
      title: 'นำเข้า',
      url: '/import',
      icon: FileDown,
    },
    {
      title: 'คอร์ส',
      url: '/course',
      icon: BookMarked,
    },
    {
      title: 'ตะกร้า',
      url: '/cart',
      icon: ShoppingCart,
    },
    {
      title: 'นักเรียน',
      url: '/student',
      icon: Users,
    },
    {
      title: 'อาจารย์',
      url: '/teacher',
      icon: GraduationCap,
    },
    {
      title: 'ตั้งค่า',
      url: '/setting',
      icon: Settings,
    },
  ],
  navImport: [
    {
      title: 'นำเข้า',
      url: '/import',
      icon: FileDown,
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible='offcanvas' {...props}>
      <SidebarHeader className='bg-primary-blue-800 dark:bg-slate-900 text-white'>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size='lg' asChild>
              <a href='/course'>
                <div className='flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground'>
                  <BookOpen className='size-4' />
                </div>
                <div className='flex flex-col gap-1.5 leading-none'>
                  <span className='font-semibold'>Management</span>
                  <span>Registants</span>
                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className='bg-primary-blue-800 dark:bg-slate-900 text-white '>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter className='bg-primary-blue-800 dark:bg-slate-900 text-white'>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
