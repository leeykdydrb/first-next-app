"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { 
  Trash2 as DeleteIcon,
  Edit as EditIcon, 
  ChevronUp as ExpandLessIcon,
  ChevronDown as ExpandMoreIcon,
  AlertTriangle as WarningIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  ChevronsLeft as ChevronsLeftIcon,
  ChevronsRight as ChevronsRightIcon,
  Columns as ColumnsIcon,
  ChevronDown as ChevronDownIcon
} from "lucide-react";
import type { PermissionData, PermissionListProps } from "@/types/permission";
import ConfirmDialog from "@/components/common/ConfirmDialog";

// 컬럼 헤더 매핑
const columnHeaders: Record<string, string> = {
  name: '권한명',
  displayName: '표시명',
  description: '설명',
  isSystem: '시스템 권한',
  isActive: '상태',
  actions: '작업'
};

// 컬럼 정의
const createColumns = (
  onEdit: (permission: PermissionData) => void,
  onDelete: (permission: PermissionData) => void,
  onToggle: (permission: PermissionData) => void,
  onDeleteClick: (permission: PermissionData) => void
): ColumnDef<PermissionData>[] => [
  {
    id: "name",
    accessorKey: "name",
    header: columnHeaders.name,
    cell: ({ row }) => (
      <span className="text-sm font-mono">{row.getValue("name")}</span>
    ),
  },
  {
    id: "displayName",
    accessorKey: "displayName",
    header: columnHeaders.displayName,
    cell: ({ row }) => row.getValue("displayName"),
  },
  {
    id: "description",
    accessorKey: "description",
    header: columnHeaders.description,
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground truncate max-w-[200px] block">
        {row.getValue("description")}
      </span>
    ),
  },
  {
    id: "isSystem",
    accessorKey: "isSystem",
    header: columnHeaders.isSystem,
    cell: ({ row }) => (
      <div className="text-center">
        {row.getValue("isSystem") ? (
          <Badge variant="secondary" className="text-xs">
            시스템
          </Badge>
        ) : null}
      </div>
    ),
  },
  {
    id: "isActive",
    accessorKey: "isActive",
    header: columnHeaders.isActive,
    cell: ({ row }) => (
      <div className="text-center">
        <Switch
          checked={row.getValue("isActive")}
          disabled={row.getValue("isSystem")}
          onCheckedChange={() => onToggle(row.original)}
          className="cursor-pointer"
        />
      </div>
    ),
  },
  {
    id: "actions",
    header: columnHeaders.actions,
    cell: ({ row }) => (
      <div className="flex items-center justify-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onEdit(row.original)}
          className="h-8 w-8 p-0"
        >
          <EditIcon className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDeleteClick(row.original)}
          disabled={row.getValue("isSystem")}
          className="h-8 w-8 p-0 text-destructive hover:text-destructive"
        >
          <DeleteIcon className="h-4 w-4" />
        </Button>
      </div>
    ),
  },
];

