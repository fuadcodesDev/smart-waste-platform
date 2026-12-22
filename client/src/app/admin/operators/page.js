"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaPlus, FaPen, FaTrash, FaEye } from "react-icons/fa6";
import { apiFetch } from "@/lib/api";
import OperatorForm from "@/components/admin/OperatorForm";

export default function AdminOperatorsPage() {
  const [operators, setOperators] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Changing this number makes the list load again
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    // Wait a moment after typing so we don't call the API on every key press
    const timer = setTimeout(async () => {
      setLoading(true);

      try {
        const query = new URLSearchParams({ search, status, page, limit: 8 });
        const data = await apiFetch(`/api/operators?${query}`);
        setOperators(data.operators);
        setTotalPages(data.totalPages || 1);
      } catch (error) {
        toast.error(error.message);
      }

      setLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [search, status, page, reloadKey]);

  function reload() {
    setReloadKey((key) => key + 1);
  }

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(operator) {
    setEditing(operator);
    setFormOpen(true);
  }

  function handleSaved() {
    setFormOpen(false);
    reload();
  }

  async function toggleStatus(operator) {
    const isActive = operator.isActive !== false;

    try {
      const data = await apiFetch(`/api/operators/${operator._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !isActive }),
      });
      toast.success(data.message);
      reload();
    } catch (error) {
      toast.error(error.message);
    }
  }

  async function confirmDelete() {
    setDeleteLoading(true);

    try {
      const data = await apiFetch(`/api/operators/${deleting._id}`, {
        method: "DELETE",
      });
      toast.success(data.message);
      setDeleting(null);
      reload();
    } catch (error) {
      toast.error(error.message);
    }

    setDeleteLoading(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Operators</h1>
        <button onClick={openCreate} className="btn btn-success">
          <FaPlus /> Add operator
        </button>
      </div>

      {/* Search and filter */}
      <div className="flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Search by name or email..."
          className="input input-bordered w-full sm:max-w-xs"
        />

        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className="select select-bordered w-full sm:w-40"
        >
          <option value="">All status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg bg-base-100 shadow-sm">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Active</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading &&
              [1, 2, 3, 4].map((row) => (
                <tr key={row}>
                  <td colSpan={5}>
                    <div className="skeleton h-10 w-full"></div>
                  </td>
                </tr>
              ))}

            {!loading && operators.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center">
                  No operators found
                </td>
              </tr>
            )}

            {!loading &&
              operators.map((operator) => (
                <tr key={operator._id}>
                  <td className="font-medium">{operator.name}</td>
                  <td>{operator.email}</td>
                  <td>{operator.phone || "-"}</td>
                  <td>
                    <input
                      type="checkbox"
                      className="toggle toggle-success toggle-sm"
                      checked={operator.isActive !== false}
                      onChange={() => toggleStatus(operator)}
                      aria-label="Toggle active status"
                    />
                  </td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setViewing(operator)}
                        className="btn btn-sm btn-outline"
                        aria-label="View"
                      >
                        <FaEye />
                      </button>
                      <button
                        onClick={() => openEdit(operator)}
                        className="btn btn-sm btn-outline"
                        aria-label="Edit"
                      >
                        <FaPen />
                      </button>
                      <button
                        onClick={() => setDeleting(operator)}
                        className="btn btn-sm btn-outline btn-error"
                        aria-label="Delete"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-center gap-3">
        <button
          onClick={() => setPage(page - 1)}
          disabled={page <= 1}
          className="btn btn-sm"
        >
          Previous
        </button>
        <span className="text-sm">
          Page {page} of {totalPages}
        </span>
        <button
          onClick={() => setPage(page + 1)}
          disabled={page >= totalPages}
          className="btn btn-sm"
        >
          Next
        </button>
      </div>

      {/* Create / edit form */}
      {formOpen && (
        <OperatorForm
          operator={editing}
          onClose={() => setFormOpen(false)}
          onSaved={handleSaved}
        />
      )}

      {/* Details */}
      {viewing && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="text-lg font-bold">{viewing.name}</h3>

            <div className="space-y-2 py-4 text-sm">
              <p>
                <b>Email:</b> {viewing.email}
              </p>
              <p>
                <b>Phone:</b> {viewing.phone || "-"}
              </p>
              <p>
                <b>Status:</b> {viewing.isActive !== false ? "Active" : "Inactive"}
              </p>
              <p>
                <b>Joined:</b> {new Date(viewing.createdAt).toLocaleDateString()}
              </p>
              <p className="opacity-70">
                Assigned requests and collection statistics will appear here once
                the request system is built.
              </p>
            </div>

            <div className="modal-action">
              <button onClick={() => setViewing(null)} className="btn">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleting && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="text-lg font-bold">Delete operator?</h3>
            <p className="py-3">
              Are you sure you want to delete <b>{deleting.name}</b>? Operators
              with collection records will only be deactivated.
            </p>
            <div className="modal-action">
              <button onClick={() => setDeleting(null)} className="btn">
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleteLoading}
                className="btn btn-error"
              >
                {deleteLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}