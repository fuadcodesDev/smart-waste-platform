export default function StatCard({ label, value, icon: Icon }) {
  return (
        <div className="card bg-base-100 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="card-body flex-row items-center gap-4 p-5">
        <div className="rounded-full bg-success/10 p-3 text-2xl text-success">
          <Icon />
        </div>
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-sm opacity-70">{label}</p>
        </div>
      </div>
    </div>
  );
}