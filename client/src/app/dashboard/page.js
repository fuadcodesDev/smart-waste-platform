"use client";

import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  async function handleLogout() {
    await authClient.signOut();
    router.push("/login");
  }

  if (isPending) return <p className="p-6">Loading...</p>;
  if (!session) return <p className="p-6">You are not logged in.</p>;

  return (
    <div className="p-6 space-y-3">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p>Name: {session.user.name}</p>
      <p>Email: {session.user.email}</p>
      <p>Role: {session.user.role}</p>
      <button onClick={handleLogout} className="btn btn-outline">
        Logout
      </button>

            
    </div>
  );
}