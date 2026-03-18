import { DefaultSession, DefaultUser } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      role: string;
      permissions: string[];
      permissionIds: number[];
    } & DefaultSession["user"] | null;
    accessToken: string | null;
    refreshToken: string | null;
    expiresAt?: number | null;
    provider?: string;
    error?: string;
  }

  interface User extends DefaultUser {
    id: string;
    name: string;
    role: string;
    permissions: string[];
    permissionIds: number[];
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    name: string;
    role: string;
    permissions: string[];
    permissionIds: number[];
    accessToken: string | null;
    refreshToken: string | null;
    expiresAt: number | null; // Unix timestamp (ms)
    provider: string;
    error?: string;
  }
}
