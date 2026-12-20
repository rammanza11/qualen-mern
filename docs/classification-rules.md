# Product classifications and label checks

## Nutri-Score and processing level

Qualen displays Nutri-Score and its numeric value when those fields are present in the Open Food Facts product record. It does not calculate a replacement Nutri-Score. If a valid grade is missing, the interface says **Not available**.

The processing level is the product record's NOVA group (1–4), when supplied by Open Food Facts. Qualen shows **Not available** when it is missing or outside that range. The value is attributed to Open Food Facts and is not inferred from the ingredients.

## Ingredient breakdown

The result page shows the available English ingredient list, the percentage of entries matched by Qualen's small English ingredient reference, and unmatched entries. Matching normalises case, E-number spacing, percentages and punctuation, then compares exact aliases. It is a limited label-reading aid; it does not evaluate amounts, nutritional balance, health effects or product safety.

The API currently retains legacy ingredient match and verdict fields for saved-record compatibility. Those fields are not the Nutri-Score and are not presented as the product's primary score in the interface. The reference is limited and not clinically or regulatorily validated.

## Label checks and precautions

- **Sugar claim comparison:** when sugars per 100 g are available, Qualen compares the value with the FSSAI threshold of 0.5 g/100 g for a “sugar free” claim on solid foods. This is a claim threshold, not a safe-intake limit. Missing sugar data is not assessed.
- **Allergens:** reported allergens are surfaced for the user to verify against the physical package. Barcode records can be incomplete or outdated and cannot establish individual allergy safety.
- **Additives:** selected recognised additives have brief context notes. A barcode record does not provide additive concentration or whole-diet exposure, so Qualen does not claim that a detected additive exceeds a safe limit.
- **Package and storage:** users are reminded to check the physical package, expiry date, seal and storage instructions. A barcode lookup cannot verify handling or contamination.

References: [FSSAI Advertising and Claims Regulations](https://www.fssai.gov.in/upload/uploadfiles/files/Compendium_Advertising_Claims_Regulations_04_03_2021.pdf), [FSSAI Labelling and Display Regulations](https://www.fssai.gov.in/docs/food-law/regulations/Comp_Labelling%20Display_Version%20VIII_09_09_2025.pdf), [WHO Five Keys to Safer Food](https://www.who.int/activities/promoting-safe-food-handling/five-key-to-safer-food/), and [EFSA acceptable daily intake](https://www.efsa.europa.eu/en/glossary/acceptable-daily-intake).