import { withAuthGuard } from "@/lib/auth/withAuthGuard";
import { withPermissionGuard } from "@/lib/auth/withPermissionGuard";
import { ApiResponse } from "@/lib/api/apiResponse";
import type { RoleData, RoleInput } from "@/types/role";
import { prisma } from "@/lib/prisma";

export const GET = withAuthGuard(async (req) => {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get('search');
  const isActive = searchParams.get('isActive');
  const userId = req.auth.user?.id;

  // 1. 사용자와 Role의 권한 모두 가져오기
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      role: {
        include: {
          rolePermissions: { include: { permission: true } },
        }
      },
      userPermissions: { include: { permission: true } },
    },
  });

  // 2. 최종 Permission name[] 리스트 만들기 (UserPermission 우선 적용)
  const grantedPerms = user?.userPermissions.filter(up => up.granted).map(up => up.permission.name);
  const blockedPerms = user?.userPermissions.filter(up => !up.granted).map(up => up.permission.name);
  const rolePerms = user?.role.rolePermissions.map(rp => rp.permission.name);

  // 3. userPermissions(deny 제외) + rolePermissions, 중복 제거, deny 우선
  const effectivePermissions = [
    ...new Set([...(rolePerms ?? []), ...(grantedPerms ?? [])]),
  ].filter((name) => !blockedPerms?.includes(name));

  // 4. 역할 관리 권한 체크
  const hasRoleManagePermission = effectivePermissions.includes('role.update');

  if (!hasRoleManagePermission) {
    return ApiResponse.error("권한이 없습니다.", 403);
  }

  // 5. Permission이 연결된 메뉴만 조회
//   const roles = await prisma.role.findMany({
//     where: {
//       ...(hasRoleManagePermission ? {} : { isActive: true }),
//       rolePermissions: {
//         some: {
//           permission: {
//             name: { in: effectivePermissions },
//           },
//         },
//       },
//     },
//     include: {
//       rolePermissions: {
//         select: {
//           permissionId: true,
//         },
//       },
//     },
//     orderBy: { order: "asc" },
//   });

  const where: {
    OR?: Array<{
      name?: { contains: string; mode: 'insensitive' };
      displayName?: { contains: string; mode: 'insensitive' };
      description?: { contains: string; mode: 'insensitive' };
    }>;
    isActive?: boolean;
  } = {};

  // 검색 조건
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { displayName: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } }
    ];
  }

  // 활성 상태 필터
  if (isActive !== null && isActive !== undefined) {
    where.isActive = isActive === 'true';
  }

  const roles = await prisma.role.findMany({
    where,
    include: {
      _count: {
        select: { users: true },
      },
      rolePermissions: {
        include: {
          permission: true,
        },
      },
    },
    orderBy: { name: "asc" },
  });

//   const result: RoleData[] = roles.map((role) => ({
//     ...role,
//     permissionIds: role.rolePermissions.map((rp) => rp.permissionId),
//   }));

  return ApiResponse.success<RoleData[]>(roles);
});

export const POST = withPermissionGuard('role.create', async (req) => {
  const { name, displayName, description, isActive, permissionIds }: RoleInput = await req.json();

  const createRole = await prisma.role.create({
    data: {
      name,
      displayName,
      description,
      isActive: isActive,
      isSystem: false,
      rolePermissions: {
        create: permissionIds.map((permissionId: number) => ({
          permissionId,
        })),
      },
    },
    include: {
      _count: {
        select: { users: true },
      },
      rolePermissions: {
        include: {
          permission: true,
        },
      },
    },
  });

//   const result: RoleData = {
//     ...createMenu,
//     permissionIds: createMenu.menuPermissions.map((mp) => mp.permissionId),
//   };

  return ApiResponse.success<RoleData>(createRole, "역할이 성공적으로 등록되었습니다.");
});