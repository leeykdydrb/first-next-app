"use client"

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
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
import { usePermissionDetailQuery } from "@/hooks/permission/usePermissionQuery";
import type { PermissionData, PermissionInput, PermissionDialogProps } from "@/types/permission";
import { MESSAGES } from '@/constants/permission';

// 초기 폼 데이터 생성 함수
const getInitialFormData = (permission: PermissionData | null): PermissionInput => {
  if (permission) {
    return {
      name: permission.name,
      displayName: permission.displayName,
      categoryId: permission.categoryId,
      description: permission.description || "",
      isSystem: permission.isSystem,
      isActive: permission.isActive,
    };
  }
  
  return {
    name: "",
    displayName: "",
    categoryId: 0,
    description: "",
    isSystem: false,
    isActive: true,
  };
};

// 폼 유효성 검사 함수
const isFormValid = (form: PermissionInput): boolean => {
  return form.name.trim() !== '' && form.displayName.trim() !== '' && form.categoryId !== 0;
};

export default function PermissionDialog({ open, onClose, onSubmit, permission, categories }: PermissionDialogProps) {
  const [formData, setFormData] = useState<PermissionInput>(() => getInitialFormData(null));
  const [editingPermission, setEditingPermission] = useState<PermissionData | null>(null);
  const { data: permissionDetail, isLoading: isDetailLoading } = usePermissionDetailQuery(editingPermission?.id ?? 0, !!editingPermission?.id && open);
  const isValid = useMemo(() => isFormValid(formData), [formData]);

  // 권한 데이터가 변경될 때 폼 데이터 초기화
  useEffect(() => {
    if (open) {
      setEditingPermission(permission);
      setFormData(getInitialFormData(permission));
    }
  }, [permission, open]);

  // 폼 필드 변경 핸들러
  const handleFieldChange = useCallback(<K extends keyof PermissionInput>(
    field: K,
    value: PermissionInput[K]
  ) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleNameChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    // 권한명 입력 시 소문자로 변환하고 특수문자 제거
    const value = e.target.value.toLowerCase().replace(/[^a-z0-9.]/g, '');
    handleFieldChange('name', value);
  }, [handleFieldChange]);

  const handleSelectChange = useCallback((value: string) => {
    handleFieldChange('categoryId', Number(value) || 0);
  }, [handleFieldChange]);

  const handleSubmit = useCallback(() => {
    if (!isValid) {
      alert(MESSAGES.PERMISSION_REQUIRED_FIELDS);
      return;
    }
    onSubmit(formData);
  }, [isValid, formData, onSubmit]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[40vw]">
        <DialogHeader>
          <DialogTitle>{editingPermission ? '권한 수정' : '권한 추가'}</DialogTitle>
          <DialogDescription>
            권한 정보를 입력하세요. 필수 항목은 권한명과 표시명입니다.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">권한명 *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={handleNameChange}
              disabled={editingPermission?.isSystem}
              placeholder="예: dashboard.read"
              autoFocus={!editingPermission}
            />
            <p className="text-sm text-muted-foreground">
              영문, 숫자, 점(.)만 사용 가능
            </p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="displayName">표시명 *</Label>
              <Input
                id="displayName"
                value={formData.displayName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFieldChange('displayName', e.target.value)}
                placeholder="예: 대시보드 읽기"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="category">카테고리 *</Label>
              <Select 
                value={formData.categoryId ? formData.categoryId.toString() : ""}
                onValueChange={handleSelectChange}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="카테고리 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">없음</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id.toString()}>
                      {category.codeName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">설명</Label>
            <Input
              id="description"
              value={formData.description || ""}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFieldChange('description', e.target.value)}
              placeholder="권한에 대한 설명을 입력하세요"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <Switch
              id="isActive"
              checked={formData.isActive}
              onCheckedChange={(checked) => handleFieldChange('isActive', checked)}
              disabled={formData.isSystem}
              className="cursor-pointer"
            />
            <Label htmlFor="isActive">활성 상태</Label>
          </div>
          
          {editingPermission && (
            <div className="space-y-4 border-t pt-4">
              <h4 className="text-sm font-medium">사용 현황</h4>
              {isDetailLoading ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  <span className="text-sm text-muted-foreground">로딩 중...</span>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">
                      연결된 역할 ({permissionDetail?.rolePermissions.length || 0}개)
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {permissionDetail?.rolePermissions.map((rp) => (
                        <Badge key={rp.role.id} variant="secondary" className="text-xs">
                          {rp.role.displayName}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">
                      직접 할당된 사용자 ({permissionDetail?.userPermissions.length || 0}명)
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {permissionDetail?.userPermissions.map((up) => (
                        <Badge key={up.user.id} variant="outline" className="text-xs">
                          {up.user.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">
                      연결된 메뉴 ({permissionDetail?.menuPermissions.length || 0}개)
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {permissionDetail?.menuPermissions.map((mp) => (
                        <Badge key={mp.menu.id} variant="default" className="text-xs">
                          {mp.menu.title}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="cursor-pointer">
            취소
          </Button>
          <Button onClick={handleSubmit} disabled={!isValid} className="cursor-pointer">
            {editingPermission ? '수정' : '추가'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
