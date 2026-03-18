"use client";

import React, { useState, useCallback, useMemo } from "react";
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
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  ExpandedState,
} from "@tanstack/react-table";
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  ChevronsLeft as ChevronsLeftIcon,
  ChevronsRight as ChevronsRightIcon,
  Edit as EditIcon,
  Trash2 as DeleteIcon,
  Columns as ColumnsIcon,
  GripVertical as GripVerticalIcon,
  ChevronDown as ChevronDownIcon,
  ArrowUpDown,
  AlertTriangle as WarningIcon,
} from "lucide-react";
import type { MenuListProps, MenuData, MenuTree } from "@/types/menu";
import ConfirmDialog from "@/components/common/ConfirmDialog";

const MenuList = React.memo(function MenuList({
  menus,
  onEdit,
  onDelete,
  onToggle,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  totalCount,
}: MenuListProps) {
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    menu: MenuData | null;
  }>({ open: false, menu: null });

  const [expanded, setExpanded] = useState<ExpandedState>({});
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});

  const handleDeleteClick = useCallback((menu: MenuData) => {
    setDeleteDialog({ open: true, menu });
  }, []);

  const handleDeleteConfirm = useCallback(() => {
    if (deleteDialog.menu) {
      onDelete(deleteDialog.menu);
      setDeleteDialog({ open: false, menu: null });
    }
  }, [deleteDialog.menu, onDelete]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteDialog({ open: false, menu: null });
  }, []);

  // 컬럼 정의
  const columns = useMemo<ColumnDef<MenuTree>[]>(
    () => [
      {
        id: "expander",
        header: "메뉴명",
        cell: ({ row }) => {
          const hasChildren = Boolean(row.original.children?.length);
          const isExpanded = row.getIsExpanded();
          const level = row.depth;

          return (
            <div className="flex items-center" style={{ paddingLeft: `${level * 20}px` }}>
              {/* 들여쓰기와 아이콘 */}
              {level > 0 && (
                <GripVerticalIcon className="h-4 w-4 text-muted-foreground mr-2" />
              )}
              {hasChildren && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 mr-2"
                  onClick={() => row.toggleExpanded()}
                >
                  {isExpanded ? (
                    <ChevronDownIcon className="h-4 w-4" />
                  ) : (
                    <ChevronRightIcon className="h-4 w-4" />
                  )}
                </Button>
              )}
              <span className={`text-sm ${level === 0 ? "font-semibold" : "font-normal"}`}>
                {row.original.title}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: "path",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="h-8 px-2 lg:px-3"
            >
              경로
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          );
        },
        cell: ({ getValue }) => (
          <span className="text-sm text-muted-foreground">
            {(getValue() as string) || "-"}
          </span>
        ),
      },
      {
        accessorKey: "icon",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="h-8 px-2 lg:px-3"
            >
              아이콘
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          );
        },
        cell: ({ getValue }) => (
          <span className="text-sm text-center">{(getValue() as string) || "-"}</span>
        ),
      },
      {
        accessorKey: "order",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="h-8 px-2 lg:px-3"
            >
              순서
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          );
        },
        cell: ({ getValue }) => (
          <span className="text-sm text-center">{getValue() as number}</span>
        ),
      },
      {
        accessorKey: "isSystem",
        header: "시스템 메뉴",
        cell: ({ getValue }) => (
          <div className="text-center">
            {getValue() as boolean && (
              <Badge variant="secondary" className="text-xs">
                시스템
              </Badge>
            )}
          </div>
        ),
      },
      {
        accessorKey: "isActive",
        header: "상태",
        cell: ({ row }) => (
          <div className="text-center">
            <Switch
              checked={row.original.isActive}
              onCheckedChange={() => onToggle(row.original)}
              disabled={row.original.isSystem || (row.original.children && row.original.children.length > 0)}
              className="cursor-pointer"
            />
          </div>
        ),
      },
      {
        id: "actions",
        header: "작업",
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
              onClick={() => handleDeleteClick(row.original)}
              disabled={row.original.isSystem || (row.original.children && row.original.children.length > 0)}
              className="h-8 w-8 p-0 text-destructive hover:text-destructive"
            >
              <DeleteIcon className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ],
    [onEdit, onToggle, handleDeleteClick]
  );

  // tanstack/react-table 설정
  const table = useReactTable({
    data: menus,
    columns,
    state: {
      expanded,
      sorting,
      columnFilters,
      columnVisibility,
    },
    onExpandedChange: setExpanded,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    getSubRows: (row) => (row as MenuTree).children,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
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
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-2xl font-semibold">메뉴 목록</CardTitle>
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
                  .getAllLeafColumns()
                  .filter((column) => column.id !== "expander")
                  .map((column) => {
                    // 컬럼 헤더 텍스트 매핑
                    const columnHeaders: Record<string, string> = {
                      path: '경로',
                      icon: '아이콘',
                      order: '순서',
                      isSystem: '시스템 메뉴',
                      isActive: '상태',
                      actions: '작업'
                    };
                    
                    return (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        checked={column.getIsVisible()}
                        onCheckedChange={(value) => column.toggleVisibility(!!value)}
                      >
                        {columnHeaders[column.id] || column.id}
                      </DropdownMenuCheckboxItem>
                    );
                  })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent className="px-4">
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead 
                        key={header.id} 
                        className="data-[name=expander]:w-60 data-[name=path]:w-40 data-[name=icon]:w-20 data-[name=order]:w-20 data-[name=isSystem]:w-24 data-[name=isActive]:w-20 data-[name=actions]:w-24 data-[name=expander]:text-left data-[name=path]:text-left data-[name=icon]:text-center data-[name=order]:text-center data-[name=isSystem]:text-center data-[name=isActive]:text-center data-[name=actions]:text-center"
                        data-name={header.id}
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} className="hover:bg-muted/50">
                    {row.getVisibleCells().map((cell) => (
                      <TableCell 
                        key={cell.id} 
                        className="data-[name=expander]:w-60 data-[name=path]:w-40 data-[name=icon]:w-20 data-[name=order]:w-20 data-[name=isSystem]:w-24 data-[name=isActive]:w-20 data-[name=actions]:w-24 data-[name=expander]:text-left data-[name=path]:text-left data-[name=icon]:text-center data-[name=order]:text-center data-[name=isSystem]:text-center data-[name=isActive]:text-center data-[name=actions]:text-center"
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
                    onRowsPerPageChange(Number(value));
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
                  onClick={() => {
                    table.setPageIndex(0);
                    onPageChange(0);
                  }}
                  disabled={!table.getCanPreviousPage()}
                >
                  <span className="sr-only">Go to first page</span>
                  <ChevronsLeftIcon className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  className="size-8"
                  size="icon"
                  onClick={() => {
                    table.previousPage();
                    onPageChange(table.getState().pagination.pageIndex - 1);
                  }}
                  disabled={!table.getCanPreviousPage()}
                >
                  <span className="sr-only">Go to previous page</span>
                  <ChevronLeftIcon className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  className="size-8"
                  size="icon"
                  onClick={() => {
                    table.nextPage();
                    onPageChange(table.getState().pagination.pageIndex + 1);
                  }}
                  disabled={!table.getCanNextPage()}
                >
                  <span className="sr-only">Go to next page</span>
                  <ChevronRightIcon className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  className="hidden size-8 lg:flex"
                  size="icon"
                  onClick={() => {
                    table.setPageIndex(table.getPageCount() - 1);
                    onPageChange(table.getPageCount() - 1);
                  }}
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
        title="메뉴 삭제"
        content={
          <div className="space-y-2">
            <p>
              <span className="font-semibold">
                {deleteDialog.menu?.title}
              </span>
              {" 메뉴을 삭제하시겠습니까?"}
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

export default MenuList;