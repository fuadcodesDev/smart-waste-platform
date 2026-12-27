"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/roles";
import LoadingScreen from "@/components/LoadingScreen";
export default function AuthRedirectPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    router.replace(getDashboardPath(session.user.role));
  }, [session, isPending, router]);

    return <LoadingScreen text="Redirecting..." className="min-h-screen" />;
}