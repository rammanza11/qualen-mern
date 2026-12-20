# Checks

Run npm test for isolated Vitest, Supertest and jsdom checks. Run npm run lint and npm run build. Run npm run test:mongo separately on a machine that can download and execute mongod. It creates an isolated temporary database, reconnects, retrieves a snapshot and deletes the test row. It never uses the application URI.

## Manual checks

1. Start the demo and try Orange Fizz. Expect three scoring groups. Reload the result and inspect its ingredient entries.
2. Try an incorrect checksum such as 3017620422004. Verify that it creates no history.
3. Try 3017620422003 with internet access. Compare the displayed ingredients against the source record. Live data can change.
4. Search for Orange, filter by Skip It, cancel deletion, then confirm deletion of the test example.
5. Check phone and desktop widths, keyboard navigation and error messages.
6. In MongoDB mode use a fresh test database. Analyse a barcode, restart Express and reopen the result from history.
