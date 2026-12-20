# Qualen — Product Safety Analytics & Classification Engine

**Making complex food labels easier to understand.**

Qualen is a full-stack MERN application that helps users explore packaged food products, understand label information and compare their choices. A barcode lookup brings together ingredients, nutrition, reported allergens, additive cautions and available Nutri-Score and NOVA classifications in one compact interface.

The project combines a React frontend, Express APIs and persistent MongoDB storage with account access, input validation and automated workflow checks. Users can revisit saved analyses and compare products side by side.

[View the public repository](https://github.com/rammanza11/qualen-mern)

## Screenshots

The screenshots below show the implemented account, product analysis and history workflows.

| Home and barcode lookup | Product analysis |
| --- | --- |
 | ![Product result with Nutri-Score, label precautions, ingredients and nutrition](docs/screenshots/product-analysis.png) | ![Qualen home screen with barcode lookup and recent analyses](docs/screenshots/home.png) |

| Account sign-in | Searchable analysis history with Nutri-Score filters and comparison selection |
| --- | --- |
| ![Qualen account sign-in screen](docs/screenshots/sign-in.png) | ![Qualen history screen with Nutri-Score filters and comparison controls](docs/screenshots/history.png) |

## The problem we are solving

Food labels can be difficult to understand. Long ingredient lists, unfamiliar additive codes and dense nutrition tables make it hard to compare products while shopping.

Qualen brings this information together in a compact view with plain-language explanations. It helps people understand what a product contains and make better-informed choices that support their healthy-eating goals. Saved history and side-by-side comparison make it easier to compare products without memorising several labels.

The application depends on available product information. It does not provide personalised medical advice or certify that a product is safe for a particular person.

## Features and functionality

- Register, sign in and sign out with account-specific analysis history.
- Look up products by barcode with format and checksum validation.
- View Nutri-Score and its numeric value when provided by Open Food Facts.
- View NOVA processing levels from 1 to 4, with a description.
- Show **Not available** when a product has no valid score or processing level.
- Read ingredients, nutrition, reported allergens and selected additive cautions.
- Search history, filter by Nutri-Score, compare two results and delete saved analyses.

## Technologies used

| Layer | Technologies |
| --- | --- |
| Frontend | React, React Router, Axios, Tailwind CSS, Lucide icons |
| Backend | Node.js, Express.js |
| Database | MongoDB / MongoDB Atlas, Mongoose |
| Accounts | bcryptjs, signed sessions in HTTP-only cookies |
| Development | Vite, npm, ESLint, Prettier |
| Testing | Vitest, React Testing Library, Supertest, mongodb-memory-server |
| Product data | Open Food Facts API |

## Application architecture

React calls the Express API, which validates requests, identifies the account, retrieves product information and saves analyses in MongoDB. Each saved analysis is a snapshot. Express serves the built frontend.

| Folder | Responsibility |
| --- | --- |
| client/src/pages | Account, barcode entry, results and history |
| client/src/components | Shared interface, comparison and label checks |
| client/src/api | API client and request state |
| server/routes | Authentication and analysis endpoints |
| server/controllers | Request handling |
| server/middleware | Validation, authentication and errors |
| server/services | Product lookup and label processing |
| server/models | Database schemas |
| server/config | Database connection and storage operations |
| tests | Unit, API, UI and MongoDB checks |

## How it works

1. Enter a barcode and select **Analyse**. Express checks the GTIN checksum before requesting the product.
2. Review Nutri-Score, NOVA processing level, ingredients and precautions. Missing classifications show **Not available**.
3. Use **History** to search by name or barcode, filter by Nutri-Score, reopen a saved result or delete it.
4. Select two entries in **History** and choose **Compare** to review matched groups, reported allergens and nutrition side by side. Selections persist across searches and pages while History is open. A dash represents missing data.
5. Review **Label checks and precautions** on a result. Qualen displays per-100 g sugars against FSSAI’s 0.5 g/100 g solid-food sugar-free claim threshold as a label comparison, not as a daily safe limit. Selected additive notes describe known cautions and their evidence limits. Product records do not provide additive dose or a person's total exposure, so the app does not infer additive safety limits.

Nutri-Score and NOVA come from the retrieved product record. Qualen adds label explanations and selected additive notes, and preserves the result as a dated snapshot. Missing information remains visible so users can distinguish unavailable data from a reported value.

## Engineering decisions

- **Separate responsibilities** — routes, validation, controllers, services and database models are organised into distinct modules.
- **Preserve snapshots** — saved results retain the information available at lookup time.
- **Validate before lookup** — invalid barcodes are rejected before requesting external product data.
- **Make failures understandable** — the API handles missing products, rate limits, lookup timeouts and database failures.
- **Explain the source** — displayed classifications are attributed to Open Food Facts, with references for label precautions.

## Install

Use Node.js 22.13 or newer. From the repository root run `npm ci`.

## Run with MongoDB

1. Start a local MongoDB server or configure an Atlas database user and allow access from your development machine.
2. Copy `.env.example` to `.env` with `Copy-Item .env.example .env` in PowerShell or `cp .env.example .env` on macOS/Linux.
3. Set `MONGODB_URI` with the database name and set `OFF_USER_AGENT` with a project contact. Keep credentials out of Git and the frontend.
4. Set `SESSION_SECRET` to a long random value. The application refuses to start in production without it.
5. Run `npm run build` followed by `npm start`. Register an account, then try barcode `3017620422003`. Check [health](http://127.0.0.1:3000/api/health) for database connectivity.

For UI changes run `npm run dev` in a second terminal. Vite proxies /api to port 3000. For a different backend origin set VITE_API_URL in client/.env and CLIENT_ORIGIN in the server environment.

## Verification and limitations

Run `npm test` for unit, API and React tests and `npm run lint` for ESLint. Run `npm run test:mongo` separately for an isolated write, reconnect, read and delete test. Its first run can download roughly 600 MB.

Each account has its own history. Sessions expire after seven days. Password reset and account recovery are not implemented. Live lookups depend on Open Food Facts availability and label quality. The rules cover a limited set of English ingredient names. Keep HTTPS enabled in production so the session cookie remains protected in transit.

## REST API

| Request                  | Behaviour                                                                   |
| ------------------------ | --------------------------------------------------------------------------- |
| GET /api/health          | Storage mode and connectivity                                               |
| POST /api/analyses       | Send JSON `{"barcode":"3017620422003"}` to save and return a snapshot (201) |
| GET /api/analyses        | Latest first. Optional q, grade, page and limit (1–50)                    |
| GET /api/analyses/:id    | Stored result with original rules and matches                               |
| DELETE /api/analyses/:id | Remove a record (204)                                                       |

Use a string with 8, 12, 13 or 14 digits and a valid GTIN checksum. Errors contain an error message. Invalid input returns 400, missing records 404, upstream throttling 429, lookup failures 502 or 504 and storage failures 503.


### Open Food Facts API Format & Structure:

"https: //world.openfoodfacts.org/api/v2/product/" 8901262010016(Product Barcode Number) ".json"

## Project guide

- [Architecture](docs/architecture.md) covers the folder layout and request flow.
- [Classification and label checks](docs/classification-rules.md) explain score sources, missing-data behaviour and precaution limits.
- [Verification](docs/testing.md) lists automated commands and a manual account-to-history workflow.


## AI development experience

I used the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) during project understanding, UI work, Open Food Facts integration and API testing. Its suggestions helped me trace the relevant files and catch missing-data and per-product data-flow cases. I reviewed the code changes and checked the results in the application and existing API tests.

| Development activity | How Code0 helped | What I independently checked and the outcome |
| --- | --- | --- |
| Find the NOVA processing-level display | Helped locate where the product result reads and renders the NOVA value. | I checked the result component's `nova_group` branch and fallback. A supplied group renders its NOVA label; a missing group renders **Not available**. |
| Update **Label checks and precautions** | Helped refine the component that presents the sugar comparison, allergens, additive notes and package/storage reminders. | I reviewed `LabelChecks.jsx` and checked the product result with supplied and missing label data. The component displays the current product's checks and explains when data is unavailable. |
| Integrate Open Food Facts product data | Helped review the API response fields and their mapping into Qualen's product record. | I checked `products.js` for the requested Nutri-Score, NOVA, nutrition, ingredient, allergen and additive fields, and reviewed how valid values are normalised before analysis. |
| Fix repeated sugar values between products | Helped trace the sugar value from the Open Food Facts response through the saved analysis to the label-check component. | I checked that each analysis builds its sugar check from that product's own `nutrition.sugars`, stores the result in its snapshot, and passes that snapshot to `LabelChecks`. The displayed value now follows the scanned product. |
| Test API failure and validation paths | Suggested checking side effects alongside status codes for rejected demo samples, upstream rate limits and duplicate pagination parameters. | The Supertest cases in [tests/api.test.js](tests/api.test.js) check 400/429 responses and verify that rejected requests do not call lookup, insert an analysis or query history. All three checks passed. |

Code0 helped me find relevant code paths, structure edge-case checks and focus on how each result behaves, while I reviewed and verified the implementation myself. The [Code0 activity log](docs/code0-experience.md) records the tasks and checks in more detail.
Product data © [Open Food Facts contributors](https://world.openfoodfacts.org/data) under ODbL. Product images are served by Open Food Facts. Check its terms before redistributing data or images. Nutri-Score and NOVA are supplied by Open Food Facts. Product information cannot establish individual dietary suitability or food safety.

## Future improvements

These are planned ideas and are not implemented.

1. **Camera barcode scanning** — capture a barcode directly with a phone or webcam.
2. **A scoring algorithm for products without a score** — develop and validate a transparent method with documented inputs, sources and limitations.
3. **Alternative product suggestions** — suggest comparable products with more suitable nutrition profiles and explain the differences.
4. **Add missing products through the application** — let users submit labels and nutrition information, with validation and review before publication.
5. **Personalised analysis** — tailor explanations to voluntarily supplied health profiles and preferences, with consent, privacy controls and appropriate clinical guidance.

## Demonstration workflow

1. Register and sign in.
2. Analyse a barcode such as 8901262010016.
3. Review Nutri-Score, processing level, label precautions and nutrient values.
4. Analyse a second product, open **History**, select both entries and choose **Compare**.
5. Reopen a result and delete an entry using its confirmation dialog.

[Public GitHub repository](https://github.com/rammanza11/qualen-mern)

