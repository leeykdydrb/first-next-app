'use client'

import React from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { LogOut } from 'lucide-react'
import { signOut } from 'next-auth/react'
import { useUserStore } from "@/store/userStore";

export default function UserMenu({ children }: { children: React.ReactNode }) {
  const user = useUserStore((state) => state.user);

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/login' })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {children}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem className='py-0'>{user?.name || '사용자'}</DropdownMenuItem>
        <DropdownMenuItem className='py-0'>{user?.id || ''}</DropdownMenuItem>
        <DropdownMenuItem className='py-0'>{user?.role || ''}</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
          <LogOut className="mr-2 h-4 w-4" />
          <span>로그아웃</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}