# Verification guide

Run the automated checks from the repository root:

```sh
npm test
npm run lint
npm run build
```

`npm run test:mongo` runs the isolated MongoDB persistence check. It starts its own temporary MongoDB instance; it does not use the application's `MONGODB_URI`. The first run may need to download the MongoDB test binary.

## Manual workflow

1. Configure MongoDB and `SESSION_SECRET`, start the application, and register a test account.
2. Analyse a valid product barcode such as `8901262010016`. Confirm the result shows Nutri-Score when the product record supplies one, otherwise **Not available**. Check the displayed NOVA processing level, ingredients, nutrition and precautions.
3. Try an invalid-checksum barcode such as `3017620422004`. Confirm the API rejects it and no history record is created.
4. Analyse another product. In **History**, search by name or barcode, filter by Nutri-Score, select two results and compare them.
5. Reopen a saved result, delete a test record and confirm the history updates.
6. Sign out and verify protected history and analysis routes require authentication. Sign in as a second test account and confirm histories remain isolated.
7. Check the main screens at phone and desktop widths, including keyboard navigation and visible error states.

Open Food Facts data can change and may be incomplete. Use disposable test accounts and a separate test database for manual checks.