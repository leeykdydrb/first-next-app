import { NextRequest } from "next/server";
import jwt from "jsonwebtoken";
import { ApiResponse } from "@/lib/api/apiResponse";
import type { LoginResponse } from "@/types/auth";
import { prisma } from "@/lib/prisma";
import { comparePassword } from "@/utils/passwordUtils";

export async function POST(req: NextRequest) {
  const { userId, password } = await req.json();

  // DB USER 조회
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    include: {
      role: {
        include: {
          rolePermissions: { include: { permission: true } },
        }
      },
      userPermissions: { include: { permission: true } },
    },
  });

  if (!user || userId !== user.id) {
    return ApiResponse.unauthorized("회원정보 없음");
  }

  // const passwordEncrypt = await bcrypt.hash(password, 10);
  const passwordMatch = await comparePassword(password, user.password);

  if (!passwordMatch) {
    return ApiResponse.unauthorized("잘못된 비밀번호");
  }

  // 2. 최종 Permission name[] 리스트 만들기 (UserPermission 우선 적용)
  // const grantedPerms = user.userPermissions.filter(up => up.granted).map(up => up.permission.name);
  // const blockedPerms = user.userPermissions.filter(up => !up.granted).map(up => up.permission.name);
  // const rolePerms = user.role.rolePermissions.map(rp => rp.permission.name);

  // 2. 최종 Permission 정보 만들기 (ID와 name 모두 포함)
  const grantedPerms = user.userPermissions
    .filter(up => up.granted)
    .map(up => ({ 
      id: up.permission.id,
      name: up.permission.name
  }));
  const blockedPerms = user.userPermissions.filter(up => !up.granted).map(up => up.permission.name);
  const rolePerms = user.role.rolePermissions.map(rp => ({ id: rp.permission.id, name: rp.permission.name }));

  // 3. userPermissions(deny 제외) + rolePermissions, 중복 제거
  // const effectivePermissions = [
  //   ...new Set([...rolePerms, ...grantedPerms]),
  // ].filter(name => !blockedPerms.includes(name));
  const effectivePermissionNames = [
    ...new Set([...rolePerms, ...grantedPerms].map(p => p.name)),
  ].filter(name => !blockedPerms.includes(name));

  // 4. 권한 ID 목록도 별도로 생성
  const effectivePermissionIds = [...new Set([...rolePerms, ...grantedPerms].map(p => p.id))];

  const accessTokenExpiresInSec = parseInt(process.env.ACCESS_TOKEN_EXPIRES_IN || "900");
  const refreshTokenExpiresInSec = parseInt(process.env.REFRESH_TOKEN_EXPIRES_IN || "43200");

  const accessToken = jwt.sign(
    { userId: user.id },
    process.env.ACCESS_TOKEN_SECRET!,
    { expiresIn: accessTokenExpiresInSec }
  );

  const refreshToken = jwt.sign(
    { userId: user.id },
    process.env.REFRESH_TOKEN_SECRET!,
    { expiresIn: refreshTokenExpiresInSec }
  );

  const result = {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role.name,
      permissions: effectivePermissionNames,
      permissionIds: effectivePermissionIds,
    },
    accessToken,
    refreshToken,
    expiresIn: accessTokenExpiresInSec * 1000,
  }

  return ApiResponse.success<LoginResponse>(result);
}
