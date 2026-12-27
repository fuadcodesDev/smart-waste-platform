"use client";

import "./globals.css";
import ErrorPage from "@/components/ErrorPage";

export default function GlobalError({ reset }) {
  return (
    <html lang="en">
      <body>
        <ErrorPage
          code="500"
          title="Something went wrong"
          message="The application ran into a problem. Please try again."
        >
          <button onClick={reset} className="btn btn-success">
            Try again
          </button>
          <a href="/" className="btn btn-outline">
            Go to home
          </a>
        </ErrorPage>
      </body>
    </html>
  );
}