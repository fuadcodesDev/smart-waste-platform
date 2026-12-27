"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { validateRecycling } from "@/lib/validation";
import StatusBadge from "@/components/StatusBadge";

function round(number) {
  return Math.round(number * 100) / 100;
}

export default function RecyclingItemForm({ requestId, item, centers, onSaved }) {
  const [form, setForm] = useState({
    recyclableWeight: item.recyclableWeight ?? "",
    nonRecyclableWeight: item.nonRecyclableWeight ?? "",
    recyclingCenterId: item.recyclingCenter || "",
    notes: item.processingNotes || "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  // Live check shown while the operator types
  const total = round(
    Number(form.recyclableWeight || 0) + Number(form.nonRecyclableWeight || 0)
  );
  const matches = total === round(item.actualWeight);

  async function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateRecycling(form, item.actualWeight);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSaving(true);

    try {
      const data = await apiFetch(`/api/operator/recycling/${requestId}/items/${item.category}`, {
        method: "PATCH",
        body: JSON.stringify({
          recyclableWeight: Number(form.recyclableWeight),
          nonRecyclableWeight: Number(form.nonRecyclableWeight),
          recyclingCenterId: form.recyclingCenterId,
          notes: form.notes,
        }),
      });

      toast.success(data.message);
      onSaved(data.request);
    } catch (error) {
      toast.error(error.message);
    }

    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="card bg-base-100 shadow-sm">
      <div className="card-body">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="card-title">{item.categoryName}</h2>
          <StatusBadge status={item.processingStatus} />
        </div>

        <p className="text-sm">
          Collected weight: <b>{item.actualWeight} kg</b>
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Recyclable weight (kg)</label>
            <input
              name="recyclableWeight"
              type="number"
              min="0"
              step="0.01"
              value={form.recyclableWeight}
              onChange={handleChange}
              className="input input-bordered w-full"
            />
            {errors.recyclableWeight && (
              <p className="text-error text-sm">{errors.recyclableWeight}</p>
            )}
          </div>

          <div>
            <label className="label">Non-recyclable weight (kg)</label>
            <input
              name="nonRecyclableWeight"
              type="number"
              min="0"
              step="0.01"
              value={form.nonRecyclableWeight}
              onChange={handleChange}
              className="input input-bordered w-full"
            />
            {errors.nonRecyclableWeight && (
              <p className="text-error text-sm">{errors.nonRecyclableWeight}</p>
            )}
          </div>
        </div>

        <p className={`text-sm ${matches ? "text-success" : "text-warning"}`}>
          Total entered: {total} kg of {item.actualWeight} kg
        </p>
        {errors.total && <p className="text-error text-sm">{errors.total}</p>}

        <div>
          <label className="label">Recycling center (optional)</label>
          <select
            name="recyclingCenterId"
            value={form.recyclingCenterId}
            onChange={handleChange}
            className="select select-bordered w-full"
          >
            <option value="">No center selected</option>
            {centers.map((center) => (
              <option key={center._id} value={center._id}>
                {center.name} ({center.city})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Processing notes (optional)</label>
          <textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            rows={2}
            className="textarea textarea-bordered w-full"
          />
        </div>

        <div className="card-actions justify-end">
          <button type="submit" className="btn btn-success" disabled={saving}>
            {saving
              ? "Saving..."
              : item.processingStatus === "PROCESSED"
              ? "Update"
              : "Save"}
          </button>
        </div>
      </div>
    </form>
  );
}