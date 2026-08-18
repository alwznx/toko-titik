import React from 'react';
import { Plus, Minus, Tag } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { getProductImage, handleImageError } from '../utils/imageUtils';

export function ProductCard({
  product,
  cartQuantity = 0,
  onAddToCart,
  onIncrement,
  onDecrement,
  onOpenDetail,
}) {
  const imageUrl = getProductImage(product);

  let badgeMarkup = null;
  if (product.badge) {
    if (product.badge === 'Terlaris') {
      badgeMarkup = (
        <span className="inline-flex items-center gap-1 border-2 border-black bg-[#FFE600] px-2 py-0.5 text-[10px] font-black uppercase text-black shadow-[2px_2px_0px_#000000]">
          <Tag className="h-2.5 w-2.5 fill-black" />
          {product.badge}
        </span>
      );
    } else if (product.badge === 'Promo') {
      badgeMarkup = (
        <span className="inline-flex items-center gap-1 border-2 border-black bg-[#FF5C00] px-2 py-0.5 text-[10px] font-black uppercase text-white shadow-[2px_2px_0px_#000000]">
          <Tag className="h-2.5 w-2.5 fill-white" />
          {product.badge}
        </span>
      );
    } else {
      badgeMarkup = (
        <span className="inline-flex items-center gap-1 border-2 border-black bg-[#A3E635] px-2 py-0.5 text-[10px] font-black uppercase text-black shadow-[2px_2px_0px_#000000]">
          <Tag className="h-2.5 w-2.5 fill-black" />
          {product.badge}
        </span>
      );
    }
  } else {
    badgeMarkup = null;
  }

  let originalPriceElement = null;
  if (product.originalPrice && product.originalPrice > product.price) {
    originalPriceElement = (
      <span className="text-xs text-stone-400 line-through font-mono font-bold">
        {formatCurrency(product.originalPrice)}
      </span>
    );
  } else {
    originalPriceElement = null;
  }

  const handleCardClick = () => {
    if (onOpenDetail) {
      onOpenDetail(product);
    }
  };

  let actionButtonContent = null;
  if (cartQuantity <= 0) {
    actionButtonContent = (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onAddToCart(product);
        }}
        className="group/btn flex w-full items-center justify-center gap-1.5 border-2 border-black bg-[#FFE600] py-2 text-xs font-black uppercase text-black shadow-[2px_2px_0px_#000000] hover:bg-[#FFD600] hover:shadow-[3px_3px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
        aria-label={`Tambah ${product.name} ke keranjang`}
      >
        <Plus className="h-3.5 w-3.5 stroke-[3] transition-transform group-hover/btn:rotate-90 duration-200" />
        <span>Tambah</span>
      </button>
    );
  } else {
    actionButtonContent = (
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex w-full items-center justify-between border-2 border-black bg-[#A3E635] p-1 text-xs shadow-[2px_2px_0px_#000000]"
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDecrement(product.id);
          }}
          className="flex h-7 w-7 items-center justify-center border border-black bg-white text-black shadow-[1px_1px_0px_#000000] hover:bg-stone-100 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
          aria-label={`Kurangi jumlah ${product.name}`}
        >
          <Minus className="h-3.5 w-3.5 stroke-[3]" />
        </button>
        <span className="px-2 font-mono font-black text-black text-sm">
          {cartQuantity}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onIncrement(product.id);
          }}
          className="flex h-7 w-7 items-center justify-center border border-black bg-black text-white shadow-[1px_1px_0px_#000000] hover:bg-stone-800 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
          aria-label={`Tambah jumlah ${product.name}`}
        >
          <Plus className="h-3.5 w-3.5 stroke-[3]" />
        </button>
      </div>
    );
  }

  return (
    <div
      onClick={handleCardClick}
      className="group relative flex flex-col justify-between border-2 border-black bg-white shadow-[4px_4px_0px_#000000] hover:shadow-[6px_6px_0px_#000000] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all cursor-pointer overflow-hidden select-none"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100 border-b-2 border-black">
        <img
          src={imageUrl}
          alt={product.name}
          onError={handleImageError}
          loading="lazy"
          className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
        />

        <div className="absolute top-2 left-2 flex flex-wrap gap-1">
          {badgeMarkup}
        </div>

        <div className="absolute bottom-0 right-0 border-t-2 border-l-2 border-black bg-black px-2 py-0.5 font-mono text-[10px] font-black uppercase text-white">
          {product.unit}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <span className="font-mono text-[10px] font-black uppercase tracking-wider text-[#FF5C00]">
            {product.categoryLabel || product.category}
          </span>

          <h3 className="mt-0.5 font-sans text-sm font-black uppercase tracking-tight text-black line-clamp-2 leading-snug group-hover:text-[#FF5C00] transition-colors">
            {product.name}
          </h3>

          <p className="mt-1 text-[11px] font-bold text-stone-600 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="mt-3.5 pt-2.5 border-t-2 border-black/10">
          <div className="mb-2.5 flex items-baseline gap-2">
            <span className="font-mono text-base font-black text-black">
              {formatCurrency(product.price)}
            </span>
            {originalPriceElement}
          </div>

          {actionButtonContent}
        </div>
      </div>
    </div>
  );
}
