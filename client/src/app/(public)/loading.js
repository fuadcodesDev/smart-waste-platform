export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-12 lg:px-10">
      <div className="skeleton mx-auto h-10 w-64"></div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="skeleton h-72 w-full"></div>
        ))}
      </div>
    </div>
  );
}