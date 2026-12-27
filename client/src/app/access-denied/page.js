import Link from "next/link";
import ErrorPage from "@/components/ErrorPage";

export default function AccessDeniedPage() {
  return (
    <ErrorPage
      code="403"
      title="Access denied"
      message="You are logged in, but your account does not have permission to open this page."
    >
      <Link href="/auth-redirect" className="btn btn-success">
        Go to my dashboard
      </Link>
      <Link href="/" className="btn btn-outline">
        Go to home
      </Link>
    </ErrorPage>
  );
}