import React, { useState } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Layers,
  Save,
  X,
  Loader2,
  AlertCircle,
  Tag,
} from 'lucide-react';
import { useRiddleDialog } from '../../context/DialogContext';

function filterCategoriesRecursively(categories, searchQuery, index = 0, accumulator = []) {
  if (!categories) {
    return [];
  } else if (!Array.isArray(categories)) {
    return [];
  } else if (index >= categories.length) {
    return accumulator;
  } else {
    const item = categories[index];
    let match = true;

    if (searchQuery && typeof searchQuery === 'string' && searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase().trim();
      const idMatch = item.id ? item.id.toLowerCase().includes(q) : false;
      const nameMatch = item.name ? item.name.toLowerCase().includes(q) : false;
      const labelMatch = item.label ? item.label.toLowerCase().includes(q) : false;

      if (idMatch) {
        match = true;
      } else if (nameMatch) {
        match = true;
      } else if (labelMatch) {
        match = true;
      } else {
        match = false;
      }
    } else {
      match = true;
    }

    if (match) {
      return filterCategoriesRecursively(categories, searchQuery, index + 1, [...accumulator, item]);
    } else {
      return filterCategoriesRecursively(categories, searchQuery, index + 1, accumulator);
    }
  }
}

export function AdminCategories({
  categories = [],
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  isLoading = false,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { showRiddleConfirm } = useRiddleDialog();

  const [formData, setFormData] = useState({
    id: '',
    name: '',
    is_active: true,
  });

  const filteredCategories = filterCategoriesRecursively(categories, searchQuery);

  const handleOpenAdd = () => {
    setEditingCategory(null);
    setFormData({ id: '', name: '', is_active: true });
    setErrorMessage('');
    setModalOpen(true);
  };

  const handleOpenEdit = (cat) => {
    setEditingCategory(cat);
    setFormData({
      id: cat.id,
      name: cat.name || cat.label || '',
      is_active: cat.is_active !== undefined ? cat.is_active : true,
    });
    setErrorMessage('');
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingCategory(null);
    setErrorMessage('');
  };

  const handleDeleteCategoryPrompt = (cat) => {
    const catName = cat.name || cat.label || cat.id;
    showRiddleConfirm(
      `Apakah Anda yakin ingin menghapus kategori "${catName}"? Kategori ini tidak akan lagi muncul sebagai filter di katalog pelanggan.`,
      'HAPUS KATEGORI',
      async () => {
        await onDeleteCategory(cat.id);
      },
      {
        type: 'danger',
        confirmText: 'YA, HAPUS KATEGORI',
        cancelText: 'BATALKAN',
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    const cleanName = formData.name.trim();
    if (!cleanName) {
      setErrorMessage('Nama kategori wajib diisi.');
      return;
    }

    let cleanId = formData.id.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-');
    if (!cleanId) {
      cleanId = cleanName.toLowerCase().replace(/[^a-z0-9-_]/g, '-');
    }

    setIsSaving(true);

    try {
      if (editingCategory) {
        await onUpdateCategory(editingCategory.id, {
          name: cleanName,
          is_active: formData.is_active,
        });
      } else {
        await onAddCategory({
          id: cleanId,
          name: cleanName,
          is_active: formData.is_active,
        });
      }
      handleCloseModal();
    } catch (err) {
      setErrorMessage(err.message || 'Gagal menyimpan kategori.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 font-sans select-none">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b-4 border-black pb-5">
        <div>
          <h1 className="font-sans text-2xl font-black uppercase tracking-tight text-black">
            KELOLA KATEGORI PRODUK
          </h1>
          <p className="font-mono text-xs font-bold text-stone-600 mt-1">
            TOTAL {categories.length} KATEGORI DITAMPILKAN DI KATALOG & FILTER PELANGGAN
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 border-2 border-black bg-[#FFE600] px-4 py-2 font-sans text-xs font-black uppercase text-black shadow-[3px_3px_0px_#000000] hover:bg-[#FFD600] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all self-start sm:self-auto"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>TAMBAH KATEGORI BARU</span>
        </button>
      </div>

      <div className="border-2 border-black bg-white p-3.5 shadow-[4px_4px_0px_#000000]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari ID atau nama kategori..."
            className="w-full border-2 border-black bg-[#FFFDF5] py-2 pl-9 pr-3 text-xs font-bold text-black placeholder-stone-400 shadow-[2px_2px_0px_#000000] focus:bg-white focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none"
          />
        </div>
      </div>

      <div className="border-2 border-black bg-white shadow-[4px_4px_0px_#000000] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b-2 border-black bg-[#FFE600] text-black font-mono uppercase text-xs tracking-wider">
              <tr>
                <th className="py-3 px-4">SLUG / ID</th>
                <th className="py-3 px-4">NAMA KATEGORI</th>
                <th className="py-3 px-4">STATUS PUBLIKASI</th>
                <th className="py-3 px-4 text-right">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-black/10 font-sans">
              {filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center font-mono font-bold text-stone-500">
                    Tidak ada kategori yang sesuai.
                  </td>
                </tr>
              ) : (
                filteredCategories.map((cat) => {
                  const isActive = cat.is_active !== undefined ? cat.is_active : true;
                  const catName = cat.name || cat.label || cat.id;

                  return (
                    <tr key={cat.id} className="hover:bg-yellow-50 transition-colors">
                      <td className="py-3 px-4 font-mono font-black text-black">
                        <span className="border border-black bg-stone-100 px-2 py-0.5 shadow-[1px_1px_0px_#000000]">
                          #{cat.id}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-sans font-black uppercase text-black text-sm">
                          {catName}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        {isActive ? (
                          <span className="inline-flex items-center gap-1 border border-black bg-[#A3E635] px-2 py-0.5 text-[10px] font-black uppercase text-black shadow-[1px_1px_0px_#000000]">
                            <CheckCircle2 className="h-3 w-3 stroke-[2.5]" />
                            AKTIF DI FILTER
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 border border-black bg-stone-200 px-2 py-0.5 text-[10px] font-black uppercase text-stone-700 shadow-[1px_1px_0px_#000000]">
                            <XCircle className="h-3 w-3 stroke-[2.5]" />
                            DISEMBUNYIKAN
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(cat)}
                            className="border border-black bg-white p-1.5 text-black shadow-[1px_1px_0px_#000000] hover:bg-[#FFE600] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
                            title="Edit kategori"
                          >
                            <Edit2 className="h-3.5 w-3.5 stroke-[2.5]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCategoryPrompt(cat)}
                            className="border border-black bg-white p-1.5 text-[#FF5C00] shadow-[1px_1px_0px_#000000] hover:bg-[#FF5C00] hover:text-white active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
                            title="Hapus kategori"
                          >
                            <Trash2 className="h-3.5 w-3.5 stroke-[2.5]" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen ? (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-md border-4 border-black bg-white shadow-[8px_8px_0px_#000000] overflow-hidden">
            <div className="flex items-center justify-between border-b-4 border-black bg-[#FFE600] px-5 py-3">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full border border-black bg-[#FF5C00]" />
                  <span className="h-3 w-3 rounded-full border border-black bg-[#FFE600]" />
                  <span className="h-3 w-3 rounded-full border border-black bg-[#A3E635]" />
                </div>
                <h3 className="font-sans text-xs font-black uppercase text-black ml-1.5">
                  {editingCategory ? 'EDIT KATEGORI' : 'TAMBAH KATEGORI BARU'}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                className="border-2 border-black bg-white p-1 text-black shadow-[2px_2px_0px_#000000] hover:bg-[#FF5C00] hover:text-white"
              >
                <X className="h-4 w-4 stroke-[3]" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {errorMessage ? (
                <div className="flex items-start gap-2 border-2 border-black bg-[#FF5C00] p-3 text-xs font-bold text-white shadow-[2px_2px_0px_#000000]">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 stroke-[2.5]" />
                  <span>{errorMessage}</span>
                </div>
              ) : null}

              <div>
                <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
                  Nama Kategori <span className="text-[#FF5C00]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Contoh: Sayuran & Buah Segar"
                  className="w-full border-2 border-black bg-[#FFFDF5] px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_#000000] focus:bg-white focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
                  ID / Slug URL <span className="text-stone-500">(Unik)</span>
                </label>
                <input
                  type="text"
                  disabled={Boolean(editingCategory)}
                  value={formData.id}
                  onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                  placeholder={
                    formData.name
                      ? formData.name.toLowerCase().replace(/[^a-z0-9-_]/g, '-')
                      : 'sayuran-segar'
                  }
                  className="w-full border-2 border-black bg-[#FFFDF5] px-3 py-2 text-xs font-bold font-mono text-black shadow-[2px_2px_0px_#000000] focus:bg-white focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none disabled:opacity-60"
                />
                <p className="mt-1 font-mono text-[10px] text-stone-500">
                  {editingCategory ? 'ID Slug tidak dapat diubah setelah dibuat.' : 'Otomatis digenerate dari nama jika dikosongkan.'}
                </p>
              </div>

              <div>
                <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
                  Status Publikasi
                </label>
                <select
                  value={formData.is_active ? 'active' : 'inactive'}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.value === 'active' })}
                  className="w-full border-2 border-black bg-white px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_#000000] focus:outline-none"
                >
                  <option value="active">Aktif (Tampil di Pill Filter & Katalog)</option>
                  <option value="inactive">Sembunyikan (Nonaktif)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t-2 border-black">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="border-2 border-black bg-white px-4 py-2 text-xs font-mono font-black uppercase text-black shadow-[2px_2px_0px_#000000] hover:bg-stone-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 border-2 border-black bg-[#FFE600] px-5 py-2 text-xs font-sans font-black uppercase text-black shadow-[3px_3px_0px_#000000] hover:bg-[#FFD600] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-60"
                >
                  {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5 stroke-[3]" />}
                  <span>{isSaving ? 'MENYIMPAN...' : 'SIMPAN KATEGORI'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
