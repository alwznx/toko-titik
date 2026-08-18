import React, { useState, useEffect } from 'react';
import {
  Save,
  MessageCircle,
  Store,
  Sparkles,
  ExternalLink,
  Loader2,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  MapPin,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { useRiddleDialog } from '../../context/DialogContext';
import { STORE_INFO } from '../../data/mockProducts';

export function AdminSettings({
  storeSettings = {},
  onSaveSettings,
  isSaving = false,
}) {
  const [formData, setFormData] = useState({
    store_name: 'Toko Titik',
    wa_number: STORE_INFO.phone,
    store_address: STORE_INFO.address
      ? `${STORE_INFO.address}, ${STORE_INFO.city}`
      : 'Jl. Melati Raya No. 42, RT 03 / RW 05, Kel. Sukamaju, Kota Bandung, Jawa Barat',
    operational_hours: STORE_INFO.hours || 'Buka Setiap Hari: 06.30 - 21.00 WIB',
    marquee_text:
      '⚡ DISKON SPESIAL HARI INI ⚡ BELANJA MUDAH LANGSUNG KE WHATSAPP ⚡ GRATIS ONGKIR RADIUS TOKO ⚡ 100% PRODUK SEGAR & BERKUALITAS ⚡ TIMBANGAN PAS & AMANAH ⚡',
  });

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const { showRiddleConfirm, showRiddleAlert } = useRiddleDialog();

  useEffect(() => {
    if (storeSettings) {
      setFormData({
        store_name: storeSettings.store_name || 'Toko Titik',
        wa_number: storeSettings.wa_number || STORE_INFO.phone,
        store_address:
          storeSettings.store_address ||
          (STORE_INFO.address
            ? `${STORE_INFO.address}, ${STORE_INFO.city}`
            : 'Jl. Melati Raya No. 42, RT 03 / RW 05, Kel. Sukamaju, Kota Bandung, Jawa Barat'),
        operational_hours:
          storeSettings.operational_hours ||
          STORE_INFO.hours ||
          'Buka Setiap Hari: 06.30 - 21.00 WIB',
        marquee_text:
          storeSettings.marquee_text ||
          '⚡ DISKON SPESIAL HARI INI ⚡ BELANJA MUDAH LANGSUNG KE WHATSAPP ⚡ GRATIS ONGKIR RADIUS TOKO ⚡',
      });
    }
  }, [storeSettings]);

  const cleanWa = (formData.wa_number || '').replace(/[^0-9]/g, '');
  const waPreviewUrl = cleanWa ? `https://wa.me/${cleanWa}` : '#';

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const cleanStoreName = formData.store_name ? formData.store_name.trim() : '';
    const cleanWaNumber = formData.wa_number ? formData.wa_number.trim() : '';
    const cleanAddress = formData.store_address ? formData.store_address.trim() : '';
    const cleanHours = formData.operational_hours ? formData.operational_hours.trim() : '';
    const cleanMarquee = formData.marquee_text ? formData.marquee_text.trim() : '';

    if (!cleanStoreName) {
      showRiddleAlert('Nama toko wajib diisi.', 'VALIDASI GAGAL', 'warning');
      return;
    }

    if (!cleanWaNumber || cleanWaNumber.length < 9) {
      showRiddleAlert('Nomor WhatsApp tidak valid (minimal 9 digit angka).', 'VALIDASI GAGAL', 'warning');
      return;
    }

    if (!cleanAddress) {
      showRiddleAlert('Alamat lengkap toko wajib diisi.', 'VALIDASI GAGAL', 'warning');
      return;
    }

    if (!cleanHours) {
      showRiddleAlert('Jam operasional toko wajib diisi.', 'VALIDASI GAGAL', 'warning');
      return;
    }

    showRiddleConfirm(
      `Apakah Anda yakin ingin menyimpan dan menyinkronkan pengaturan toko?\n\n• Nama: ${cleanStoreName}\n• WhatsApp: ${cleanWaNumber}\n• Jam Buka: ${cleanHours}\n• Alamat: ${cleanAddress}`,
      'SIMPAN PENGATURAN TOKO',
      async () => {
        try {
          await onSaveSettings({
            store_name: cleanStoreName,
            wa_number: cleanWaNumber,
            store_address: cleanAddress,
            operational_hours: cleanHours,
            marquee_text: cleanMarquee,
          });
          setSuccessMessage('Pengaturan toko berhasil diperbarui & disinkronkan ke Supabase!');
          showRiddleAlert(
            'Pengaturan toko dan informasi operasional berhasil disimpan ke Supabase.',
            'BERHASIL DISIMPAN',
            'success'
          );
        } catch (err) {
          setErrorMessage(err.message || 'Gagal menyimpan pengaturan.');
          showRiddleAlert(
            err.message || 'Gagal menyimpan pengaturan ke database.',
            'KESALAHAN PENYIMPANAN',
            'danger'
          );
        }
      },
      {
        type: 'warning',
        confirmText: 'YA, SIMPAN PERUBAHAN',
        cancelText: 'BATAL',
      }
    );
  };

  return (
    <div className="space-y-8 font-sans select-none">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b-4 border-black pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="flex h-3 w-3 bg-[#00F0FF] border border-black shadow-[1px_1px_0px_#000000]"></span>
            <span className="font-mono text-xs font-black uppercase tracking-widest text-black">
              KONFIGURASI GLOBAL
            </span>
          </div>
          <h1 className="font-sans text-2xl sm:text-3xl font-black uppercase tracking-tight text-black">
            PENGATURAN TOKO
          </h1>
          <p className="font-mono text-xs font-bold text-stone-600 mt-1">
            KELOLA IDENTITAS BRAND, ALAMAT, JAM OPERASIONAL, NOMOR CHECKOUT WHATSAPP, & PROMOSI
          </p>
        </div>
      </div>

      {successMessage ? (
        <div className="flex items-center gap-2.5 border-2 border-black bg-[#A3E635] p-3.5 text-xs font-black uppercase text-black shadow-[3px_3px_0px_#000000] animate-in fade-in duration-150">
          <CheckCircle2 className="h-4 w-4 stroke-[3]" />
          <span>{successMessage}</span>
        </div>
      ) : null}

      {errorMessage ? (
        <div className="flex items-center gap-2.5 border-2 border-black bg-[#FF5C00] p-3.5 text-xs font-bold text-white shadow-[3px_3px_0px_#000000] animate-in fade-in duration-150">
          <AlertCircle className="h-4 w-4 stroke-[3]" />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 border-4 border-black bg-white p-6 shadow-[6px_6px_0px_#000000] space-y-5">
          <div className="flex items-center justify-between border-b-2 border-black pb-3">
            <div className="flex items-center gap-2">
              <span className="border border-black bg-[#FFE600] p-1 shadow-[1px_1px_0px_#000000]">
                <Store className="h-4 w-4 text-black stroke-[2.5]" />
              </span>
              <h3 className="font-sans text-sm font-black uppercase text-black">
                DATA UTAMA TOKO & OPERASIONAL
              </h3>
            </div>
            <span className="border border-black bg-black px-2 py-0.5 font-mono text-[10px] font-black text-white">
              LIVE CONFIG
            </span>
          </div>

          <div>
            <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
              Nama Toko / Warung <span className="text-[#FF5C00]">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.store_name}
              onChange={(e) => setFormData({ ...formData, store_name: e.target.value })}
              placeholder="Toko Titik"
              className="w-full border-2 border-black bg-[#FFFDF5] px-3.5 py-2.5 text-xs font-bold text-black shadow-[2px_2px_0px_#000000] focus:bg-white focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none"
            />
            <p className="mt-1 font-mono text-[10px] text-stone-500">
              Akan ditampilkan di Navbar, Footer, dan Tanda Pengenal Toko.
            </p>
          </div>

          <div>
            <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
              Nomor WhatsApp Tujuan Checkout <span className="text-[#FF5C00]">*</span>
            </label>
            <div className="relative">
              <MessageCircle className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black" />
              <input
                type="text"
                required
                value={formData.wa_number}
                onChange={(e) => setFormData({ ...formData, wa_number: e.target.value })}
                placeholder="6281234567890 (Gunakan kode negara 62)"
                className="w-full border-2 border-black bg-[#FFFDF5] py-2.5 pl-9 pr-3 text-xs font-bold font-mono text-black shadow-[2px_2px_0px_#000000] focus:bg-white focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none"
              />
            </div>
            <p className="mt-1 font-mono text-[10px] text-stone-500">
              Format: 6281234567890 (Tanpa tanda + atau spasi). Semua pesanan pelanggan otomatis diarahkan ke nomor ini.
            </p>
          </div>

          <div>
            <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
              Jam Operasional Toko <span className="text-[#FF5C00]">*</span>
            </label>
            <div className="relative">
              <Clock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black" />
              <input
                type="text"
                required
                value={formData.operational_hours}
                onChange={(e) => setFormData({ ...formData, operational_hours: e.target.value })}
                placeholder="Buka Setiap Hari: 06.30 - 21.00 WIB"
                className="w-full border-2 border-black bg-[#FFFDF5] py-2.5 pl-9 pr-3 text-xs font-bold text-black shadow-[2px_2px_0px_#000000] focus:bg-white focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none"
              />
            </div>
            <p className="mt-1 font-mono text-[10px] text-stone-500">
              Contoh: "Buka Setiap Hari: 06.30 - 21.00 WIB" atau "Senin - Sabtu: 07.00 - 20.00 WIB".
            </p>
          </div>

          <div>
            <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
              Alamat Lengkap Toko / Lokasi Fisik <span className="text-[#FF5C00]">*</span>
            </label>
            <div className="relative">
              <textarea
                rows={2}
                required
                value={formData.store_address}
                onChange={(e) => setFormData({ ...formData, store_address: e.target.value })}
                placeholder="Jl. Melati Raya No. 42, RT 03 / RW 05, Kel. Sukamaju, Kota Bandung, Jawa Barat"
                className="w-full border-2 border-black bg-[#FFFDF5] p-3 text-xs font-bold text-black shadow-[2px_2px_0px_#000000] focus:bg-white focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none resize-none"
              />
            </div>
            <p className="mt-1 font-mono text-[10px] text-stone-500">
              Alamat ini akan dicantumkan pada Footer dan informasi lokasi belanja pelanggan.
            </p>
          </div>

          <div>
            <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
              Teks Berjalan Marquee Ticker (Pengumuman Promo)
            </label>
            <textarea
              rows={3}
              value={formData.marquee_text}
              onChange={(e) => setFormData({ ...formData, marquee_text: e.target.value })}
              placeholder="⚡ DISKON SPESIAL HARI INI ⚡ GRATIS ONGKIR RADIUS TOKO ⚡"
              className="w-full border-2 border-black bg-[#FFFDF5] p-3 text-xs font-bold text-black shadow-[2px_2px_0px_#000000] focus:bg-white focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none resize-none"
            />
            <p className="mt-1 font-mono text-[10px] text-stone-500">
              Gunakan simbol pemisah seperti ⚡ atau • agar teks berjalan terlihat rapi dan menarik.
            </p>
          </div>

          <div className="pt-3 border-t-2 border-black flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 border-2 border-black bg-[#FFE600] px-6 py-3 font-sans text-xs font-black uppercase text-black shadow-[4px_4px_0px_#000000] hover:bg-[#FFD600] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all disabled:opacity-60"
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4 stroke-[3]" />
              )}
              <span>{isSaving ? 'MENYIMPAN KE SUPABASE...' : 'SIMPAN PENGATURAN'}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <div className="border-4 border-black bg-[#FFFDF5] p-5 shadow-[4px_4px_0px_#000000] space-y-4">
            <div className="flex items-center justify-between border-b-2 border-black pb-2">
              <span className="font-mono text-[10px] font-black uppercase text-stone-600">
                PREVIEW KARTU INFORMASI TOKO
              </span>
              <span className="h-2 w-2 rounded-full bg-[#A3E635] border border-black" />
            </div>

            <div>
              <h4 className="font-sans text-base font-black uppercase text-black">
                {formData.store_name || 'TOKO TITIK'}
              </h4>
              <p className="font-mono text-[11px] font-bold text-stone-500">
                Sembako & Kebutuhan Harian
              </p>
            </div>

            <div className="space-y-2 border-t-2 border-black/10 pt-3 text-xs font-bold text-stone-800">
              <div className="flex items-start gap-2">
                <Clock className="h-4 w-4 text-black shrink-0 mt-0.5" />
                <span className="text-[11px] leading-tight font-mono">
                  {formData.operational_hours || 'Belum diatur'}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-black shrink-0 mt-0.5" />
                <span className="text-[11px] leading-tight">
                  {formData.store_address || 'Belum diatur'}
                </span>
              </div>
            </div>

            <a
              href={waPreviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 border-2 border-black bg-[#25D366] px-3.5 py-2 font-mono text-xs font-black uppercase text-black shadow-[2px_2px_0px_#000000] hover:bg-[#1EBE5D] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              <span>UJI WHATSAPP (+{cleanWa || '628...'})</span>
              <ExternalLink className="h-3.5 w-3.5 stroke-[2.5]" />
            </a>
          </div>

          <div className="border-4 border-black bg-[#FFE600] p-5 shadow-[4px_4px_0px_#000000]">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-4 w-4 text-black" />
              <h4 className="font-sans text-xs font-black uppercase text-black">
                PREVIEW TEKS BERJALAN
              </h4>
            </div>
            <div className="border-2 border-black bg-black text-white p-2.5 font-mono text-xs font-black overflow-hidden whitespace-nowrap shadow-[2px_2px_0px_#000000]">
              <div className="animate-marquee inline-block">
                {formData.marquee_text || 'Belum ada teks promo'}
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
