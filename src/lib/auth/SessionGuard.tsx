// lib/auth/SessionGuard.tsx
// 클라이언트 측 라우팅 보호 컴포넌트 (CSR 환경에서 사용됨)
// - next-auth의 useSession()으로 세션 상태를 확인
// - 로그인되지 않은 사용자는 특정 페이지 접근 시 로그인 페이지로 리다이렉션
// - 로그인된 사용자가 로그인 페이지나 루트('/')로 접근 시 대시보드로 리다이렉션
// - refresh token 오류 시 자동 로그아웃 처리
// - zustand에 사용자 세션 정보를 저장하는 useSessionUser 훅 호출

"use client";

import { useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useSessionUser } from "@/lib/auth/useSessionUser";
// import { showError } from "@/lib/toast";
import { toast } from "react-toastify";
import Loading from "@/components/common/Loading";

export default function SessionGuard({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const pathname = usePathname();

  // 사용자 정보 저장
  useSessionUser(session, status);

  console.log('SessionGuard: ' + status)

  useEffect(() => {
    // 로딩 중이거나 이미 로그아웃 진행 중인 경우 아무것도 하지 않음
    if (status === "loading") return;

    // 토큰 갱신 실패 시 로그아웃 처리
    if (session?.error === "RefreshTokenError") {
      // showError("RefreshToken 만료 또는 유효하지 않음");
      // signOut({ redirect: true });
      toast.error("RefreshToken 만료 또는 유효하지 않음", {
        onClose: () => signOut({ redirect: true }),
        autoClose: 2000, // 보여지는 시간 (선택)
      });
      return;
    }
  }, [status, session]);

  // 세션 로딩 중일 때 로딩 스피너 표시
  if (status === "loading") return <Loading message="로딩중..." />;

  // 인증된 사용자가 로그인 페이지 접근 중이면 리다이렉트 전까지 깜빡임 방지
  // if (status === "authenticated" && pathname === "/login") return null;
  if (session?.error === "RefreshTokenError") {
    return <Loading message="로딩중..." />;
  }

  // public 페이지는 인증 없이 접근 가능
  const isPublicPage = ["/login", "/register", "/forgot-password"].includes(pathname);
  
  if (!session && !isPublicPage) {
    // 이 경우는 middleware에서 이미 처리했으므로 거의 발생하지 않음
    // SPA 네비게이션 시에만 필요
    return <Loading message="로딩중..." />;
  }

  return <>{children}</>;
}
