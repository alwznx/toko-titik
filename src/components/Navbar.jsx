import React from 'react';
import { ShoppingBag, Search, X, MapPin } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export function Navbar({
  cartCount,
  cartTotal,
  onOpenCart,
  searchQuery,
  onSearchChange,
  onClearSearch,
  storeName = 'Toko Titik',
  storeSettings = {},
}) {
  const operationalHours =
    storeSettings.operational_hours && storeSettings.operational_hours.trim().length > 0
      ? storeSettings.operational_hours
      : 'BUKA SETIAP HARI • 06.30 - 21.00 WIB';

  let badgeElement = null;
  if (cartCount > 0) {
    badgeElement = (
      <span className="absolute -top-2.5 -right-2.5 flex h-6 w-6 items-center justify-center border-2 border-black bg-[#FF5C00] font-mono text-xs font-black text-white shadow-[2px_2px_0px_#000000]">
        {cartCount > 99 ? '99+' : cartCount}
      </span>
    );
  } else {
    badgeElement = null;
  }

  let clearSearchButton = null;
  if (searchQuery && searchQuery.trim().length > 0) {
    clearSearchButton = (
      <button
        type="button"
        onClick={onClearSearch}
        aria-label="Hapus pencarian"
        className="absolute right-3 top-1/2 -translate-y-1/2 border border-black bg-stone-100 p-1 text-black hover:bg-[#FF5C00] hover:text-white transition-colors"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    );
  } else {
    clearSearchButton = null;
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b-4 border-black bg-white select-none font-sans">
      <div className="border-b-2 border-black bg-[#00F0FF] px-4 py-1.5 font-mono text-xs font-bold text-black">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-black animate-ping"></span>
              <span className="uppercase">{operationalHours}</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-black" />
              <span>PENGIRIMAN: RADIUS TOKO</span>
            </span>
          </div>
          <div className="text-[11px] font-black uppercase hidden md:block">
            PESAN CEPAT VIA WHATSAPP!
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <a
            href="#"
            className="group flex items-center focus:outline-none"
            aria-label="Toko Titik Beranda"
          >
            <div className="flex items-center border-2 border-black bg-black px-2.5 py-1 text-white shadow-[3px_3px_0px_#000000] group-hover:translate-x-[-1px] group-hover:translate-y-[-1px] group-hover:shadow-[4px_4px_0px_#000000] transition-all">
              <span className="font-sans text-xl sm:text-2xl font-black uppercase tracking-tight">
                {storeName.split(' ')[0] || 'TOKO'}
              </span>
            </div>
            <div className="flex items-center border-2 border-black bg-[#FFE600] px-2.5 py-1 text-black shadow-[3px_3px_0px_#000000] -ml-0.5 group-hover:translate-x-[-1px] group-hover:translate-y-[-1px] group-hover:shadow-[4px_4px_0px_#000000] transition-all">
              <span className="font-sans text-xl sm:text-2xl font-black uppercase tracking-tight">
                {storeName.split(' ').slice(1).join(' ') || 'TITIK.'}
              </span>
            </div>
          </a>
        </div>

        <div className="relative flex-1 max-w-md hidden md:block">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-black font-bold" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="CARI BERAS, MINYAK, TELUR, GULA..."
              className="w-full rounded-none border-2 border-black bg-[#FFFDF5] py-2 pl-10 pr-9 text-xs sm:text-sm font-bold uppercase text-black placeholder-stone-400 shadow-[3px_3px_0px_#000000] focus:bg-white focus:shadow-[4px_4px_0px_#FFE600] focus:outline-none transition-all"
            />
            {clearSearchButton}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Buka keranjang belanja, ${cartCount} barang`}
            className="relative flex items-center gap-2.5 border-2 border-black bg-[#FFE600] px-3.5 py-2 font-sans text-xs font-black uppercase text-black shadow-[3px_3px_0px_#000000] hover:bg-[#FFD600] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all"
          >
            <ShoppingBag className="h-4 w-4 stroke-[2.5]" />
            <span className="hidden sm:inline">KERANJANG</span>
            {badgeElement}
            <span className="hidden sm:inline-block border-l-2 border-black pl-2 font-mono font-black">
              {formatCurrency(cartTotal)}
            </span>
          </button>
        </div>
      </div>

      <div className="border-t-2 border-black bg-[#FFFDF5] p-3 md:hidden">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-black" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="CARI SEMBAKO / KEBUTUHAN..."
            className="w-full rounded-none border-2 border-black bg-white py-1.5 pl-9 pr-8 text-xs font-bold uppercase text-black placeholder-stone-400 shadow-[2px_2px_0px_#000000] focus:outline-none"
          />
          {clearSearchButton}
        </div>
      </div>
    </header>
  );
}
