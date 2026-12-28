"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { validateRegister } from "@/lib/validation";

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");

    const validationErrors = validateRegister(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);

    const { error } = await authClient.signUp.email({
      name: form.name,
      email: form.email,
      password: form.password,
      phone: form.phone,
    });

    setLoading(false);

    if (error) {
      setServerError(error.message || "Registration failed");
      return;
    }
    toast.success("Account created successfully");
    router.push("/auth-redirect");
  }

  async function handleGoogleSignup() {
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
        <h1 className="text-2xl font-bold text-center">Create an account</h1>

        {serverError && <div className="alert alert-error">{serverError}</div>}

        <div>
          <label className="label">Full name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            className="input input-bordered w-full"
          />
          {errors.name && <p className="text-error text-sm">{errors.name}</p>}
        </div>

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
          <label className="label">Phone number</label>
          <input
            name="phone"
            value={form.phone}
            onChange={handleChange}
            className="input input-bordered w-full"
          />
          {errors.phone && <p className="text-error text-sm">{errors.phone}</p>}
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
          {loading ? "Creating account..." : "Register"}
        </button>

        <div className="divider">OR</div>

        <button
          type="button"
          onClick={handleGoogleSignup}
          className="btn btn-outline w-full"
        >
          Continue with Google
        </button>

        <p className="text-center text-sm">
          Already have an account?{" "}
          <Link href="/login" className="link link-success">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}