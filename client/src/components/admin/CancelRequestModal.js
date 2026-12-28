"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";

export default function CancelRequestModal({ request, onClose, onDone }) {
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);

    try {
      const data = await apiFetch(`/api/admin/requests/${request._id}/cancel`, {
        method: "PATCH",
        body: JSON.stringify({ reason }),
      });

      toast.success(data.message);
      onDone(data.request);
    } catch (error) {
      toast.error(error.message);
    }

    setSaving(false);
  }

  return (
    <div className="modal modal-open">
      <form onSubmit={handleSubmit} className="modal-box space-y-3">
        <h3 className="text-lg font-bold">Cancel {request.requestNumber}?</h3>
        <p className="text-sm opacity-80">
          The customer and the assigned operator will be notified. This cannot be
          undone.
        </p>

        <div>
          <label className="label">Reason (optional)</label>
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={300}
            rows={3}
            className="textarea textarea-bordered w-full"
          />
        </div>

        <div className="modal-action">
          <button type="button" onClick={onClose} className="btn">
            Keep request
          </button>
          <button type="submit" className="btn btn-error" disabled={saving}>
            {saving ? "Cancelling..." : "Yes, cancel request"}
          </button>
        </div>
      </form>
    </div>
  );
}