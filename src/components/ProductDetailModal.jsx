import React, { useEffect } from 'react';
import {
  X,
  Plus,
  Minus,
  ShoppingBag,
  ShieldCheck,
  Truck,
  Check,
  AlertTriangle,
  Tag,
  Zap,
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { getProductImage, handleImageError } from '../utils/imageUtils';

export function ProductDetailModal({
  isOpen,
  product,
  cartQuantity = 0,
  onClose,
  onAddToCart,
  onIncrement,
  onDecrement,
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Esc') {
        if (onClose) {
          onClose();
        }
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  } else if (!product) {
    return null;
  }

  const imageUrl = getProductImage(product);
  const stockCount = typeof product.stock === 'number' ? product.stock : 10;
  const isOutOfStock = stockCount <= 0;

  let badgeMarkup = null;
  if (product.badge) {
    if (product.badge === 'Terlaris') {
      badgeMarkup = (
        <span className="inline-flex items-center gap-1 border-2 border-black bg-[#FFE600] px-2.5 py-0.5 text-xs font-black uppercase text-black shadow-[2px_2px_0px_#000000]">
          <Tag className="h-3 w-3 fill-black" />
          {product.badge}
        </span>
      );
    } else if (product.badge === 'Promo') {
      badgeMarkup = (
        <span className="inline-flex items-center gap-1 border-2 border-black bg-[#FF5C00] px-2.5 py-0.5 text-xs font-black uppercase text-white shadow-[2px_2px_0px_#000000]">
          <Tag className="h-3 w-3 fill-white" />
          {product.badge}
        </span>
      );
    } else {
      badgeMarkup = (
        <span className="inline-flex items-center gap-1 border-2 border-black bg-[#A3E635] px-2.5 py-0.5 text-xs font-black uppercase text-black shadow-[2px_2px_0px_#000000]">
          <Tag className="h-3 w-3 fill-black" />
          {product.badge}
        </span>
      );
    }
  }

  let stockBadge = null;
  if (stockCount <= 0) {
    stockBadge = (
      <span className="inline-flex items-center gap-1 border-2 border-black bg-[#FF5C00] px-2.5 py-0.5 text-xs font-black uppercase text-white shadow-[2px_2px_0px_#000000]">
        <AlertTriangle className="h-3 w-3" />
        STOK HABIS
      </span>
    );
  } else if (stockCount <= 5) {
    stockBadge = (
      <span className="inline-flex items-center gap-1 border-2 border-black bg-[#FFE600] px-2.5 py-0.5 text-xs font-black uppercase text-black shadow-[2px_2px_0px_#000000]">
        <AlertTriangle className="h-3 w-3" />
        SISA {stockCount} UNIT
      </span>
    );
  } else {
    stockBadge = (
      <span className="inline-flex items-center gap-1 border-2 border-black bg-[#A3E635] px-2.5 py-0.5 text-xs font-black uppercase text-black shadow-[2px_2px_0px_#000000]">
        <span className="h-2 w-2 rounded-full bg-black"></span>
        STOK TERSEDIA ({stockCount})
      </span>
    );
  }

  let discountInfo = null;
  if (product.originalPrice && product.originalPrice > product.price) {
    const savings = product.originalPrice - product.price;
    discountInfo = (
      <div className="flex items-center gap-2">
        <span className="text-sm text-stone-400 line-through font-mono font-bold">
          {formatCurrency(product.originalPrice)}
        </span>
        <span className="border-2 border-black bg-[#FF5C00] px-2 py-0.5 text-xs font-black uppercase text-white shadow-[2px_2px_0px_#000000] font-mono">
          HEMAT {formatCurrency(savings)}
        </span>
      </div>
    );
  }

  let actionButtonContent = null;
  if (isOutOfStock) {
    actionButtonContent = (
      <button
        type="button"
        disabled
        className="w-full border-2 border-black bg-stone-200 py-3 font-sans text-xs font-black uppercase text-stone-500 cursor-not-allowed shadow-[2px_2px_0px_#000000]"
      >
        STOK SEDANG KOSONG
      </button>
    );
  } else if (cartQuantity <= 0) {
    actionButtonContent = (
      <button
        type="button"
        onClick={() => onAddToCart(product)}
        className="group/btn flex w-full items-center justify-center gap-2 border-2 border-black bg-[#FFE600] py-3.5 font-sans text-sm font-black uppercase text-black shadow-[4px_4px_0px_#000000] hover:bg-[#FFD600] hover:shadow-[5px_5px_0px_#000000] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all"
      >
        <Plus className="h-4 w-4 stroke-[3] transition-transform group-hover/btn:rotate-90 duration-200" />
        <span>TAMBAH KE KERANJANG BELANJA</span>
      </button>
    );
  } else {
    actionButtonContent = (
      <div className="flex items-center justify-between gap-3 border-2 border-black bg-[#A3E635] p-2 shadow-[3px_3px_0px_#000000]">
        <div className="flex items-center gap-2 pl-2">
          <span className="flex h-5 w-5 items-center justify-center border border-black bg-white text-black">
            <Check className="h-3.5 w-3.5 stroke-[3]" />
          </span>
          <span className="text-xs font-black uppercase text-black">
            ADA DI KERANJANG:
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onDecrement(product.id)}
            className="flex h-8 w-8 items-center justify-center border border-black bg-white text-black shadow-[1px_1px_0px_#000000] hover:bg-stone-100 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
            aria-label="Kurangi jumlah"
          >
            <Minus className="h-4 w-4 stroke-[3]" />
          </button>
          <span className="w-8 text-center font-mono font-black text-black text-sm">
            {cartQuantity}
          </span>
          <button
            type="button"
            onClick={() => onIncrement(product.id)}
            className="flex h-8 w-8 items-center justify-center border border-black bg-black text-white shadow-[1px_1px_0px_#000000] hover:bg-stone-800 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
            aria-label="Tambah jumlah"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 font-sans animate-in fade-in duration-150">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-2xl border-4 border-black bg-white shadow-[8px_8px_0px_#000000] overflow-hidden animate-in zoom-in-95 duration-150">
        <div className="border-b-4 border-black bg-[#FFE600] px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full border border-black bg-[#FF5C00]" />
              <span className="h-3 w-3 rounded-full border border-black bg-[#FFE600]" />
              <span className="h-3 w-3 rounded-full border border-black bg-[#A3E635]" />
            </div>
            <span className="font-mono text-xs font-black uppercase tracking-wider text-black ml-2">
              WINDOW // DETAIL PRODUK
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center border-2 border-black bg-white p-1 text-black shadow-[2px_2px_0px_#000000] hover:bg-[#FF5C00] hover:text-white active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
            aria-label="Tutup detail produk"
          >
            <X className="h-4 w-4 stroke-[3]" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="relative bg-stone-100 aspect-square md:aspect-auto flex items-center justify-center p-6 border-b-4 md:border-b-0 md:border-r-4 border-black">
            <img
              src={imageUrl}
              alt={product.name}
              onError={handleImageError}
              className="h-full w-full max-h-72 md:max-h-full object-cover border-2 border-black shadow-[3px_3px_0px_#000000]"
            />

            <div className="absolute top-8 left-8 flex flex-wrap gap-1.5">
              {badgeMarkup}
            </div>

            <div className="absolute bottom-8 right-8 border-2 border-black bg-black px-3 py-1 font-mono text-xs font-black uppercase text-white shadow-[2px_2px_0px_#000000]">
              KEMASAN: {product.unit}
            </div>
          </div>

          <div className="p-6 flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-mono text-xs font-black uppercase tracking-wider text-[#FF5C00]">
                  {product.categoryLabel || product.category}
                </span>
                {stockBadge}
              </div>

              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-black leading-tight">
                {product.name}
              </h2>

              <div className="mt-3 flex items-baseline gap-3">
                <span className="font-mono text-2xl sm:text-3xl font-black text-black">
                  {formatCurrency(product.price)}
                </span>
                {discountInfo}
              </div>

              <div className="mt-4 pt-4 border-t-2 border-black/10">
                <h4 className="font-mono text-xs font-black uppercase tracking-wider text-stone-500 mb-1">
                  DESKRIPSI PRODUK
                </h4>
                <p className="text-xs font-bold text-stone-700 leading-relaxed">
                  {product.description || 'Produk sembako dan kebutuhan harian berkualitas dari Toko Titik. Selalu dijaga kebersihan, kesegaran, dan timbangannya.'}
                </p>
              </div>
            </div>

            <div className="space-y-4 pt-2">
              {actionButtonContent}

              <div className="grid grid-cols-2 gap-2 pt-3 border-t-2 border-black font-mono text-[11px] font-bold text-black">
                <div className="flex items-center gap-1.5 border border-black bg-[#A3E635]/20 p-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-black shrink-0 stroke-[2.5]" />
                  <span>KUALITAS 100%</span>
                </div>
                <div className="flex items-center gap-1.5 border border-black bg-[#00F0FF]/20 p-1.5">
                  <Truck className="h-3.5 w-3.5 text-black shrink-0 stroke-[2.5]" />
                  <span>KIRIM HARI INI</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
