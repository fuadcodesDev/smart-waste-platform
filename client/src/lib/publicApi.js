const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Loads active waste categories from Express (no login needed)
export async function getActiveCategories() {
  try {
    const response = await fetch(`${API_URL}/api/categories`, {
      cache: "no-store",
    });

    if (!response.ok) return [];

    const data = await response.json();
    return data.categories;
  } catch (error) {
    return [];
  }
}