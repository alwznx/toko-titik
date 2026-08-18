import React from 'react';

export function Marquee({
  marqueeText = '⚡ DISKON SPESIAL HARI INI ⚡ BELANJA MUDAH LANGSUNG KE WHATSAPP ⚡ GRATIS ONGKIR RADIUS TOKO ⚡ 100% PRODUK SEGAR & BERKUALITAS ⚡ TIMBANGAN PAS & AMANAH ⚡',
}) {
  const displayText =
    marqueeText ||
    '⚡ DISKON SPESIAL HARI INI ⚡ BELANJA MUDAH LANGSUNG KE WHATSAPP ⚡ GRATIS ONGKIR RADIUS TOKO ⚡';

  return (
    <div className="w-full overflow-hidden border-b-2 border-black bg-[#FFE600] py-2 text-black select-none z-50">
      <div className="flex w-max animate-marquee font-mono font-black text-xs uppercase tracking-widest">
        <span className="mx-4 flex items-center gap-2">
          {displayText}
        </span>
        <span className="mx-4 flex items-center gap-2" aria-hidden="true">
          {displayText}
        </span>
      </div>
    </div>
  );
}
