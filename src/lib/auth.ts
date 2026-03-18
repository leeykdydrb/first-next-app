// lib/auth.ts
// NextAuth v5 기반의 인증 설정 파일
// - CredentialsProvider를 이용한 사용자 정의 로그인 처리
// - JWT 기반 토큰 전략 (accessToken/refreshToken 사용)
// - 로그인 유지 및 토큰 갱신 로직 포함
// - auth(), signIn(), signOut(), handlers 등 export되어 middleware와 route에서 사용됨

import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import type { Session } from "next-auth";
import type { JWT } from "next-auth/jwt";

// 핵심 인증 기능 export
// - handlers: API route용 (app/api/auth/[...nextauth]/route.ts에서 사용)
// - signIn / signOut: 클라이언트 컴포넌트에서 호출
// - auth: middleware.ts, route.ts 등 서버 환경에서 세션 추출 시 사용
export const { handlers, signIn, signOut, auth } = NextAuth({
  secret: process.env.NEXTAUTH_SECRET,
  // 사용자 정의 로그인 Provider 설정
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        userId: { label: "userId", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // 로그인 API 호출
        const res = await fetch(`${process.env.INTERNAL_NEXTAUTH_URL}/api/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(credentials),
        });

        const result = await res.json();
        const data = result.data;

        if (res.ok && data.accessToken) {
          // 로그인 성공시 사용자 정보 및 토큰 반환
          const defaultExpiresIn = Number(process.env.ACCESS_TOKEN_EXPIRES_IN ?? 15 * 60);
          return {
            id: data.user.id,
            name: data.user.name,
            role: data.user.role,
            permissions: data.user.permissions,
            permissionIds: data.user.permissionIds,
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
            expiresIn: data.expiresIn || defaultExpiresIn * 1000,
          };
        } else {
          console.log("ERROR_MESSAGE:", result.message);
          return null;
        }
      },
    }),
  ],
  // JWT & 세션 콜백 설정
  callbacks: {
    // 인증 미들웨어(middleware.ts) 및 route handler 등 서버 환경에서
    // 요청 사용자가 로그인 되어 있는지 확인할 때 사용됨
    // - auth(): Session 객체가 있으면 true 반환
    // - false 반환 시 pages.signIn에 정의된 경로로 자동 리다이렉션
    // authorized: async ({ auth }) => {
    //   console.log(222)
    //   return !!auth?.user
    // },
    // 로그인 시 및 세션 정보 가져오려는 요청마다 호출
    async jwt({ token, user, account }) {
      console.log('jwt()');
      // 1. 로그인 직후 (user와 account가 존재하는 상태)
      if (user && account) {
        token.provider = account.provider;

        if (account.provider === "credentials") {
          token.id = user.id;
          token.name = user.name;
          token.role = user.role;
          token.permissions = user.permissions;
          token.permissionIds = user.permissionIds;
          token.accessToken = user.accessToken;
          token.refreshToken = user.refreshToken;
          token.expiresAt = Date.now() + user.expiresIn;
        }

        return token;
      }

      // 2. accessToken이 아직 유효한 경우 (토큰 재사용 시점)
      if (token.expiresAt && Date.now() < token.expiresAt) {
        return token;
      }

      if (!token.refreshToken) {
        console.warn("refreshToken 없음 → 갱신 중단");
        return {
          ...token,
          error: "RefreshTokenError"
        };
      }

      // 3. accessToken 만료 → refreshToken으로 갱신 시도
      try {
        const response = await fetch(`${process.env.INTERNAL_NEXTAUTH_URL}/api/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken: token.refreshToken }),
        });

        const data = await response.json();

        // if (!response.ok) throw new Error(data.message);
        if (!response.ok) {
          console.warn("refresh 응답 실패", data.message);
          return {
            ...token,
            accessToken: null,
            refreshToken: null,
            expiresAt: null,
            error: "RefreshTokenError",
          };
        }

        return {
          ...token,
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          expiresAt: Date.now() + data.expiresIn, // 갱신된 토큰 기준으로 재설정
        };
      } catch (err) {
        console.error("RefreshToken 재발급 실패:", err);
        // await signOut({ redirect: false });
        return {
          ...token,
          accessToken: null,
          refreshToken: null,
          expiresAt: null,
          error: "RefreshTokenError"
        };
      }
    },
    // 클라이언트에서 useSession() 호출 시 반환할 데이터 구성
    async session({ session, token }: { session: Session; token: JWT }) {
      console.log('session()')
      session.user =
        token.error === "RefreshTokenError"
          ? null
          : {
              id: token.id,
              name: token.name,
              role: token.role,
              permissions: token.permissions,
              permissionIds: token.permissionIds,
            } as Session["user"];

      session.accessToken = token.accessToken;
      session.refreshToken = token.refreshToken;
      session.expiresAt = token.expiresAt;
      session.provider = token.provider;
      session.error = token.error;

      return session;
    },
  },
  // JWT 기반 세션 관리 사용 (쿠키 + 토큰 기반 인증)
  session: {
    strategy: "jwt",
  },
  // 인증되지 않은 사용자가 접근 시 리다이렉션될 로그인 페이지 경로
  pages: {
    signIn: "/login",
  },
});