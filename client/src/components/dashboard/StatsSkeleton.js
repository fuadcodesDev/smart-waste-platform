export default function StatsSkeleton({ cards = 6 }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: cards }).map((_, index) => (
          <div key={index} className="skeleton h-24 w-full"></div>
        ))}
      </div>
      <div className="skeleton h-64 w-full"></div>
    </div>
  );
}