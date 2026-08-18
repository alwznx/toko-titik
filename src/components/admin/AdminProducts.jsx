import React, { useState } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Package,
  Layers,
  Sparkles,
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { getProductImage, handleImageError } from '../../utils/imageUtils';
import { ProductModal } from './ProductModal';
import { CATEGORIES } from '../../data/mockProducts';
import { useRiddleDialog } from '../../context/DialogContext';

function filterAdminProducts(products, categoryId, searchQuery, statusFilter, index = 0, accumulator = []) {
  if (!products) {
    return [];
  } else if (!Array.isArray(products)) {
    return [];
  } else if (index >= products.length) {
    return accumulator;
  } else {
    const item = products[index];

    let categoryMatch = false;
    if (categoryId === 'all') {
      categoryMatch = true;
    } else if (item.category === categoryId) {
      categoryMatch = true;
    } else {
      categoryMatch = false;
    }

    let statusMatch = false;
    if (statusFilter === 'all') {
      statusMatch = true;
    } else if (item.status === statusFilter) {
      statusMatch = true;
    } else {
      statusMatch = false;
    }

    let queryMatch = true;
    if (searchQuery && searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase().trim();
      const nameMatch = item.name ? item.name.toLowerCase().includes(q) : false;
      const descMatch = item.description ? item.description.toLowerCase().includes(q) : false;
      const unitMatch = item.unit ? item.unit.toLowerCase().includes(q) : false;

      if (nameMatch) {
        queryMatch = true;
      } else if (descMatch) {
        queryMatch = true;
      } else if (unitMatch) {
        queryMatch = true;
      } else {
        queryMatch = false;
      }
    } else {
      queryMatch = true;
    }

    if (categoryMatch && statusMatch && queryMatch) {
      return filterAdminProducts(products, categoryId, searchQuery, statusFilter, index + 1, [
        ...accumulator,
        item,
      ]);
    } else {
      return filterAdminProducts(products, categoryId, searchQuery, statusFilter, index + 1, accumulator);
    }
  }
}

