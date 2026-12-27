"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FaBars, FaRecycle } from "react-icons/fa6";
import { authClient } from "@/lib/auth-client";
import { dashboardLinks } from "@/lib/dashboardLinks";
import NotificationBell from "@/components/NotificationBell";

export default function DashboardShell({ role, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const links = dashboardLinks[role];

  // The overview link only matches exactly, other links also match their sub-pages
  function isActive(href) {
    if (href === "/dashboard") return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  }

  async function handleLogout() {
    await authClient.signOut();
    router.push("/login");
  }

  return (
    <div className="drawer lg:drawer-open">
      <input id="dashboard-drawer" type="checkbox" className="drawer-toggle" />

      {/* Main area */}
      <div className="drawer-content flex min-h-screen flex-col bg-base-200">
        <header className="navbar sticky top-0 z-30 bg-base-100 px-4 shadow-sm">
          <div className="flex-1 gap-2">
            <label
              htmlFor="dashboard-drawer"
              className="btn btn-ghost btn-square lg:hidden"
            >
              <FaBars />
            </label>
            <span className="font-semibold capitalize">{role} panel</span>
          </div>

          <div className="flex items-center gap-2">
            <NotificationBell role={role} />

            {session?.user.image && (
              <img
                src={session.user.image}
                alt={session.user.name}
                className="h-8 w-8 rounded-full object-cover"
              />
            )}
            <span className="hidden text-sm sm:block">{session?.user.name}</span>

            <button onClick={handleLogout} className="btn btn-outline btn-sm">
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>

      {/* Sidebar */}
      <div className="drawer-side z-40">
        <label htmlFor="dashboard-drawer" className="drawer-overlay"></label>

        <aside className="min-h-full w-64 bg-base-100 p-4">
          <Link
            href="/"
            className="mb-6 flex items-center gap-2 text-xl font-bold text-success"
          >
            <FaRecycle />
            EcoCollect
          </Link>

          <ul className="menu w-full gap-1 p-0">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={isActive(link.href) ? "menu-active" : ""}
                >
                  <link.icon />
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}