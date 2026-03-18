"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CheckCircle } from "lucide-react";

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  content?: React.ReactNode;
  confirmText?: string;
  confirmButtonColor?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  cancelText?: string;
  icon?: React.ReactNode;
}

const ConfirmDialog = React.memo(function ConfirmDialog({
  open, 
  onClose, 
  onConfirm, 
  title = "확인",
  content = "정말로 이 작업을 진행하시겠습니까?",
  confirmText = "확인",
  confirmButtonColor = "default",
  cancelText = "취소",
  icon = <CheckCircle className="h-5 w-5" />,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {icon}
            {title}
          </DialogTitle>
          {typeof content === "string" ? content : content}
        </DialogHeader>
        <DialogFooter className="flex-col-reverse sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose} className="cursor-pointer">
            {cancelText}
          </Button>
          <Button variant={confirmButtonColor} onClick={onConfirm} className="cursor-pointer">
            {confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
});

export default ConfirmDialog;