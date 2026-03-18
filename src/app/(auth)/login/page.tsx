import LoginForm from "@/components/domain/auth/LoginForm";
import Logo from "@/components/common/Logo";

export default function LoginPage() {
  console.log("LoginPage");
  return (
    <LoginForm
      title="FIRST NEXT SOLUTION"
      logo={<Logo />}
      redirectPath="/dashboard"
    />
  );
}
