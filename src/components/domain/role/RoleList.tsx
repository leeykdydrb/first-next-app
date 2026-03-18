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
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { 
  Trash2 as DeleteIcon,
  Edit as EditIcon, 
  AlertTriangle as WarningIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  ChevronsLeft as ChevronsLeftIcon,
  ChevronsRight as ChevronsRightIcon,
  Columns as ColumnsIcon,
  ChevronDown as ChevronDownIcon,
  ArrowUpDown
} from "lucide-react";
import type { RoleData, RoleListProps } from "@/types/role";
import ConfirmDialog from "@/components/common/ConfirmDialog";

// 컬럼 헤더 매핑
const columnHeaders: Record<string, string> = {
  name: '역할명',
  displayName: '표시명',
  description: '설명',
  permissionCount: '권한 수',
  userCount: '사용자 수',
  isSystem: '시스템 역할',
  isActive: '상태',
  actions: '작업'
};

// 컬럼 정의
const createColumns = (
  onEdit: (role: RoleData) => void,
  onDelete: (role: RoleData) => void,
  onToggle: (role: RoleData) => void,
  onDeleteClick: (role: RoleData) => void
): ColumnDef<RoleData>[] => [
  {
    id: "name",
    accessorKey: "name",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-8 px-2 lg:px-3"
        >
          {columnHeaders.name}
          <ArrowUpDown />
        </Button>
      );
    },
    cell: ({ row }) => (
      <span className="text-sm font-semibold">{row.getValue("name")}</span>
    ),
  },
  {
    id: "displayName",
    accessorKey: "displayName",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-8 px-2 lg:px-3"
        >
          {columnHeaders.displayName}
          <ArrowUpDown />
        </Button>
      );
    },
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
    id: "permissionCount",
    accessorKey: "rolePermissions",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-8 px-2 lg:px-3"
        >
          {columnHeaders.permissionCount}
          <ArrowUpDown />
        </Button>
      );
    },
    cell: ({ row }) => (
      <div className="text-center">
        <Badge variant="outline" className="text-xs">
          {row.original.rolePermissions?.length || 0}개
        </Badge>
      </div>
    ),
    sortingFn: (rowA, rowB) => {
      const a = rowA.original.rolePermissions?.length || 0;
      const b = rowB.original.rolePermissions?.length || 0;
      return a - b;
    },
  },
  {
    id: "userCount",
    accessorKey: "_count",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-8 px-2 lg:px-3"
        >
          {columnHeaders.userCount}
          <ArrowUpDown />
        </Button>
      );
    },
    cell: ({ row }) => (
      <div className="text-center">
        <Badge variant="default" className="text-xs">
          {row.original._count?.users || 0}명
        </Badge>
      </div>
    ),
    sortingFn: (rowA, rowB) => {
      const a = rowA.original._count?.users || 0;
      const b = rowB.original._count?.users || 0;
      return a - b;
    },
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
          disabled={row.getValue("isSystem") || (row.original._count?.users || 0) > 0}
          className="h-8 w-8 p-0 text-destructive hover:text-destructive"
        >
          <DeleteIcon className="h-4 w-4" />
        </Button>
      </div>
    ),
  },
];

