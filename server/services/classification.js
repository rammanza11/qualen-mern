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
