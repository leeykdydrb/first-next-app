"use client"

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
// import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
// import { ChevronDown as ExpandMoreIcon } from "lucide-react";

import type { RoleData, RoleInput, RoleDialogProps } from "@/types/role";
import type { PermissionData } from "@/types/permission";

import { usePermissionQuery } from '@/hooks/permission/usePermissionQuery';
import { MESSAGES } from '@/constants/role';

// 초기 폼 데이터 생성 함수
const getInitialFormData = (role: RoleData | null): RoleInput => {
  if (role) {
    return {
      name: role.name,
      displayName: role.displayName,
      description: role.description || "",
      isSystem: role.isSystem,
      isActive: role.isActive,
      permissionIds: role.rolePermissions.map(p => p.permissionId) || [],
    };
  }
  
  return {
    name: "",
    displayName: "",
    description: "",
    isSystem: false,
    isActive: true,
    permissionIds: []
  };
};

// 폼 유효성 검사 함수 메모화
const isFormValid = (form: RoleInput) => {
  if (!form.name?.trim()) return false;
  if (!form.displayName?.trim()) return false;
  if (!form.permissionIds || form.permissionIds.length === 0) return false;
  return true;
};

// 권한 카테고리 컴포넌트 분리 및 메모화
const PermissionCategory = React.memo(({ 
  category, 
  permissions, 
  selectedPermissionIds, 
  onPermissionToggle 
}: {
  category: string;
  permissions: PermissionData[];
  selectedPermissionIds: number[];
  onPermissionToggle: (permissionId: number) => void;
}) => {
  const selectedCount = permissions.filter(p => selectedPermissionIds.includes(p.id)).length;

  return (
    <div className="col-span-1">
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value={category}>
          <AccordionTrigger className="text-sm">
            {category} ({selectedCount}/{permissions.length})
          </AccordionTrigger>
          <AccordionContent className="space-y-2 pb-0">
            {permissions.map((permission) => (
              <div key={permission.id} className="flex items-center space-x-2">
                <Checkbox
                  id={permission.id.toString()}
                  checked={selectedPermissionIds.includes(permission.id)}
                  onCheckedChange={() => onPermissionToggle(permission.id)}
                />
                <Label
                  htmlFor={permission.id.toString()}
                  className="text-sm font-normal cursor-pointer"
                >
                  {permission.displayName} ({permission.name})
                </Label>
              </div>
            ))}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
});

PermissionCategory.displayName = 'PermissionCategory';

export default function RoleDialog({ open, onClose, onSubmit, role }: RoleDialogProps) {
  const [formData, setFormData] = useState<RoleInput>(() => getInitialFormData(null));
  const [editingRole, setEditingRole] = useState<RoleData | null>(null);
  const { data: permissions = [] } = usePermissionQuery({ isActive: true });
  const isValid = useMemo(() => isFormValid(formData), [formData]);

  useEffect(() => {
    if (open) {
      setEditingRole(role);
      setFormData(getInitialFormData(role));
    }
  }, [role, open]);

  // 권한을 카테고리별로 그룹화 - 메모화
  const permissionsByCategory = useMemo(() => {
    return permissions.reduce((acc, permission) => {
      if (!acc[permission.category.codeName as string]) {
        acc[permission.category.codeName as string] = [];
      }
      acc[permission.category.codeName as string].push(permission);
      return acc;
    }, {} as Record<string, PermissionData[]>);
  }, [permissions]);

  // 핸들러 함수들 메모화
  const handleFieldChange = useCallback(<K extends keyof RoleInput>(
    field: K,
    value: RoleInput[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleSubmit = useCallback(() => {
    if (!isValid) {
      alert(MESSAGES.ROLE_REQUIRED_FIELDS);
      return;
    }
    onSubmit(formData);
  }, [isValid, formData, onSubmit]);

  const handlePermissionToggle = useCallback((permissionId: number) => {
    setFormData((prev) => ({
      ...prev,
      permissionIds: prev.permissionIds.includes(permissionId)
        ? prev.permissionIds.filter((id) => id !== permissionId)
        : [...prev.permissionIds, permissionId],
    }));
  }, []);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[60vw] max-h-[80vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle>{editingRole ? "역할 수정" : "역할 추가"}</DialogTitle>
          <DialogDescription>
            역할 정보를 입력하고 권한을 선택하세요. 필수 항목은 역할명, 표시명, 권한입니다.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4">
            <div className="space-y-2">
              <Label htmlFor="name">역할명 *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleFieldChange('name', e.target.value.toUpperCase())}
                placeholder="예: MANAGER"
                className="uppercase"
                autoFocus={!role}
              />
              <p className="text-sm text-muted-foreground">영문 대문자로 입력하세요</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="displayName">표시명 *</Label>
              <Input
                id="displayName"
                value={formData.displayName}
                onChange={(e) => handleFieldChange('displayName', e.target.value)}
                placeholder="예: 매니저"
              />
              <p className="text-sm text-muted-foreground">사용자에게 표시될 이름입니다</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">설명</Label>
              <Input
                id="description"
                value={formData.description || ""}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFieldChange('description', e.target.value)}
                placeholder="예: 사용자 관리 권한"
              />
              <p className="text-sm text-muted-foreground">역할에 대한 설명을 입력하세요</p>
            </div>
          </div>

          {/* 권한 선택 */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium">권한 선택 *</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(permissionsByCategory).map(
                ([category, categoryPermissions]) => (
                  <PermissionCategory
                    key={category}
                    category={category}
                    permissions={categoryPermissions}
                    selectedPermissionIds={formData.permissionIds}
                    onPermissionToggle={handlePermissionToggle}
                  />
                )
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="px-6 pb-6 pt-4">
          <Button variant="outline" onClick={onClose} className="cursor-pointer">
            취소
          </Button>
          <Button onClick={handleSubmit} disabled={!isValid} className="cursor-pointer">
            {editingRole ? "수정" : "추가"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}