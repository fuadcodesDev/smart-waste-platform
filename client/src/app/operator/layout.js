import RoleGuard from "@/components/RoleGuard";

export default function OperatorLayout({ children }) {
  return <RoleGuard allowedRoles={["operator"]}>{children}</RoleGuard>;
}