import CategoryGrid from "@/components/CategoryGrid";
import { getActiveCategories } from "@/lib/publicApi";

export const metadata = {
  title: "Waste Categories | EcoCollect",
};

export default async function WasteCategoriesPage() {
  const categories = await getActiveCategories();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 lg:px-10">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold">Waste Categories</h1>
        <p className="mx-auto mt-3 max-w-2xl opacity-80">
          These are the types of waste we collect. Check the price per kilogram
          and what each category accepts, then request a pickup.
        </p>
      </div>

      <CategoryGrid categories={categories} />
    </div>
  );
}