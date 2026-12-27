"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

// Charts draw with plain color codes, so these are hex values
const COLORS = ["#16a34a", "#0ea5e9", "#f59e0b", "#8b5cf6", "#ef4444", "#14b8a6", "#64748b", "#ec4899"];

function hasData(data, key) {
  return data.some((item) => item[key] > 0);
}

function EmptyChart() {
  return (
    <div className="flex h-full items-center justify-center text-sm opacity-60">
      No data yet
    </div>
  );
}

export function BarChartBox({ data, xKey, yKey, label, decimals = false }) {
  if (!hasData(data, yKey)) return <EmptyChart />;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey={xKey} fontSize={12} />
        <YAxis allowDecimals={decimals} fontSize={12} />
        <Tooltip />
        <Bar dataKey={yKey} name={label} fill={COLORS[0]} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function LineChartBox({ data, xKey, yKey, label, decimals = false }) {
  if (!hasData(data, yKey)) return <EmptyChart />;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey={xKey} fontSize={12} />
        <YAxis allowDecimals={decimals} fontSize={12} />
        <Tooltip />
        <Line type="monotone" dataKey={yKey} name={label} stroke={COLORS[0]} strokeWidth={2} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function PieChartBox({ data, nameKey, valueKey }) {
  if (!hasData(data, valueKey)) return <EmptyChart />;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} dataKey={valueKey} nameKey={nameKey} outerRadius="75%">
          {data.map((item, index) => (
            <Cell key={item[nameKey]} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}