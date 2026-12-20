# Application architecture

Qualen is a React, Express, Node.js and MongoDB application. The React client calls the Express API. Express validates each request, authenticates the account, retrieves product data when needed, and stores an analysis snapshot in MongoDB.

## Request flow

1. `client/src/main.jsx` checks the signed-in account and routes users to barcode analysis, history or a saved result.
2. `client/src/api` sends requests to `/api` and exposes loading, error and retry state to the pages.
3. `server/app.js` composes security, JSON parsing, authentication and API routes. `server/index.js` connects the MongoDB store before listening.
4. Authentication routes register and sign in users, issue HTTP-only session cookies, and revoke sessions on sign out. Analysis routes require a signed-in account.
5. Validation middleware checks barcode format and checksum, query filters and record IDs before controllers run.
6. `server/services/products.js` requests selected fields from Open Food Facts, times out after eight seconds, and normalises nutrition, ingredients, allergens, additives, Nutri-Score and NOVA data.
7. `server/services/analysis.js` adds label checks and ingredient-reference matches, then saves a dated snapshot through the store.
8. MongoDB models store accounts, sessions and analyses. Each account can read or delete only its own analyses.

## Main areas

| Path | Responsibility |
| --- | --- |
| `client/src/pages` | Account, barcode entry, result and history screens |
| `client/src/components` | Shared interface, result label checks and comparison |
| `server/routes` | Authentication and analysis endpoints |
| `server/middleware` | Authentication, validation and error handling |
| `server/services` | Open Food Facts lookup and result preparation |
| `server/models` | MongoDB account and analysis schemas |
| `server/config/database.js` | MongoDB connection and account-scoped data operations |
| `server/store.js` | In-memory store used by isolated API tests and optional demo startup |
| `tests` | Unit, API, React and isolated MongoDB tests |

Each successful lookup stores a snapshot of the data returned at that time. Failed product lookups do not create an analysis. Live product information can change after a snapshot is saved.