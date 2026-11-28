# Thirupu koodai

A single-page checkout web application built with plain HTML, CSS, and vanilla JavaScript, accompanied by a Playwright automated test suite and QA documentation.

## File Structure

```text
.
├── index.html               # Semantic checkout page markup with stable data-testid attributes
├── style.css                # Clean, accessible styling
├── app.js                   # Cart state, integer-cent pricing, validation, and submit guard
├── package.json             # Project scripts and devDependencies (@playwright/test, http-server)
├── playwright.config.js     # Playwright config with webServer, HTML reporter, and failure traces
├── tests/
│   └── checkout.spec.js     # Automated Playwright tests (6 test cases)
├── evidence/                # Playwright HTML report, manual test screenshots, and traces
├── TEST_PLAN.md             # Scope, risk-based prioritisation, and test case matrix
├── RESULTS.md               # Environment, 3-run test output, manual test outcomes, and defect log
└── README.md                # Project documentation
```

## Prerequisites

- [Node.js](https://nodejs.org/) (tested on v24.16.0) and npm (tested on 11.13.0)

## Installation

```bash
npm install
npx playwright install chromium
```

## Running the App

Start the static server:

```bash
npm start
```

Then open `http://127.0.0.1:4173` in your browser.

## Running Automated Tests

- **Headless (default):**
  ```bash
  npx playwright test
  ```
- **Headed:**
  ```bash
  npx playwright test --headed
  ```
- **Playwright UI Mode:**
  ```bash
  npx playwright test --ui
  ```
- **View HTML Report:**
  ```bash
  npx playwright show-report evidence/playwright-report
  ```

`playwright.config.js` automatically starts `http-server` on `http://127.0.0.1:4173` before running tests.

## Reproducing Manual Tests

1. Start the app with `npm start` and open `http://127.0.0.1:4173`.
2. **Manual Test A (Empty Cart):**
   - Leave the cart empty.
   - Enter a name in **Customer Name**.
   - Click **Place Order**.
   - Verify the cart error `"Your cart is empty. Add at least one item."` appears, no confirmation panel is shown, and your entered name is preserved.
3. **Manual Test B (Rapid Double-Click):**
   - Add **Notebook** (`₹12.50`) and **Pen Set** (`₹7.25`) to the cart.
   - Enter a valid **Customer Name**.
   - Rapidly double-click **Place Order**.
   - Verify only one confirmation panel and one `ORD-XXXXXX` reference are displayed, and the form/cart controls are disabled.

## Design Decisions

- **Integer-Paise/Cent Pricing:** All product prices and totals are stored and summed as integer paise (`1250` for `₹12.50`, `725` for `₹7.25`) and formatted only for display via `formatCents()`, eliminating binary floating-point rounding errors (such as `0.1 + 0.2 !== 0.3`).
- **Double-Submit Guard:** `app.js` maintains a synchronous `orderSubmitted` boolean flag checked at the top of `handlePlaceOrder()` and set to `true` before any DOM updates, in addition to disabling the `Place Order` button. This prevents duplicate orders even if two click/submit events fire synchronously in the same event loop tick.
- **Post-Success Behaviour (Read-Only Lock):** After a valid order is placed, the confirmation panel is displayed once and all cart/form controls (Add buttons, quantity inputs, Remove buttons, Name input, and Place Order button) are disabled/read-only. This lets the customer review their ordered items alongside the confirmation while preventing accidental edits or resubmission. Refreshing the page starts a new order.
- **Accessibility:** Validation errors use `role="alert"` and `aria-live="assertive"`, the name input updates `aria-invalid` and is linked to its error via `aria-describedby="name-error"`, and the confirmation panel uses `aria-live="polite"`.
