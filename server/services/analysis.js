import { examples } from "./products.js";
import {
  assessLabelChecks,
  classify,
  describeAdditives,
} from "./classification.js";
export async function analyze({ code, sample }, lookup, store, owner) {
  const product = sample
    ? { ...examples[sample], sample, source: "Demo example" }
    : await lookup(code);
  return store.add(
    {
      ...product,
      ...classify(product.ingredients),
      labelChecks: assessLabelChecks(
        product.nutrition,
        product.allergens,
        product.allergen_advisory,
      ),
      additiveNotes: describeAdditives(product.additives, product.ingredients),
    },
    owner,
  );
}
