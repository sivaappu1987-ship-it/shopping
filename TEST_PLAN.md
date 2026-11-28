# Test Plan: Thirupu koodai

## 1. Scope and Assumptions

### Scope
This test plan covers the single-page **Thirupu koodai** web application (`index.html`, `style.css`, `app.js`), including:
- Product addition to the cart (Notebook `₹12.50`, Pen Set `₹7.25`)
- Cart quantity updates, item removal, and integer-paise total calculation
- Customer Name validation (required, whitespace-trimmed)
- Empty cart validation
- Preservation of user-entered data on validation failures
- Order confirmation display and per-order reference generation (`ORD-XXXXXX`)
- Double-submit / rapid double-click protection and post-order form locking
- Accessibility attributes (`aria-invalid`, `aria-describedby`, `aria-live`, `role="alert"`)

### Assumptions
- The application is purely client-side with no backend, database, authentication, or payment gateway.
- Currency is INR (`₹`) with fixed prices stored internally as integer paise (`1250` and `725`).
- Supported browser target for automated verification is Desktop Chrome (Chromium via Playwright).
- Each test starts from a fresh browser context with empty cart and empty form state.

---

## 2. Risk-Based Prioritisation

| Risk | Likelihood | Impact | Priority | How It Is Covered |
| :--- | :---: | :---: | :---: | :--- |
| Wrong total / floating-point rounding error | Medium | High | **P0 (Critical)** | Automated Test 3 (`tests/checkout.spec.js`) verifies exact formatted line totals and order total; `app.js` stores all prices as integer cents. |
| Order placed with empty cart | Medium | High | **P0 (Critical)** | Automated Test 5 & Manual Test A verify empty cart blocks checkout, shows `Your cart is empty. Add at least one item.`, and shows no confirmation. |
| Order placed with blank or whitespace-only name | High | High | **P0 (Critical)** | Automated Test 2 verifies both empty and whitespace-only names block checkout and display `Please enter your name.`. |
| Duplicate order on rapid double-click / double-submit | Medium | High | **P0 (Critical)** | Automated Test 4 & Manual Test B verify `dblclick()` produces exactly 1 confirmation panel, 1 order reference, and disables `Place Order` (plus synchronous `orderSubmitted` JS guard). |
| Loss of entered data after validation failure | Medium | Medium | **P1 (High)** | Automated Test 2 verifies cart items/quantities are preserved when name fails; Automated Test 5 & Manual Test A verify entered name is preserved when cart is empty. |
| Unclear or inaccessible error messages | Medium | Medium | **P1 (High)** | Automated Test 2 asserts `aria-invalid="true"` and visible error text; HTML uses `aria-describedby="name-error"`, `role="alert"`, and `aria-live` regions. |
| Invalid quantities (0, negative, decimal, huge, empty) | High | Medium | **P1 (High)** | Automated Test 6 verifies negative (`-2`), decimal (`1.5`), and over-max (`100`) quantities are rejected with `cart-error` while preserving previous valid quantity, and `0` removes the item. |

---

## 3. Test Cases

| ID | Title | Preconditions | Steps | Expected Result | Type | Priority |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **TC-01** | Successful checkout | Fresh page load | 1. Click `Add Notebook`.<br>2. Enter `  Ada Lovelace  ` in Customer Name.<br>3. Click `Place Order`. | Confirmation panel is visible, displays `Ada Lovelace`, `₹12.50`, and a reference matching `/^ORD-[A-Z0-9]{6}$/`. `Place Order` button becomes disabled. | Automated | P0 |
| **TC-02** | Missing or whitespace-only name blocks checkout | Fresh page load | 1. Click `Add Pen Set`.<br>2. Leave Name blank and click `Place Order`.<br>3. Enter `   \t  ` in Name and click `Place Order`. | `name-error` displays `Please enter your name.`, `name-input` has `aria-invalid="true"`, no confirmation panel is visible, and Pen Set qty (`1`) and total (`₹7.25`) are preserved. | Automated | P0 |
| **TC-03** | Quantity changes update exact line and order totals | Fresh page load | 1. Add Notebook and Pen Set.<br>2. Set Notebook qty to `3` and blur.<br>3. Set Pen Set qty to `4` and blur. | Notebook line total is `₹37.50` (order `₹44.75`); Pen Set line total is `₹29.00` (order `₹66.50`). | Automated | P0 |
| **TC-04** | Rapid double-click protection | Fresh page load | 1. Add Notebook.<br>2. Enter `Grace Hopper`.<br>3. Double-click `Place Order`. | Exactly 1 confirmation panel and 1 order reference are rendered; `Place Order` is disabled. | Automated | P0 |
| **TC-05** | Empty cart blocks checkout & preserves name | Fresh page load | 1. Leave cart empty.<br>2. Enter `Alan Turing`.<br>3. Click `Place Order`. | `cart-error` displays `Your cart is empty. Add at least one item.`, no confirmation panel is shown, and `Alan Turing` remains in `name-input`. | Automated | P0 |
| **TC-06** | Invalid quantities rejected; 0 removes item | Fresh page load | 1. Add Notebook.<br>2. Enter `-2`, `1.5`, `100` (blurring after each).<br>3. Enter `0` and blur. | `-2`, `1.5`, and `100` trigger `cart-error` and revert qty to `1` (`₹12.50`). `0` removes Notebook from cart and updates total to `₹0.00`. | Automated | P1 |
| **MT-A** | Manual test A: Empty cart + Place Order | Fresh page load in Chromium | 1. Enter `Manual Tester A` in Name.<br>2. Leave cart empty.<br>3. Click `Place Order`. | `cart-error` is visible with `Your cart is empty. Add at least one item.`, confirmation is not visible, and `Manual Tester A` is preserved. | Manual (scripted Chromium) | P0 |
| **MT-B** | Manual test B: Rapid double-click on Place Order | Fresh page load in Chromium | 1. Add Notebook and Pen Set.<br>2. Enter `Manual Tester B`.<br>3. Rapidly double-click `Place Order`. | Single confirmation panel visible with `Manual Tester B`, `₹19.75`, one `ORD-XXXXXX` reference, and `Place Order` disabled. | Manual (scripted Chromium) | P0 |

---

## 4. Out of Scope
- Payment processing, credit card validation, and PCI compliance
- Backend persistence, order history, inventory synchronization, or user accounts
- Tax, shipping, discount codes, or multi-currency conversion
- Cross-browser matrix testing (Firefox/WebKit) and mobile device farm testing
- Performance/load testing under concurrent server traffic
