import Link from "next/link";
import { FaHouse, FaBuilding, FaRecycle, FaCalendarCheck } from "react-icons/fa6";
import CategoryGrid from "@/components/CategoryGrid";
import { getActiveCategories } from "@/lib/publicApi";

export const metadata = {
  title: "Our Services | EcoCollect",
};

const services = [
  {
    title: "Household Pickup",
    description:
      "Request a pickup from your home for plastic, paper, glass, metal and more. We come to your door.",
    icon: FaHouse,
  },
  {
    title: "Business Pickup",
    description:
      "Shops, offices and restaurants can schedule collections for larger amounts of recyclable waste.",
    icon: FaBuilding,
  },
  {
    title: "Sorting and Recycling",
    description:
      "After collection, your waste is sorted and the recyclable part is sent to a recycling center.",
    icon: FaRecycle,
  },
  {
    title: "Flexible Scheduling",
    description:
      "Choose the date and time slot that suits you. An operator confirms the final schedule.",
    icon: FaCalendarCheck,
  },
];

export default async function ServicesPage() {
  const categories = await getActiveCategories();

  return (
    <div>
      {/* Heading */}
      <section className="bg-base-200 px-4 py-14 text-center">
        <h1 className="text-3xl font-bold">Our Services</h1>
        <p className="mx-auto mt-3 max-w-2xl opacity-80">
          From pickup to recycling, we take care of your waste so you can focus on
          everything else.
        </p>
        <Link href="/dashboard/request-pickup" className="btn btn-success mt-6">
          Request Pickup
        </Link>
      </section>

      {/* Service cards */}
      <section className="mx-auto max-w-7xl px-4 py-12 lg:px-10">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => (
            <div key={service.title} className="card h-full bg-base-100 shadow-md">
              <div className="card-body items-center text-center">
                <div className="rounded-full bg-success/10 p-4 text-3xl text-success">
                  <service.icon />
                </div>
                <h2 className="card-title">{service.title}</h2>
                <p className="text-sm opacity-80">{service.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories from the database */}
      <section className="mx-auto max-w-7xl px-4 pb-16 lg:px-10">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold">What We Collect</h2>
          <p className="mt-2 opacity-80">
            Pick the waste types you have, and we will collect them.
          </p>
        </div>

        <CategoryGrid categories={categories} />
      </section>
    </div>
  );
}