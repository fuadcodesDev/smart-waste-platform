import { FaBottleWater, FaFilePen, FaWineBottle, FaGears } from "react-icons/fa6";

const facts = [
  {
    material: "Plastic",
    text: "Clean plastic bottles and containers can be shredded and turned into new packaging, fibers and products.",
    icon: FaBottleWater,
  },
  {
    material: "Paper",
    text: "Paper is pulped and pressed into new sheets, which saves trees and the energy needed to make paper from scratch.",
    icon: FaFilePen,
  },
  {
    material: "Glass",
    text: "Glass can be melted and reshaped again and again without losing its quality.",
    icon: FaWineBottle,
  },
  {
    material: "Metal",
    text: "Cans and scrap metal are melted down and reused, which uses far less energy than mining new metal.",
        icon: FaGears,
  },
];

export default function RecyclingAwareness() {
  return (
    <section className="bg-success/10 px-4 py-16">
      <div className="mx-auto max-w-7xl lg:px-6">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold">Why Recycling Matters</h2>
          <p className="mx-auto mt-3 max-w-2xl opacity-80">
            Waste that is thrown away carelessly pollutes our land and water.
            Waste that is sorted and recycled becomes a resource again.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.material} className="card h-full bg-base-100 shadow-md">
              <div className="card-body">
                <fact.icon className="text-3xl text-success" />
                <h3 className="card-title">How {fact.material} is recycled</h3>
                <p className="text-sm opacity-80">{fact.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}