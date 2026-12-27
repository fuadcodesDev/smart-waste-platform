export default function PageSkeleton() {
  return (
    <div className="space-y-4">
      <div className="skeleton h-8 w-48"></div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="skeleton h-24 w-full"></div>
        ))}
      </div>

      <div className="skeleton h-64 w-full"></div>
    </div>
  );
}