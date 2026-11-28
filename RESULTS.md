# Test Results: Thirupu koodai

## 1. Environment
- **Date:** 2026-11-28
- **OS:** Microsoft Windows 11 Home Single Language (10.0.26300 N/A Build 26300)
- **Node.js:** v24.16.0
- **npm:** 11.13.0
- **Playwright:** Version 1.65.1 (`@playwright/test` ^1.50.0)
- **Browser:** Chromium 159.0.8154.6 (Playwright chromium v1255)

---

## 2. Automated Test Suite Results (`npx playwright test`)

The full Playwright test suite (6 tests) was executed **3 consecutive times** to check for flakiness. All 3 runs passed 6/6 with **0 failures** and **0 flaky tests**.

| Test Case | Description | Run 1 | Run 2 | Run 3 | Status |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **TC-01** | Successful checkout displays confirmation with name, total, and order reference | Pass (2.6s) | Pass (4.6s) | Pass (1.3s) | **PASS** |
| **TC-02** | Missing or whitespace-only name blocks checkout and preserves cart | Pass (3.0s) | Pass (3.1s) | Pass (1.4s) | **PASS** |
| **TC-03** | Quantity changes update exact line totals and order total | Pass (2.7s) | Pass (4.5s) | Pass (1.2s) | **PASS** |
| **TC-04** | Rapid double-click on Place Order produces only one confirmation and reference | Pass (2.6s) | Pass (4.5s) | Pass (1.0s) | **PASS** |
| **TC-05** | Empty cart blocks checkout and preserves entered name | Pass (717ms) | Pass (669ms) | Pass (945ms) | **PASS** |
| **TC-06** | Invalid quantities are rejected and setting quantity to 0 removes item | Pass (1.4s) | Pass (1.1s) | Pass (2.6s) | **PASS** |

### Raw Output from `npx playwright test` (3 Runs)

```text
=== RUN 1 ===

Running 6 tests using 4 workers

  ok 1 [chromium] › tests\checkout.spec.js:9:3 › Thirupu koodai › 1. Successful checkout displays confirmation with name, total, and order reference (2.6s)
  ok 3 [chromium] › tests\checkout.spec.js:68:3 › Thirupu koodai › 4. Rapid double-click on Place Order produces only one confirmation and reference (2.6s)
  ok 4 [chromium] › tests\checkout.spec.js:50:3 › Thirupu koodai › 3. Quantity changes update exact line totals and order total (2.7s)
  ok 2 [chromium] › tests\checkout.spec.js:25:3 › Thirupu koodai › 2. Missing or whitespace-only name blocks checkout and preserves cart (3.0s)
  ok 5 [chromium] › tests\checkout.spec.js:84:3 › Thirupu koodai › 5. Empty cart blocks checkout and preserves entered name (717ms)
  ok 6 [chromium] › tests\checkout.spec.js:95:3 › Thirupu koodai › 6. Invalid quantities are rejected and setting quantity to 0 removes item (1.4s)

  6 passed (11.1s)
=== RUN 2 ===

Running 6 tests using 4 workers

  ok 1 [chromium] › tests\checkout.spec.js:50:3 › Thirupu koodai › 3. Quantity changes update exact line totals and order total (4.5s)
  ok 3 [chromium] › tests\checkout.spec.js:68:3 › Thirupu koodai › 4. Rapid double-click on Place Order produces only one confirmation and reference (4.5s)
  ok 2 [chromium] › tests\checkout.spec.js:9:3 › Thirupu koodai › 1. Successful checkout displays confirmation with name, total, and order reference (4.6s)
  ok 4 [chromium] › tests\checkout.spec.js:25:3 › Thirupu koodai › 2. Missing or whitespace-only name blocks checkout and preserves cart (3.1s)
  ok 5 [chromium] › tests\checkout.spec.js:84:3 › Thirupu koodai › 5. Empty cart blocks checkout and preserves entered name (669ms)
  ok 6 [chromium] › tests\checkout.spec.js:95:3 › Thirupu koodai › 6. Invalid quantities are rejected and setting quantity to 0 removes item (1.1s)

  6 passed (8.6s)
=== RUN 3 ===

Running 6 tests using 4 workers

  ok 2 [chromium] › tests\checkout.spec.js:50:3 › Thirupu koodai › 3. Quantity changes update exact line totals and order total (1.2s)
  ok 3 [chromium] › tests\checkout.spec.js:68:3 › Thirupu koodai › 4. Rapid double-click on Place Order produces only one confirmation and reference (1.0s)
  ok 1 [chromium] › tests\checkout.spec.js:9:3 › Thirupu koodai › 1. Successful checkout displays confirmation with name, total, and order reference (1.3s)
  ok 4 [chromium] › tests\checkout.spec.js:25:3 › Thirupu koodai › 2. Missing or whitespace-only name blocks checkout and preserves cart (1.4s)
  ok 5 [chromium] › tests\checkout.spec.js:84:3 › Thirupu koodai › 5. Empty cart blocks checkout and preserves entered name (945ms)
  ok 6 [chromium] › tests\checkout.spec.js:95:3 › Thirupu koodai › 6. Invalid quantities are rejected and setting quantity to 0 removes item (2.6s)

  6 passed (6.3s)
```

HTML report generated at: `evidence/playwright-report/index.html`

---

## 3. Manual Test Outcomes

Executed in a real Chromium browser via Playwright against `http-server` with screenshots and traces saved to `/evidence`:

| ID | Scenario | Observed Outcome | Status | Evidence |
| :--- | :--- | :--- | :---: | :--- |
| **MT-A** | Empty cart + click Place Order | `cart-error` visible (`"Your cart is empty. Add at least one item."`), `confirmation-panel` hidden (`false`), entered name `"Manual Tester A"` preserved. | **PASS** | [manual-test-a-empty-cart.png](evidence/manual-test-a-empty-cart.png), [manual-test-a-trace.zip](evidence/manual-test-a-trace.zip) |
| **MT-B** | Rapid double-click on Place Order with valid cart + name | `confirmation-panel` count = `1` (visible), name = `"Manual Tester B"`, total = `"₹19.75"`, reference = `"ORD-5CQXLR"`, `place-order` disabled = `true`. | **PASS** | [manual-test-b-double-click.png](evidence/manual-test-b-double-click.png), [manual-test-b-trace.zip](evidence/manual-test-b-trace.zip) |

---

## 4. Defects

**No defects found.**

### Observations & Residual Risks
- Only Chromium (Desktop Chrome) was tested; Firefox and WebKit were not installed or executed in this environment.
- Quantity validation triggers on the `change` event (when the user blurs or presses Enter/Tab), so typing an invalid character does not show an error until the input loses focus or commits.
- Because there is no "Start New Order" button, placing another order requires refreshing the page (intentional design choice documented in `README.md`).

---

## 5. Issues Found and Fixed During Development
None during test execution; all 6 automated tests and both manual tests passed after initial implementation, after renaming to **Thirupu koodai**, and after switching currency to **₹**.
