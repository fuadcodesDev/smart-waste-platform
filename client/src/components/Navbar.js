"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaRecycle, FaBars } from "react-icons/fa6";
import { authClient } from "@/lib/auth-client";
import { getDashboardPath, getProfilePath } from "@/lib/roles";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Categories", href: "/waste-categories" },
];

export default function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  async function handleLogout() {
    await authClient.signOut();
    router.push("/login");
  }

  return (
    <header className="navbar bg-base-100 shadow-sm sticky top-0 z-50 px-4 lg:px-10">
      {/* Left side: mobile menu + logo */}
      <div className="navbar-start">
        <div className="dropdown lg:hidden">
          <div tabIndex={0} role="button" className="btn btn-ghost">
            <FaBars />
          </div>
          <ul
            tabIndex={0}
            className="menu dropdown-content bg-base-100 rounded-box z-10 mt-3 w-52 p-2 shadow"
          >
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <Link href="/" className="flex items-center gap-2 text-xl font-bold text-success">
          <FaRecycle />
          EcoCollect
        </Link>
      </div>

      {/* Middle: desktop links */}
      <nav className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal gap-1">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link href={link.href}>{link.label}</Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Right side: login/register or user menu */}
      <div className="navbar-end gap-2">
        {isPending ? null : user ? (
          <>
            <Link
              href={getDashboardPath(user.role)}
              className="btn btn-ghost hidden sm:inline-flex"
            >
              Dashboard
            </Link>

            <div className="dropdown dropdown-end">
                            <div
                tabIndex={0}
                role="button"
                className={`btn btn-ghost btn-circle avatar ${user.image ? "" : "avatar-placeholder"}`}
              >
                {user.image ? (
                  <div className="w-10 rounded-full">
                    <img src={user.image} alt={user.name} />
                  </div>
                ) : (
                  <div className="bg-success text-success-content w-10 rounded-full">
                    <span>{user.name?.[0]?.toUpperCase()}</span>
                  </div>
                )}
              </div>

              <ul
                tabIndex={0}
                className="menu dropdown-content bg-base-100 rounded-box z-10 mt-3 w-56 p-2 shadow"
              >
                <li className="px-3 py-2 pointer-events-none">
                  <span className="font-semibold">{user.name}</span>
                  <span className="text-xs opacity-60">{user.email}</span>
                </li>
                <li className="sm:hidden">
                  <Link href={getDashboardPath(user.role)}>Dashboard</Link>
                </li>
                <li>
                  <Link href={getProfilePath(user.role)}>Profile</Link>
                </li>
                <li>
                  <button onClick={handleLogout}>Logout</button>
                </li>
              </ul>
            </div>
          </>
        ) : (
          <>
            <Link href="/login" className="btn btn-ghost">
              Login
            </Link>
            <Link href="/register" className="btn btn-success">
              Register
            </Link>
          </>
        )}
      </div>
    </header>
  );
}