import StatusBadge from "@/components/StatusBadge";

function sum(items, field) {
  return items.reduce((total, item) => total + (item[field] || 0), 0);
}

function kg(number) {
  return `${Number(number.toFixed(2))} kg`;
}

export default function RecyclingSummary({ items }) {
  const processed = items.filter((item) => item.processingStatus === "PROCESSED");

  if (processed.length === 0) {
    return (
      <p className="text-sm opacity-70">
        The recycling results will appear here after the waste has been processed.
      </p>
    );
  }

  const recyclable = sum(processed, "recyclableWeight");
  const nonRecyclable = sum(processed, "nonRecyclableWeight");
  const total = recyclable + nonRecyclable;
  const rate = total > 0 ? Math.round((recyclable / total) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Totals */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg bg-success/10 p-3 text-center">
          <p className="text-xl font-bold">{kg(recyclable)}</p>
          <p className="text-xs opacity-80">Recycled</p>
        </div>
        <div className="rounded-lg bg-base-200 p-3 text-center">
          <p className="text-xl font-bold">{kg(nonRecyclable)}</p>
          <p className="text-xs opacity-80">Not recyclable</p>
        </div>
        <div className="rounded-lg bg-base-200 p-3 text-center">
          <p className="text-xl font-bold">{rate}%</p>
          <p className="text-xs opacity-80">Recycling rate</p>
        </div>
      </div>

      {/* Each category */}
      <div className="overflow-x-auto">
        <table className="table table-sm">
          <thead>
            <tr>
              <th>Category</th>
              <th>Collected</th>
              <th>Recyclable</th>
              <th>Not recyclable</th>
              <th>Center</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.category}>
                <td>
                  {item.categoryName}
                  {item.processingNotes && (
                    <p className="text-xs opacity-70">{item.processingNotes}</p>
                  )}
                </td>
                <td>{item.actualWeight !== null ? kg(item.actualWeight) : "-"}</td>
                <td>{item.recyclableWeight !== null ? kg(item.recyclableWeight) : "-"}</td>
                <td>
                  {item.nonRecyclableWeight !== null ? kg(item.nonRecyclableWeight) : "-"}
                </td>
                <td>{item.recyclingCenterName || "-"}</td>
                <td>
                  <StatusBadge status={item.processingStatus} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}