import PermissionGuard from "@/lib/auth/PermissionGuard";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <PermissionGuard>
      {children}
    </PermissionGuard>
  );
}