import { version, rules, verdicts } from "../rules/ingredients.js";
export function classify(ingredients = "") {
  const terms = [
    ...new Set(
      (ingredients || "")
        .toLowerCase()
        .replace(/\be[ -]?(\d{3})\b/g, "e$1")
        .split(/[,;()[\]\n]/)
        .map((s) =>
          s
            .replace(/\d+(?:\.\d+)?\s*%/g, "")
            .replace(/[_*-]/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .replace(/\.$/, "")
            .replace(
              /^(ingredients?|emulsifiers?|preservatives?|colou?rs?|sweeteners?)\s*:\s*/,
              "",
            ),
        )
        .filter(Boolean),
    ),
  ];
  const matches = [],
    unknown = [];
  for (const term of terms) {
    const rule = rules.find((r) => r.aliases.includes(term));
    if (!rule) {
      unknown.push(term);
      continue;
    }
    const { id, group, weight } = rule;
    const existing = matches.find((x) => x.id === id);
    if (existing) existing.terms.push(term);
    else matches.push({ id, group, weight, terms: [term] });
  }
  const score = matches.reduce((sum, m) => sum + m.weight, 0);
  const coverage = terms.length
    ? (terms.length - unknown.length) / terms.length
    : 0;
  const verdict = coverage < 0.5 ? verdicts[4] : verdicts[Math.min(score, 3)];
  const explanation =
    coverage < 0.5
      ? "Fewer than half of the English label entries were recognised, or no English list was available."
      : score +
        " of 4 tracked groups matched. Each group counts once, regardless of quantity.";
  return {
    version,
    terms,
    matches,
    unknown,
    score,
    coverage,
    verdict,
    explanation,
  };
}

// FSSAI claim thresholds are shown as label checks, not as safe intake limits.
export function assessLabelChecks(nutrition = {}, allergens = [], advice = "") {
  const checks = [];
  const sugar = nutrition.sugars;
  if (Number.isFinite(sugar)) {
    checks.push({
      id: "sugars-per-100g",
      label: "Sugars per 100 g",
      value: sugar,
      unit: "g",
      status:
        sugar > 0.5 ? "above-claim-threshold" : "at-or-below-claim-threshold",
      message:
        sugar > 0.5
          ? "Above the FSSAI threshold for a ‘sugar free’ claim on solid foods. This is a claim threshold, not a safe-intake limit."
          : "At or below the FSSAI threshold for a ‘sugar free’ claim on solid foods. This does not establish that the product is safe for every person.",
      source: "FSSAI Advertising and Claims Regulations, Schedule I",
    });
  }
  const text = String(advice || "").toLowerCase();
  const allergensFromAdvice = [
    "milk",
    "eggs",
    "fish",
    "crustaceans",
    "tree nuts",
    "peanuts",
    "wheat",
    "soy",
    "sesame",
  ].filter((name) => text.includes(name));
  const declared = [...new Set([...(allergens || []), ...allergensFromAdvice])];
  if (declared.length)
    checks.push({
      id: "declared-allergens",
      label: "Declared allergens",
      value: declared.join(", "),
      status: "review-label",
      message:
        "Review the package allergen statement. Product database labels can be incomplete or out of date.",
      source: "FSSAI Labelling and Display Regulations",
    });
  checks.push({
    id: "package-and-storage",
    label: "Package and storage",
    status: "review-label",
    message:
      "Check the physical package, expiry date, seal and storage instructions. A barcode lookup cannot verify handling or contamination.",
    source: "WHO Five Keys to Safer Food",
  });
  return checks;
}

const additiveNotes = {
  "e 102":
    "Tartrazine (Yellow 5) has occasional reports of intolerance reactions in some people. Evidence does not show that a label match predicts a reaction. A label match does not show dose.",
  "e 110":
    "Sunset Yellow (Yellow 6) has an established acceptable daily intake in some jurisdictions. This record does not show the amount, total intake or whether local conditions of use are met.",
  "e 129":
    "Allura Red (Red 40) is a permitted colour additive in some jurisdictions. This lookup cannot assess amount, individual sensitivity or local authorisation.",
  "e 211":
    "Sodium benzoate is a permitted preservative in some foods and jurisdictions. This lookup cannot assess its amount, the food-category limit or total exposure.",
  "e 202":
    "Potassium sorbate is a permitted preservative in some foods and jurisdictions. This lookup cannot assess its amount, the food-category limit or total exposure.",
  "e 950":
    "Acesulfame K is an intense sweetener with an acceptable daily intake set by some regulators. The label does not reveal the amount or a person's total daily intake.",
  "e 951":
    "Aspartame contains phenylalanine. People with phenylketonuria need to follow their clinician's dietary guidance. The label does not reveal dose or total intake.",
  "e 955":
    "Sucralose is an authorised sweetener in some jurisdictions. This label lookup cannot assess amount, individual context or total exposure.",
};

export function describeAdditives(additives = [], ingredients = "") {
  const terms = [...additives, ...String(ingredients).split(/[,;()\n]/)].map(
    (x) => String(x).toLowerCase().trim(),
  );
  const found = new Map();
  for (const term of terms) {
    for (const [code, message] of Object.entries(additiveNotes)) {
      const name =
        code === "e 102"
          ? "tartrazine"
          : code === "e 110"
            ? "sunset yellow"
            : code === "e 129"
              ? "allura red"
              : code === "e 211"
                ? "sodium benzoate"
                : code === "e 202"
                  ? "potassium sorbate"
                  : code === "e 950"
                    ? "acesulfame"
                    : code === "e 951"
                      ? "aspartame"
                      : "sucralose";
      if (
        term.includes(code) ||
        term.includes(code.replace(" ", "")) ||
        term.includes(name)
      )
        found.set(code.toUpperCase().replace(" ", ""), message);
    }
  }
  return [...found].map(([code, message]) => ({ code, message }));
}
