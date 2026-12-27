"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { validateProfile } from "@/lib/validation";
import ImageUpload from "@/components/ImageUpload";

function ProfileFields({ user }) {
  const [form, setForm] = useState({
    name: user.name || "",
    phone: user.phone || "",
  });
  const [image, setImage] = useState({ url: user.image || "", publicId: "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateProfile(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSaving(true);

    // Only these three fields can be sent. The role cannot be changed from here.
    const { error } = await authClient.updateUser({
      name: form.name.trim(),
      phone: form.phone.trim(),
      image: image.url || undefined,
    });

    setSaving(false);

    if (error) {
      toast.error(error.message || "Could not update your profile");
      return;
    }

    toast.success("Profile updated");
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">My Profile</h1>

      {/* Profile summary */}
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body flex-row items-center gap-4">
          {user.image ? (
            <img src={user.image} alt={user.name} className="h-16 w-16 rounded-full object-cover" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success text-2xl font-bold text-white">
              {user.name?.[0]?.toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-lg font-semibold">{user.name}</p>
            <p className="text-sm opacity-70">{user.email}</p>
            <span className="badge badge-success mt-1 capitalize">{user.role}</span>
          </div>
        </div>
      </div>

      {/* Update form */}
      <form onSubmit={handleSubmit} className="card bg-base-100 shadow-sm">
        <div className="card-body space-y-3">
          <h2 className="card-title">Update information</h2>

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
              value={user.email}
              disabled
              className="input input-bordered w-full"
            />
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
            {!form.phone && (
              <p className="mt-1 text-xs opacity-70">
                Add your phone number so operators can reach you.
              </p>
            )}
          </div>

          <div>
            <label className="label">Profile image (optional)</label>
            <ImageUpload value={image.url} onChange={setImage} />
          </div>

          <div className="card-actions justify-end">
            <button type="submit" className="btn btn-success" disabled={saving}>
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function ProfileForm() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return <div className="skeleton mx-auto h-96 w-full max-w-2xl"></div>;
  }

  if (!session) return null;

  return <ProfileFields user={session.user} />;
}