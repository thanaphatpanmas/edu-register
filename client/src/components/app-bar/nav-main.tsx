'use client';

import { type LucideIcon, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';

interface NavMainProps {
  items: {
    title: string;
    url: string;
    icon?: LucideIcon;
  }[];
}

export function NavMain({ items }: NavMainProps) {
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  useEffect(() => {
    const savedItem = localStorage.getItem('selectedItem');
    if (savedItem) {
      setSelectedItem(savedItem);
    }
  }, []);

  const handleItemClick = (title: string) => {
    setSelectedItem(title);
    localStorage.setItem('selectedItem', title);
  };

  return (
    <SidebarGroup>
      <SidebarGroupLabel className='text-white'>เมนู</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <SidebarMenuItem key={item.title}>
            <Link href={item.url} onClick={() => handleItemClick(item.title)}>
              <SidebarMenuButton
                tooltip={item.title}
                className={
                  selectedItem === item.title
                    ? 'bg-white text-black dark:hover:bg-white dark:hover:text-black'
                    : ''
                }
              >
                {item.icon && <item.icon />}
                <span>{item.title}</span>
                <ChevronRight className='ml-auto' />
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
