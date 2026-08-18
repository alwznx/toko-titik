import React from 'react';
import { PackageSearch, RotateCcw, AlertCircle, RefreshCw, Flame, Sparkles } from 'lucide-react';
import { ProductCard } from './ProductCard';

const SKELETON_ITEMS = [1, 2, 3, 4, 5, 6, 7, 8];

export function ProductGrid({
  products,
  cartMap,
  onAddToCart,
  onIncrement,
  onDecrement,
  onOpenDetail,
  onResetFilters,
  activeCategory,
  searchQuery,
  isLoading = false,
  fetchError = null,
  onRetryFetch,
}) {
  let gridContent = null;
  const productCount = Array.isArray(products) ? products.length : 0;

  if (isLoading) {
    gridContent = (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {SKELETON_ITEMS.map((itemKey) => (
          <div
            key={itemKey}
            className="flex flex-col justify-between border-2 border-black bg-white p-3 shadow-[4px_4px_0px_#000000] overflow-hidden animate-pulse"
          >
            <div className="aspect-[4/3] w-full border-2 border-black bg-stone-200" />

            <div className="pt-3 pb-1 space-y-2">
              <div className="h-3 w-20 border border-black bg-[#FFE600]/50" />
              <div className="h-5 w-3/4 border border-black bg-stone-300" />
              <div className="space-y-1 pt-1">
                <div className="h-3 w-full bg-stone-200" />
                <div className="h-3 w-2/3 bg-stone-200" />
              </div>

              <div className="pt-3 mt-2 border-t-2 border-black space-y-2">
                <div className="h-5 w-28 bg-stone-300" />
                <div className="h-8 w-full border-2 border-black bg-[#FFE600]/40" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  } else if (fetchError) {
    gridContent = (
      <div className="mx-auto flex max-w-lg flex-col items-center justify-center border-4 border-black bg-[#FFF9E6] p-8 text-center shadow-[6px_6px_0px_#000000]">
        <div className="flex h-14 w-14 items-center justify-center border-2 border-black bg-[#FF5C00] text-white shadow-[3px_3px_0px_#000000] mb-4">
          <AlertCircle className="h-8 w-8 stroke-[2.5]" />
        </div>
        <h3 className="font-sans text-base font-black uppercase text-black">
          GAGAL MEMUAT KATALOG
        </h3>
        <p className="mt-1.5 text-xs font-bold text-stone-700 max-w-sm leading-relaxed">
          {fetchError}
        </p>
        {onRetryFetch ? (
          <button
            type="button"
            onClick={onRetryFetch}
            className="mt-5 inline-flex items-center gap-2 border-2 border-black bg-[#FFE600] px-5 py-2.5 font-sans text-xs font-black uppercase text-black shadow-[3px_3px_0px_#000000] hover:bg-[#FFD600] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
          >
            <RefreshCw className="h-4 w-4 stroke-[2.5]" />
            <span>Coba Muat Ulang</span>
          </button>
        ) : null}
      </div>
    );
  } else if (productCount === 0) {
    gridContent = (
      <div className="mx-auto flex max-w-lg flex-col items-center justify-center border-4 border-black bg-white p-8 text-center shadow-[6px_6px_0px_#000000]">
        <div className="flex h-16 w-16 items-center justify-center border-2 border-black bg-[#FFE600] text-black shadow-[3px_3px_0px_#000000] mb-4">
          <PackageSearch className="h-8 w-8 stroke-[2.5]" />
        </div>
        <h3 className="font-sans text-lg font-black uppercase text-black">
          PRODUK TIDAK DITEMUKAN
        </h3>
        <p className="mt-1.5 text-xs font-bold text-stone-600 max-w-sm leading-relaxed">
          Tidak ada produk yang cocok dengan kata kunci atau filter kategori saat ini. Coba ubah pencarian Anda.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-6 inline-flex items-center gap-2 border-2 border-black bg-[#00F0FF] px-5 py-2.5 font-sans text-xs font-black uppercase text-black shadow-[3px_3px_0px_#000000] hover:bg-[#00D8E6] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
        >
          <RotateCcw className="h-4 w-4 stroke-[2.5]" />
          <span>Reset Semua Filter</span>
        </button>
      </div>
    );
  } else {
    gridContent = (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {products.map((product) => {
          let qty = 0;
          if (cartMap && typeof cartMap[product.id] === 'number') {
            qty = cartMap[product.id];
          } else {
            qty = 0;
          }

          return (
            <ProductCard
              key={product.id}
              product={product}
              cartQuantity={qty}
              onAddToCart={onAddToCart}
              onIncrement={onIncrement}
              onDecrement={onDecrement}
              onOpenDetail={onOpenDetail}
            />
          );
        })}
      </div>
    );
  }

  let filterDescription = '';
  if (isLoading) {
    filterDescription = 'Memuat katalog produk terbaru dari database...';
  } else if (searchQuery && searchQuery.trim().length > 0) {
    filterDescription = `HASIL PENCARIAN "${searchQuery.trim().toUpperCase()}" (${productCount} PRODUK)`;
  } else if (activeCategory && activeCategory !== 'all') {
    filterDescription = `MENAMPILKAN ${productCount} PRODUK PILIHAN`;
  } else {
    filterDescription = `MENAMPILKAN SEMUA ${productCount} PRODUK TERSEDIA`;
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b-4 border-black pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="flex h-3 w-3 bg-[#FFE600] border border-black shadow-[1px_1px_0px_#000000]"></span>
            <span className="font-mono text-xs font-black uppercase tracking-widest text-[#FF5C00]">
              KATALOG SEMBAKO & HARIAN
            </span>
          </div>
          <h2 className="font-sans text-2xl sm:text-3xl font-black uppercase tracking-tight text-black">
            DAFTAR PRODUK PILIHAN
          </h2>
          <p className="mt-1 font-mono text-xs font-bold text-stone-600">
            {filterDescription}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="inline-flex items-center gap-1.5 border-2 border-black bg-[#A3E635] px-3 py-1 font-mono text-xs font-black uppercase text-black shadow-[3px_3px_0px_#000000]">
            <Flame className="h-3.5 w-3.5 fill-black" />
            <span>STOK TERUPDATE HARI INI</span>
          </span>
        </div>
      </div>

      {gridContent}
    </section>
  );
}
