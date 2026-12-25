"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";

export default function RejectRequestModal({ request, onClose, onDone }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (reason.trim().length < 5) {
      setError("Enter a reason (at least 5 characters)");
      return;
    }

    setSaving(true);

    try {
      const data = await apiFetch(`/api/admin/requests/${request._id}/reject`, {
        method: "PATCH",
        body: JSON.stringify({ reason }),
      });

      toast.success(data.message);
      onDone(data.request);
    } catch (saveError) {
      toast.error(saveError.message);
    }

    setSaving(false);
  }

  return (
    <div className="modal modal-open">
      <form onSubmit={handleSubmit} className="modal-box space-y-3">
        <h3 className="text-lg font-bold">Reject {request.requestNumber}?</h3>
        <p className="text-sm opacity-80">
          The customer will see this reason, so please keep it clear and polite.
        </p>

        <div>
          <label className="label">Rejection reason</label>
          <textarea
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
              setError("");
            }}
            rows={3}
            className="textarea textarea-bordered w-full"
          />
          {error && <p className="text-error text-sm">{error}</p>}
        </div>

        <div className="modal-action">
          <button type="button" onClick={onClose} className="btn">
            Cancel
          </button>
          <button type="submit" className="btn btn-error" disabled={saving}>
            {saving ? "Rejecting..." : "Reject request"}
          </button>
        </div>
      </form>
    </div>
  );
}