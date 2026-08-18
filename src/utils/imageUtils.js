export const FALLBACK_PRODUCT_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 450' width='600' height='450'%3E%3Crect width='600' height='450' fill='%23F5F4EE'/%3E%3Cg transform='translate(235, 140)' fill='%23D5D3CC'%3E%3Cpath d='M65 0C45.7 0 30 15.7 30 35v15H10C4.5 50 0 54.5 0 60l15 110c0 11 9 20 20 20h60c11 0 20-9 20-20L130 60c0-5.5-4.5-10-10-10h-20V35c0-19.3-15.7-35-35-35zm-20 50V35c0-11 9-20 20-20s20 9 20 20v15H45z'/%3E%3Ccircle cx='65' cy='115' r='10' fill='%23BDB9AF'/%3E%3C/g%3E%3Ctext x='50%25' y='68%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='15' font-weight='600' fill='%239C968A'%3EToko Titik%3C/text%3E%3Ctext x='50%25' y='74%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='12' font-weight='400' fill='%23B5B0A4'%3ESegera Hadir Foto Produk%3C/text%3E%3C/svg%3E";

export function getProductImage(product) {
  if (!product) {
    return FALLBACK_PRODUCT_IMAGE;
  } else if (product.image && typeof product.image === 'string' && product.image.trim().length > 5) {
    return product.image.trim();
  } else if (product.image_url && typeof product.image_url === 'string' && product.image_url.trim().length > 5) {
    return product.image_url.trim();
  } else {
    return FALLBACK_PRODUCT_IMAGE;
  }
}

export function handleImageError(e) {
  if (e && e.target) {
    if (e.target.src !== FALLBACK_PRODUCT_IMAGE) {
      e.target.src = FALLBACK_PRODUCT_IMAGE;
    }
  }
}

export function generateStorageFilePath(file) {
  if (!file) {
    return `product_${Date.now()}_img.jpg`;
  } else if (!file.name) {
    return `product_${Date.now()}_img.jpg`;
  } else {
    const rawName = file.name;
    const parts = rawName.split('.');
    
    let extension = 'jpg';
    if (parts.length > 1) {
      const lastPart = parts[parts.length - 1].toLowerCase();
      if (lastPart === 'png' || lastPart === 'jpg' || lastPart === 'jpeg' || lastPart === 'webp' || lastPart === 'gif') {
        extension = lastPart;
      } else {
        extension = 'jpg';
      }
    } else {
      extension = 'jpg';
    }

    const timestamp = Date.now();
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    return `product_${timestamp}_${randomSuffix}.${extension}`;
  }
}
