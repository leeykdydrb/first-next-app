"use client";

import { useState, useEffect } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { cn } from "@/lib/utils";
import { showError, showSuccess } from "@/lib/toast";

interface LoginFormProps extends React.ComponentProps<"div"> {
  title?: string;
  subtitle?: string;
  logo?: React.ReactNode;
  redirectPath?: string;
  enableRememberMe?: boolean;
}

export default function LoginForm({
  title = "Prototype Next App",
  subtitle,
  logo,
  redirectPath = "/dashboard",
  enableRememberMe = true,
  className,
  ...props
}: LoginFormProps) {
  console.log("LoginForm");
  const { data: session } = useSession();
  const router = useRouter();

  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saveId, setSaveId] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && enableRememberMe) {
      try {
        const savedId = localStorage.getItem("savedLoginId");
        if (savedId) {
          setId(savedId);
          setSaveId(true);
        }
      } catch (error) {
        console.warn("Failed to load saved login ID:", error);
      }
    }
  }, [enableRememberMe]);

  // RefreshToken 에러 처리
  useEffect(() => {
    if (session?.error === "RefreshTokenError") {
      showError("RefreshToken 만료 또는 유효하지 않음");
      signOut({ redirect: false });
    }
  }, [session]);

  const checkEmptyValue = () => {
    // 사용자ID 입력 여부 체크
    if (id === "") {
      setError("아이디를 입력해주세요.");
      return false;
    }

    // 비밀번호 입력 여부 체크
    if (password === "") {
      setError("비밀번호를 입력해주세요.");
      return false;
    }

    return true;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (checkEmptyValue()) {
      setError("");
      setIsLoading(true);

      const res = await signIn("credentials", {
        redirect: false,
        userId: id,
        password,
      });

      setIsLoading(false);

      if (res?.error === "CredentialsSignin") {
        showError("아이디 또는 비밀번호가 올바르지 않습니다.");
        return;
      }

      if (res?.error) {
        showError("로그인 중 오류가 발생했습니다.");
        return;
      }

      if (enableRememberMe && typeof window !== "undefined") {
        try {
          if (saveId) localStorage.setItem("savedLoginId", id);
          else localStorage.removeItem("savedLoginId");
        } catch (error) {
          console.warn("Failed to save login ID:", error);
        }
      }

      showSuccess("로그인 성공!");
      // 브라우저 히스토리를 완전히 정리하고 대시보드로 이동
      window.history.replaceState(null, '', redirectPath);
      router.replace(redirectPath);
    }
  };

  const onChangeSaveId = (checked: boolean) => {
    setSaveId(checked);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <div 
        className="absolute inset-0 bg-gradient-to-br from-blue-100 via-purple-50 to-indigo-100 opacity-30"
        style={{
          background: "radial-gradient(#d2f1df, #d3d7fa, #bad8f4)",
          backgroundSize: "100% 100%",
        }}
      />
      
      <div className={cn("w-full max-w-md relative z-10", className)} {...props}>
        <Card>
          {logo && (
            <div className="flex items-center justify-center">
              {logo}
            </div>
          )}

          <CardHeader>
            <CardTitle className="text-3xl text-center">{title}</CardTitle>
            <CardDescription>{subtitle}</CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleLogin}>
              <div className="flex flex-col gap-6">
                <div className="grid gap-3">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="아이디를 입력하세요"
                    value={id}
                    onChange={(e) => setId(e.target.value)}
                    disabled={isLoading}
                    required
                  />
                </div>

                <div className="grid gap-3">
                  <div className="flex items-center">
                    <Label htmlFor="password">Password</Label>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    placeholder="비밀번호를 입력하세요"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    required
                  />
                </div>

                {enableRememberMe && (
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="remember"
                      checked={saveId}
                      onCheckedChange={onChangeSaveId}
                      disabled={isLoading}
                    />
                    <Label htmlFor="remember" className="text-sm">
                      Remember this Device
                    </Label>
                  </div>
                )}

                {error && (
                  <div className="text-center">
                    <p className="text-destructive text-sm">
                      {error}
                    </p>
                  </div>
                )}

                <div className="flex flex-col gap-3">
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? "Signing In..." : "Login"}
                  </Button>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}