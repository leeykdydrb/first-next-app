import { withPermissionGuard } from "@/lib/auth/withPermissionGuard";
import { ApiResponse } from "@/lib/api/apiResponse";
import type { RoleData } from "@/types/role";
import { prisma } from "@/lib/prisma";

export const PUT = withPermissionGuard('role.update', async (req, { params }) => {
  const { id } = await params;
  const body = await req.json();
  const { name, displayName, description, isSystem, isActive, permissionIds } = body;

  const updatedRole = await prisma.role.update({
    where: { id: Number(id) },
    data: {
      name,
      displayName,
      description,
      isSystem,
      isActive,
      ...(permissionIds !== undefined && {
        rolePermissions: {
          deleteMany: {}, // 기존 권한 모두 삭제
          create: permissionIds.map((permissionId: number) => ({
            permissionId,
          })),
        },
      }),
    },
    include: {
      _count: {
        select: { users: true },
      },
      rolePermissions: {
        select: {
          id: true,
          roleId: true,
          permissionId: true,
          createdAt: true,
        },
      },
    },
  });

  return ApiResponse.success<RoleData>(updatedRole, "역할 정보 수정 완료");
});

export const DELETE = withPermissionGuard('role.delete', async (_req, { params }) => {
  const { id } = await params;

  const role = await prisma.role.findUnique({
    where: { id: Number(id) },
    include: { 
      _count: {
        select: { users: true },
      },
    },
  });

  if (!role) {
    return ApiResponse.error("역할 정보를 찾을 수 없습니다.", 404);
  }

  if (role.isSystem) {
    return ApiResponse.error("시스템 역할은 삭제할 수 없습니다.", 400);
  }

  if (role._count.users > 0) {
    return ApiResponse.error("이 역할이 할당된 사용자가 있어 삭제할 수 없습니다.", 400);
  }

  await prisma.role.delete({
    where: { id: Number(id) },
  });

  return ApiResponse.success("역할 정보 삭제 완료");
});