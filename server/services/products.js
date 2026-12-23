import { ApiError } from "../analysis.js";
export async function lookup(code, request = fetch) {
  const url =
    "https://world.openfoodfacts.org/api/v2/product/" +
    code +
    ".json?fields=code,product_name,ingredients_text_en,ingredients_text,lang,brands,image_front_small_url,allergens_tags,allergens_from_ingredients,traces,additives_tags,categories_tags,nutriments,nutriscore_grade,nutrition_grades,nutriscore_data,nova_group";
  const headers = {
    "User-Agent":
      process.env.OFF_USER_AGENT || "Qualen/1.0 (local development)",
  };
  let data;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await request(url, {
        headers,
        signal: AbortSignal.timeout(12000),
      });
      if (response.status === 404)
        throw new ApiError(404, "Product not found in Open Food Facts.");
      if (response.status === 429)
        throw new ApiError(429, "Too many lookups. Please try again later.");
      if (!response.ok) throw new Error();
      data = await response.json();
      break;
    } catch (e) {
      if (e instanceof ApiError) throw e;
      if (attempt === 0) continue;
      if (e.name === "TimeoutError")
        throw new ApiError(504, "Lookup timed out. Please retry later.");
      throw new ApiError(
        502,
        "Cannot reach Open Food Facts. Please retry later.",
      );
    }
  }
  if (data?.status === 0)
    throw new ApiError(404, "Product not found in Open Food Facts.");
  const p = data?.product;
  if (!p || typeof p !== "object" || Array.isArray(p))
    throw new ApiError(502, "Unexpected product response.");
  const clean = (value) => (typeof value === "string" ? value.trim() : "");
  const tags = (key) =>
    Array.isArray(p[key])
      ? p[key]
          .map(clean)
          .filter(Boolean)
          .map((s) => s.replace(/^en:/, "").replaceAll("-", " "))
      : [];
  const nutrition = {};
  for (const key of [
    "energy-kcal",
    "fat",
    "carbohydrates",
    "sugars",
    "proteins",
    "salt",
  ]) {
    const value = p.nutriments?.[key + "_100g"];
    if (Number.isFinite(value)) nutrition[key] = value;
  }
  const image = clean(p.image_front_small_url);
  return {
    code,
    name: clean(p.product_name) || "Unnamed product",
    brand: clean(p.brands),
    image: image.startsWith("https://images.openfoodfacts.org/") ? image : "",
    ingredients:
      clean(p.ingredients_text_en) ||
      (p.lang === "en" ? clean(p.ingredients_text) : ""),
    nutrition,
    allergens: tags("allergens_tags"),
    allergen_advisory: clean(p.allergens_from_ingredients) || clean(p.traces),
    additives: tags("additives_tags"),
    categories: tags("categories_tags"),
    grade: /^[a-e]$/i.test(clean(p.nutriscore_grade || p.nutrition_grades))
      ? clean(p.nutriscore_grade || p.nutrition_grades).toLowerCase()
      : "",
    nutrition_score: Number.isFinite(p.nutriscore_data?.score)
      ? p.nutriscore_data.score
      : undefined,
    nova_group:
      Number.isInteger(Number(p.nova_group)) &&
      Number(p.nova_group) >= 1 &&
      Number(p.nova_group) <= 4
        ? Number(p.nova_group)
        : undefined,
    source: "Open Food Facts",
  };
}
