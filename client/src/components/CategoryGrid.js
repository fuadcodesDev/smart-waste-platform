"use client";

import { useState } from "react";
import Link from "next/link";
import FadeIn from "@/components/motion/FadeIn";

export default function CategoryGrid({ categories }) {
  const [selected, setSelected] = useState(null);

  if (categories.length === 0) {
    return (
      <p className="py-10 text-center opacity-70">
        No waste categories are available right now.
      </p>
    );
  }

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category, index) => (
          // The delay is capped so a long list does not take long to appear
          <FadeIn key={category._id} delay={Math.min(index, 5) * 0.08} className="h-full">
            <div className="card h-full bg-base-100 shadow-md">
              <figure>
                <img
                  src={category.image}
                  alt={category.name}
                  className="h-48 w-full object-cover"
                />
              </figure>

              <div className="card-body">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="card-title">{category.name}</h3>
                  <span className="badge badge-success">৳{category.pricePerKg}/kg</span>
                </div>

                <p className="line-clamp-2 text-sm opacity-80">{category.description}</p>

                {category.acceptedExamples?.length > 0 && (
                  <p className="line-clamp-1 text-sm">
                    <b>Accepts:</b> {category.acceptedExamples.join(", ")}
                  </p>
                )}

                <div className="card-actions mt-auto justify-between pt-3">
                  <button
                    onClick={() => setSelected(category)}
                    className="btn btn-outline btn-sm"
                  >
                    Learn More
                  </button>
                  <Link href="/dashboard/request-pickup" className="btn btn-success btn-sm">
                    Request Pickup
                  </Link>
                </div>
              </div>
            </div>
          </FadeIn>
        ))}
      </div>

      {/* Details pop-up */}
      {selected && (
        <div className="modal modal-open">
          <div className="modal-box max-w-lg">
            <img
              src={selected.image}
              alt={selected.name}
              className="mb-4 h-56 w-full rounded-lg object-cover"
            />

            <h3 className="text-xl font-bold">{selected.name}</h3>
            <p className="py-2">{selected.description}</p>

            <p className="text-sm">
              <b>Collection price:</b> ৳{selected.pricePerKg} per kg
            </p>

            {selected.acceptedExamples?.length > 0 && (
              <div className="mt-3">
                <p className="mb-1 text-sm font-semibold">Accepted waste</p>
                <div className="flex flex-wrap gap-2">
                  {selected.acceptedExamples.map((item) => (
                    <span key={item} className="badge badge-outline">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="modal-action">
              <button onClick={() => setSelected(null)} className="btn">
                Close
              </button>
              <Link href="/dashboard/request-pickup" className="btn btn-success">
                Request Pickup
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}