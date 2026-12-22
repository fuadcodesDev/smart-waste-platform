"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { validateOperator } from "@/lib/validation";

// operator = null means "create", otherwise we are editing that operator
export default function OperatorForm({ operator, onClose, onSaved }) {
  const isEditing = Boolean(operator);

  const [form, setForm] = useState({
    name: operator?.name || "",
    email: operator?.email || "",
    phone: operator?.phone || "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateOperator(form, isEditing);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSaving(true);

    try {
      let data;

      if (isEditing) {
        // Editing goes to Express
        data = await apiFetch(`/api/operators/${operator._id}`, {
          method: "PUT",
          body: JSON.stringify({ name: form.name, phone: form.phone }),
        });
      } else {
        // Creating goes to the Next.js route, because Better Auth hashes the password
        const response = await fetch("/api/operators", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not create operator");
        }
      }

      toast.success(data.message);
      onSaved();
    } catch (error) {
      toast.error(error.message);
    }

    setSaving(false);
  }

  return (
    <div className="modal modal-open">
      <form onSubmit={handleSubmit} className="modal-box max-w-md space-y-3">
        <h2 className="text-xl font-bold">
          {isEditing ? "Edit operator" : "Add operator"}
        </h2>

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
            disabled={isEditing}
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

        {!isEditing && (
          <div>
            <label className="label">Temporary password</label>
            <input
              name="password"
              type="text"
              value={form.password}
              onChange={handleChange}
              className="input input-bordered w-full"
            />
            {errors.password && (
              <p className="text-error text-sm">{errors.password}</p>
            )}
          </div>
        )}

        <div className="modal-action">
          <button type="button" onClick={onClose} className="btn">
            Cancel
          </button>
          <button type="submit" className="btn btn-success" disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}