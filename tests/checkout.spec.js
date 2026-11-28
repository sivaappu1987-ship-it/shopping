// @ts-check
const { test, expect } = require('@playwright/test');

test.describe('Thirupu koodai', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('1. Successful checkout displays confirmation with name, total, and order reference', async ({ page }) => {
    await page.getByTestId('add-notebook').click();
    await expect(page.getByTestId('line-total-notebook')).toHaveText('₹12.50');
    await expect(page.getByTestId('order-total')).toHaveText('₹12.50');

    await page.getByTestId('name-input').fill('  Ada Lovelace  ');
    await page.getByTestId('place-order').click();

    const confirmation = page.getByTestId('confirmation-panel');
    await expect(confirmation).toBeVisible();
    await expect(confirmation).toContainText('Ada Lovelace');
    await expect(confirmation).toContainText('₹12.50');
    await expect(page.getByTestId('order-reference')).toHaveText(/^ORD-[A-Z0-9]{6}$/);
    await expect(page.getByTestId('place-order')).toBeDisabled();
  });

  test('2. Missing or whitespace-only name blocks checkout and preserves cart', async ({ page }) => {
    await page.getByTestId('add-pen-set').click();
    await expect(page.getByTestId('order-total')).toHaveText('₹7.25');

    // Blank name
    await page.getByTestId('place-order').click();

    const nameError = page.getByTestId('name-error');
    await expect(nameError).toBeVisible();
    await expect(nameError).toHaveText('Please enter your name.');
    await expect(page.getByTestId('name-input')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByTestId('confirmation-panel')).not.toBeVisible();
    await expect(page.getByTestId('qty-pen-set')).toHaveValue('1');
    await expect(page.getByTestId('order-total')).toHaveText('₹7.25');

    // Whitespace-only name
    await page.getByTestId('name-input').fill('   \t  ');
    await page.getByTestId('place-order').click();

    await expect(nameError).toBeVisible();
    await expect(nameError).toHaveText('Please enter your name.');
    await expect(page.getByTestId('confirmation-panel')).not.toBeVisible();
    await expect(page.getByTestId('qty-pen-set')).toHaveValue('1');
  });

  test('3. Quantity changes update exact line totals and order total', async ({ page }) => {
    await page.getByTestId('add-notebook').click();
    await page.getByTestId('add-pen-set').click();

    const notebookQty = page.getByTestId('qty-notebook');
    const penSetQty = page.getByTestId('qty-pen-set');

    await notebookQty.fill('3');
    await notebookQty.press('Tab');
    await expect(page.getByTestId('line-total-notebook')).toHaveText('₹37.50');
    await expect(page.getByTestId('order-total')).toHaveText('₹44.75');

    await penSetQty.fill('4');
    await penSetQty.press('Tab');
    await expect(page.getByTestId('line-total-pen-set')).toHaveText('₹29.00');
    await expect(page.getByTestId('order-total')).toHaveText('₹66.50');
  });

  test('4. Rapid double-click on Place Order produces only one confirmation and reference', async ({ page }) => {
    await page.getByTestId('add-notebook').click();
    await page.getByTestId('name-input').fill('Grace Hopper');

    await page.getByTestId('place-order').dblclick();

    const confirmations = page.getByTestId('confirmation-panel');
    await expect(confirmations).toHaveCount(1);
    await expect(confirmations).toBeVisible();

    const references = page.getByTestId('order-reference');
    await expect(references).toHaveCount(1);
    await expect(references).toHaveText(/^ORD-[A-Z0-9]{6}$/);
    await expect(page.getByTestId('place-order')).toBeDisabled();
  });

  test('5. Empty cart blocks checkout and preserves entered name', async ({ page }) => {
    await page.getByTestId('name-input').fill('Alan Turing');
    await page.getByTestId('place-order').click();

    const cartError = page.getByTestId('cart-error');
    await expect(cartError).toBeVisible();
    await expect(cartError).toHaveText('Your cart is empty. Add at least one item.');
    await expect(page.getByTestId('confirmation-panel')).not.toBeVisible();
    await expect(page.getByTestId('name-input')).toHaveValue('Alan Turing');
  });

  test('6. Invalid quantities are rejected and setting quantity to 0 removes item', async ({ page }) => {
    await page.getByTestId('add-notebook').click();
    const qtyInput = page.getByTestId('qty-notebook');

    // Negative quantity rejected
    await qtyInput.fill('-2');
    await qtyInput.press('Tab');
    await expect(page.getByTestId('cart-error')).toBeVisible();
    await expect(qtyInput).toHaveValue('1');
    await expect(page.getByTestId('order-total')).toHaveText('₹12.50');

    // Decimal quantity rejected
    await qtyInput.fill('1.5');
    await qtyInput.press('Tab');
    await expect(page.getByTestId('cart-error')).toBeVisible();
    await expect(qtyInput).toHaveValue('1');

    // Quantity over 99 rejected
    await qtyInput.fill('100');
    await qtyInput.press('Tab');
    await expect(page.getByTestId('cart-error')).toBeVisible();
    await expect(qtyInput).toHaveValue('1');

    // Quantity 0 removes item
    await qtyInput.fill('0');
    await qtyInput.press('Tab');
    await expect(page.getByTestId('qty-notebook')).toHaveCount(0);
    await expect(page.getByTestId('order-total')).toHaveText('₹0.00');
  });
});