export function AdminProducts({
  products,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  isLoading = false,
  categories = CATEGORIES,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const filteredList = filterAdminProducts(
    products,
    selectedCategory,
    searchQuery,
    selectedStatus
  );

  const { showRiddleConfirm } = useRiddleDialog();

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setEditingProduct(product);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingProduct(null);
  };

  const handleSaveProduct = async (productData) => {
    setIsSaving(true);
    if (editingProduct && editingProduct.id) {
      await onUpdateProduct(editingProduct.id, productData);
    } else {
      await onAddProduct(productData);
    }
    setIsSaving(false);
    handleCloseModal();
  };

  const handleDeleteProductPrompt = (product) => {
    showRiddleConfirm(
      `Apakah Anda yakin ingin menghapus produk "${product.name}" (${product.unit})? Tindakan ini akan menghapus data produk secara permanen dari database.`,
      'HAPUS PRODUK DARI KATALOG',
      async () => {
        await onDeleteProduct(product.id);
      },
      {
        type: 'danger',
        confirmText: 'YA, HAPUS PRODUK',
        cancelText: 'BATALKAN',
      }
    );
  };

  return (
    <div className="space-y-6 font-sans select-none">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b-4 border-black pb-5">
        <div>
          <h1 className="font-sans text-2xl font-black uppercase tracking-tight text-black">
            KATALOG & INVENTARIS
          </h1>
          <p className="font-mono text-xs font-bold text-stone-600 mt-1">
            TOTAL {products.length} PRODUK SEMBAKO TERCATAT DI DATABASE
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddModal}
          className="inline-flex items-center gap-2 border-2 border-black bg-[#FFE600] px-4 py-2 font-sans text-xs font-black uppercase text-black shadow-[3px_3px_0px_#000000] hover:bg-[#FFD600] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all self-start sm:self-auto"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>TAMBAH PRODUK BARU</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-2 border-black bg-white p-3.5 shadow-[4px_4px_0px_#000000]">
        <div className="relative sm:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari produk / deskripsi..."
            className="w-full border-2 border-black bg-[#FFFDF5] py-2 pl-9 pr-3 text-xs font-bold text-black placeholder-stone-400 shadow-[2px_2px_0px_#000000] focus:bg-white focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none"
          />
        </div>

        <div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full border-2 border-black bg-white px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_#000000] focus:outline-none"
          >
            <option value="all">Semua Kategori</option>
            {categories.map((c) => {
              if (c.id === 'all') return null;
              return (
                <option key={c.id} value={c.id}>
                  {c.name || c.label || c.id}
                </option>
              );
            })}
          </select>
        </div>

        <div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full border-2 border-black bg-white px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_#000000] focus:outline-none"
          >
            <option value="all">Semua Status Publikasi</option>
            <option value="active">Active (Tampil)</option>
            <option value="draft">Draft (Disembunyikan)</option>
          </select>
        </div>
      </div>

      <div className="border-2 border-black bg-white shadow-[4px_4px_0px_#000000] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b-2 border-black bg-[#FFE600] text-black font-mono uppercase text-xs tracking-wider">
              <tr>
                <th className="py-3 px-4">PRODUK</th>
                <th className="py-3 px-4">KATEGORI</th>
                <th className="py-3 px-4">HARGA JUAL</th>
                <th className="py-3 px-4">STOK</th>
                <th className="py-3 px-4">STATUS</th>
                <th className="py-3 px-4 text-right">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-black/10 font-sans">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center font-mono font-bold text-stone-500">
                    Tidak ada produk yang cocok dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                filteredList.map((product) => {
                  let stockBadge = null;
                  const stockNumber = typeof product.stock === 'number' ? product.stock : 0;
                  if (stockNumber <= 5) {
                    stockBadge = (
                      <span className="inline-flex items-center gap-1 border border-black bg-[#FF5C00] px-2 py-0.5 text-[10px] font-black uppercase text-white shadow-[1px_1px_0px_#000000]">
                        <AlertTriangle className="h-2.5 w-2.5 stroke-[3]" />
                        KRITIS ({stockNumber})
                      </span>
                    );
                  } else if (stockNumber <= 15) {
                    stockBadge = (
                      <span className="inline-flex items-center gap-1 border border-black bg-[#FFE600] px-2 py-0.5 text-[10px] font-black uppercase text-black shadow-[1px_1px_0px_#000000]">
                        MENIPIS ({stockNumber})
                      </span>
                    );
                  } else {
                    stockBadge = (
                      <span className="font-mono text-black font-black">
                        {stockNumber} UNIT
                      </span>
                    );
                  }

                  let statusBadge = null;
                  if (product.status === 'active') {
                    statusBadge = (
                      <span className="inline-flex items-center gap-1 border border-black bg-[#A3E635] px-2 py-0.5 text-[10px] font-black uppercase text-black shadow-[1px_1px_0px_#000000]">
                        ACTIVE
                      </span>
                    );
                  } else {
                    statusBadge = (
                      <span className="inline-flex items-center gap-1 border border-black bg-stone-200 px-2 py-0.5 text-[10px] font-black uppercase text-stone-700 shadow-[1px_1px_0px_#000000]">
                        DRAFT
                      </span>
                    );
                  }

                  return (
                    <tr key={product.id} className="hover:bg-yellow-50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={getProductImage(product)}
                            alt={product.name}
                            onError={handleImageError}
                            className="h-11 w-11 border-2 border-black object-cover bg-stone-100 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-sans font-black uppercase text-black truncate">
                              {product.name}
                            </p>
                            <p className="text-[11px] font-bold text-stone-600 font-mono">
                              {product.unit}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-mono font-bold text-black uppercase">
                        {product.categoryLabel || product.category}
                      </td>

                      <td className="py-3 px-4 font-mono font-black text-black">
                        {formatCurrency(product.price)}
                      </td>

                      <td className="py-3 px-4">{stockBadge}</td>

                      <td className="py-3 px-4">{statusBadge}</td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(product)}
                            className="border border-black bg-white p-1.5 text-black shadow-[1px_1px_0px_#000000] hover:bg-[#FFE600] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
                            title="Edit produk"
                          >
                            <Edit2 className="h-3.5 w-3.5 stroke-[2.5]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProductPrompt(product)}
                            className="border border-black bg-white p-1.5 text-[#FF5C00] shadow-[1px_1px_0px_#000000] hover:bg-[#FF5C00] hover:text-white active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
                            title="Hapus produk"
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

      <ProductModal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveProduct}
        initialProduct={editingProduct}
        isSaving={isSaving}
        categories={categories}
      />
    </div>
  );
}
