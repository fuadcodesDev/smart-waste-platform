import { formatDate } from "@/lib/format";

export default function CategoryDetailsModal({ category, onClose }) {
  return (
    <div className="modal modal-open">
      <div className="modal-box max-w-lg">
        <img
          src={category.image}
          alt={category.name}
          className="mb-4 h-56 w-full rounded-lg object-cover"
        />

        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xl font-bold">{category.name}</h3>
          <span className={`badge ${category.isActive ? "badge-success" : "badge-ghost"}`}>
            {category.isActive ? "Active" : "Inactive"}
          </span>
        </div>

        <p className="py-2">{category.description}</p>

        <div className="space-y-1 text-sm">
          <p>
            <b>Price:</b> ৳{category.pricePerKg} per kg
          </p>
          <p>
            <b>Created:</b> {formatDate(category.createdAt)}
          </p>
          <p>
            <b>Last updated:</b> {formatDate(category.updatedAt)}
          </p>
        </div>

        {category.acceptedExamples?.length > 0 && (
          <div className="mt-3">
            <p className="mb-1 text-sm font-semibold">Accepted waste</p>
            <div className="flex flex-wrap gap-2">
              {category.acceptedExamples.map((item) => (
                <span key={item} className="badge badge-outline">
                  {item}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="modal-action">
          <button onClick={onClose} className="btn">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}