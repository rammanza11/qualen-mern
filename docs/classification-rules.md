# Demonstration rules v1.0

The source of all weights and thresholds is this project's design. They have no regulatory jurisdiction or clinical validation. The complete alias list is in server/rules/ingredients.js and displayed on the Methodology page.

The matcher normalises English case, E-number separators, percentages, punctuation and selected category prefixes. It splits at commas, semicolons, brackets and newlines, then uses exact alias equality. The first matching rule wins. Repeated names and multiple aliases in one group cannot increase the group score.

| ID  | Label group              | Points |
| --- | ------------------------ | ------ |
| S1  | Sugar or syrup           | 1      |
| S2  | Sweeteners               | 1      |
| P1  | Preservatives            | 1      |
| C1  | Colours                  | 1      |
| B1  | Other recognised entries | 0      |

Coverage is the fraction of unique normalised entries recognised. An empty list or coverage below half yields Insufficient Data. Otherwise 0 gives Eat It, 1 Decent Blend, 2 Worth Avoiding, and 3 or 4 Skip It.

For example, sugar, sucrose and E211 count as two groups. Unrecognised names remain visible. Splitting compound ingredients can miscount entries. Ingredient amounts, allergens and nutritional values have no effect on scoring. A low count does not establish safety. Check the original packaging.
