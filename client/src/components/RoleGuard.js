"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import LoadingScreen from "@/components/LoadingScreen";

export default function RoleGuard({ allowedRoles, children }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const isAllowed = session && allowedRoles.includes(session.user.role);

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      // Not logged in: go to the login page
      router.replace("/login");
    } else if (!isAllowed) {
      // Logged in, but the wrong role
      router.replace("/access-denied");
    }
  }, [session, isPending, isAllowed, router]);

  if (isPending || !isAllowed) {
    return <LoadingScreen className="min-h-screen" />;
  }

  return children;
}