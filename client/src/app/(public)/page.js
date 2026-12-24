import Link from "next/link";
import Hero from "@/components/home/Hero";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import HowItWorks from "@/components/home/HowItWorks";
import RecyclingAwareness from "@/components/home/RecyclingAwareness";
import WasteTips from "@/components/home/WasteTips";
import Faq from "@/components/home/Faq";
import CategoryGrid from "@/components/CategoryGrid";
import { getActiveCategories } from "@/lib/publicApi";

export default async function HomePage() {
  const categories = await getActiveCategories();

  return (
    <div>
      <Hero />

      {/* Waste categories from the database */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-10">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold">Waste We Collect</h2>
          <p className="mt-2 opacity-80">
            Choose from the categories below when you request a pickup.
          </p>
        </div>

        <CategoryGrid categories={categories.slice(0, 6)} />

        <div className="mt-8 text-center">
          <Link href="/waste-categories" className="btn btn-outline">
            View all categories
          </Link>
        </div>
      </section>

      <WhyChooseUs />
      <HowItWorks />
      <RecyclingAwareness />
      <WasteTips />
      <Faq />
    </div>
  );
}