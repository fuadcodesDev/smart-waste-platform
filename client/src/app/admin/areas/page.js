"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaPlus, FaPen, FaTrash } from "react-icons/fa6";
import { apiFetch } from "@/lib/api";
import AreaForm from "@/components/admin/AreaForm";

export default function AdminAreasPage() {
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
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
        const data = await apiFetch(`/api/areas/admin/all?${query}`);
        setAreas(data.areas);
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

  function openEdit(area) {
    setEditing(area);
    setFormOpen(true);
  }

  function handleSaved() {
    setFormOpen(false);
    reload();
  }

  async function toggleStatus(area) {
    try {
      const data = await apiFetch(`/api/areas/${area._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !area.isActive }),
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
      const data = await apiFetch(`/api/areas/${deleting._id}`, {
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
        <h1 className="text-2xl font-bold">Collection Areas</h1>
        <button onClick={openCreate} className="btn btn-success">
          <FaPlus /> Add area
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
          placeholder="Search by area or city..."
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
              <th>Area</th>
              <th>City / District</th>
              <th>Description</th>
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

            {!loading && areas.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center">
                  No areas found
                </td>
              </tr>
            )}

            {!loading &&
              areas.map((area) => (
                <tr key={area._id}>
                  <td className="font-medium">{area.name}</td>
                  <td>{area.city}</td>
                  <td className="max-w-xs truncate">{area.description || "-"}</td>
                  <td>
                    <input
                      type="checkbox"
                      className="toggle toggle-success toggle-sm"
                      checked={area.isActive}
                      onChange={() => toggleStatus(area)}
                      aria-label="Toggle active status"
                    />
                  </td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openEdit(area)}
                        className="btn btn-sm btn-outline"
                        aria-label="Edit"
                      >
                        <FaPen />
                      </button>
                      <button
                        onClick={() => setDeleting(area)}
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
        <AreaForm
          area={editing}
          onClose={() => setFormOpen(false)}
          onSaved={handleSaved}
        />
      )}

      {/* Delete confirmation */}
      {deleting && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="text-lg font-bold">Delete area?</h3>
            <p className="py-3">
              Are you sure you want to delete <b>{deleting.name}</b>? Areas used
              in collection requests cannot be deleted, only deactivated.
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