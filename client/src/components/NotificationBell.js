"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaBell } from "react-icons/fa6";
import { apiFetch } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { getNotificationsPath } from "@/lib/roles";

export default function NotificationBell({ role }) {
  const router = useRouter();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(async () => {
    try {
      const data = await apiFetch("/api/notifications?limit=5");
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch (error) {
      // The bell is not critical, so a failed load is ignored
    }
  }, []);

  // Load once, then check for new notifications every 30 seconds
  useEffect(() => {
    loadNotifications();

    const timer = setInterval(loadNotifications, 30000);
    return () => clearInterval(timer);
  }, [loadNotifications]);

  async function openNotification(notification) {
    if (!notification.isRead) {
      try {
        await apiFetch(`/api/notifications/${notification._id}/read`, { method: "PATCH" });
      } catch (error) {
        // Opening the page matters more than saving the "read" flag
      }
      loadNotifications();
    }

    // Closes the dropdown
    document.activeElement?.blur();

    if (notification.link) {
      router.push(notification.link);
    }
  }

  async function markAllRead() {
    try {
      await apiFetch("/api/notifications/read-all", { method: "PATCH" });
      loadNotifications();
    } catch (error) {
      // Ignored, the user can try again
    }
  }

  return (
    <div className="dropdown dropdown-end">
      <div tabIndex={0} role="button" className="btn btn-ghost btn-circle" aria-label="Notifications">
        <div className="indicator">
          <FaBell className="text-lg" />
          {unreadCount > 0 && (
            <span className="badge badge-error badge-xs indicator-item">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </div>
      </div>

      <div
        tabIndex={0}
        className="dropdown-content z-50 mt-3 w-80 max-w-[90vw] rounded-box bg-base-100 p-3 shadow-lg"
      >
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-semibold">Notifications</h3>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="link text-xs">
              Mark all read
            </button>
          )}
        </div>

        {notifications.length === 0 && (
          <p className="py-6 text-center text-sm opacity-70">No notifications yet</p>
        )}

        <ul className="space-y-1">
          {notifications.map((notification) => (
            <li key={notification._id}>
              <button
                onClick={() => openNotification(notification)}
                className={`w-full rounded-lg p-2 text-left text-sm hover:bg-base-200 ${
                  notification.isRead ? "" : "bg-success/10"
                }`}
              >
                <p className={notification.isRead ? "" : "font-semibold"}>{notification.title}</p>
                <p className="line-clamp-2 text-xs opacity-80">{notification.message}</p>
                <p className="mt-1 text-xs opacity-60">{formatDateTime(notification.createdAt)}</p>
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-2 border-t border-base-300 pt-2 text-center">
          <Link href={getNotificationsPath(role)} className="link text-sm">
            View all
          </Link>
        </div>
      </div>
    </div>
  );
}