const RoleList = React.memo(function RoleList({
  roles,
  onEdit,
  onDelete,
  onToggle,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  totalCount,
}: RoleListProps) {
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    role: RoleData | null;
  }>({ open: false, role: null });

  // tanstack/react-table 상태
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});
  const [pagination, setPagination] = useState({
    pageIndex: page,
    pageSize: rowsPerPage,
  });

  const handleDeleteClick = useCallback((role: RoleData) => {
    setDeleteDialog({ open: true, role });
  }, []);

  const handleDeleteConfirm = useCallback(() => {
    if (deleteDialog.role) {
      onDelete(deleteDialog.role);
      setDeleteDialog({ open: false, role: null });
    }
  }, [deleteDialog.role, onDelete]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteDialog({ open: false, role: null });
  }, []);

  // 컬럼 정의
  const columns = useMemo(() => createColumns(onEdit, onDelete, onToggle, handleDeleteClick), [onEdit, onDelete, onToggle, handleDeleteClick]);

  // pagination 상태 변경을 부모 컴포넌트에 알림
  useEffect(() => {
    onPageChange(pagination.pageIndex);
    onRowsPerPageChange(pagination.pageSize);
  }, [pagination, onPageChange, onRowsPerPageChange]);

  // tanstack/react-table 설정
  const table = useReactTable({
    data: roles,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      pagination,
    },
    getRowId: (row) => row.id.toString(),
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true,
    pageCount: Math.ceil(totalCount / rowsPerPage),
  });

  return (
    <>
      <Card className="py-4">
        <CardHeader className="px-4">
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl font-semibold">역할 목록</CardTitle>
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
            </div>
          </div>
        </CardHeader>

        <CardContent className="px-4">
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                      return (
                        <TableHead 
                          key={header.id}
                          className="data-[name=name]:w-30 data-[name=displayName]:w-20 data-[name=description]:w-50 data-[name=permissionCount]:w-24 data-[name=userCount]:w-24 data-[name=isSystem]:w-24 data-[name=isActive]:w-24 data-[name=actions]:w-20 data-[name=name]:text-left data-[name=displayName]:text-left data-[name=description]:text-left data-[name=permissionCount]:text-center data-[name=userCount]:text-center data-[name=isSystem]:text-center data-[name=isActive]:text-center data-[name=actions]:text-center"
                          data-name={header.id}
                        >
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
                {table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} className="hover:bg-muted/50">
                    {row.getVisibleCells().map((cell) => (
                      <TableCell 
                        key={cell.id} 
                        className="data-[name=name]:w-30 data-[name=displayName]:w-20 data-[name=description]:w-50 data-[name=permissionCount]:w-24 data-[name=userCount]:w-24 data-[name=isSystem]:w-24 data-[name=isActive]:w-24 data-[name=actions]:w-20 data-[name=name]:text-left data-[name=displayName]:text-left data-[name=description]:text-left data-[name=permissionCount]:text-center data-[name=userCount]:text-center data-[name=isSystem]:text-center data-[name=isActive]:text-center data-[name=actions]:text-center"
                        data-name={cell.column.id}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between pt-3">
            <div className="hidden lg:flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}-
                {Math.min(
                  (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                  totalCount
                )}{" "}
                / {totalCount}개
              </span>
            </div>

            <div className="flex w-full items-center gap-8 lg:w-fit">
              <div className="hidden items-center gap-2 lg:flex">
                <span className="text-sm font-medium">Rows per page</span>
                <Select
                  value={table.getState().pagination.pageSize.toString()}
                  onValueChange={(value) => {
                    table.setPageSize(Number(value));
                  }}
                >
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
                Page {table.getState().pagination.pageIndex + 1} of{" "}
                {table.getPageCount()}
              </div>
              <div className="ml-auto flex items-center gap-2 lg:ml-0">
                <Button
                  variant="outline"
                  className="hidden h-8 w-8 p-0 lg:flex"
                  onClick={() => table.setPageIndex(0)}
                  disabled={!table.getCanPreviousPage()}
                >
                  <span className="sr-only">Go to first page</span>
                  <ChevronsLeftIcon className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  className="size-8"
                  size="icon"
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                >
                  <span className="sr-only">Go to previous page</span>
                  <ChevronLeftIcon className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  className="size-8"
                  size="icon"
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                >
                  <span className="sr-only">Go to next page</span>
                  <ChevronRightIcon className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  className="hidden size-8 lg:flex"
                  size="icon"
                  onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                  disabled={!table.getCanNextPage()}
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
        title="역할 삭제"
        content={
          <div className="space-y-2">
            <p>
              <span className="font-semibold">
                {deleteDialog.role?.displayName}
              </span>
              {" 역할을 삭제하시겠습니까?"}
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

export default RoleList;