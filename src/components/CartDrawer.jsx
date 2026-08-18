import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  MessageCircle,
  Truck,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { formatCurrency, calculateCartTotal, calculateCartItemCount } from '../utils/formatters';
import { formatWhatsAppMessage, createWhatsAppUrl } from '../utils/whatsapp';
import { getProductImage, handleImageError } from '../utils/imageUtils';
import { STORE_INFO } from '../data/mockProducts';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { recursiveDeductStock } from '../utils/stockSync';
import { useRiddleDialog } from '../context/DialogContext';

export function CartDrawer({
  isOpen,
  onClose,
  cartItems = [],
  onIncrement,
  onDecrement,
  onRemoveItem,
  onClearCart,
  onOrderPlaced,
  targetWaNumber = STORE_INFO.phone,
}) {
  const { showRiddleConfirm, showRiddleAlert } = useRiddleDialog();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    paymentMethod: 'COD (Bayar di Tempat)',
    notes: '',
  });

  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const cartTotal = calculateCartTotal(cartItems);
  const itemCount = calculateCartItemCount(cartItems);
  const totalFormatted = formatCurrency(cartTotal);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validateForm = () => {
    const errors = {};
    let isValid = true;

    if (!formData.name || formData.name.trim().length === 0) {
      errors.name = 'Nama lengkap wajib diisi';
      isValid = false;
    }

    if (!formData.phone || formData.phone.trim().length === 0) {
      errors.phone = 'Nomor WhatsApp wajib diisi';
      isValid = false;
    } else {
      const cleanPhone = formData.phone.replace(/[^0-9+]/g, '');
      if (cleanPhone.length < 8) {
        errors.phone = 'Nomor WhatsApp minimal 8 digit';
        isValid = false;
      }
    }

    if (!formData.address || formData.address.trim().length === 0) {
      errors.address = 'Alamat pengiriman wajib diisi';
      isValid = false;
    }

    if (!formData.paymentMethod) {
      errors.paymentMethod = 'Pilih metode pembayaran';
      isValid = false;
    }

    setFormErrors(errors);
    return isValid;
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setCheckoutError(null);

    if (!cartItems || cartItems.length === 0) {
      setCheckoutError('Keranjang Anda masih kosong. Silakan pilih produk terlebih dahulu.');
      return;
    }

    const isValid = validateForm();
    if (!isValid) {
      return;
    } else {
      setIsSubmitting(true);

      const generatedOrderNumber = `TT-${Date.now().toString().slice(-6)}`;
      const isConfigured = isSupabaseConfigured();

      if (isConfigured) {
        try {
          const orderPayload = {
            order_number: generatedOrderNumber,
            customer_name: formData.name.trim(),
            wa_number: formData.phone.trim(),
            address: formData.address.trim(),
            items: cartItems.map((item) => ({
              id: item.id,
              name: item.name,
              price: item.price,
              unit: item.unit,
              quantity: item.quantity,
              total: item.price * item.quantity,
            })),
            total_price: cartTotal,
            payment_method: formData.paymentMethod,
            notes: formData.notes ? formData.notes.trim() : null,
            status: 'pending',
          };

          const { error } = await supabase
            .from('orders')
            .insert([orderPayload]);

          if (error) {
            console.error('Supabase Order Insert Error:', error);
            setCheckoutError(`Gagal mencatat pesanan ke database (${error.message}). Pesanan tidak dapat diteruskan.`);
            setIsSubmitting(false);
            return;
          } else {
            await recursiveDeductStock(cartItems, 0);

            if (typeof window !== 'undefined') {
              try {
                localStorage.removeItem('toko_titik_cart');
              } catch (e) {
                console.warn('LocalStorage error:', e);
              }
            }

            if (onClearCart) {
              onClearCart();
            }

            if (onOrderPlaced) {
              onOrderPlaced({
                orderNumber: generatedOrderNumber,
                customerName: formData.name.trim(),
                totalFormatted: totalFormatted,
                orderedItems: cartItems,
              });
            }

            const whatsappMessage = formatWhatsAppMessage({
              orderNumber: generatedOrderNumber,
              name: formData.name,
              address: formData.address,
              phone: formData.phone,
              notes: formData.notes,
              paymentMethod: formData.paymentMethod,
              cartItems: cartItems,
              totalFormatted: totalFormatted,
            });

            const waUrl = createWhatsAppUrl(targetWaNumber, whatsappMessage);

            if (typeof window !== 'undefined') {
              window.open(waUrl, '_blank', 'noopener,noreferrer');
            }

            setIsSubmitting(false);
            onClose();
          }
        } catch (err) {
          console.error('Network / Supabase Exception:', err);
          setCheckoutError('Terjadi kendala saat menghubungi database. Silakan coba kembali.');
          setIsSubmitting(false);
          return;
        }
      } else {
        if (typeof window !== 'undefined') {
          try {
            localStorage.removeItem('toko_titik_cart');
          } catch (e) {
            console.warn('LocalStorage error:', e);
          }
        }

        if (onClearCart) {
          onClearCart();
        }

        if (onOrderPlaced) {
          onOrderPlaced({
            orderNumber: generatedOrderNumber,
            customerName: formData.name.trim(),
            totalFormatted: totalFormatted,
            orderedItems: cartItems,
          });
        }

        const whatsappMessage = formatWhatsAppMessage({
          orderNumber: generatedOrderNumber,
          name: formData.name,
          address: formData.address,
          phone: formData.phone,
          notes: formData.notes,
          paymentMethod: formData.paymentMethod,
          cartItems: cartItems,
          totalFormatted: totalFormatted,
        });

        const waUrl = createWhatsAppUrl(targetWaNumber, whatsappMessage);

        if (typeof window !== 'undefined') {
          window.open(waUrl, '_blank', 'noopener,noreferrer');
        }

        setIsSubmitting(false);
        onClose();
      }
    }
  };

  if (!isOpen) {
    return null;
  }

  let cartBodyContent = null;
  if (!cartItems || cartItems.length === 0) {
    cartBodyContent = (
      <div className="flex flex-1 flex-col items-center justify-center p-8 text-center bg-[#FFFDF5]">
        <div className="flex h-16 w-16 items-center justify-center border-2 border-black bg-[#FFE600] text-black shadow-[3px_3px_0px_#000000] mb-4">
          <ShoppingBag className="h-8 w-8 stroke-[2.5]" />
        </div>
        <h3 className="font-sans text-base font-black uppercase text-black">
          KERANJANG ANDA KOSONG
        </h3>
        <p className="mt-1.5 text-xs font-bold text-stone-600 max-w-xs leading-relaxed">
          Belum ada produk sembako yang dipilih. Silakan pilih produk dari katalog kami.
        </p>
      </div>
    );
  } else {
    cartBodyContent = (
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-1 border-b-2 border-black">
            <span className="font-mono text-xs font-black uppercase text-black">
              DAFTAR BELANJAAN ({itemCount} ITEM)
            </span>
            <button
              type="button"
              onClick={() => {
                showRiddleConfirm(
                  'Apakah Anda yakin ingin mengosongkan semua produk dari keranjang belanja Anda?',
                  'KOSONGKAN KERANJANG',
                  () => {
                    if (onClearCart) {
                      onClearCart();
                    }
                  },
                  {
                    type: 'danger',
                    confirmText: 'YA, KOSONGKAN',
                    cancelText: 'BATAL',
                  }
                );
              }}
              className="font-mono text-[11px] font-bold text-[#FF5C00] hover:underline"
            >
              KOSONGKAN
            </button>
          </div>

          <div className="space-y-3">
            {cartItems.map((item) => {
              const itemTotal = item.price * item.quantity;

              return (
                <div
                  key={item.id}
                  className="flex items-center gap-3 border-2 border-black bg-white p-3 shadow-[3px_3px_0px_#000000]"
                >
                  <img
                    src={getProductImage(item)}
                    alt={item.name}
                    onError={handleImageError}
                    className="h-14 w-14 border border-black object-cover bg-stone-100 shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <h4 className="font-sans text-xs font-black uppercase text-black truncate">
                      {item.name}
                    </h4>
                    <p className="font-mono text-[11px] font-bold text-stone-600">
                      {item.unit} • {formatCurrency(item.price)}
                    </p>
                    <p className="font-mono text-xs font-black text-black mt-0.5">
                      {formatCurrency(itemTotal)}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <div className="flex items-center border border-black bg-stone-100 text-xs">
                      <button
                        type="button"
                        onClick={() => onDecrement(item.id)}
                        className="p-1 hover:bg-[#FFE600] text-black active:bg-black active:text-white"
                        aria-label="Kurangi item"
                      >
                        <Minus className="h-3.5 w-3.5 stroke-[3]" />
                      </button>
                      <span className="w-6 text-center font-mono font-black text-xs text-black">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onIncrement(item.id)}
                        className="p-1 hover:bg-[#FFE600] text-black active:bg-black active:text-white"
                        aria-label="Tambah item"
                      >
                        <Plus className="h-3.5 w-3.5 stroke-[3]" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      className="text-stone-400 hover:text-[#FF5C00] p-0.5"
                      title="Hapus dari keranjang"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleCheckout} id="checkout-form" className="space-y-4 pt-4 border-t-4 border-black">
          <div className="border-2 border-black bg-[#00F0FF] px-3 py-1.5 font-mono text-xs font-black uppercase text-black shadow-[2px_2px_0px_#000000]">
            FORMULIR PENGIRIMAN & PEMBAYARAN
          </div>

          <div>
            <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
              Nama Lengkap <span className="text-[#FF5C00]">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="Contoh: Ibu Rina Sastrawan"
              className="w-full border-2 border-black bg-white px-3 py-2 text-xs font-bold text-black placeholder-stone-400 shadow-[2px_2px_0px_#000000] focus:bg-[#FFF9D2] focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none"
            />
            {formErrors.name ? (
              <p className="mt-1 font-mono text-[10px] font-bold text-[#FF5C00]">{formErrors.name}</p>
            ) : null}
          </div>

          <div>
            <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
              Nomor WhatsApp Aktif <span className="text-[#FF5C00]">*</span>
            </label>
            <input
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              placeholder="Contoh: 081234567890"
              className="w-full border-2 border-black bg-white px-3 py-2 text-xs font-bold font-mono text-black placeholder-stone-400 shadow-[2px_2px_0px_#000000] focus:bg-[#FFF9D2] focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none"
            />
            {formErrors.phone ? (
              <p className="mt-1 font-mono text-[10px] font-bold text-[#FF5C00]">{formErrors.phone}</p>
            ) : null}
          </div>

          <div>
            <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
              Alamat Pengiriman Lengkap <span className="text-[#FF5C00]">*</span>
            </label>
            <textarea
              required
              rows={2}
              value={formData.address}
              onChange={(e) => handleInputChange('address', e.target.value)}
              placeholder="Nama jalan, nomor rumah, RT/RW, patokan lokasi..."
              className="w-full border-2 border-black bg-white px-3 py-2 text-xs font-bold text-black placeholder-stone-400 resize-none shadow-[2px_2px_0px_#000000] focus:bg-[#FFF9D2] focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none"
            />
            {formErrors.address ? (
              <p className="mt-1 font-mono text-[10px] font-bold text-[#FF5C00]">{formErrors.address}</p>
            ) : null}
          </div>

          <div>
            <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
              Metode Pembayaran <span className="text-[#FF5C00]">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label
                className={`flex items-center gap-2 border-2 border-black p-2.5 cursor-pointer shadow-[2px_2px_0px_#000000] transition-all ${
                  formData.paymentMethod === 'COD (Bayar di Tempat)'
                    ? 'bg-[#FFE600] font-black text-black'
                    : 'bg-white font-bold text-stone-700 hover:bg-stone-50'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD (Bayar di Tempat)"
                  checked={formData.paymentMethod === 'COD (Bayar di Tempat)'}
                  onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
                  className="accent-black"
                />
                <span className="text-xs">COD (Tunai)</span>
              </label>

              <label
                className={`flex items-center gap-2 border-2 border-black p-2.5 cursor-pointer shadow-[2px_2px_0px_#000000] transition-all ${
                  formData.paymentMethod === 'Transfer Bank / QRIS'
                    ? 'bg-[#FFE600] font-black text-black'
                    : 'bg-white font-bold text-stone-700 hover:bg-stone-50'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Transfer Bank / QRIS"
                  checked={formData.paymentMethod === 'Transfer Bank / QRIS'}
                  onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
                  className="accent-black"
                />
                <span className="text-xs">Transfer / QRIS</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
              Catatan Pesanan (Opsional)
            </label>
            <input
              type="text"
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              placeholder="Contoh: Beras tolong yang karung putih, titip di pagar..."
              className="w-full border-2 border-black bg-white px-3 py-2 text-xs font-bold text-black placeholder-stone-400 shadow-[2px_2px_0px_#000000] focus:bg-[#FFF9D2] focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none"
            />
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex justify-end font-sans animate-in fade-in duration-150">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l-4 border-black bg-[#FFFDF5] shadow-[-8px_0px_0px_#000000] animate-in slide-in-from-right duration-200">
        <div className="border-b-4 border-black bg-[#FFE600] px-5 py-4 flex items-center justify-between select-none">
          <div className="flex items-center gap-2.5">
            <div className="border-2 border-black bg-white p-1.5 shadow-[2px_2px_0px_#000000]">
              <ShoppingBag className="h-5 w-5 text-black stroke-[2.5]" />
            </div>
            <div>
              <h2 className="font-sans text-base font-black uppercase text-black">
                KERANJANG BELANJA
              </h2>
              <p className="font-mono text-[10px] font-bold text-black/70">
                TOKO TITIK • WHATSAPP CHECKOUT
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center border-2 border-black bg-white p-1.5 text-black shadow-[2px_2px_0px_#000000] hover:bg-[#FF5C00] hover:text-white active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
            aria-label="Tutup keranjang"
          >
            <X className="h-4 w-4 stroke-[3]" />
          </button>
        </div>

        {cartBodyContent}

        {cartItems && cartItems.length > 0 ? (
          <div className="border-t-4 border-black bg-white p-4 space-y-3">
            {checkoutError ? (
              <div className="flex items-start gap-2 border-2 border-black bg-[#FF5C00]/20 p-2.5 text-xs font-bold text-black">
                <AlertCircle className="h-4 w-4 text-[#FF5C00] shrink-0 mt-0.5" />
                <span>{checkoutError}</span>
              </div>
            ) : null}

            <div className="border-2 border-black bg-[#FFE600] p-3.5 shadow-[3px_3px_0px_#000000] flex items-center justify-between">
              <div>
                <span className="font-mono text-[10px] font-black uppercase text-black">
                  TOTAL PEMBAYARAN
                </span>
                <p className="font-mono text-xl font-black text-black">
                  {totalFormatted}
                </p>
              </div>
              <span className="font-mono text-xs font-black uppercase border border-black bg-white px-2 py-1 shadow-[1px_1px_0px_#000000]">
                {itemCount} BARANG
              </span>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 border-2 border-black bg-[#25D366] py-3.5 font-sans text-sm font-black uppercase text-black shadow-[4px_4px_0px_#000000] hover:bg-[#1EBE5D] hover:shadow-[5px_5px_0px_#000000] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-black" />
                  <span>MEMPROSES PESANAN...</span>
                </>
              ) : (
                <>
                  <MessageCircle className="h-5 w-5 fill-black text-[#25D366]" />
                  <span>KIRIM PESANAN KE WHATSAPP</span>
                  <ArrowRight className="h-4 w-4 stroke-[3]" />
                </>
              )}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
