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
## Label checks and food safety limits

The ingredients score is a Qualen demonstration score. It is not an official health score and does not use amounts. Upstream Nutri-Score is displayed when Open Food Facts supplies one.

The result also shows measured sugars per 100 g against the FSSAI Advertising and Claims Regulations Schedule I condition for a “sugar free” claim on solid foods (not more than 0.5 g sugars per 100 g). This is a claim threshold, not a recommended daily intake or a boundary between safe and unsafe food. Missing sugar data is left unassessed.

Allergens and traces from Open Food Facts are shown as label information to verify against the physical package. They are not used to establish an individual's allergy safety. Additive safety limits depend on the substance, food category and intake. Barcode results do not provide additive concentration or whole-diet exposure, so Qualen does not claim that a particular additive exceeds a safe limit.

References: [FSSAI Advertising and Claims Regulations](https://www.fssai.gov.in/upload/uploadfiles/files/Compendium_Advertising_Claims_Regulations_04_03_2021.pdf); [FSSAI Labelling and Display Regulations](https://www.fssai.gov.in/docs/food-law/regulations/Comp_Labelling%20Display_Version%20VIII_09_09_2025.pdf); [WHO Five Keys to Safer Food](https://www.who.int/activities/promoting-safe-food-handling/five-key-to-safer-food/); [EFSA acceptable daily intake](https://www.efsa.europa.eu/en/glossary/acceptable-daily-intake).
# Label checks and food safety limits

The ingredients score is a Qualen demonstration score. It is not an official health score and does not use amounts. Upstream Nutri-Score is displayed when Open Food Facts supplies one.

The result also shows measured sugars per 100 g against the FSSAI Advertising and Claims Regulations Schedule I condition for a “sugar free” claim on solid foods (not more than 0.5 g sugars per 100 g). This is a claim threshold, not a recommended daily intake or a boundary between safe and unsafe food. Missing sugar data is left unassessed.

Allergens and traces from Open Food Facts are shown as label information to verify against the physical package. They are not used to establish an individual's allergy safety. Additive safety limits depend on the substance, food category and intake. Barcode results do not provide additive concentration or whole-diet exposure, so Qualen does not claim that a particular additive exceeds a safe limit.

References: [FSSAI Advertising and Claims Regulations](https://www.fssai.gov.in/upload/uploadfiles/files/Compendium_Advertising_Claims_Regulations_04_03_2021.pdf); [FSSAI Labelling and Display Regulations](https://www.fssai.gov.in/docs/food-law/regulations/Comp_Labelling%20Display_Version%20VIII_09_09_2025.pdf); [WHO Five Keys to Safer Food](https://www.who.int/activities/promoting-safe-food-handling/five-key-to-safer-food/); [EFSA acceptable daily intake](https://www.efsa.europa.eu/en/glossary/acceptable-daily-intake).

