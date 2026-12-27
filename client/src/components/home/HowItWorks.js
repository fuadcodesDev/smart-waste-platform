import {
  FaClipboardList,
  FaUserCheck,
  FaTruck,
  FaCreditCard,
  FaRecycle,
} from "react-icons/fa6";
import FadeIn from "@/components/motion/FadeIn";

const steps = [
  { title: "Submit a request", text: "Pick your waste types and a pickup time.", icon: FaClipboardList },
  { title: "Admin approves", text: "We review it and assign an operator.", icon: FaUserCheck },
  { title: "Operator collects", text: "The operator weighs and collects your waste.", icon: FaTruck },
  { title: "You pay the fee", text: "Pay the final fee based on the real weight.", icon: FaCreditCard },
  { title: "Sorted and recycled", text: "Your waste is sorted and sent for recycling.", icon: FaRecycle },
];

export default function HowItWorks() {
  return (
    <section className="px-4 py-16">
      <div className="mx-auto max-w-7xl lg:px-6">
        <FadeIn>
          <h2 className="mb-10 text-center text-3xl font-bold">How It Works</h2>
        </FadeIn>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step, index) => (
            <FadeIn
              key={step.title}
              delay={index * 0.1}
              className="flex flex-col items-center text-center"
            >
              <div className="relative mb-4 rounded-full bg-success p-5 text-3xl text-white">
                <step.icon />
                <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-neutral text-sm font-bold">
                  {index + 1}
                </span>
              </div>
              <h3 className="font-semibold">{step.title}</h3>
              <p className="mt-1 text-sm opacity-80">{step.text}</p>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}