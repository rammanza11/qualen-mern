import { examples } from "./products.js";
import { classify } from "./classification.js";
export async function analyze({ code, sample }, lookup, store) {
  const product = sample
    ? { ...examples[sample], sample, source: "Demo example" }
    : await lookup(code);
  return store.add({ ...product, ...classify(product.ingredients) });
}
