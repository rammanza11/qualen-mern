export const version = "1.0";
export const rules = [
  [
    "S1",
    "Sugar or syrup",
    "sugar|cane sugar|brown sugar|sucrose|dextrose|glucose syrup|corn syrup|high fructose corn syrup",
  ],
  ["S2", "Sweeteners", "aspartame|sucralose|acesulfame k|e950|e951|e955"],
  ["P1", "Preservatives", "sodium benzoate|potassium sorbate|e211|e202"],
  [
    "C1",
    "Colours",
    "tartrazine|allura red|allura red ac|sunset yellow|sunset yellow fcf|e102|e110|e129",
  ],
  [
    "B1",
    "Other recognised ingredients",
    "whole grain oats|oats|rolled oats|whole wheat|cocoa powder|sunflower oil|salt|water|carbonated water|orange juice|citric acid|milk|skimmed milk|rice|wheat flour|wheat|peanuts|hazelnuts|palm oil|cocoa|vanillin|soy lecithin|lecithins|barley|skimmed milk powder|low fat cocoa|soya|almonds|corn|olive oil|natural flavouring|yeast",
  ],
].map(([id, group, names]) => ({
  id,
  group,
  aliases: names.split("|"),
  weight: id === "B1" ? 0 : 1,
}));
export const verdicts = [
  "Eat It",
  "Decent Blend",
  "Worth Avoiding",
  "Skip It",
  "Insufficient Data",
];
