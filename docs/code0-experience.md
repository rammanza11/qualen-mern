# Code0 activity log

One review in the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) covered three API test cases. Codex operated the extension, implemented the tests and ran the checks. Code0 received a description of the contracts and did not inspect the repository or edit files.

## Prompt

> Answer only from this prompt, no tools, files or edits. For Qualen Express POST /api/analyses and GET /api/history suggest three concrete Supertest checks: reject {sample:'orange'} outside Demo, map upstream 429, reject repeated page parameters. Explain expected status and side effects briefly.

## 1. Keep demo products out of persistent history

Code0 suggested checking that rejection happens before upstream access or persistence. The test starts the Express app in MongoDB mode with spies for lookup and insertion. Posting the orange sample returned 400 with the expected message. Neither spy ran.

## 2. Preserve upstream rate limits

Code0 recommended a simulated 429 and a sanitized response. The test passes a mock HTTP response containing internal details through the actual product lookup adapter. The API returned 429 with only the public retry message after one request and made no insertion. Forwarding Retry-After remains optional and unimplemented.

## 3. Reject ambiguous pagination

Code0 proposed verifying that repeated page values never reach storage. The test uses the actual Express query parser with two page values on the history endpoint. The response was 400 and the list spy recorded zero calls.

All three checks passed in [the API suite](../tests/api.test.js). They use injected dependencies so the failure cases are reproducible without changing live data. [The MongoDB test](../tests/mongo.test.js) checks persistence separately.
