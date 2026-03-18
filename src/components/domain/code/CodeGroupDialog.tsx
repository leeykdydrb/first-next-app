"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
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
import type { CodeGroupInput, CodeGroupTree, CodeGroupDialogProps } from "@/types/code-group";
import { MESSAGES } from "@/constants/code";

// 초기 폼 데이터 생성 함수
const getInitialFormData = (codeGroup: CodeGroupTree | null): CodeGroupInput => {
  if (codeGroup) {
    return {
      groupCode: codeGroup.groupCode,
      groupName: codeGroup.groupName,
      description: codeGroup.description || "",
      parentId: codeGroup.parentId,
      isSystem: codeGroup.isSystem,
      isActive: codeGroup.isActive,
    };
  }
  
  return {
    groupCode: "",
    groupName: "",
    description: "",
    parentId: null,
    isSystem: false,
    isActive: true,
  };
};

// 재귀적으로 부모 그룹 옵션을 렌더링하는 함수
const renderParentGroupOptions = (codeGroups: CodeGroupTree[], excludeId?: number, level = 0): React.ReactElement[] => {
  const options: React.ReactElement[] = [];
    
  codeGroups.forEach((group) => {
    if (excludeId && group.id === excludeId || !group.isActive || group.isSystem) {
      return;
    }

    options.push(
      <SelectItem key={group.id} value={group.id.toString()}>
        {level > 0 && "└ "}{group.groupName}
      </SelectItem>
    );
      
    if (group.children && group.children.length > 0) {
      options.push(...renderParentGroupOptions(group.children, excludeId, level + 1));
    }
  });
    
  return options;
};

const isFormValid = (form: CodeGroupInput) => {
  if (!form.groupCode.trim()) return false;
  if (!form.groupName.trim()) return false;
  return true;
};

export default function CodeGroupDialog({ open, onClose, onSubmit, codeGroup, codeGroups = [] }: CodeGroupDialogProps) {
  const [formData, setFormData] = useState<CodeGroupInput>(() => getInitialFormData(null));
  const [editingCodeGroup, setEditingCodeGroup] = useState<CodeGroupTree | null>(null);
  const isValid = useMemo(() => isFormValid(formData), [formData]);

  useEffect(() => {
    if (open) {
      setEditingCodeGroup(codeGroup)
      setFormData(getInitialFormData(codeGroup));
    }
  }, [codeGroup, open]);

  const handleChange = (field: keyof CodeGroupInput) => (
    value: string | boolean | number | null
  ) => {
    const processedValue = field === "parentId"
      ? value === null ? null : Number(value) || null
      : value;
      
    setFormData((prev) => ({
      ...prev,
      [field]: processedValue,
    }));
  };

  const handleSubmit = useCallback(() => {
    if (!isValid) {
      alert(MESSAGES.REQUIRED_FIELDS);
      return;
    }
    onSubmit({
      ...formData,
      groupCode: formData.groupCode.trim().toUpperCase(),
      groupName: formData.groupName.trim(),
      description: formData.description?.trim() || null,
    });
  }, [isValid, formData, onSubmit]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[40vw]">
        <DialogHeader>
          <DialogTitle>{editingCodeGroup ? "코드 그룹 수정" : "코드 그룹 추가"}</DialogTitle>
          <DialogDescription>
            코드 그룹 정보를 입력하세요. 필수 항목은 그룹 코드와 그룹명입니다.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="groupCode">그룹 코드 *</Label>
              <Input
                id="groupCode"
                value={formData.groupCode}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("groupCode")(e.target.value)}
                disabled={editingCodeGroup ? true : false}
                placeholder="예: USER_TYPE"
                className="uppercase"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="groupName">그룹명 *</Label>
              <Input
                id="groupName"
                value={formData.groupName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("groupName")(e.target.value)}
                disabled={codeGroup?.isSystem}
                placeholder="예: 사용자 유형"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">설명</Label>
            <Input
              id="description"
              value={formData.description || ""}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("description")(e.target.value)}
              disabled={codeGroup?.isSystem}
              placeholder="코드 그룹에 대한 설명을 입력하세요"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="parentGroup">부모 그룹</Label>
            <Select
              value={formData.parentId?.toString() || "none"}
              onValueChange={(value) => handleChange("parentId")(value === "none" ? null : value)}
              disabled={formData.isSystem}
            >
              <SelectTrigger>
                <SelectValue placeholder="선택 안 함" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">선택 안 함</SelectItem>
                {renderParentGroupOptions(codeGroups, codeGroup?.id)}
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center space-x-2">
            <Switch
              id="isActive"
              checked={formData.isActive}
              onCheckedChange={(checked) => handleChange("isActive")(checked)}
              disabled={formData.isSystem}
              className="cursor-pointer"
            />
            <Label htmlFor="isActive">활성화</Label>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="cursor-pointer">
            취소
          </Button>
          <Button onClick={handleSubmit} disabled={!isValid} className="cursor-pointer">
            {editingCodeGroup ? "수정" : "추가"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
} 