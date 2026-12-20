# Qualen

Qualen helps a shopper inspect a packaged food label by barcode. This rebuild of the Qualen concept pairs React, Vite and Tailwind with Express and Mongoose. It retrieves Open Food Facts records, explains which English label entries matched a small rule set and stores each result as a snapshot.

![Qualen barcode entry and workflow](docs/home.png)

## How it works

1. Enter a barcode and select **Analyse**. Express checks the GTIN checksum before requesting the product.
2. Review the matched ingredient groups and unmatched entries. A missing label can produce an **Insufficient Data** result.
3. Use **History** to search by name or barcode, filter by verdict, reopen a saved result or delete it.
4. Select two entries in **History** and choose **Compare** to review matched groups, reported allergens and nutrition side by side. Selections persist across searches and pages while History is open. A dash represents missing data.

React Router handles navigation. Axios calls the Express API running on Node.js. The API retrieves product data, applies the classification rules and saves the result in MongoDB through Mongoose. Vite builds the React and Tailwind frontend, which Express serves on the same port.

## Install

Use Node.js 22.13 or newer. From the repository root run `npm ci`.

## Run with MongoDB

1. Start a local MongoDB server or configure an Atlas database user and allow access from your development machine.
2. Copy `.env.example` to `.env` with `Copy-Item .env.example .env` in PowerShell or `cp .env.example .env` on macOS/Linux.
3. Set `MONGODB_URI` with the database name and set `OFF_USER_AGENT` with a project contact. Keep credentials out of Git and the frontend.
4. Run `npm run build` followed by `npm start`. Check [health](http://127.0.0.1:3000/api/health) for a connected database and open [Qualen](http://127.0.0.1:3000). Try barcode `3017620422003`.

For UI changes run `npm run dev` in a second terminal. Vite proxies /api to port 3000. For a different backend origin set VITE_API_URL in client/.env and CLIENT_ORIGIN in the server environment.

## Optional offline demo

Stop the main server first. After installation, run

```sh
npm run demo
```

Open [Qualen](http://127.0.0.1:3000). Choose Orange Fizz to see the breakdown without network access. Try 3017620422003 to request live data. Only the last 50 records are kept in demo mode. Restarting clears them.

## Verification and limitations

Run `npm test` for unit, API and React tests and `npm run lint` for ESLint. Run `npm run test:mongo` separately for an isolated write, reconnect, read and delete test. Its first run can download roughly 600 MB.

History is shared and has no authentication. Keep the service local. Live lookups depend on Open Food Facts availability and label quality. The rules cover a limited set of English ingredient names.

This is a local assessment app. Anyone with access to the server can view and delete shared history. Keep it local until user isolation, permissions and traffic limits are implemented.

## REST API

| Request                  | Behaviour                                                                   |
| ------------------------ | --------------------------------------------------------------------------- |
| GET /api/health          | Storage mode and connectivity                                               |
| POST /api/analyses       | Send JSON `{"barcode":"3017620422003"}` to save and return a snapshot (201) |
| GET /api/analyses        | Latest first. Optional q, verdict, page and limit (1–50)                    |
| GET /api/analyses/:id    | Stored result with original rules and matches                               |
| DELETE /api/analyses/:id | Remove a record (204)                                                       |

Use a string with 8, 12, 13 or 14 digits and a valid GTIN checksum. Errors contain an error message. Invalid input returns 400, missing records 404, upstream throttling 429, lookup failures 502 or 504 and storage failures 503.

## Project guide

- [Architecture](docs/architecture.md) covers the folder layout and request flow.
- [Classification](docs/classification-rules.md) explains the four verdicts and coverage threshold.
- [Testing](docs/testing.md) includes checks to run before submission.
- Future work includes multilingual parsing, user-specific history and camera input.

## AI development experience

Codex assisted with implementation and used the Code0 VS Code extension for one review covering three API testing tasks. Code0 suggested checking side effects alongside HTTP status codes. All three checks passed in [tests/api.test.js](tests/api.test.js).

| Task | Independent check |
| --- | --- |
| Block demo samples in MongoDB mode | A rejected sample triggered neither lookup nor insertion. |
| Handle upstream rate limits | A simulated 429 returned a safe retry message and created no record. |
| Validate history pagination | Duplicate page values returned 400 before any database query. |

The [Code0 activity log](docs/code0-experience.md) records the prompt, suggestions, verification and outcomes.

Product data © [Open Food Facts contributors](https://world.openfoodfacts.org/data) under ODbL. Product images are served by Open Food Facts. Check its terms before redistributing data or images. The score is an illustrative group count and cannot establish food safety, dietary suitability or nutritional quality.
