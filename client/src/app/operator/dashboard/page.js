"use client";

import {
  FaClipboardList,
  FaBell,
  FaCalendarCheck,
  FaTruck,
  FaCircleCheck,
  FaWeightHanging,
} from "react-icons/fa6";
import { useStats } from "@/lib/useStats";
import { formatStatus } from "@/lib/format";
import StatCard from "@/components/dashboard/StatCard";
import StatsSkeleton from "@/components/dashboard/StatsSkeleton";
import ChartCard from "@/components/dashboard/ChartCard";
import { BarChartBox, LineChartBox, PieChartBox } from "@/components/dashboard/Charts";

export default function OperatorDashboardPage() {
  const { data, loading } = useStats("/api/stats/operator");

  if (loading) return <StatsSkeleton />;
  if (!data) return <p>Could not load your dashboard.</p>;

  const { cards } = data;

  const statusData = data.statusDistribution.map((item) => ({
    name: formatStatus(item.status),
    count: item.count,
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Operator Dashboard</h1>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total assigned requests" value={cards.totalAssigned} icon={FaClipboardList} />
        <StatCard label="New assigned requests" value={cards.newAssigned} icon={FaBell} />
        <StatCard label="Scheduled pickups" value={cards.scheduled} icon={FaCalendarCheck} />
        <StatCard label="Collected requests" value={cards.collected} icon={FaTruck} />
        <StatCard label="Completed requests" value={cards.completed} icon={FaCircleCheck} />
        <StatCard label="Total collected weight" value={`${cards.totalWeight} kg`} icon={FaWeightHanging} />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Collection statistics (requests by status)">
          <BarChartBox data={statusData} xKey="name" yKey="count" label="Requests" />
        </ChartCard>

        <ChartCard title="Waste category distribution (kg)">
          <PieChartBox data={data.categoryWeights} nameKey="name" valueKey="weight" />
        </ChartCard>

        <div className="lg:col-span-2">
          <ChartCard title="Collected waste per month (kg)">
            <LineChartBox
              data={data.monthlyWeight}
              xKey="month"
              yKey="weight"
              label="Weight (kg)"
              decimals
            />
          </ChartCard>
        </div>
      </div>
    </div>
  );
}