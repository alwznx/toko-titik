import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Save,
  AlertCircle,
  UploadCloud,
  Image as ImageIcon,
  CheckCircle2,
  Trash2,
  Loader2,
  Link as LinkIcon,
} from 'lucide-react';
import { CATEGORIES } from '../../data/mockProducts';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import {
  FALLBACK_PRODUCT_IMAGE,
  getProductImage,
  handleImageError,
  generateStorageFilePath,
} from '../../utils/imageUtils';

function findCategoryLabel(categoriesList, targetId, index = 0) {
  if (!categoriesList) {
    return 'Lainnya';
  } else if (!Array.isArray(categoriesList)) {
    return 'Lainnya';
  } else if (index >= categoriesList.length) {
    return 'Lainnya';
  } else {
    const cat = categoriesList[index];
    if (cat && cat.id === targetId) {
      return cat.name || cat.label || cat.id;
    } else {
      return findCategoryLabel(categoriesList, targetId, index + 1);
    }
  }
}

function getSelectableCategories(categoriesList, index = 0, accumulator = []) {
  if (!categoriesList) {
    return [];
  } else if (!Array.isArray(categoriesList)) {
    return [];
  } else if (index >= categoriesList.length) {
    return accumulator;
  } else {
    const cat = categoriesList[index];
    if (cat && cat.id !== 'all') {
      return getSelectableCategories(categoriesList, index + 1, [...accumulator, cat]);
    } else {
      return getSelectableCategories(categoriesList, index + 1, accumulator);
    }
  }
}

