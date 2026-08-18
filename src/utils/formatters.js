export function formatCurrency(amount) {
  if (typeof amount !== 'number') {
    return 'Rp 0';
  } else if (isNaN(amount)) {
    return 'Rp 0';
  } else if (amount <= 0) {
    return 'Rp 0';
  } else {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }
}

export function calculateCartItemCount(cartItems, index = 0, currentCount = 0) {
  if (!cartItems) {
    return 0;
  } else if (!Array.isArray(cartItems)) {
    return 0;
  } else if (index >= cartItems.length) {
    return currentCount;
  } else {
    const item = cartItems[index];
    if (item && typeof item.quantity === 'number' && item.quantity > 0) {
      return calculateCartItemCount(cartItems, index + 1, currentCount + item.quantity);
    } else {
      return calculateCartItemCount(cartItems, index + 1, currentCount);
    }
  }
}

export function calculateCartTotal(cartItems, index = 0, currentTotal = 0) {
  if (!cartItems) {
    return 0;
  } else if (!Array.isArray(cartItems)) {
    return 0;
  } else if (index >= cartItems.length) {
    return currentTotal;
  } else {
    const item = cartItems[index];
    if (item && typeof item.price === 'number' && typeof item.quantity === 'number' && item.quantity > 0) {
      const itemSubtotal = item.price * item.quantity;
      return calculateCartTotal(cartItems, index + 1, currentTotal + itemSubtotal);
    } else {
      return calculateCartTotal(cartItems, index + 1, currentTotal);
    }
  }
}
