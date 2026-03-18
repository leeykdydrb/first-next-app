// store/menuStore.ts
// 메뉴 전역 상태 저장소 (Zustand 기반)

import { create } from "zustand";
import type { MenuData } from '@/types/menu';

interface MenuStore {
  menus: MenuData[];
  setMenus: (menus: MenuData[]) => void;
  getMenuByPath: (path: string) => MenuData | null;
  hasPermissionForPath: (path: string, userPermissionIds: number[]) => boolean;
}

export const useMenuStore = create<MenuStore>((set, get) => ({
  menus: [],
  
  setMenus: (menus) => set({ menus }),
  
  // 경로로 메뉴 찾기
  getMenuByPath: (path) => {
    const { menus } = get();
    return menus.find(m => m.path === path) ?? null;
  },
  
  // 특정 경로에 대한 권한 체크
  hasPermissionForPath: (path, userPermissionIds) => {
    const { getMenuByPath } = get();
    const menu = getMenuByPath(path);
    
    if (!menu) return false;
    
    // 권한이 설정되지 않은 경우 접근 허용
    if (!menu.permissionIds || menu.permissionIds.length === 0) return true;
    
    // 사용자 권한과 메뉴 권한이 하나라도 일치하는지 확인
    return menu.permissionIds.some(permissionId => 
      userPermissionIds.includes(permissionId)
    );
  },
}));