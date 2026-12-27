"use client";

import {
  FaUsers,
  FaTruck,
  FaClipboardList,
  FaClock,
  FaCalendarCheck,
  FaCircleCheck,
  FaWeightHanging,
  FaRecycle,
  FaCoins,
} from "react-icons/fa6";
import { useStats } from "@/lib/useStats";
import { formatMoney, formatStatus } from "@/lib/format";
import StatCard from "@/components/dashboard/StatCard";
import StatsSkeleton from "@/components/dashboard/StatsSkeleton";
import ChartCard from "@/components/dashboard/ChartCard";
import { BarChartBox, LineChartBox, PieChartBox } from "@/components/dashboard/Charts";

export default function AdminDashboardPage() {
  const { data, loading } = useStats("/api/stats/admin");

  if (loading) return <StatsSkeleton cards={9} />;
  if (!data) return <p>Could not load the dashboard.</p>;

  const { cards } = data;

  const statusData = data.statusDistribution.map((item) => ({
    name: formatStatus(item.status),
    count: item.count,
  }));

  const recyclingData = [
    { name: "Recycled", weight: data.recycling.recyclable },
    { name: "Not recycled", weight: data.recycling.nonRecyclable },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total customers" value={cards.totalCustomers} icon={FaUsers} />
        <StatCard label="Total operators" value={cards.totalOperators} icon={FaTruck} />
        <StatCard label="Total collection requests" value={cards.totalRequests} icon={FaClipboardList} />
        <StatCard label="Pending requests" value={cards.pendingRequests} icon={FaClock} />
        <StatCard label="Scheduled pickups" value={cards.scheduledPickups} icon={FaCalendarCheck} />
        <StatCard label="Completed requests" value={cards.completedRequests} icon={FaCircleCheck} />
        <StatCard label="Total waste collected" value={`${cards.totalWaste} kg`} icon={FaWeightHanging} />
        <StatCard label="Total recycled waste" value={`${cards.totalRecycled} kg`} icon={FaRecycle} />
        <StatCard label="Total revenue" value={formatMoney(cards.totalRevenue)} icon={FaCoins} />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Monthly collection requests">
          <BarChartBox data={data.monthlyRequests} xKey="month" yKey="requests" label="Requests" />
        </ChartCard>

        <ChartCard title="Monthly revenue (BDT)">
          <LineChartBox
            data={data.monthlyRevenue}
            xKey="month"
            yKey="revenue"
            label="Revenue"
            decimals
          />
        </ChartCard>

        <ChartCard title="Waste category distribution (kg)">
          <PieChartBox data={data.categoryWeights} nameKey="name" valueKey="weight" />
        </ChartCard>

        <ChartCard title="Recycled vs non-recycled waste (kg)">
          <PieChartBox data={recyclingData} nameKey="name" valueKey="weight" />
        </ChartCard>

        <div className="lg:col-span-2">
          <ChartCard title="Collection request status distribution">
            <BarChartBox data={statusData} xKey="name" yKey="count" label="Requests" />
          </ChartCard>
        </div>
      </div>

      {/* Area-wise statistics and recycling center performance */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card bg-base-100 shadow-sm">
          <div className="card-body">
            <h2 className="card-title text-base">Area-wise collection</h2>

            <div className="overflow-x-auto">
              <table className="table table-sm">
                <thead>
                  <tr>
                    <th>Area</th>
                    <th>City</th>
                    <th>Requests</th>
                    <th>Collected</th>
                  </tr>
                </thead>
                <tbody>
                  {data.areaStats.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-6 text-center">
                        No data yet
                      </td>
                    </tr>
                  )}

                  {data.areaStats.map((row) => (
                    <tr key={`${row.area}-${row.city}`}>
                      <td>{row.area}</td>
                      <td>{row.city}</td>
                      <td>{row.requests}</td>
                      <td>{row.weight} kg</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="card bg-base-100 shadow-sm">
          <div className="card-body">
            <h2 className="card-title text-base">Recycling center performance</h2>

            <div className="overflow-x-auto">
              <table className="table table-sm">
                <thead>
                  <tr>
                    <th>Center</th>
                    <th>Processed</th>
                    <th>Recycled</th>
                    <th>Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {data.centerPerformance.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-6 text-center">
                        No data yet
                      </td>
                    </tr>
                  )}

                  {data.centerPerformance.map((row) => (
                    <tr key={row.center}>
                      <td>{row.center}</td>
                      <td>{row.processed} kg</td>
                      <td>{row.recyclable} kg</td>
                      <td>{row.rate}%</td>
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