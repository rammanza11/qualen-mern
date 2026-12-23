import {
  assessLabelChecks,
  classify,
  describeAdditives,
} from "./classification.js";
export async function analyze({ code }, lookup, store, owner) {
  const product = await lookup(code);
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
