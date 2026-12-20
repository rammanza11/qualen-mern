# Architecture

One npm lockfile covers both halves. The Vite root is client. Express serves the generated dist folder on loopback.

- client/src/main.jsx defines navigation. pages render analyses and history. components share badges, states and rows. api wraps Axios and cancels stale reads.
- server/index.js selects storage before listening. app.js composes Express and accepts a lookup function and store for testing.
- routes bind middleware and controllers. Middleware checks IDs, filters and input. Controllers choose response codes.
- services/products.js requests selected fields, limits lookup time to eight seconds and normalises labels. services/analysis.js combines the product and classification before writing once.
- rules contains the versioned vocabulary shared with the methodology page. services/classification.js is a pure function.
- config/database.js uses models/Analysis.js for MongoDB. store.js implements temporary demo history.
- tests separates pure logic, API, React and MongoDB checks.

An incomplete ingredient list can still be stored with an insufficient-data verdict. Failed lookups create no record. Each successful repeat lookup creates a fresh snapshot.
