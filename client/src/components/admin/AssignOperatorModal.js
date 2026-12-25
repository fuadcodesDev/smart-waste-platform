"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";

export default function AssignOperatorModal({ request, onClose, onDone }) {
  // A new request is being approved, any other request is getting a new operator
  const isNewApproval = request.status === "REQUESTED";

  const [operators, setOperators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [operatorId, setOperatorId] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadOperators() {
      try {
        const data = await apiFetch("/api/operators?status=active&limit=100");
        setOperators(data.operators);
      } catch (loadError) {
        toast.error(loadError.message);
      }

      setLoading(false);
    }

    loadOperators();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!operatorId) {
      setError("Select an operator");
      return;
    }

    setSaving(true);

    try {
      const action = isNewApproval ? "approve" : "reassign";
      const data = await apiFetch(`/api/admin/requests/${request._id}/${action}`, {
        method: "PATCH",
        body: JSON.stringify({ operatorId }),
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
        <h3 className="text-lg font-bold">
          {isNewApproval ? "Approve and assign operator" : "Change operator"}
        </h3>

        {loading && <div className="skeleton h-12 w-full"></div>}

        {!loading && operators.length === 0 && (
          <p className="text-sm">
            There are no active operators. Create or activate one on the Operators
            page first.
          </p>
        )}

        {!loading && operators.length > 0 && (
          <div>
            <label className="label">Operator</label>
            <select
              value={operatorId}
              onChange={(event) => {
                setOperatorId(event.target.value);
                setError("");
              }}
              className="select select-bordered w-full"
            >
              <option value="">Select an operator</option>
              {operators.map((operator) => (
                <option key={operator._id} value={operator._id}>
                  {operator.name} ({operator.email})
                </option>
              ))}
            </select>
            {error && <p className="text-error text-sm">{error}</p>}
          </div>
        )}

        <div className="modal-action">
          <button type="button" onClick={onClose} className="btn">
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-success"
            disabled={saving || operators.length === 0}
          >
            {saving ? "Saving..." : isNewApproval ? "Approve" : "Change operator"}
          </button>
        </div>
      </form>
    </div>
  );
}