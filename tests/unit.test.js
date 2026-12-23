import { it, expect } from "vitest";
import {
  assessLabelChecks,
  classify,
  describeAdditives,
} from "../server/services/classification.js";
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
it("checks sugar only against the FSSAI sugar-free claim threshold", () => {
  expect(assessLabelChecks({ sugars: 0.5 })[0].status).toBe(
    "at-or-below-claim-threshold",
  );
  expect(assessLabelChecks({ sugars: 7 })[0].status).toBe(
    "above-claim-threshold",
  );
  expect(assessLabelChecks({})[0].id).toBe("package-and-storage");
});
it("includes declared allergens and possible cross-contact", () => {
  expect(assessLabelChecks({}, ["milk"], "May contain peanuts")[0].value).toBe(
    "milk, peanuts",
  );
});
it("adds cautious, dose-aware notes for recognised additives only", () => {
  const notes = describeAdditives(["en:e211", "E 951"], "sucralose");
  expect(notes.map((note) => note.code)).toEqual(["E211", "E951", "E955"]);
  expect(notes.every((note) => /amount|dose|intake/i.test(note.message))).toBe(
    true,
  );
  expect(describeAdditives(["e999"])).toEqual([]);
});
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
it("uses the current nutrition_grades field and numeric Nutri-Score when supplied", async () => {
  const p = await lookup("8901262010016", async () =>
    Response.json({
      product: { nutrition_grades: "c", nutriscore_data: { score: 12 } },
    }),
  );
  expect(p.grade).toBe("c");
  expect(p.nutrition_score).toBe(12);
});
it("prefers explicit Nutri-Score grade and ignores invalid grades", async () => {
  const p = await lookup("x", async () =>
    Response.json({
      product: { nutriscore_grade: "b", nutrition_grades: "d" },
    }),
  );
  expect(p.grade).toBe("b");
});
it("normalizes valid Open Food Facts NOVA groups and rejects invalid values", async () => {
  const p = await lookup("x", async () =>
    Response.json({ product: { nova_group: "4" } }),
  );
  expect(p.nova_group).toBe(4);
  const unknown = await lookup("x", async () =>
    Response.json({ product: { nova_group: 5 } }),
  );
  expect(unknown.nova_group).toBeUndefined();
});
it("retries once on transient Open Food Facts failure", async () => {
  let calls = 0;
  const p = await lookup("x", async () => {
    calls++;
    if (calls === 1) throw new Error("network");
    return Response.json({ product: { product_name: "Oats" } });
  });
  expect(calls).toBe(2);
  expect(p.name).toBe("Oats");
});
