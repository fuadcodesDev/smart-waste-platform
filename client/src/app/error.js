"use client";

import { useEffect } from "react";
import Link from "next/link";
import ErrorPage from "@/components/ErrorPage";

export default function Error({ error, reset }) {
  // The technical details go to the browser console, not to the customer
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorPage
      code="500"
      title="Something went wrong"
      message="We had a problem showing this page. Please try again, and if it keeps happening, come back a little later."
    >
      <button onClick={reset} className="btn btn-success">
        Try again
      </button>
      <Link href="/" className="btn btn-outline">
        Go to home
      </Link>
    </ErrorPage>
  );
}