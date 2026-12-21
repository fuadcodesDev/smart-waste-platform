"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
const maxSize = 2 * 1024 * 1024; // 2 MB

export default function ImageUpload({ value, onChange, error }) {
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    setMessage("");

    // Check the file in the browser first
    if (!allowedTypes.includes(file.type)) {
      setMessage("Only JPG, PNG or WEBP images are allowed");
      return;
    }
    if (file.size > maxSize) {
      setMessage("Image must be 2 MB or smaller");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    setUploading(true);

    try {
      const data = await apiFetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      onChange({ url: data.url, publicId: data.publicId });
    } catch (uploadError) {
      setMessage(uploadError.message);
    }

    setUploading(false);
  }

  return (
    <div className="space-y-2">
      {value && (
        <img
          src={value}
          alt="Preview"
          className="h-32 w-32 rounded-lg object-cover"
        />
      )}

      <input
        type="file"
        accept="image/png, image/jpeg, image/webp"
        onChange={handleFile}
        disabled={uploading}
        className="file-input file-input-bordered w-full"
      />

      {uploading && <p className="text-sm">Uploading image...</p>}
      {message && <p className="text-error text-sm">{message}</p>}
      {error && <p className="text-error text-sm">{error}</p>}
    </div>
  );
}