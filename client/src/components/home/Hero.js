import Link from "next/link";
import FadeIn from "@/components/motion/FadeIn";

export default function Hero() {
  return (
    <section className="relative">
      <img
        src="/hero.jpg"
        alt="Recycling and waste collection"
        className="h-[28rem] w-full object-cover lg:h-[34rem]"
      />

      {/* Dark layer so the text is easy to read */}
      <div className="absolute inset-0 bg-black/60"></div>

      <div className="absolute inset-0 flex items-center">
        <div className="mx-auto w-full max-w-7xl px-4 lg:px-10">
          <FadeIn>
            <h1 className="max-w-2xl text-4xl font-bold text-white lg:text-5xl">
              Turn your waste into something useful
            </h1>
            <p className="mt-4 max-w-xl text-lg text-white/90">
              Request a pickup from your door, track it online, and know exactly how
              much of your waste gets recycled.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/dashboard/request-pickup" className="btn btn-success btn-lg">
                Request Waste Pickup
              </Link>
              <Link href="/services" className="btn btn-outline btn-lg text-white">
                Explore Services
              </Link>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}