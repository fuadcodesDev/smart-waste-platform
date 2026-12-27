export default function ChartCard({ title, children }) {
  return (
    <div className="card bg-base-100 shadow-sm">
      <div className="card-body">
        <h2 className="card-title text-base">{title}</h2>
        <div className="h-64 w-full">{children}</div>
      </div>
    </div>
  );
}