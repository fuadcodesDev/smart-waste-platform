"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function RoleGuard({ allowedRoles, children }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const isAllowed = session && allowedRoles.includes(session.user.role);

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
    } else if (!isAllowed) {
      router.replace("/unauthorized");
    }
  }, [session, isPending, isAllowed, router]);

  if (isPending || !isAllowed) {
    return <p className="p-6">Loading...</p>;
  }

  return children;
}