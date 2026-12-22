"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { validateArea } from "@/lib/validation";

// area = null means "create", otherwise we are editing that area
export default function AreaForm({ area, onClose, onSaved }) {
  const isEditing = Boolean(area);

  const [form, setForm] = useState({
    name: area?.name || "",
    city: area?.city || "",
    description: area?.description || "",
    isActive: area?.isActive ?? true,
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateArea(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSaving(true);

    try {
      const path = isEditing ? `/api/areas/${area._id}` : "/api/areas";
      const method = isEditing ? "PUT" : "POST";

      const data = await apiFetch(path, { method, body: JSON.stringify(form) });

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
        <h2 className="text-xl font-bold">{isEditing ? "Edit area" : "Add area"}</h2>

        <div>
          <label className="label">Area name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            className="input input-bordered w-full"
          />
          {errors.name && <p className="text-error text-sm">{errors.name}</p>}
        </div>

        <div>
          <label className="label">City or district</label>
          <input
            name="city"
            value={form.city}
            onChange={handleChange}
            className="input input-bordered w-full"
          />
          {errors.city && <p className="text-error text-sm">{errors.city}</p>}
        </div>

        <div>
          <label className="label">Short description (optional)</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            className="textarea textarea-bordered w-full"
          />
        </div>

        <label className="label cursor-pointer justify-start gap-3">
          <input
            name="isActive"
            type="checkbox"
            checked={form.isActive}
            onChange={handleChange}
            className="checkbox checkbox-success"
          />
          <span>Active (customers can request pickup here)</span>
        </label>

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