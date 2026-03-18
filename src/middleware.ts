// middleware.ts
// next-auth의 auth() 미들웨어를 사용하여 특정 경로에 대해 인증을 강제함
// - 미들웨어는 app 디렉토리 기반에서 자동으로 적용됨
// - auth()는 내부적으로 authorized() 콜백을 통해 인증 여부를 판단
// - 인증되지 않은 사용자는 자동으로 pages.signIn 경로(/login)로 리다이렉트됨
// - 인증된 사용자는 원래 요청한 경로로 정상 접근

// export { auth as middleware } from "@/lib/auth"

// // 미들웨어를 적용할 경로를 설정
// export const config = {
//   matcher: ['/', '/dashboard/:path*', '/equipment/:path*', '/admin/:path*'],
//   // matcher: ['/((?!login|api|_next/static|_next/image|favicon\\.ico|$).*)'],
// }

import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { nextUrl } = req;
  const isAuthenticated = !!req.auth?.user;
  const isLoginPage = nextUrl.pathname === "/login";
  // const isPublicPage = ["/login", "/register", "/forgot-password"].includes(nextUrl.pathname);

  console.log("middleware: " + isAuthenticated)

  if (!isAuthenticated && !isLoginPage) {
    // const loginUrl = new URL("/login", req.url);
    // loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
    return NextResponse.redirect(new URL("/login", nextUrl.origin));
  }
  
  // 인증된 사용자가 로그인 페이지 접근 시 대시보드로 리다이렉트
  if (isAuthenticated && isLoginPage) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }
  
  // // 인증되지 않은 사용자가 보호된 페이지 접근 시 로그인 페이지로 리다이렉트
  // if (!isAuthenticated && !isPublicPage) {
  //   const loginUrl = new URL("/login", req.url);
  //   // 로그인 후 원래 페이지로 돌아갈 수 있도록 callbackUrl 설정
  //   if (nextUrl.pathname !== "/") {
  //     loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
  //   }
  //   return NextResponse.redirect(loginUrl);
  // }
  
  return NextResponse.next();
});

export const config = {
  matcher: [
    // '/dashboard/:path*', '/equipment/:path*', '/admin/:path*',
    // '/((?!login|api|_next/static|_next/image|favicon.ico|.*\\.(?:jpg|jpeg|png|svg|ico|webp)$).*)',
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:jpg|jpeg|png|svg|ico|webp)$).*)',
  ],
};