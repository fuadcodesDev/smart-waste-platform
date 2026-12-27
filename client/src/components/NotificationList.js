"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { formatDateTime } from "@/lib/format";

export default function NotificationList() {
  const router = useRouter();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadNotifications = useCallback(async () => {
    setLoading(true);

    try {
      const query = new URLSearchParams({ status, page, limit: 8 });
      const data = await apiFetch(`/api/notifications?${query}`);
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      toast.error(error.message);
    }

    setLoading(false);
  }, [status, page]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  async function openNotification(notification) {
    if (!notification.isRead) {
      try {
        await apiFetch(`/api/notifications/${notification._id}/read`, { method: "PATCH" });
      } catch (error) {
        // Opening the page matters more than saving the "read" flag
      }
    }

    if (notification.link) {
      router.push(notification.link);
    } else {
      loadNotifications();
    }
  }

  async function markAllRead() {
    try {
      await apiFetch("/api/notifications/read-all", { method: "PATCH" });
      toast.success("All notifications marked as read");
      loadNotifications();
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Notifications</h1>
        <button onClick={markAllRead} disabled={unreadCount === 0} className="btn btn-sm btn-outline">
          Mark all as read
        </button>
      </div>

      {/* Filter */}
      <div role="tablist" className="tabs tabs-boxed w-fit">
        <button
          role="tab"
          className={`tab ${status === "" ? "tab-active" : ""}`}
          onClick={() => {
            setStatus("");
            setPage(1);
          }}
        >
          All
        </button>
        <button
          role="tab"
          className={`tab ${status === "unread" ? "tab-active" : ""}`}
          onClick={() => {
            setStatus("unread");
            setPage(1);
          }}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {/* List */}
      <div className="space-y-2">
        {loading &&
          [1, 2, 3, 4].map((row) => <div key={row} className="skeleton h-20 w-full"></div>)}

        {!loading && notifications.length === 0 && (
          <div className="rounded-lg bg-base-100 p-8 text-center shadow-sm">
            No notifications found
          </div>
        )}

        {!loading &&
          notifications.map((notification) => (
            <button
              key={notification._id}
              onClick={() => openNotification(notification)}
              className={`w-full rounded-lg p-4 text-left shadow-sm hover:bg-base-200 ${
                notification.isRead ? "bg-base-100" : "bg-success/10"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <p className={notification.isRead ? "" : "font-semibold"}>{notification.title}</p>
                {!notification.isRead && <span className="badge badge-success badge-sm">New</span>}
              </div>
              <p className="mt-1 text-sm opacity-80">{notification.message}</p>
              <p className="mt-2 text-xs opacity-60">{formatDateTime(notification.createdAt)}</p>
            </button>
          ))}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-center gap-3">
        <button onClick={() => setPage(page - 1)} disabled={page <= 1} className="btn btn-sm">
          Previous
        </button>
        <span className="text-sm">
          Page {page} of {totalPages}
        </span>
        <button onClick={() => setPage(page + 1)} disabled={page >= totalPages} className="btn btn-sm">
          Next
        </button>
      </div>
    </div>
  );
}