import RoleGuard from "@/components/RoleGuard";
import DashboardShell from "@/components/DashboardShell";

export default function OperatorLayout({ children }) {
  return (
    <RoleGuard allowedRoles={["operator"]}>
      <DashboardShell role="operator">{children}</DashboardShell>
    </RoleGuard>
  );
}