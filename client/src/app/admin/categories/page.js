"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaPlus, FaPen, FaTrash, FaEye } from "react-icons/fa6";
import { apiFetch } from "@/lib/api";
import CategoryForm from "@/components/admin/CategoryForm";
import CategoryDetailsModal from "@/components/admin/CategoryDetailsModal";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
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

  // Load categories whenever the search, filter or page changes
  useEffect(() => {
    // Wait a moment after typing so we don't call the API on every key press
    const timer = setTimeout(async () => {
      setLoading(true);

      try {
        const query = new URLSearchParams({ search, status, page, limit: 8 });
        const data = await apiFetch(`/api/categories/admin/all?${query}`);
        setCategories(data.categories);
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

  function openEdit(category) {
    setEditing(category);
    setFormOpen(true);
  }

  function handleSaved() {
    setFormOpen(false);
    reload();
  }

  async function confirmDelete() {
    setDeleteLoading(true);

    try {
      const data = await apiFetch(`/api/categories/${deleting._id}`, {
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
        <h1 className="text-2xl font-bold">Waste Categories</h1>
        <button onClick={openCreate} className="btn btn-success">
          <FaPlus /> Add category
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
          placeholder="Search by name..."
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
              <th>Image</th>
              <th>Name</th>
              <th>Price / kg</th>
              <th>Status</th>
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

            {!loading && categories.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center">
                  No categories found
                </td>
              </tr>
            )}

            {!loading &&
              categories.map((category) => (
                <tr key={category._id}>
                  <td>
                    <img
                      src={category.image}
                      alt={category.name}
                      className="h-12 w-12 rounded object-cover"
                    />
                  </td>
                  <td className="font-medium">{category.name}</td>
                  <td>৳{category.pricePerKg}</td>
                  <td>
                    <span
                      className={`badge ${
                        category.isActive ? "badge-success" : "badge-ghost"
                      }`}
                    >
                      {category.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setViewing(category)}
                        className="btn btn-sm btn-outline"
                        aria-label="View"
                      >
                        <FaEye />
                      </button>
                      <button
                        onClick={() => openEdit(category)}
                        className="btn btn-sm btn-outline"
                        aria-label="Edit"
                      >
                        <FaPen />
                      </button>
                      <button
                        onClick={() => setDeleting(category)}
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

      {/* Category details */}
      {viewing && (
        <CategoryDetailsModal category={viewing} onClose={() => setViewing(null)} />
      )}

      {/* Create / edit form */}
      {formOpen && (
        <CategoryForm
          category={editing}
          onClose={() => setFormOpen(false)}
          onSaved={handleSaved}
        />
      )}

      {/* Delete confirmation */}
      {deleting && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="text-lg font-bold">Delete category?</h3>
            <p className="py-3">
              Are you sure you want to delete <b>{deleting.name}</b>? Categories
              that are already used in requests will only be deactivated.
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