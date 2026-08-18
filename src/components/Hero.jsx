import React from 'react';
import { Zap, ShieldCheck, Truck, MessageCircle } from 'lucide-react';
import { CATEGORIES } from '../data/mockProducts';

function buildCategoryPills(categoriesList, index = 0, accumulator = [{ id: 'all', label: 'Semua Produk' }]) {
  if (!categoriesList) {
    return accumulator;
  } else if (!Array.isArray(categoriesList)) {
    return accumulator;
  } else if (index >= categoriesList.length) {
    return accumulator;
  } else {
    const item = categoriesList[index];
    if (item && item.id !== 'all' && item.is_active !== false) {
      const pillItem = {
        id: item.id,
        label: item.name || item.label || item.id,
      };
      return buildCategoryPills(categoriesList, index + 1, [...accumulator, pillItem]);
    } else {
      return buildCategoryPills(categoriesList, index + 1, accumulator);
    }
  }
}

export function Hero({
  activeCategory,
  onSelectCategory,
  totalProductsCount,
  categories = CATEGORIES,
}) {
  const categoryPills = buildCategoryPills(categories);

  return (
    <section className="relative border-b-4 border-black bg-[#FFFDF5] pt-8 pb-10 sm:pt-12 sm:pb-14 bg-neo-dots select-none font-sans">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 flex flex-col justify-between border-4 border-black bg-white p-6 sm:p-8 shadow-[6px_6px_0px_#000000]">
            <div>
              <div className="inline-flex items-center gap-2 border-2 border-black bg-[#00F0FF] px-3 py-1 text-xs font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_#000000] mb-4">
                <Zap className="h-3.5 w-3.5 fill-black" />
                <span>KATALOG WARUNG SEMBAKO MODERN</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-black leading-[1.08]">
                SEMBAKO & DAPUR{' '}
                <span className="inline-block bg-[#FFE600] px-2 py-0.5 border-2 border-black shadow-[3px_3px_0px_#000000] rotate-[-1deg] text-black">
                  HARGA PASAR,
                </span>{' '}
                PESAN LANGSUNG VIA WHATSAPP.
              </h1>

              <p className="mt-4 text-xs sm:text-sm font-bold text-stone-700 max-w-xl leading-relaxed">
                Belanja kebutuhan harian keluarga tanpa ribet login. Pilih produk di katalog, kirim pesanan ke WhatsApp, dan langsung kami siapkan dengan timbangan pas.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t-2 border-black flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold">
              <span className="bg-[#A3E635] px-2 py-0.5 border border-black text-black">
                ✓ 100% PRODUK ASLI
              </span>
              <span className="bg-[#FFE600] px-2 py-0.5 border border-black text-black">
                ✓ TIMBANGAN TEPAT
              </span>
              <span className="bg-[#FF69B4] px-2 py-0.5 border border-black text-black">
                ✓ BISA BAYAR COD
              </span>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-4 justify-between">
            <div className="border-2 border-black bg-[#A3E635] p-4 shadow-[4px_4px_0px_#000000] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_#000000] transition-all">
              <div className="flex items-center justify-between mb-2">
                <span className="border-2 border-black bg-white p-1.5 shadow-[2px_2px_0px_#000000]">
                  <Truck className="h-5 w-5 text-black stroke-[2.5]" />
                </span>
                <span className="font-mono text-[10px] font-black uppercase bg-black text-white px-2 py-0.5">
                  INSTAN
                </span>
              </div>
              <h3 className="font-sans text-sm font-black uppercase text-black">
                PENGIRIMAN HARI INI
              </h3>
              <p className="text-[11px] font-bold text-black/80 mt-0.5">
                Kirim langsung ke alamat rumah Anda sekitar toko.
              </p>
            </div>

            <div className="border-2 border-black bg-[#00F0FF] p-4 shadow-[4px_4px_0px_#000000] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_#000000] transition-all">
              <div className="flex items-center justify-between mb-2">
                <span className="border-2 border-black bg-white p-1.5 shadow-[2px_2px_0px_#000000]">
                  <ShieldCheck className="h-5 w-5 text-black stroke-[2.5]" />
                </span>
                <span className="font-mono text-[10px] font-black uppercase bg-black text-white px-2 py-0.5">
                  MUTU 100%
                </span>
              </div>
              <h3 className="font-sans text-sm font-black uppercase text-black">
                MUTU TERJAMIN SEGAR
              </h3>
              <p className="text-[11px] font-bold text-black/80 mt-0.5">
                Kualitas sembako teruji dengan masa kedaluwarsa panjang.
              </p>
            </div>

            <div className="border-2 border-black bg-[#FFE600] p-4 shadow-[4px_4px_0px_#000000] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_#000000] transition-all">
              <div className="flex items-center justify-between mb-2">
                <span className="border-2 border-black bg-white p-1.5 shadow-[2px_2px_0px_#000000]">
                  <MessageCircle className="h-5 w-5 text-black stroke-[2.5]" />
                </span>
                <span className="font-mono text-[10px] font-black uppercase bg-black text-white px-2 py-0.5">
                  MUDAH
                </span>
              </div>
              <h3 className="font-sans text-sm font-black uppercase text-black">
                CHECKOUT VIA WHATSAPP
              </h3>
              <p className="text-[11px] font-bold text-black/80 mt-0.5">
                Format pesanan otomatis dibuat, tinggal klik kirim.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t-4 border-black">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="flex h-3 w-3 bg-[#FF5C00] border border-black shadow-[1px_1px_0px_#000000]"></span>
              <span className="font-sans text-xs font-black uppercase tracking-wider text-black">
                PILIH KATEGORI PRODUK
              </span>
            </div>
            <span className="font-mono text-xs font-bold text-stone-600 hidden sm:inline">
              TOTAL {totalProductsCount} PRODUK
            </span>
          </div>

          <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
            {categoryPills.map((category) => {
              let buttonClasses = '';

              if (activeCategory === category.id) {
                buttonClasses =
                  'border-2 border-black bg-[#FFE600] text-black shadow-[4px_4px_0px_#000000] translate-x-[-1px] translate-y-[-1px]';
              } else {
                buttonClasses =
                  'border-2 border-black bg-white text-black shadow-[2px_2px_0px_#000000] hover:bg-stone-100 hover:shadow-[3px_3px_0px_#000000]';
              }

              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => onSelectCategory(category.id)}
                  className={`whitespace-nowrap px-4 py-2 font-sans text-xs font-black uppercase transition-all duration-100 active:translate-x-1 active:translate-y-1 active:shadow-none ${buttonClasses}`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
