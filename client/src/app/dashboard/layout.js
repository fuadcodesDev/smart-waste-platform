import RoleGuard from "@/components/RoleGuard";

export default function CustomerLayout({ children }) {
  return <RoleGuard allowedRoles={["customer"]}>{children}</RoleGuard>;
}