const PermissionList = React.memo(function PermissionList({
  permissions,
  onEdit,
  onDelete,
  onToggle,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  totalCount,
}: PermissionListProps) {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    permission: PermissionData | null;
  }>({ open: false, permission: null });

  // tanstack/react-table 상태
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});

  const handleDeleteClick = useCallback((permission: PermissionData) => {
    setDeleteDialog({ open: true, permission });
  }, []);

  // 컬럼 정의
  const columns = useMemo(() => createColumns(onEdit, onDelete, onToggle, handleDeleteClick), [onEdit, onDelete, onToggle, handleDeleteClick]);

  // tanstack/react-table 설정
  const table = useReactTable({
    data: permissions,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  // 카테고리별로 그룹화
  const groupedPermissions = useMemo(() => {
    const groups: Record<string, PermissionData[]> = {};
    
    permissions.forEach(permission => {
      const category = permission.category.codeName;
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(permission);
    });

    // 각 카테고리 내에서 권한명으로 정렬
    Object.keys(groups).forEach(category => {
      groups[category].sort((a, b) => a.name.localeCompare(b.name));
    });

    return groups;
  }, [permissions]);

  // 카테고리 정렬 (사용자 정의 순서 + 알파벳 순)
  const sortedCategories = useMemo(() => {
    const categories = Object.keys(groupedPermissions).sort();
    return categories;
    // 우선순위가 있는 카테고리들
    // const priorityCategories = ['사용자', '역할', '권한', '시스템'];
    
    // return categories.sort((a, b) => {
    //   const aIndex = priorityCategories.indexOf(a);
    //   const bIndex = priorityCategories.indexOf(b);
      
    //   if (aIndex !== -1 && bIndex !== -1) {
    //     return aIndex - bIndex;
    //   }
    //   if (aIndex !== -1) return -1;
    //   if (bIndex !== -1) return 1;
      
    //   return a.localeCompare(b);
    // });
  }, [groupedPermissions]);

  const toggleGroup = (category: string) => {
    setExpandedGroups(prev => {
      const newSet = new Set(prev);
      if (newSet.has(category)) {
        newSet.delete(category);
      } else {
        newSet.add(category);
      }
      return newSet;
    });
  };

  const toggleAllGroups = () =>
    setExpandedGroups((prev) =>
      prev.size === sortedCategories.length
        ? new Set()
        : new Set(sortedCategories)
    );

  useEffect(() => {
    // 초기에 모든 그룹을 펼쳐놓기
    setExpandedGroups(new Set(sortedCategories));
  }, [sortedCategories]);

  const handleDeleteConfirm = useCallback(() => {
    if (deleteDialog.permission) {
      onDelete(deleteDialog.permission);
      setDeleteDialog({ open: false, permission: null });
    }
  }, [deleteDialog.permission, onDelete]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteDialog({ open: false, permission: null });
  }, []);

  // 페이지네이션 계산
  const totalPages = Math.ceil(totalCount / rowsPerPage);
  const startIndex = page * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage, totalCount);

  const handlePageChange = (newPage: number) => {
    onPageChange(newPage);
  };

  const handleRowsPerPageChange = (newRowsPerPage: string) => {
    onRowsPerPageChange(parseInt(newRowsPerPage, 10));
  };

  return (
    <>
      <Card className="py-4">
        <CardHeader className="px-4">
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl font-semibold">권한 목록</CardTitle>
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <ColumnsIcon className="h-4 w-4" />
                    <span className="hidden lg:inline">컬럼 설정</span>
                    <span className="lg:hidden">컬럼</span>
                    <ChevronDownIcon className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {table
                    .getAllColumns()
                    .filter((column) => column.getCanHide())
                    .map((column) => {
                      return (
                        <DropdownMenuCheckboxItem
                          key={column.id}
                          className="capitalize"
                          checked={column.getIsVisible()}
                          onCheckedChange={(value) =>
                            column.toggleVisibility(!!value)
                          }
                        >
                          {columnHeaders[column.id] || column.id}
                        </DropdownMenuCheckboxItem>
                      );
                    })}
                </DropdownMenuContent>
              </DropdownMenu>
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleAllGroups}
                className="cursor-pointer"
              >
                {expandedGroups.size === sortedCategories.length ? '모두 접기' : '모두 펼치기'}
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="px-4">
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    <TableHead className="w-10"></TableHead>
                    {headerGroup.headers.map((header) => {
                      return (
                        <TableHead key={header.id} className={header.id === 'isSystem' || header.id === 'isActive' || header.id === 'actions' ? 'text-center' : ''}>
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )}
                        </TableHead>
                      );
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {sortedCategories.map((category) => (
                  <React.Fragment key={category}>
                    {/* 카테고리 헤더 */}
                    <TableRow 
                      className="bg-muted/50 hover:bg-muted cursor-pointer"
                      onClick={() => toggleGroup(category)}
                    >
                      <TableCell colSpan={1 + table.getVisibleFlatColumns().length} className="py-2">
                        <div className="flex items-center gap-2">
                          {expandedGroups.has(category) ? (
                            <ExpandLessIcon className="h-4 w-4" />
                          ) : (
                            <ExpandMoreIcon className="h-4 w-4" />
                          )}
                          <span className="font-medium">{category}</span>
                          <Badge variant="outline" className="text-xs">
                            {groupedPermissions[category].length}
                          </Badge>
                        </div>
                      </TableCell>
                    </TableRow>

                     {/* 카테고리 내 권한들 */}
                     {expandedGroups.has(category) && groupedPermissions[category].map((permission) => {
                       const row = table.getRowModel().rows.find(r => r.original.id === permission.id);
                       if (!row) return null;
                       
                       return (
                         <TableRow key={permission.id} className="hover:bg-muted/50">
                           <TableCell>
                             <div className="w-5 h-px bg-border ml-2" />
                           </TableCell>
                           {row.getVisibleCells().map((cell) => (
                             <TableCell key={cell.id} className={cell.column.id === 'isSystem' || cell.column.id === 'isActive' || cell.column.id === 'actions' ? 'text-center' : ''}>
                               {flexRender(cell.column.columnDef.cell, cell.getContext())}
                             </TableCell>
                           ))}
                         </TableRow>
                       );
                     })}
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between pt-3">
            <div className="hidden lg:flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                {startIndex + 1}-{endIndex} / {totalCount}개
              </span>
            </div>

            <div className="flex w-full items-center gap-8 lg:w-fit">
              <div className="hidden items-center gap-2 lg:flex">
                <span className="text-sm font-medium">Rows per page</span>
                <Select value={rowsPerPage.toString()} onValueChange={handleRowsPerPageChange}>
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="30">30</SelectItem>
                    <SelectItem value="40">40</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex w-fit items-center justify-center text-sm font-medium">
                Page {page + 1} of {totalPages}
              </div>
              <div className="ml-auto flex items-center gap-2 lg:ml-0">
                <Button
                  variant="outline"
                  className="hidden h-8 w-8 p-0 lg:flex"
                  onClick={() => handlePageChange(0)}
                  disabled={page === 0}
                >
                  <span className="sr-only">Go to first page</span>
                  <ChevronsLeftIcon className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  className="size-8"
                  size="icon"
                  onClick={() => handlePageChange(Math.max(0, page - 1))}
                  disabled={page === 0}
                >
                  <span className="sr-only">Go to previous page</span>
                  <ChevronLeftIcon className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  className="size-8"
                  size="icon"
                  onClick={() => handlePageChange(Math.min(totalPages - 1, page + 1))}
                  disabled={page >= totalPages - 1}
                >
                  <span className="sr-only">Go to next page</span>
                  <ChevronRightIcon className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  className="hidden size-8 lg:flex"
                  size="icon"
                  onClick={() => handlePageChange(totalPages - 1)}
                  disabled={page >= totalPages - 1}
                >
                  <span className="sr-only">Go to last page</span>
                  <ChevronsRightIcon className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteDialog.open}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title="권한 삭제"
        content={
          <div className="space-y-2">
            <p>
              <span className="font-semibold">
                {deleteDialog.permission?.displayName}
              </span>
              {" 권한을 삭제하시겠습니까?"}
            </p>
            <p className="text-sm text-muted-foreground">
              이 작업은 되돌릴 수 없습니다.
            </p>
          </div>
        }
        confirmText="삭제"
        confirmButtonColor="destructive"
        icon={<WarningIcon className="h-5 w-5 text-warning" />}
      />
    </>
  );
});

export default PermissionList;