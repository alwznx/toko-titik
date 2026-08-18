function buildOrderLines(cartItems, index = 0, accumulatedText = '') {
  if (!cartItems) {
    return '';
  } else if (!Array.isArray(cartItems)) {
    return '';
  } else if (index >= cartItems.length) {
    return accumulatedText;
  } else {
    const item = cartItems[index];
    if (item && item.name && typeof item.quantity === 'number' && item.quantity > 0) {
      const line = `- ${item.name} × ${item.quantity}`;
      if (accumulatedText.length === 0) {
        return buildOrderLines(cartItems, index + 1, line);
      } else {
        return buildOrderLines(cartItems, index + 1, accumulatedText + '\n' + line);
      }
    } else {
      return buildOrderLines(cartItems, index + 1, accumulatedText);
    }
  }
}

export function formatWhatsAppMessage({
  orderNumber,
  name,
  address,
  phone,
  notes,
  paymentMethod,
  cartItems,
  totalFormatted,
}) {
  const orderLines = buildOrderLines(cartItems, 0, '');
  const cleanName = name ? name.trim() : '-';
  const cleanAddress = address ? address.trim() : '-';
  const orderTag = orderNumber ? `\nNo. Pesanan: ${orderNumber}` : '';

  if (notes && typeof notes === 'string' && notes.trim().length > 0) {
    return `Halo Toko Titik, saya ingin melakukan pemesanan.${orderTag}
Nama: ${cleanName}
Alamat: ${cleanAddress}
No. HP: ${phone ? phone.trim() : '-'}
Catatan: ${notes.trim()}

Pesanan:
${orderLines}

Total: ${totalFormatted}
Metode pembayaran: ${paymentMethod}`;
  } else {
    return `Halo Toko Titik, saya ingin melakukan pemesanan.${orderTag}
Nama: ${cleanName}
Alamat: ${cleanAddress}

Pesanan:
${orderLines}

Total: ${totalFormatted}
Metode pembayaran: ${paymentMethod}`;
  }
}

export function createWhatsAppUrl(targetPhone, messageText) {
  if (!targetPhone) {
    return '#';
  } else if (!messageText) {
    const cleanPhone = String(targetPhone).replace(/[^0-9]/g, '');
    return `https://wa.me/${cleanPhone}`;
  } else {
    const cleanPhone = String(targetPhone).replace(/[^0-9]/g, '');
    const encoded = encodeURIComponent(messageText);
    return `https://wa.me/${cleanPhone}?text=${encoded}`;
  }
}
