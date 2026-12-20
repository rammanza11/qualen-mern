import { it, expect } from "vitest";
import { classify } from "../server/services/classification.js";
import { lookup } from "../server/services/products.js";
import { validateBarcode } from "../server/analysis.js";
it.each([
  ["oats", "Eat It"],
  ["Sugar, sucrose, SUGAR", "Decent Blend"],
  ["sugar, E-211", "Worth Avoiding"],
  ["e 202,E955,E110", "Skip It"],
  ["", "Insufficient Data"],
  ["sugar free, ice", "Insufficient Data"],
  ["water, mystery", "Eat It"],
  ["water, mystery, thing", "Insufficient Data"],
])("%s → %s", (s, v) => expect(classify(s).verdict).toBe(v));
it("keeps unknown entries and suppresses duplicate group scores", () => {
  const x = classify("  SUGAR 10%, sucrose, sugar-free, sugar");
  expect(x.unknown).toEqual(["sugar free"]);
  expect(x.score).toBe(1);
  expect(x).toEqual(classify("  SUGAR 10%, sucrose, sugar-free, sugar"));
});
it("accepts leading zeroes", () => validateBarcode("0036000291452"));
it.each([404, 429, 502])("handles upstream %s", async (status) => {
  await expect(lookup("x", async () => ({ status }))).rejects.toMatchObject({
    status,
  });
});
it("keeps zero nutrients and ignores non-English text", async () => {
  const p = await lookup("x", async () =>
    Response.json({
      product: {
        lang: "fr",
        ingredients_text: "sucre",
        nutriments: { fat_100g: 0 },
      },
    }),
  );
  expect(p.ingredients).toBe("");
  expect(p.nutrition).toEqual({ fat: 0 });
});
