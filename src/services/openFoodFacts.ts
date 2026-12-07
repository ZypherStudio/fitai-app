import { FoodItem } from '../types';

interface OpenFoodFactsProduct {
  code?: string;
  product_name?: string;
  product_name_tr?: string;
  serving_size?: string;
  nutriments?: {
    'energy-kcal_100g'?: number;
    proteins_100g?: number;
    carbohydrates_100g?: number;
    fat_100g?: number;
  };
}

function mapProduct(p: OpenFoodFactsProduct, idx = 0): FoodItem | null {
  const name = p.product_name_tr || p.product_name;
  const kcal = p.nutriments?.['energy-kcal_100g'];
  if (!name || kcal === undefined) return null;

  return {
    id: `off-${p.code || idx}`,
    barcode: p.code,
    name: name.slice(0, 52),
    calories: Math.round(kcal),
    protein: Math.round((p.nutriments?.proteins_100g || 0) * 10) / 10,
    carbs: Math.round((p.nutriments?.carbohydrates_100g || 0) * 10) / 10,
    fat: Math.round((p.nutriments?.fat_100g || 0) * 10) / 10,
    serving: p.serving_size || '100g',
    grams: 100,
    emoji: '🏷️',
    source: 'openfoodfacts',
  };
}

/**
 * Queries the open-source Open Food Facts database by search term.
 */
export async function searchOpenFoodFacts(query: string): Promise<FoodItem[]> {
  if (!query.trim()) return [];
  try {
    const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
      query
    )}&search_simple=1&action=process&json=1&page_size=12&fields=code,product_name,product_name_tr,serving_size,nutriments`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    const products: OpenFoodFactsProduct[] = data.products || [];

    return products
      .map((p, idx) => mapProduct(p, idx))
      .filter((x): x is FoodItem => x !== null);
  } catch {
    return [];
  }
}

/**
 * Queries Open Food Facts by exact EAN/UPC barcode.
 */
export async function fetchFoodByBarcode(barcode: string): Promise<FoodItem | null> {
  const clean = barcode.trim();
  if (!clean) return null;
  try {
    const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(clean)}.json`);
    if (!res.ok) return null;
    const data = await res.json();
    if (data.status !== 1 || !data.product) return null;
    return mapProduct({ ...data.product, code: clean });
  } catch {
    return null;
  }
}