export function ProductModal({
  isOpen,
  onClose,
  onSave,
  initialProduct = null,
  isSaving = false,
  categories = CATEGORIES,
}) {
  const fileInputRef = useRef(null);
  const selectableCategories = getSelectableCategories(categories);

  const [formData, setFormData] = useState({
    name: '',
    category: 'sembako',
    categoryLabel: 'Sembako',
    price: '',
    originalPrice: '',
    stock: '20',
    unit: '1 Kg',
    image: '',
    description: '',
    status: 'active',
    badge: '',
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [imageSourceMode, setImageSourceMode] = useState('upload');
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    if (initialProduct) {
      const existingImg = initialProduct.image || initialProduct.image_url || '';
      const initialCatId = initialProduct.category || 'sembako';
      const initialCatLabel = initialProduct.categoryLabel || findCategoryLabel(categories, initialCatId);

      setFormData({
        name: initialProduct.name || '',
        category: initialCatId,
        categoryLabel: initialCatLabel,
        price: initialProduct.price !== undefined ? String(initialProduct.price) : '',
        originalPrice: initialProduct.originalPrice ? String(initialProduct.originalPrice) : '',
        stock: initialProduct.stock !== undefined ? String(initialProduct.stock) : '20',
        unit: initialProduct.unit || '1 Pcs',
        image: existingImg,
        description: initialProduct.description || '',
        status: initialProduct.status || 'active',
        badge: initialProduct.badge || '',
      });
      setPreviewUrl(existingImg);
      setSelectedFile(null);
      setUploadError('');
    } else {
      const defaultCatId = selectableCategories.length > 0 ? selectableCategories[0].id : 'sembako';
      const defaultCatLabel = findCategoryLabel(categories, defaultCatId);

      setFormData({
        name: '',
        category: defaultCatId,
        categoryLabel: defaultCatLabel,
        price: '',
        originalPrice: '',
        stock: '20',
        unit: '1 Kg',
        image: '',
        description: '',
        status: 'active',
        badge: '',
      });
      setPreviewUrl('');
      setSelectedFile(null);
      setUploadError('');
    }
    setFormErrors({});
  }, [initialProduct, isOpen, categories]);

  if (!isOpen) {
    return null;
  }

  const handleChange = (field, value) => {
    let updatedCategoryLabel = formData.categoryLabel;

    if (field === 'category') {
      updatedCategoryLabel = findCategoryLabel(categories, value);
    }

    if (field === 'image') {
      setPreviewUrl(value);
    }

    setFormData((prev) => ({
      ...prev,
      [field]: value,
      ...(field === 'category' ? { categoryLabel: updatedCategoryLabel } : {}),
    }));

    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleFileSelect = (e) => {
    setUploadError('');
    if (e.target && e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];

      if (!file.type.startsWith('image/')) {
        setUploadError('File harus berupa format gambar (JPEG, PNG, WEBP).');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setUploadError('Ukuran gambar maksimal 5 MB.');
        return;
      }

      setSelectedFile(file);
      const localUrl = URL.createObjectURL(file);
      setPreviewUrl(localUrl);
    }
  };

  const handleClearImage = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    setFormData((prev) => ({ ...prev, image: '' }));
    setUploadError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validate = () => {
    const errors = {};
    let isValid = true;

    if (!formData.name || formData.name.trim().length === 0) {
      errors.name = 'Nama produk wajib diisi';
      isValid = false;
    }

    if (!formData.price || Number(formData.price) <= 0) {
      errors.price = 'Harga wajib berupa angka positif';
      isValid = false;
    }

    if (formData.stock === '' || Number(formData.stock) < 0) {
      errors.stock = 'Jumlah stok tidak boleh kosong / negatif';
      isValid = false;
    }

    if (!formData.unit || formData.unit.trim().length === 0) {
      errors.unit = 'Satuan kemasan wajib diisi';
      isValid = false;
    }

    setFormErrors(errors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploadError('');

    const isValid = validate();
    if (!isValid) {
      return;
    }

    let finalImageUrl = formData.image ? formData.image.trim() : '';

    if (selectedFile) {
      setIsUploadingImage(true);
      if (isSupabaseConfigured()) {
        try {
          const filePath = generateStorageFilePath(selectedFile);

          const { data: uploadData, error: uploadErr } = await supabase.storage
            .from('product-images')
            .upload(filePath, selectedFile, {
              cacheControl: '3600',
              upsert: true,
            });

          if (uploadErr) {
            console.error('Supabase storage upload error:', uploadErr);
            setUploadError(`Gagal mengunggah foto (${uploadErr.message}). Pastikan bucket 'product-images' telah dibuat.`);
            setIsUploadingImage(false);
            return;
          } else {
            const { data: publicUrlData } = supabase.storage
              .from('product-images')
              .getPublicUrl(filePath);

            if (publicUrlData && publicUrlData.publicUrl) {
              finalImageUrl = publicUrlData.publicUrl;
            } else {
              finalImageUrl = FALLBACK_PRODUCT_IMAGE;
            }
          }
        } catch (err) {
          console.error('Storage exception:', err);
          setUploadError('Terjadi kendala jaringan saat mengunggah foto produk.');
          setIsUploadingImage(false);
          return;
        }
      } else {
        finalImageUrl = previewUrl || FALLBACK_PRODUCT_IMAGE;
      }
      setIsUploadingImage(false);
    } else if (!finalImageUrl || finalImageUrl.length === 0) {
      finalImageUrl = FALLBACK_PRODUCT_IMAGE;
    }

    const payload = {
      name: formData.name.trim(),
      category: formData.category,
      categoryLabel: formData.categoryLabel,
      price: Number(formData.price),
      originalPrice: formData.originalPrice ? Number(formData.originalPrice) : null,
      stock: Number(formData.stock),
      unit: formData.unit.trim(),
      image: finalImageUrl,
      image_url: finalImageUrl,
      description: formData.description.trim(),
      status: formData.status,
      badge: formData.badge.trim() || null,
    };

    onSave(payload);
  };

  const isEditing = initialProduct && initialProduct.id;
  const isBusy = isSaving || isUploadingImage;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 font-sans animate-in fade-in duration-150 select-none">
      <div className="relative w-full max-w-lg border-4 border-black bg-white shadow-[8px_8px_0px_#000000] overflow-hidden">
        <div className="flex items-center justify-between border-b-4 border-black bg-[#FFE600] px-5 py-3">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full border border-black bg-[#FF5C00]" />
              <span className="h-3 w-3 rounded-full border border-black bg-[#FFE600]" />
              <span className="h-3 w-3 rounded-full border border-black bg-[#A3E635]" />
            </div>
            <div>
              <h2 className="font-sans text-xs font-black uppercase text-black ml-1.5">
                {isEditing ? 'EDIT PRODUK' : 'TAMBAH PRODUK BARU'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border-2 border-black bg-white p-1 text-black shadow-[2px_2px_0px_#000000] hover:bg-[#FF5C00] hover:text-white active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            <X className="h-4 w-4 stroke-[3]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {uploadError ? (
            <div className="flex items-start gap-2.5 border-2 border-black bg-[#FF5C00] p-3 text-xs font-bold text-white shadow-[2px_2px_0px_#000000]">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 stroke-[2.5]" />
              <span>{uploadError}</span>
            </div>
          ) : null}

          <div>
            <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
              Nama Produk <span className="text-[#FF5C00]">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="Contoh: Beras Pandan Wangi Super"
              className="w-full border-2 border-black bg-[#FFFDF5] px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_#000000] focus:bg-white focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none"
            />
            {formErrors.name ? (
              <p className="mt-1 font-mono text-[10px] font-bold text-[#FF5C00]">{formErrors.name}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
                Kategori <span className="text-[#FF5C00]">*</span>
              </label>
              <select
                value={formData.category}
                onChange={(e) => handleChange('category', e.target.value)}
                className="w-full border-2 border-black bg-white px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_#000000] focus:outline-none"
              >
                {selectableCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name || c.label || c.id}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
                Status Publikasi <span className="text-[#FF5C00]">*</span>
              </label>
              <select
                value={formData.status}
                onChange={(e) => handleChange('status', e.target.value)}
                className="w-full border-2 border-black bg-white px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_#000000] focus:outline-none"
              >
                <option value="active">Active (Tampil di Katalog)</option>
                <option value="draft">Draft (Disembunyikan)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
                Harga Jual (Rp) <span className="text-[#FF5C00]">*</span>
              </label>
              <input
                type="number"
                required
                min="0"
                value={formData.price}
                onChange={(e) => handleChange('price', e.target.value)}
                placeholder="78000"
                className="w-full border-2 border-black bg-[#FFFDF5] px-3 py-2 text-xs font-bold font-mono text-black shadow-[2px_2px_0px_#000000] focus:bg-white focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none"
              />
              {formErrors.price ? (
                <p className="mt-1 font-mono text-[10px] font-bold text-[#FF5C00]">{formErrors.price}</p>
              ) : null}
            </div>

            <div>
              <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
                Harga Coret / Promo (Rp)
              </label>
              <input
                type="number"
                min="0"
                value={formData.originalPrice}
                onChange={(e) => handleChange('originalPrice', e.target.value)}
                placeholder="82000 (Opsional)"
                className="w-full border-2 border-black bg-[#FFFDF5] px-3 py-2 text-xs font-bold font-mono text-black shadow-[2px_2px_0px_#000000] focus:bg-white focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
                Jumlah Stok <span className="text-[#FF5C00]">*</span>
              </label>
              <input
                type="number"
                required
                min="0"
                value={formData.stock}
                onChange={(e) => handleChange('stock', e.target.value)}
                placeholder="25"
                className="w-full border-2 border-black bg-[#FFFDF5] px-3 py-2 text-xs font-bold font-mono text-black shadow-[2px_2px_0px_#000000] focus:bg-white focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none"
              />
              {formErrors.stock ? (
                <p className="mt-1 font-mono text-[10px] font-bold text-[#FF5C00]">{formErrors.stock}</p>
              ) : null}
            </div>

            <div>
              <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
                Satuan / Kemasan <span className="text-[#FF5C00]">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.unit}
                onChange={(e) => handleChange('unit', e.target.value)}
                placeholder="5 Kg / 2 Liter / 1 Pcs"
                className="w-full border-2 border-black bg-[#FFFDF5] px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_#000000] focus:bg-white focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none"
              />
              {formErrors.unit ? (
                <p className="mt-1 font-mono text-[10px] font-bold text-[#FF5C00]">{formErrors.unit}</p>
              ) : null}
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
              Badge Promo / Label Khusus
            </label>
            <input
              type="text"
              value={formData.badge}
              onChange={(e) => handleChange('badge', e.target.value)}
              placeholder="Terlaris / Promo / Segar Tiap Hari (Opsional)"
              className="w-full border-2 border-black bg-[#FFFDF5] px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_#000000] focus:bg-white focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none"
            />
          </div>

          <div className="space-y-2 pt-2 border-t-2 border-black">
            <div className="flex items-center justify-between">
              <label className="block font-mono text-[11px] font-black uppercase text-black">
                FOTO PRODUK SEMBAKO
              </label>
              <div className="flex border-2 border-black bg-stone-100 p-0.5 text-[10px] font-black uppercase">
                <button
                  type="button"
                  onClick={() => setImageSourceMode('upload')}
                  className={`px-2 py-0.5 transition-colors ${
                    imageSourceMode === 'upload'
                      ? 'bg-[#FFE600] text-black border border-black shadow-[1px_1px_0px_#000000]'
                      : 'text-stone-600 hover:text-black'
                  }`}
                >
                  UPLOAD FILE
                </button>
                <button
                  type="button"
                  onClick={() => setImageSourceMode('url')}
                  className={`px-2 py-0.5 transition-colors ${
                    imageSourceMode === 'url'
                      ? 'bg-[#FFE600] text-black border border-black shadow-[1px_1px_0px_#000000]'
                      : 'text-stone-600 hover:text-black'
                  }`}
                >
                  INPUT URL
                </button>
              </div>
            </div>

            {imageSourceMode === 'upload' ? (
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />

                {previewUrl ? (
                  <div className="flex items-center justify-between gap-3 border-2 border-black bg-[#FFFDF5] p-3 shadow-[2px_2px_0px_#000000]">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={previewUrl}
                        alt="Preview Produk"
                        onError={handleImageError}
                        className="h-14 w-14 border-2 border-black object-cover bg-stone-200 shrink-0"
                      />
                      <div className="min-w-0 text-xs font-bold">
                        <p className="text-black truncate">
                          {selectedFile ? selectedFile.name : 'Foto Terpasang'}
                        </p>
                        <p className="text-[10px] text-stone-600 font-mono">
                          {selectedFile
                            ? `${(selectedFile.size / 1024).toFixed(1)} KB (Siap upload)`
                            : 'Supabase Storage / Remote'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="border border-black bg-white px-2.5 py-1 text-[11px] font-mono font-black uppercase text-black hover:bg-[#FFE600]"
                      >
                        GANTI
                      </button>
                      <button
                        type="button"
                        onClick={handleClearImage}
                        className="border border-black bg-white p-1 text-[#FF5C00] hover:bg-[#FF5C00] hover:text-white"
                        title="Hapus foto"
                      >
                        <Trash2 className="h-4 w-4 stroke-[2.5]" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center justify-center border-2 border-dashed border-black bg-[#FFFDF5] p-6 text-center hover:bg-yellow-50 transition-all cursor-pointer group shadow-[2px_2px_0px_#000000]"
                  >
                    <div className="flex h-10 w-10 items-center justify-center border-2 border-black bg-[#FFE600] text-black shadow-[2px_2px_0px_#000000] group-hover:scale-105 transition-transform mb-2">
                      <UploadCloud className="h-5 w-5 stroke-[2.5]" />
                    </div>
                    <p className="text-xs font-black uppercase text-black">
                      KLIK UNTUK MEMILIH FOTO DARI PERANGKAT
                    </p>
                    <p className="text-[10px] font-mono text-stone-600 mt-0.5">
                      PNG, JPG, WEBP hingga 5 MB (Otomatis diupload ke Supabase Storage)
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <input
                  type="url"
                  value={formData.image}
                  onChange={(e) => handleChange('image', e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full border-2 border-black bg-[#FFFDF5] px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_#000000] focus:bg-white focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
              Deskripsi Singkat Produk
            </label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Tuliskan detail berat, mutu, atau keunggulan produk..."
              className="w-full border-2 border-black bg-[#FFFDF5] px-3 py-2 text-xs font-bold text-black resize-none shadow-[2px_2px_0px_#000000] focus:bg-white focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t-2 border-black">
            <button
              type="button"
              onClick={onClose}
              disabled={isBusy}
              className="border-2 border-black bg-white px-4 py-2 text-xs font-mono font-black uppercase text-black shadow-[2px_2px_0px_#000000] hover:bg-stone-100 transition-colors disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isBusy}
              className="inline-flex items-center gap-2 border-2 border-black bg-[#FFE600] px-5 py-2 text-xs font-sans font-black uppercase text-black shadow-[3px_3px_0px_#000000] hover:bg-[#FFD600] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-60"
            >
              {isBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin stroke-[3]" />
              ) : (
                <Save className="h-3.5 w-3.5 stroke-[3]" />
              )}
              <span>
                {isUploadingImage
                  ? 'MENGUNGGAH FOTO...'
                  : isSaving
                  ? 'MENYIMPAN...'
                  : 'SIMPAN PRODUK'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
