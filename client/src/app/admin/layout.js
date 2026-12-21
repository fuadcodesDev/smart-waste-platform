import RoleGuard from "@/components/RoleGuard";
import DashboardShell from "@/components/DashboardShell";

export default function AdminLayout({ children }) {
  return (
    <RoleGuard allowedRoles={["admin"]}>
      <DashboardShell role="admin">{children}</DashboardShell>
    </RoleGuard>
  );
}