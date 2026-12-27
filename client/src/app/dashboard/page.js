"use client";

import Link from "next/link";
import {
  FaClipboardList,
  FaClock,
  FaCalendarCheck,
  FaCircleCheck,
  FaWeightHanging,
  FaMoneyBill,
} from "react-icons/fa6";
import { useStats } from "@/lib/useStats";
import { formatDate, formatMoney } from "@/lib/format";
import StatCard from "@/components/dashboard/StatCard";
import StatsSkeleton from "@/components/dashboard/StatsSkeleton";
import StatusBadge from "@/components/StatusBadge";

export default function CustomerDashboardPage() {
  const { data, loading } = useStats("/api/stats/customer");

  if (loading) return <StatsSkeleton />;
  if (!data) return <p>Could not load your dashboard.</p>;

  const { cards, statusOverview, recentRequests } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Link href="/dashboard/request-pickup" className="btn btn-success">
          Request pickup
        </Link>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total requests" value={cards.totalRequests} icon={FaClipboardList} />
        <StatCard label="Pending requests" value={cards.pendingRequests} icon={FaClock} />
        <StatCard label="Scheduled pickups" value={cards.scheduledPickups} icon={FaCalendarCheck} />
        <StatCard
          label="Completed collections"
          value={cards.completedCollections}
          icon={FaCircleCheck}
        />
        <StatCard label="Total waste collected" value={`${cards.totalWaste} kg`} icon={FaWeightHanging} />
        <StatCard label="Total amount paid" value={formatMoney(cards.totalPaid)} icon={FaMoneyBill} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Status overview */}
        <div className="card bg-base-100 shadow-sm">
          <div className="card-body">
            <h2 className="card-title text-base">Request status overview</h2>

            {statusOverview.length === 0 && (
              <p className="text-sm opacity-70">No requests yet.</p>
            )}

            <ul className="space-y-2">
              {statusOverview.map((item) => (
                <li key={item.status} className="flex items-center justify-between">
                  <StatusBadge status={item.status} />
                  <span className="font-semibold">{item.count}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Recent requests */}
        <div className="card bg-base-100 shadow-sm lg:col-span-2">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <h2 className="card-title text-base">Recent requests</h2>
              <Link href="/dashboard/requests" className="link text-sm">
                View all
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="table table-sm">
                <thead>
                  <tr>
                    <th>Request</th>
                    <th>Date</th>
                    <th>Categories</th>
                    <th>Status</th>
                    <th>Fee</th>
                  </tr>
                </thead>
                <tbody>
                  {recentRequests.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center">
                        You have not made any requests yet
                      </td>
                    </tr>
                  )}

                  {recentRequests.map((request) => (
                    <tr key={request._id}>
                      <td>
                        <Link href={`/dashboard/requests/${request._id}`} className="link">
                          {request.requestNumber}
                        </Link>
                      </td>
                      <td>{formatDate(request.createdAt)}</td>
                      <td className="max-w-40 truncate">
                        {request.items.map((item) => item.categoryName).join(", ")}
                      </td>
                      <td>
                        <StatusBadge status={request.status} />
                      </td>
                      <td>{formatMoney(request.finalFee ?? request.estimatedFee)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}