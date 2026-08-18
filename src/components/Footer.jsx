import React from 'react';
import { MapPin, Phone, Clock, MessageSquare, ShieldCheck, Lock, ExternalLink } from 'lucide-react';
import { STORE_INFO } from '../data/mockProducts';

export function Footer({ onOpenAdmin, storeSettings = {} }) {
  const storeName = storeSettings.store_name || 'Toko Titik';
  const waNumber = storeSettings.wa_number || STORE_INFO.phone;

  let storeAddress = `${STORE_INFO.address}, ${STORE_INFO.city}`;
  if (storeSettings.store_address && typeof storeSettings.store_address === 'string') {
    if (storeSettings.store_address.trim().length > 0) {
      storeAddress = storeSettings.store_address.trim();
    }
  }

  let mapsUrl = '#';
  if (storeAddress && typeof storeAddress === 'string') {
    if (storeAddress.trim().length > 0) {
      mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(storeAddress)}`;
    }
  }

  let operationalHours = STORE_INFO.hours || 'Buka Setiap Hari: 06.30 - 21.00 WIB';
  if (storeSettings.operational_hours && typeof storeSettings.operational_hours === 'string') {
    if (storeSettings.operational_hours.trim().length > 0) {
      operationalHours = storeSettings.operational_hours.trim();
    }
  }

  const cleanWa = (waNumber || '').replace(/[^0-9]/g, '');
  const waChatUrl = cleanWa ? `https://wa.me/${cleanWa}` : '#';

  return (
    <footer className="border-t-4 border-black bg-white text-black select-none font-sans">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center">
              <div className="border-2 border-black bg-black px-2.5 py-1 text-white shadow-[2px_2px_0px_#000000]">
                <span className="font-sans text-xl font-black uppercase tracking-tight">
                  {storeName.split(' ')[0] || 'TOKO'}
                </span>
              </div>
              <div className="border-2 border-black bg-[#FFE600] px-2.5 py-1 text-black shadow-[2px_2px_0px_#000000] -ml-0.5">
                <span className="font-sans text-xl font-black uppercase tracking-tight">
                  {storeName.split(' ').slice(1).join(' ') || 'TITIK.'}
                </span>
              </div>
            </div>

            <p className="text-xs font-bold text-stone-700 leading-relaxed max-w-md">
              Katalog belanja sembako dan kebutuhan rumah tangga harian lokal. Kami berkomitmen menyediakan bahan pangan bermutu, harga jujur bersahabat, dan pesanan langsung diantar ke alamat Anda via kurir lokal.
            </p>

            <div className="inline-flex items-center gap-2 border-2 border-black bg-[#A3E635] px-3 py-1.5 text-xs font-mono font-black uppercase text-black shadow-[2px_2px_0px_#000000]">
              <ShieldCheck className="h-4 w-4 text-black stroke-[2.5]" />
              <span>TIMBANGAN PAS & JAMINAN MUTU 100%</span>
            </div>
          </div>

          <div className="lg:col-span-4 border-2 border-black bg-[#FFFDF5] p-5 shadow-[4px_4px_0px_#000000] space-y-4">
            <div className="flex items-center justify-between border-b-2 border-black pb-2">
              <h4 className="font-mono text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5">
                <span className="h-2 w-2 bg-[#00F0FF] border border-black inline-block" />
                LOKASI & JAM OPERASIONAL
              </h4>
              <span className="font-mono text-[9px] font-black uppercase bg-[#A3E635] border border-black px-1.5 py-0.5 shadow-[1px_1px_0px_#000000]">
                BUKA
              </span>
            </div>

            <div className="space-y-3 text-xs font-bold text-stone-800">
              <div className="flex items-start gap-2.5 bg-white border border-black p-2.5 shadow-[2px_2px_0px_#000000]">
                <div className="border border-black bg-[#FFE600] p-1 shrink-0 mt-0.5">
                  <Clock className="h-3.5 w-3.5 text-black stroke-[2.5]" />
                </div>
                <div>
                  <span className="font-mono text-[10px] font-black uppercase text-stone-500 block">
                    JAM BUKA TOKO:
                  </span>
                  <span className="font-mono text-xs font-black text-black">
                    {operationalHours}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 bg-white border border-black p-2.5 shadow-[2px_2px_0px_#000000]">
                <div className="border border-black bg-[#00F0FF] p-1 shrink-0 mt-0.5">
                  <MapPin className="h-3.5 w-3.5 text-black stroke-[2.5]" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="font-mono text-[10px] font-black uppercase text-stone-500 block">
                    ALAMAT LENGKAP:
                  </span>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 font-sans text-xs font-bold text-black hover:text-[#FF5C00] hover:underline cursor-pointer transition-all leading-snug break-words"
                    title="Buka lokasi di Google Maps"
                  >
                    <span>{storeAddress}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 stroke-[2.5] text-black group-hover:text-[#FF5C00] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 border-2 border-black bg-[#25D366]/10 p-5 shadow-[4px_4px_0px_#000000] space-y-4">
            <h4 className="font-mono text-xs font-black uppercase tracking-wider text-black border-b-2 border-black pb-2">
              LAYANAN PELANGGAN
            </h4>

            <p className="text-xs font-bold text-stone-700 leading-relaxed">
              Punya pertanyaan seputar ketersediaan produk, pesanan khusus, atau ongkos kirim?
            </p>

            <a
              href={waChatUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between border-2 border-black bg-[#25D366] px-3.5 py-2.5 font-mono text-xs font-black uppercase text-black shadow-[3px_3px_0px_#000000] hover:bg-[#1EBE5D] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
            >
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 fill-black text-[#25D366]" />
                <span>CHAT WHATSAPP</span>
              </div>
              <ExternalLink className="h-3.5 w-3.5 stroke-[2.5]" />
            </a>

            <div className="font-mono text-[11px] font-bold text-stone-600 text-center">
              TELP / WA: +{cleanWa || '6281234567890'}
            </div>
          </div>
        </div>

        <div className="mt-12 border-t-2 border-black pt-6 flex flex-col sm:flex-row items-center justify-between text-xs font-mono font-bold text-stone-600 gap-3">
          <p>© {new Date().getFullYear()} {storeName.toUpperCase()}. SELURUH HAK CIPTA DILINDUNGI.</p>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 bg-[#FFE600] px-2.5 py-1 border border-black text-black text-[11px] font-black shadow-[1px_1px_0px_#000000]">
              BELANJA SEMBAKO CEPAT & AMANAH
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
