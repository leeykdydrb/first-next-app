import { withPermissionGuard } from "@/lib/auth/withPermissionGuard";
import { ApiResponse } from "@/lib/api/apiResponse";
import type { UserData, UserInput } from "@/types/user";
import { prisma } from "@/lib/prisma";
import { hashPassword, validatePassword } from "@/utils/passwordUtils";

export const GET = withPermissionGuard('user.read', async (_req, { params }) => {
  const { id } = await params;
  
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      role: {
        select: {
          id: true,
          name: true,
          displayName: true,
        },
      },
      profile: {
        select: {
          id: true,
          bio: true,
        },
      },
      userPermissions: {
        include: {
          permission: {
            include: {
              category: true,
            },
          },
        },
      },
    },
  });

  if (!user) {
    return ApiResponse.error("사용자 정보를 찾을 수 없습니다.", 404);
  }

  return ApiResponse.success<UserData>(user);
});

export const PUT = withPermissionGuard('user.update', async (req, { params }) => {
  const { id } = await params;
  const { name, email, password, isSystem, isActive, roleId, bio, permissionIds }: UserInput = await req.json();

  // 이메일 중복 체크 (자신 제외)
  const existingUser = await prisma.user.findFirst({
    where: {
      email,
      id: { not: id },
    },
  });

  if (existingUser) {
    return ApiResponse.error("이미 존재하는 이메일입니다.", 400);
  }

  // 비밀번호가 있을 때 암호화
  let hashedPassword: string | undefined;
  if (password) {
    // 비밀번호 유효성 검증
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      return ApiResponse.error(passwordValidation.message, 400);
    }
    
    hashedPassword = await hashPassword(password, 10);
  }

  // 사용자 정보 업데이트
  const updatedUser = await prisma.user.update({
    where: { id },
    data: {
      name,
      email,
      // ...(password && { password }), // 비밀번호가 있을 때만 업데이트
      ...(hashedPassword && { password: hashedPassword }), // 암호화된 비밀번호로 업데이트
      isSystem,
      isActive,
      roleId,
      profile: bio ? {
        upsert: {
          create: { bio },
          update: { bio },
        },
      } : undefined,
      ...(permissionIds !== undefined && {
        userPermissions: {
          deleteMany: {}, // 기존 권한 모두 삭제
          create: permissionIds.map((permissionId: number) => ({
            permissionId,
            granted: true,
          })),
        },
      }),
    },
    include: {
      role: {
        select: {
          id: true,
          name: true,
          displayName: true,
        },
      },
      profile: {
        select: {
          id: true,
          bio: true,
        },
      },
      userPermissions: {
        include: {
          permission: {
            include: {
              category: true,
            },
          },
        },
      },
    },
  });

  return ApiResponse.success<UserData>(updatedUser, "사용자 정보가 성공적으로 수정되었습니다.");
});

export const DELETE = withPermissionGuard('user.delete', async (_req, { params }) => {
  const { id } = await params;

  try {
    // 삭제할 사용자 조회
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        role: {
          select: {
            id: true,
            name: true,
            displayName: true,
          },
        },
      },
    });

    if (!user) {
      return ApiResponse.error("존재하지 않는 사용자입니다.", 404);
    }

    // 시스템 계정 보호
    if (user.isSystem) {
      return ApiResponse.error("시스템 계정은 삭제할 수 없습니다.", 403);
    }

    // 사용자 삭제 (프로필과 권한은 cascade로 자동 삭제)
    await prisma.user.delete({
      where: { id },
    });

    return ApiResponse.success("사용자가 성공적으로 삭제되었습니다.");
  } catch (error) {
    console.error('사용자 삭제 중 오류 발생:', error);
    return ApiResponse.error("사용자 삭제 중 오류가 발생했습니다.", 500);
  }
});
