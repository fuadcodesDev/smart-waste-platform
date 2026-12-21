import RoleGuard from "@/components/RoleGuard";
import DashboardShell from "@/components/DashboardShell";

export default function CustomerLayout({ children }) {
  return (
    <RoleGuard allowedRoles={["customer"]}>
      <DashboardShell role="customer">{children}</DashboardShell>
    </RoleGuard>
  );
}