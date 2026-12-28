"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { validateLogin } from "@/lib/validation";
import toast from "react-hot-toast";
export default function LoginPage() {
  const router = useRouter();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {

    event.preventDefault();
    setServerError("");

    const validationErrors = validateLogin(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);

    const { error } = await authClient.signIn.email({
      email: form.email,
      password: form.password,
    });

    setLoading(false);

    if (error) {
      setServerError(error.message || "Login failed");
      return;
    }
    toast.success("Logged in successfully");
    router.push("/auth-redirect");
  }

  async function handleGoogleLogin() {
    await authClient.signIn.social({
      provider: "google",
      callbackURL: "/auth-redirect",
    });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200 p-4">
      <form
        onSubmit={handleSubmit}
        className="card w-full max-w-md bg-base-100 shadow-md p-6 space-y-4"
      >
        <h1 className="text-2xl font-bold text-center">Welcome back</h1>

        {serverError && <div className="alert alert-error">{serverError}</div>}

        <div>
          <label className="label">Email</label>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            className="input input-bordered w-full"
          />
          {errors.email && <p className="text-error text-sm">{errors.email}</p>}
        </div>

        <div>
          <label className="label">Password</label>
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            className="input input-bordered w-full"
          />
          {errors.password && (
            <p className="text-error text-sm">{errors.password}</p>
          )}
        </div>

        <button type="submit" className="btn btn-success w-full" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <div className="divider">OR</div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="btn btn-outline w-full"
        >
          Continue with Google
        </button>

        <p className="text-center text-sm">
          New here?{" "}
          <Link href="/register" className="link link-success">
            Create an account
          </Link>
        </p>
      </form>
    </div>
  );
}