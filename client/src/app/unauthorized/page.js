import Link from "next/link";
import ErrorPage from "@/components/ErrorPage";

export default function UnauthorizedPage() {
  return (
    <ErrorPage
      code="401"
      title="Please log in"
      message="You need to be logged in to see this page. Your session may have expired."
    >
      <Link href="/login" className="btn btn-success">
        Log in
      </Link>
      <Link href="/" className="btn btn-outline">
        Go to home
      </Link>
    </ErrorPage>
  );
}