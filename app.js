(() => {
  'use strict';

  const MAX_QTY = 99;

  /**
   * Catalog with prices stored in integer cents to avoid floating-point errors.
   */
  const PRODUCTS = {
    'notebook': { id: 'notebook', name: 'Notebook', priceCents: 1250 },
    'pen-set': { id: 'pen-set', name: 'Pen Set', priceCents: 725 }
  };

  /** @type {Record<string, number>} */
  const cart = {};
  let orderSubmitted = false;

  // DOM references
  const addButtons = document.querySelectorAll('[data-product-id]');
  const cartItemsEl = document.getElementById('cart-items');
  const cartTableWrapper = document.getElementById('cart-table-wrapper');
  const emptyCartMessage = document.getElementById('empty-cart-message');
  const orderTotalEl = document.getElementById('order-total');
  const cartErrorEl = document.getElementById('cart-error');

  const checkoutForm = document.getElementById('checkout-form');
  const nameInput = document.getElementById('customer-name');
  const nameErrorEl = document.getElementById('name-error');
  const placeOrderBtn = document.getElementById('place-order-btn');

  const confirmationPanel = document.getElementById('confirmation-panel');
  const confirmationNameEl = document.getElementById('confirmation-name');
  const confirmationTotalEl = document.getElementById('confirmation-total');
  const orderReferenceEl = document.getElementById('order-reference');
  const topbarCartCountEl = document.getElementById('topbar-cart-count');
  const summaryItemsPillEl = document.getElementById('summary-items-pill');

  /**
   * Formats integer paise/cents as a rupee string (e.g. 1250 -> "₹12.50").
   * @param {number} cents
   * @returns {string}
   */
  function formatCents(cents) {
    const rupees = Math.floor(cents / 100);
    const remainder = Math.abs(cents % 100);
    return `₹${rupees}.${String(remainder).padStart(2, '0')}`;
  }

  /**
   * Generates a per-order reference like ORD-123456.
   * @returns {string}
   */
  function generateOrderReference() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let suffix = '';
    for (let i = 0; i < 6; i += 1) {
      suffix += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `ORD-${suffix}`;
  }

  function showCartError(message) {
    cartErrorEl.textContent = message;
    cartErrorEl.hidden = false;
  }

  function clearCartError() {
    cartErrorEl.textContent = '';
    cartErrorEl.hidden = true;
  }

  function showNameError(message) {
    nameErrorEl.textContent = message;
    nameErrorEl.hidden = false;
    nameInput.setAttribute('aria-invalid', 'true');
  }

  function clearNameError() {
    nameErrorEl.textContent = '';
    nameErrorEl.hidden = true;
    nameInput.setAttribute('aria-invalid', 'false');
  }

  function getOrderTotalCents() {
    return Object.entries(cart).reduce((sum, [productId, qty]) => {
      const product = PRODUCTS[productId];
      return sum + product.priceCents * qty;
    }, 0);
  }

  function isCartEmpty() {
    return Object.keys(cart).length === 0;
  }

  function renderCart() {
    const entries = Object.entries(cart);
    const totalItems = entries.reduce((sum, [, qty]) => sum + qty, 0);
    if (topbarCartCountEl) {
      topbarCartCountEl.textContent = String(totalItems);
    }
    if (summaryItemsPillEl) {
      summaryItemsPillEl.textContent = `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`;
    }

    cartItemsEl.innerHTML = '';

    if (entries.length === 0) {
      cartTableWrapper.hidden = true;
      emptyCartMessage.hidden = false;
      orderTotalEl.textContent = formatCents(0);
      return;
    }

    cartTableWrapper.hidden = false;
    emptyCartMessage.hidden = true;

    for (const [productId, qty] of entries) {
      const product = PRODUCTS[productId];
      const lineTotalCents = product.priceCents * qty;

      const tr = document.createElement('tr');

      const nameTd = document.createElement('td');
      nameTd.textContent = product.name;

      const qtyTd = document.createElement('td');
      const qtyInput = document.createElement('input');
      qtyInput.type = 'number';
      qtyInput.min = '0';
      qtyInput.max = String(MAX_QTY);
      qtyInput.step = '1';
      qtyInput.value = String(qty);
      qtyInput.className = 'qty-input';
      qtyInput.disabled = orderSubmitted;
      qtyInput.setAttribute('data-testid', `qty-${productId}`);
      qtyInput.setAttribute('aria-label', `Quantity for ${product.name}`);

      qtyInput.addEventListener('change', () => handleQuantityChange(productId, qtyInput));
      qtyTd.appendChild(qtyInput);

      const lineTotalTd = document.createElement('td');
      lineTotalTd.textContent = formatCents(lineTotalCents);
      lineTotalTd.setAttribute('data-testid', `line-total-${productId}`);

      const actionTd = document.createElement('td');
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-danger';
      removeBtn.textContent = 'Remove';
      removeBtn.disabled = orderSubmitted;
      removeBtn.setAttribute('data-testid', `remove-${productId}`);
      removeBtn.setAttribute('aria-label', `Remove ${product.name}`);
      removeBtn.addEventListener('click', () => handleRemoveItem(productId));
      actionTd.appendChild(removeBtn);

      tr.appendChild(nameTd);
      tr.appendChild(qtyTd);
      tr.appendChild(lineTotalTd);
      tr.appendChild(actionTd);

      cartItemsEl.appendChild(tr);
    }

    orderTotalEl.textContent = formatCents(getOrderTotalCents());
  }

  function handleAddProduct(productId) {
    if (orderSubmitted) {
      return;
    }
    clearCartError();
    const currentQty = cart[productId] || 0;
    if (currentQty >= MAX_QTY) {
      showCartError(`Maximum quantity per item is ${MAX_QTY}.`);
      return;
    }
    cart[productId] = currentQty + 1;
    renderCart();
  }

  function handleRemoveItem(productId) {
    if (orderSubmitted) {
      return;
    }
    clearCartError();
    delete cart[productId];
    renderCart();
  }

  function handleQuantityChange(productId, inputEl) {
    if (orderSubmitted) {
      return;
    }
    const raw = inputEl.value.trim();
    const prevQty = cart[productId];

    if (!/^\d+$/.test(raw)) {
      showCartError(`Quantity for ${PRODUCTS[productId].name} must be a whole number between 0 and ${MAX_QTY}.`);
      inputEl.value = String(prevQty);
      return;
    }

    const parsed = Number(raw);
    if (parsed > MAX_QTY) {
      showCartError(`Maximum quantity per item is ${MAX_QTY}.`);
      inputEl.value = String(prevQty);
      return;
    }

    clearCartError();
    if (parsed === 0) {
      delete cart[productId];
    } else {
      cart[productId] = parsed;
    }
    renderCart();
  }

  function lockFormAfterOrder() {
    addButtons.forEach((btn) => {
      btn.disabled = true;
    });
    nameInput.readOnly = true;
    nameInput.disabled = true;
    placeOrderBtn.disabled = true;
    renderCart();
  }

  function handlePlaceOrder(event) {
    event.preventDefault();

    // Synchronous JS state guard against double-submit / rapid double-click
    if (orderSubmitted) {
      return;
    }

    let valid = true;

    if (isCartEmpty()) {
      showCartError('Your cart is empty. Add at least one item.');
      valid = false;
    } else {
      clearCartError();
    }

    const trimmedName = nameInput.value.trim();
    if (trimmedName.length === 0) {
      showNameError('Please enter your name.');
      valid = false;
    } else {
      clearNameError();
    }

    if (!valid) {
      return;
    }

    // Mark submitted before DOM updates so a second synchronous invocation cannot proceed
    orderSubmitted = true;

    const totalFormatted = formatCents(getOrderTotalCents());
    const reference = generateOrderReference();

    confirmationNameEl.textContent = trimmedName;
    confirmationTotalEl.textContent = totalFormatted;
    orderReferenceEl.textContent = reference;
    confirmationPanel.hidden = false;

    lockFormAfterOrder();
  }

  addButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const productId = btn.getAttribute('data-product-id');
      if (productId && PRODUCTS[productId]) {
        handleAddProduct(productId);
      }
    });
  });

  nameInput.addEventListener('input', () => {
    if (!orderSubmitted && nameInput.value.trim().length > 0) {
      clearNameError();
    }
  });

  checkoutForm.addEventListener('submit', handlePlaceOrder);

  renderCart();
})();
