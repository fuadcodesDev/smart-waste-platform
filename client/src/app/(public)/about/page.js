import Link from "next/link";
import { FaBullseye, FaEye, FaHandshake } from "react-icons/fa6";

export const metadata = {
  title: "About Us | EcoCollect",
};

const values = [
  {
    title: "Our Mission",
    text: "Make waste collection simple for every household and business, and help more waste get recycled instead of dumped.",
    icon: FaBullseye,
  },
  {
    title: "Our Vision",
    text: "Cleaner neighborhoods where sorting and recycling waste is easy, trusted and part of daily life.",
    icon: FaEye,
  },
  {
    title: "Our Promise",
    text: "Clear pricing, honest weights and visible results, so you always know what happened to your waste.",
    icon: FaHandshake,
  },
];

export default function AboutPage() {
  return (
    <div>
      <section className="bg-base-200 px-4 py-14 text-center">
        <h1 className="text-3xl font-bold">About EcoCollect</h1>
        <p className="mx-auto mt-3 max-w-2xl opacity-80">
          EcoCollect is a smart waste collection and recycling platform. We connect
          people who have waste with a team that collects, sorts and recycles it.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 lg:px-10">
        <div className="grid gap-6 md:grid-cols-3">
          {values.map((item) => (
            <div key={item.title} className="card h-full bg-base-100 shadow-md">
              <div className="card-body items-center text-center">
                <div className="rounded-full bg-success/10 p-4 text-3xl text-success">
                  <item.icon />
                </div>
                <h2 className="card-title">{item.title}</h2>
                <p className="text-sm opacity-80">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-16 text-center">
        <h2 className="text-2xl font-bold">How we work</h2>
        <p className="mt-3 opacity-80">
          Customers request a pickup online. Our admin team reviews the request and
          assigns an operator. The operator collects the waste, records its real
          weight, and the customer pays a fair fee based on that weight. Finally,
          the waste is sorted, and the recyclable part is sent for recycling.
        </p>

        <Link href="/dashboard/request-pickup" className="btn btn-success mt-6">
          Request Pickup
        </Link>
      </section>
    </div>
  );
}