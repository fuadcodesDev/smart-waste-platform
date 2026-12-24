import { FaTruckFast, FaChartLine, FaShieldHalved, FaLeaf } from "react-icons/fa6";

const benefits = [
  {
    title: "Door-to-door pickup",
    text: "Choose your date and time, and an operator comes to you.",
    icon: FaTruckFast,
  },
  {
    title: "Fair, clear pricing",
    text: "You see the price per kg before you submit, and pay only for what is collected.",
    icon: FaChartLine,
  },
  {
    title: "Secure online payment",
    text: "Pay your final fee safely online and keep every receipt in one place.",
    icon: FaShieldHalved,
  },
  {
    title: "Real recycling results",
    text: "See how much of your waste was recycled once the work is done.",
    icon: FaLeaf,
  },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-base-200 px-4 py-16">
      <div className="mx-auto max-w-7xl lg:px-6">
        <h2 className="mb-10 text-center text-3xl font-bold">Why Choose Us?</h2>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit) => (
            <div key={benefit.title} className="card h-full bg-base-100 shadow-md">
              <div className="card-body items-center text-center">
                <div className="rounded-full bg-success/10 p-4 text-3xl text-success">
                  <benefit.icon />
                </div>
                <h3 className="card-title">{benefit.title}</h3>
                <p className="text-sm opacity-80">{benefit.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}