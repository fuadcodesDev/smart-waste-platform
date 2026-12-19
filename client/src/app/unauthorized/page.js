import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-4">
      <h1 className="text-3xl font-bold">Access denied</h1>
      <p>You do not have permission to view this page.</p>
      <Link href="/auth-redirect" className="btn btn-success">
        Go to my dashboard
      </Link>
    </div>
  );
}