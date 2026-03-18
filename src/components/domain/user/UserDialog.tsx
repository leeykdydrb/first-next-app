"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";
import type { UserDialogProps, UserInput, UserData } from "@/types/user";
import type { PermissionData } from "@/types/permission";
import { usePermissionQuery } from '@/hooks/permission/usePermissionQuery';
import { MESSAGES } from '@/constants/user';

// 초기 폼 데이터 생성 함수
const getInitialFormData = (user: UserData | null): UserInput => {
  if (user) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      password: "", // 수정 시 비밀번호는 빈 값
      roleId: user.role.id,
      bio: user.profile?.bio || "",
      isSystem: user.isSystem,
      isActive: user.isActive,
      permissionIds: user.userPermissions
        .filter(perm => perm.granted)
        .map(perm => perm.permissionId) || [],
    };
  }
  
  return {
    id: "",
    name: "",
    email: "",
    password: "",
    roleId: 0,
    bio: "",
    isSystem: false,
    isActive: true,
    permissionIds: []
  };
};

// 폼 유효성 검사 함수 메모화
const isFormValid = (form: UserInput, isNewUser: boolean) => {
  if (!form.id?.trim()) return false;
  if (!form.name?.trim()) return false;
  if (!form.email?.trim()) return false;
  if (!form.roleId) return false;
  if (isNewUser && !form.password) return false;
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

export default function UserDialog({ open, onClose, onSubmit, user, roles }: UserDialogProps) {
  const [formData, setFormData] = useState<UserInput>(() => getInitialFormData(null));
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const { data: permissions = [] } = usePermissionQuery({ isActive: true });
  const isValid = useMemo(() => isFormValid(formData, !editingUser), [formData, editingUser]);

  useEffect(() => {
    if (open) {
      setEditingUser(user);
      setFormData(getInitialFormData(user));
    }
  }, [user, open]);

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
  const handleFieldChange = useCallback(<K extends keyof UserInput>(
    field: K,
    value: UserInput[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleSubmit = useCallback(() => {
    if (!isValid) {
      alert(MESSAGES.USER_REQUIRED_FIELDS);
      return;
    }
    onSubmit(formData);
  }, [isValid, formData, onSubmit]);

  const handlePermissionToggle = useCallback((permissionId: number) => {
    setFormData((prev) => ({
      ...prev,
      permissionIds: (prev.permissionIds || []).includes(permissionId)
        ? (prev.permissionIds || []).filter((id) => id !== permissionId)
        : [...(prev.permissionIds || []), permissionId],
    }));
  }, []);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[50vw] max-h-[80vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle>{editingUser ? "사용자 수정" : "사용자 추가"}</DialogTitle>
          <DialogDescription>사용자 정보를 입력하고 권한을 설정하세요.</DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4">
            {/* 아이디 */}
            <div className="space-y-2">
              <Label htmlFor="id">아이디 *</Label>
              <Input
                id="id"
                value={formData.id}
                onChange={(e) => handleFieldChange('id', e.target.value)}
                disabled={!!editingUser}
                className={formData.id.trim() === '' ? 'border-red-500' : ''}
                autoFocus={!user}
              />
              {formData.id.trim() === '' && (
                <div className="text-sm text-red-500">아이디는 필수입니다.</div>
              )}
            </div>

            {/* 비밀번호 */}
            <div className="space-y-2">
              <Label htmlFor="password">비밀번호 {!editingUser && '*'}</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => handleFieldChange('password', e.target.value)}
                className={editingUser ? '' : formData.password?.trim() === '' ? 'border-red-500' : ''}
              />
              {editingUser ? (
                <div className="text-sm text-muted-foreground">수정 시 비워두면 변경되지 않습니다.</div>
              ) : (
                formData.password?.trim() === '' && <div className="text-sm text-red-500">비밀번호는 필수입니다.</div>
              )}
            </div>

            {/* 이름 */}
            <div className="space-y-2">
              <Label htmlFor="name">이름 *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                className={formData.name.trim() === '' ? 'border-red-500' : ''}
              />
              {formData.name.trim() === '' && (
                <div className="text-sm text-red-500">이름은 필수입니다.</div>
              )}
            </div>

            {/* 이메일 */}
            <div className="space-y-2">
              <Label htmlFor="email">이메일 *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleFieldChange('email', e.target.value)}
                className={formData.email.trim() === '' ? 'border-red-500' : ''}
              />
              {formData.email.trim() === '' && (
                <div className="text-sm text-red-500">이메일은 필수입니다.</div>
              )}
            </div>

            {/* 역할 */}
            <div className="space-y-2">
              <Label htmlFor="role">역할 *</Label>
              <Select 
                value={formData.roleId ? formData.roleId.toString() : ""} 
                onValueChange={(value) => handleFieldChange('roleId', value ? Number(value) : 0)}
              >
                <SelectTrigger className={formData.roleId === 0 ? 'border-red-500' : ''}>
                  <SelectValue placeholder="역할을 선택하세요" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem key={role.id} value={role.id.toString()}>
                      {role.displayName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formData.roleId === 0 && (
                <div className="text-sm text-red-500">역할은 필수입니다.</div>
              )}
            </div>

            {/* 빈 공간 */}
            <div></div>

            {/* 활성화 */}
            <div className="flex items-center space-x-2">
              <Switch
                id={`active-switch-${formData.id}`}
                checked={formData.isActive}
                onCheckedChange={(checked) => handleFieldChange('isActive', checked)}
                className="cursor-pointer"
              />
              <Label htmlFor={`active-switch-${formData.id}`}>활성화</Label>
            </div>

            {/* 시스템 사용자 */}
            <div className="flex items-center space-x-2">
              <Switch
                id={`system-switch-${formData.id}`}
                checked={formData.isSystem}
                onCheckedChange={(checked) => handleFieldChange('isSystem', checked)}
                className="cursor-pointer"
              />
              <Label htmlFor={`system-switch-${formData.id}`}>시스템 사용자</Label>
            </div>
          </div>

          {/* 권한 선택 */}
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold">권한 선택</h3>
              <Card className="py-0 mt-2 border-amber-200 bg-amber-50">
                <CardContent className="p-3">
                  <div className="flex items-start space-x-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
                    <div className="text-sm text-amber-800">
                      <strong>주의:</strong> 선택한 권한은 사용자의 역할과 무관하게 직접 부여됩니다. 신중하게 선택해주세요.
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(permissionsByCategory).map(
                ([category, categoryPermissions]) => (
                  <PermissionCategory
                    key={category}
                    category={category}
                    permissions={categoryPermissions}
                    selectedPermissionIds={formData.permissionIds || []}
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
            {editingUser ? "수정" : "추가"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
