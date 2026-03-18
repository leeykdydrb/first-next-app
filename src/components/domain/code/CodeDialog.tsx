"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { AlertTriangle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { CodeDialogProps, CodeData, CodeInput } from "@/types/code";
import { MESSAGES } from "@/constants/code";

// 초기 폼 데이터 생성 함수
const getInitialFormData = (code: CodeData | null, selectedGroupId: number): CodeInput => {
  if (code) {
    return {
      code: code.code,
      codeName: code.codeName,
      description: code.description || "",
      sortOrder: code.sortOrder,
      groupId: code.groupId,
      isSystem: code.isSystem,
      isActive: code.isActive
    };
  }
  
  return {
    code: "",
    codeName: "",
    description: "",
    sortOrder: 1,
    groupId: selectedGroupId,
    isSystem: false,
    isActive: true
  };
};

const isFormValid = (form: CodeInput) => {
  if (!form.code.trim()) return false;
  if (!form.codeName.trim()) return false;
  return true;
};

export default function CodeDialog({ open, onClose, onSubmit, code, selectedGroupId }: CodeDialogProps) {
  const [formData, setFormData] = useState<CodeInput>(() => getInitialFormData(null, 0));
  const [editingCode, setEditingCode] = useState<CodeData | null>(null);
  const isValid = useMemo(() => isFormValid(formData), [formData]);

  useEffect(() => {
    if (open) {
      setEditingCode(code)
      setFormData(getInitialFormData(code, Number(selectedGroupId)));
    }
  }, [code, open, selectedGroupId]);

  const handleChange = (field: keyof CodeInput) => (
    value: string | boolean | number
  ) => {
    const processedValue = field === "groupId" || field === "sortOrder"
      ? Number(value)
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
      code: formData.code.trim().toUpperCase(),
      codeName: formData.codeName.trim(),
      description: formData.description?.trim() || null,
    });
  }, [isValid, formData, onSubmit]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[40vw]">
        <DialogHeader>
          <DialogTitle>{editingCode ? "코드 수정" : "코드 추가"}</DialogTitle>
          <DialogDescription>
            코드 정보를 입력하세요. 필수 항목은 코드와 코드명입니다.
          </DialogDescription>
        </DialogHeader>
        
        {code?.isSystem && (
          <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md text-yellow-800">
            <AlertTriangle className="h-4 w-4" />
            <span className="text-sm">시스템 코드는 수정할 수 없습니다.</span>
          </div>
        )}
        
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="code">코드 *</Label>
              <Input
                id="code"
                value={formData.code}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("code")(e.target.value)}
                disabled={editingCode?.code ? true : false}
                placeholder="예: ADMIN"
                className="uppercase"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="codeName">코드명 *</Label>
              <Input
                id="codeName"
                value={formData.codeName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("codeName")(e.target.value)}
                disabled={code?.isSystem}
                placeholder="예: 관리자"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="sortOrder">정렬 순서</Label>
            <Input
              id="sortOrder"
              type="number"
              value={formData.sortOrder}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("sortOrder")(e.target.value)}
              disabled={code?.isSystem}
              min={1}
              step={1}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">설명</Label>
            <Input
              id="description"
              value={formData.description || ""}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("description")(e.target.value)}
              disabled={code?.isSystem}
              placeholder="코드에 대한 설명을 입력하세요"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <Switch
              id="isActive"
              checked={formData.isActive}
              onCheckedChange={(checked) => handleChange("isActive")(checked)}
              disabled={code?.isSystem}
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
            {editingCode ? "수정" : "추가"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
} 