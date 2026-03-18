"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Check, ChevronsUpDown, X } from "lucide-react";
import type { MenuTree, MenuInput, MenuDialogProps } from "@/types/menu";
import type { PermissionData } from "@/types/permission";
import { usePermissionQuery } from '@/hooks/permission/usePermissionQuery';
import { MENU_ICONS, MESSAGES } from '@/constants/menu';

// 초기 폼 데이터 생성 함수
const getInitialFormData = (menu: MenuTree | null): MenuInput => {
  if (menu) {
    return {
      title: menu.title,
      path: menu.path || '',
      icon: menu.icon || '',
      parentId: menu.parentId,
      order: menu.order,
      isActive: menu.isActive,
      isSystem: menu.isSystem,
      permissionIds: menu.permissionIds || [],
    };
  }
  
  return {
    title: '',
    path: '',
    icon: '',
    parentId: null,
    order: 1,
    isActive: true,
    isSystem: false,
    permissionIds: []
  };
};

// 부모 메뉴 옵션 (현재 편집 중인 메뉴와 그 하위 메뉴 제외)
const getParentMenuOptions = (
  menus: MenuTree[],
  excludeId?: number
): MenuTree[] => {
  return menus
    .filter((menu) => menu.id !== excludeId)
    .map((menu) => ({
      ...menu,
      children: menu.children?.filter((child) => child.id !== excludeId) || [],
    }));
};

const isFormValid = (form: MenuInput) => {
  if (!form.title?.trim()) return false;
  if (!form.permissionIds || form.permissionIds.length === 0) return false;
  return true;
};

export default function MenuDialog({ open, onClose, onSubmit, menu, menus }: MenuDialogProps) {
  const [formData, setFormData] = useState<MenuInput>(() => getInitialFormData(null));
  const [editingMenu, setEditingMenu] = useState<MenuTree | null>(null);
  const [permissionOpen, setPermissionOpen] = useState(false);
  const { data: permissions = [] } = usePermissionQuery({ isActive: true });
  const isValid = useMemo(() => isFormValid(formData), [formData]);

  useEffect(() => {
    if (open) {
      setEditingMenu(menu)
      setFormData(getInitialFormData(menu));
    }
  }, [menu, open]);

  const handleFieldChange = useCallback(<K extends keyof MenuInput>(
    field: K,
    value: MenuInput[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleSubmit = useCallback(() => {
    if (!isValid) {
      alert(MESSAGES.MENU_REQUIRED_FIELDS);
      return;
    }
    onSubmit(formData);
  }, [isValid, formData, onSubmit]);

  const handlePermissionToggle = useCallback((permission: PermissionData) => {
    setFormData((prev) => ({
      ...prev,
      permissionIds: prev.permissionIds.includes(permission.id)
        ? prev.permissionIds.filter((id) => id !== permission.id)
        : [...prev.permissionIds, permission.id],
    }));
  }, []);

  const selectedPermissions = useMemo(() => {
    return permissions.filter((p) => formData.permissionIds.includes(p.id));
  }, [permissions, formData.permissionIds]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[60vw] max-h-[80vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle>{editingMenu ? "메뉴 수정" : "메뉴 추가"}</DialogTitle>
          <DialogDescription>
            메뉴 정보를 입력하고 권한을 선택하세요. 필수 항목은 메뉴명과 권한입니다.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4">
            <div className="space-y-2">
              <Label htmlFor="title">메뉴명 *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleFieldChange("title", e.target.value)}
                placeholder="예: 대시보드"
                autoFocus={!menu}
              />
              <p className="text-sm text-muted-foreground">사용자에게 표시될 메뉴명입니다</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="path">경로 {formData.isSystem ? "" : "(선택사항)"}</Label>
              <Input
                id="path"
                value={formData.path || ""}
                onChange={(e) => handleFieldChange("path", e.target.value)}
                placeholder="예: /dashboard, /admin/users"
                disabled={formData.isSystem}
              />
              <p className="text-sm text-muted-foreground">메뉴의 경로를 입력하세요</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="icon">아이콘</Label>
              <Select
                value={formData.icon || "none"}
                onValueChange={(value) => handleFieldChange("icon", value === "none" ? "" : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="아이콘 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">없음</SelectItem>
                  {MENU_ICONS.map((icon) => (
                    <SelectItem key={icon} value={icon}>
                      {icon}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">메뉴에 표시될 아이콘을 선택하세요</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="parent">상위 메뉴</Label>
              <Select
                value={formData.parentId?.toString() || "none"}
                onValueChange={(value) => handleFieldChange("parentId", value === "none" ? null : Number(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="상위 메뉴 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">최상위 메뉴</SelectItem>
                  {getParentMenuOptions(menus, menu?.id).map((m) => (
                    <SelectItem key={m.id} value={m.id.toString()}>
                      {m.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">상위 메뉴를 선택하세요</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="order">순서</Label>
              <Input
                id="order"
                type="number"
                value={formData.order}
                onChange={(e) => handleFieldChange("order", Number(e.target.value))}
                min={1}
                step={1}
              />
              <p className="text-sm text-muted-foreground">메뉴의 표시 순서입니다</p>
            </div>

            <div className="space-y-2">
              <Label>권한 *</Label>
              <Popover open={permissionOpen} onOpenChange={setPermissionOpen} modal={true}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={permissionOpen}
                    className="w-full justify-between"
                    disabled={formData.isSystem}
                  >
                    {selectedPermissions.length > 0
                      ? `${selectedPermissions.length}개 선택됨`
                      : "권한 선택"}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0">
                  <Command>
                    <CommandInput placeholder="권한 검색..." />
                    <CommandList>
                      <CommandEmpty>권한을 찾을 수 없습니다.</CommandEmpty>
                      <CommandGroup>
                        {permissions.map((permission) => (
                          <CommandItem
                            key={permission.id}
                            value={`${permission.name} ${permission.displayName}`}
                            onSelect={() => handlePermissionToggle(permission)}
                          >
                            <Check
                              className={`mr-2 h-4 w-4 ${
                                formData.permissionIds.includes(permission.id)
                                  ? "opacity-100"
                                  : "opacity-0"
                              }`}
                            />
                            <div className="flex-1">
                              <div className="font-medium">{permission.displayName}</div>
                              <div className="text-sm text-muted-foreground">{permission.name}</div>
                            </div>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {selectedPermissions.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {selectedPermissions.map((permission) => (
                    <Badge key={permission.id} variant="secondary" className="text-xs py-1">
                      {permission.displayName}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="ml-1 h-3 w-3 hover:bg-transparent"
                        onClick={() => handlePermissionToggle(permission)}
                      >
                        <X />
                      </Button>
                    </Badge>
                  ))}
                </div>
              )}
              <p className="text-sm text-muted-foreground">메뉴에 필요한 권한을 선택하세요</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => handleFieldChange("isActive", checked)}
                  disabled={formData.isSystem}
                  className="cursor-pointer"
                />
                <Label htmlFor="isActive" className="text-sm">
                  활성화
                </Label>
              </div>
              <p className="text-sm text-muted-foreground">메뉴의 활성화 상태를 설정하세요</p>
            </div>
          </div>
        </div>

        <DialogFooter className="px-6 pb-6 pt-4">
          <Button variant="outline" onClick={onClose} className="cursor-pointer">
            취소
          </Button>
          <Button onClick={handleSubmit} disabled={!isValid} className="cursor-pointer">
            {editingMenu ? "수정" : "추가"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}