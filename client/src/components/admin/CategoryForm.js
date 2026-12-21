"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { validateCategory } from "@/lib/validation";
import ImageUpload from "@/components/ImageUpload";

// category = null means "create", otherwise we are editing that category
export default function CategoryForm({ category, onClose, onSaved }) {
  const isEditing = Boolean(category);

  const [form, setForm] = useState({
    name: category?.name || "",
    description: category?.description || "",
    pricePerKg: category?.pricePerKg ?? "",
    acceptedExamples: category?.acceptedExamples?.join(", ") || "",
    isActive: category?.isActive ?? true,
  });
  const [image, setImage] = useState({
    url: category?.image || "",
    publicId: category?.imagePublicId || "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateCategory({ ...form, image: image.url });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    // "bottles, cans" becomes ["bottles", "cans"]
    const examples = form.acceptedExamples
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const body = {
      name: form.name,
      description: form.description,
      pricePerKg: Number(form.pricePerKg),
      acceptedExamples: examples,
      isActive: form.isActive,
      image: image.url,
      imagePublicId: image.publicId,
    };

    setSaving(true);

    try {
      const path = isEditing ? `/api/categories/${category._id}` : "/api/categories";
      const method = isEditing ? "PUT" : "POST";

      const data = await apiFetch(path, { method, body: JSON.stringify(body) });

      toast.success(data.message);
      onSaved();
    } catch (error) {
      toast.error(error.message);
    }

    setSaving(false);
  }

  return (
    <div className="modal modal-open">
      <form onSubmit={handleSubmit} className="modal-box max-w-lg space-y-3">
        <h2 className="text-xl font-bold">
          {isEditing ? "Edit category" : "Add category"}
        </h2>

        <div>
          <label className="label">Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            className="input input-bordered w-full"
          />
          {errors.name && <p className="text-error text-sm">{errors.name}</p>}
        </div>

        <div>
          <label className="label">Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            className="textarea textarea-bordered w-full"
          />
          {errors.description && (
            <p className="text-error text-sm">{errors.description}</p>
          )}
        </div>

        <div>
          <label className="label">Price per kg (BDT)</label>
          <input
            name="pricePerKg"
            type="number"
            min="0"
            step="0.01"
            value={form.pricePerKg}
            onChange={handleChange}
            className="input input-bordered w-full"
          />
          {errors.pricePerKg && (
            <p className="text-error text-sm">{errors.pricePerKg}</p>
          )}
        </div>

        <div>
          <label className="label">Accepted waste examples (separate with commas)</label>
          <input
            name="acceptedExamples"
            value={form.acceptedExamples}
            onChange={handleChange}
            placeholder="Bottles, food containers, plastic bags"
            className="input input-bordered w-full"
          />
        </div>

        <div>
          <label className="label">Category image</label>
          <ImageUpload value={image.url} onChange={setImage} error={errors.image} />
        </div>

        <label className="label cursor-pointer justify-start gap-3">
          <input
            name="isActive"
            type="checkbox"
            checked={form.isActive}
            onChange={handleChange}
            className="checkbox checkbox-success"
          />
          <span>Active (visible to customers)</span>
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