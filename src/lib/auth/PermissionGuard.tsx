'use client';

import { useRouter, usePathname } from 'next/navigation';
import { ReactNode, useEffect, useState } from 'react';
import { useUserStore } from '@/store/userStore';
import { useMenuStore } from '@/store/menuStore';

interface PermissionGuardProps {
  children: ReactNode;
  redirectTo?: string;
}

export default function PermissionGuard({ 
  children, 
  redirectTo = '/403'
}: PermissionGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useUserStore((state) => state.user);
  const { menus, hasPermissionForPath } = useMenuStore();
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  useEffect(() => {
    if (!menus.length || !user?.permissionIds || !pathname) {
      setHasPermission(false);
      return;
    }

    // 현재 경로에 대한 권한 체크
    const permissionResult = hasPermissionForPath(pathname, user.permissionIds);
    setHasPermission(permissionResult);
      
    if (!permissionResult) {
      router.push(redirectTo);
    }
  }, [menus, user, pathname, hasPermissionForPath, redirectTo, router]);

  if (hasPermission === null || hasPermission === false) {
    return null;
  }

  return <>{children}</>;
}