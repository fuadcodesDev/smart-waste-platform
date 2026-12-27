import Link from "next/link";
import ErrorPage from "@/components/ErrorPage";

export default function NotFound() {
  return (
    <ErrorPage
      code="404"
      title="Page not found"
      message="The page you are looking for does not exist, or it may have been moved."
    >
      <Link href="/" className="btn btn-success">
        Go to home
      </Link>
      <Link href="/services" className="btn btn-outline">
        Explore services
      </Link>
    </ErrorPage>
  );
}