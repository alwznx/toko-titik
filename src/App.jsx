import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Marquee } from './components/Marquee';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProductGrid } from './components/ProductGrid';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminProducts } from './components/admin/AdminProducts';
import { AdminOrders } from './components/admin/AdminOrders';
import { AdminCategories } from './components/admin/AdminCategories';
import { AdminSettings } from './components/admin/AdminSettings';
import { MOCK_PRODUCTS, CATEGORIES, STORE_INFO } from './data/mockProducts';
import { calculateCartTotal, calculateCartItemCount } from './utils/formatters';
import { recursiveFilter, recursiveFindItem } from './utils/filterUtils';
import {
  syncOrderStockToDatabase,
  recursiveDeductStock,
  recursiveRestoreStock,
  applyLocalStockDeduction,
  applyLocalStockRestoration,
} from './utils/stockSync';
import { supabase, isSupabaseConfigured } from './lib/supabase';

function loadInitialCart() {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem('toko_titik_cart');
      if (saved && typeof saved === 'string' && saved.length > 0) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        } else {
          return [];
        }
      } else {
        return [];
      }
    } catch (e) {
      return [];
    }
  } else {
    return [];
  }
}

function replaceProductInList(list, targetId, updatedData, index = 0, accumulator = []) {
  if (!list) {
    return [];
  } else if (!Array.isArray(list)) {
    return [];
  } else if (index >= list.length) {
    return accumulator;
  } else {
    const current = list[index];
    if (current.id === targetId) {
      return replaceProductInList(list, targetId, updatedData, index + 1, [
        ...accumulator,
        { ...current, ...updatedData },
      ]);
    } else {
      return replaceProductInList(list, targetId, updatedData, index + 1, [
        ...accumulator,
        current,
      ]);
    }
  }
}

function deleteProductFromList(list, targetId, index = 0, accumulator = []) {
  if (!list) {
    return [];
  } else if (!Array.isArray(list)) {
    return [];
  } else if (index >= list.length) {
    return accumulator;
  } else {
    const current = list[index];
    if (current.id === targetId) {
      return deleteProductFromList(list, targetId, index + 1, accumulator);
    } else {
      return deleteProductFromList(list, targetId, index + 1, [
        ...accumulator,
        current,
      ]);
    }
  }
}

function replaceOrderStatusInList(orders, targetId, nextStatus, index = 0, accumulator = []) {
  if (!orders) {
    return [];
  } else if (!Array.isArray(orders)) {
    return [];
  } else if (index >= orders.length) {
    return accumulator;
  } else {
    const current = orders[index];
    if (current.id === targetId) {
      return replaceOrderStatusInList(orders, targetId, nextStatus, index + 1, [
        ...accumulator,
        { ...current, status: nextStatus },
      ]);
    } else {
      return replaceOrderStatusInList(orders, targetId, nextStatus, index + 1, [
        ...accumulator,
        current,
      ]);
    }
  }
}

function updateCartItemQuantity(items, targetId, delta, index = 0, accumulator = []) {
  if (!items) {
    return [];
  } else if (!Array.isArray(items)) {
    return [];
  } else if (index >= items.length) {
    return accumulator;
  } else {
    const currentItem = items[index];
    if (currentItem.id === targetId) {
      const nextQuantity = currentItem.quantity + delta;
      if (nextQuantity > 0) {
        return updateCartItemQuantity(items, targetId, delta, index + 1, [
          ...accumulator,
          { ...currentItem, quantity: nextQuantity },
        ]);
      } else {
        return updateCartItemQuantity(items, targetId, delta, index + 1, accumulator);
      }
    } else {
      return updateCartItemQuantity(items, targetId, delta, index + 1, [
        ...accumulator,
        currentItem,
      ]);
    }
  }
}

function addCartItem(items, productToAdd, index = 0, itemFound = false, accumulator = []) {
  if (!items) {
    return [{ ...productToAdd, quantity: 1 }];
  } else if (!Array.isArray(items)) {
    return [{ ...productToAdd, quantity: 1 }];
  } else if (index >= items.length) {
    if (!itemFound) {
      return [...accumulator, { ...productToAdd, quantity: 1 }];
    } else {
      return accumulator;
    }
  } else {
    const currentItem = items[index];
    if (currentItem.id === productToAdd.id) {
      return addCartItem(
        items,
        productToAdd,
        index + 1,
        true,
        [...accumulator, { ...currentItem, quantity: currentItem.quantity + 1 }]
      );
    } else {
      return addCartItem(items, productToAdd, index + 1, itemFound, [
        ...accumulator,
        currentItem,
      ]);
    }
  }
}

function removeCartItem(items, targetId, index = 0, accumulator = []) {
  if (!items) {
    return [];
  } else if (!Array.isArray(items)) {
    return [];
  } else if (index >= items.length) {
    return accumulator;
  } else {
    const currentItem = items[index];
    if (currentItem.id === targetId) {
      return removeCartItem(items, targetId, index + 1, accumulator);
    } else {
      return removeCartItem(items, targetId, index + 1, [
        ...accumulator,
        currentItem,
      ]);
    }
  }
}

function buildCartMap(items, index = 0, map = {}) {
  if (!items) {
    return {};
  } else if (!Array.isArray(items)) {
    return {};
  } else if (index >= items.length) {
    return map;
  } else {
    const currentItem = items[index];
    if (currentItem && currentItem.id) {
      return buildCartMap(items, index + 1, {
        ...map,
        [currentItem.id]: currentItem.quantity,
      });
    } else {
      return buildCartMap(items, index + 1, map);
    }
  }
}

function replaceCategoryInList(categories, targetId, updatedData, index = 0, accumulator = []) {
  if (!categories) {
    return [];
  } else if (!Array.isArray(categories)) {
    return [];
  } else if (index >= categories.length) {
    return accumulator;
  } else {
    const current = categories[index];
    if (current.id === targetId) {
      return replaceCategoryInList(categories, targetId, updatedData, index + 1, [
        ...accumulator,
        { ...current, ...updatedData },
      ]);
    } else {
      return replaceCategoryInList(categories, targetId, updatedData, index + 1, [
        ...accumulator,
        current,
      ]);
    }
  }
}

function deleteCategoryFromList(categories, targetId, index = 0, accumulator = []) {
  if (!categories) {
    return [];
  } else if (!Array.isArray(categories)) {
    return [];
  } else if (index >= categories.length) {
    return accumulator;
  } else {
    const current = categories[index];
    if (current.id === targetId) {
      return deleteCategoryFromList(categories, targetId, index + 1, accumulator);
    } else {
      return deleteCategoryFromList(categories, targetId, index + 1, [
        ...accumulator,
        current,
      ]);
    }
  }
}

export default function App() {
  const [viewMode, setViewMode] = useState('store');
  const [adminTab, setAdminTab] = useState('dashboard');
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState(CATEGORIES);
  const [storeSettings, setStoreSettings] = useState({
    id: 1,
    store_name: STORE_INFO.name || 'Toko Titik',
    wa_number: STORE_INFO.phone || '6281234567890',
    marquee_text:
      '⚡ DISKON SPESIAL HARI INI ⚡ BELANJA MUDAH LANGSUNG KE WHATSAPP ⚡ GRATIS ONGKIR RADIUS TOKO ⚡ 100% PRODUK SEGAR & BERKUALITAS ⚡ TIMBANGAN PAS & AMANAH ⚡',
    store_address: STORE_INFO.address
      ? `${STORE_INFO.address}, ${STORE_INFO.city}`
      : 'Jl. Melati Raya No. 42, RT 03 / RW 05, Kel. Sukamaju, Kota Bandung, Jawa Barat',
    operational_hours: STORE_INFO.hours || 'Buka Setiap Hari: 06.30 - 21.00 WIB',
  });
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  const [activeToast, setActiveToast] = useState(null);
  const [cartItems, setCartItems] = useState(() => loadInitialCart());

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        if (cartItems && Array.isArray(cartItems)) {
          if (cartItems.length > 0) {
            localStorage.setItem('toko_titik_cart', JSON.stringify(cartItems));
          } else {
            localStorage.removeItem('toko_titik_cart');
          }
        } else {
          localStorage.removeItem('toko_titik_cart');
        }
      } catch (e) {
        console.warn('LocalStorage save error:', e);
      }
    }
  }, [cartItems]);

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedDetailProduct, setSelectedDetailProduct] = useState(null);

  const isConfigured = isSupabaseConfigured();

  const showToast = (title, message, type = 'success') => {
    setActiveToast({ title, message, type });
    setTimeout(() => {
      setActiveToast(null);
    }, 4500);
  };

  const fetchActiveProducts = async () => {
    setIsLoadingProducts(true);
    setFetchError(null);

    if (isConfigured) {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          console.warn('Supabase fetch products error:', error.message);
          setFetchError(`Koneksi database terganggu: ${error.message}.`);
          setProducts(MOCK_PRODUCTS);
        } else if (data && data.length > 0) {
          setProducts(data);
        } else {
          setProducts(MOCK_PRODUCTS);
        }
      } catch (err) {
        console.warn('Network exception during product fetch:', err);
        setFetchError('Tidak dapat terhubung ke server Supabase.');
        setProducts(MOCK_PRODUCTS);
      } finally {
        setIsLoadingProducts(false);
      }
    } else {
      setTimeout(() => {
        setProducts(MOCK_PRODUCTS);
        setIsLoadingProducts(false);
      }, 300);
    }
  };

  const fetchOrders = async () => {
    if (isConfigured) {
      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          console.warn('Supabase orders fetch note:', error.message);
        } else if (data) {
          setOrders(data);
        }
      } catch (err) {
        console.warn('Orders fetch exception:', err);
      }
    }
  };

  const fetchCategories = async () => {
    if (isConfigured) {
      try {
        const { data, error } = await supabase
          .from('categories')
          .select('*')
          .order('created_at', { ascending: true });

        if (error) {
          console.warn('Supabase categories fetch error:', error.message);
        } else if (data && data.length > 0) {
          setCategories(data);
        }
      } catch (err) {
        console.warn('Categories fetch exception:', err);
      }
    }
  };

  const fetchStoreSettings = async () => {
    if (isConfigured) {
      try {
        const { data, error } = await supabase
          .from('store_settings')
          .select('*')
          .eq('id', 1)
          .maybeSingle();

        if (error) {
          console.warn('Supabase store_settings fetch note:', error.message);
        } else if (data) {
          setStoreSettings(data);
        }
      } catch (err) {
        console.warn('Store settings fetch exception:', err);
      }
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash;
      if (hash === '#admin' || hash.startsWith('#admin/')) {
        setViewMode('admin');
      } else {
        setViewMode('store');
      }
    }

    if (isConfigured) {
      setIsAuthLoading(true);
      supabase.auth
        .getSession()
        .then(({ data: { session } }) => {
          if (session && session.user) {
            setCurrentUser(session.user);
          } else {
            setCurrentUser(null);
          }
          setIsAuthLoading(false);
        })
        .catch((err) => {
          console.warn('Auth getSession error:', err);
          setIsAuthLoading(false);
        });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session && session.user) {
          setCurrentUser(session.user);
        } else {
          setCurrentUser(null);
        }
        setIsAuthLoading(false);
      });

      fetchActiveProducts();
      fetchOrders();
      fetchCategories();
      fetchStoreSettings();

      return () => {
        subscription.unsubscribe();
      };
    } else {
      setIsAuthLoading(false);
      fetchActiveProducts();
    }
  }, [isConfigured]);

  const handleAddProduct = async (newProductData) => {
    const tempId = 'prod-' + Date.now();
    const productRecord = {
      ...newProductData,
      id: tempId,
      created_at: new Date().toISOString(),
    };

    setProducts((prev) => [productRecord, ...prev]);

    if (isConfigured) {
      try {
        const { data, error } = await supabase
          .from('products')
          .insert([
            {
              name: newProductData.name,
              category: newProductData.category,
              description: newProductData.description,
              price: newProductData.price,
              original_price: newProductData.originalPrice,
              stock: newProductData.stock,
              unit: newProductData.unit,
              image_url: newProductData.image,
              badge: newProductData.badge,
              status: newProductData.status,
            },
          ])
          .select();

        if (error) {
          showToast('Gagal Menambah Produk', error.message, 'error');
        } else if (data && data[0]) {
          setProducts((prev) => replaceProductInList(prev, tempId, data[0]));
          showToast('Produk Berhasil Ditambahkan', `${newProductData.name} telah disimpan ke database.`);
        }
      } catch (err) {
        showToast('Kesalahan Jaringan', 'Gagal menghubungi server database.', 'error');
      }
    }
  };

  const handleUpdateProduct = async (productId, updatedFields) => {
    setProducts((prev) => replaceProductInList(prev, productId, updatedFields));

    if (isConfigured) {
      try {
        const { error } = await supabase
          .from('products')
          .update({
            name: updatedFields.name,
            category: updatedFields.category,
            description: updatedFields.description,
            price: updatedFields.price,
            original_price: updatedFields.originalPrice,
            stock: updatedFields.stock,
            unit: updatedFields.unit,
            image_url: updatedFields.image,
            badge: updatedFields.badge,
            status: updatedFields.status,
            updated_at: new Date().toISOString(),
          })
          .eq('id', productId);

        if (error) {
          showToast('Gagal Memperbarui Produk', error.message, 'error');
        } else {
          showToast('Perubahan Disimpan', `${updatedFields.name} berhasil diperbarui.`);
        }
      } catch (err) {
        showToast('Kesalahan Jaringan', 'Gagal menyimpan perubahan ke database.', 'error');
      }
    }
  };

  const handleDeleteProduct = async (productId) => {
    setProducts((prev) => deleteProductFromList(prev, productId));

    if (isConfigured) {
      try {
        const { error } = await supabase
          .from('products')
          .delete()
          .eq('id', productId);

        if (error) {
          showToast('Gagal Menghapus Produk', error.message, 'error');
        } else {
          showToast('Produk Dihapus', 'Produk berhasil dihapus dari database.');
        }
      } catch (err) {
        showToast('Kesalahan Jaringan', 'Gagal menghapus produk dari database.', 'error');
      }
    }
  };

  const handleAddCategory = async (newCategoryData) => {
    setCategories((prev) => [...prev, newCategoryData]);

    if (isConfigured) {
      try {
        const { error } = await supabase
          .from('categories')
          .insert([
            {
              id: newCategoryData.id,
              name: newCategoryData.name,
              is_active: newCategoryData.is_active,
            },
          ]);

        if (error) {
          showToast('Gagal Menambah Kategori', error.message, 'error');
        } else {
          showToast('Kategori Ditambahkan', `Kategori "${newCategoryData.name}" berhasil disimpan.`);
        }
      } catch (err) {
        showToast('Kesalahan Jaringan', 'Gagal menghubungi server database.', 'error');
      }
    }
  };

  const handleUpdateCategory = async (catId, updatedFields) => {
    setCategories((prev) => replaceCategoryInList(prev, catId, updatedFields));

    if (isConfigured) {
      try {
        const { error } = await supabase
          .from('categories')
          .update({
            name: updatedFields.name,
            is_active: updatedFields.is_active,
          })
          .eq('id', catId);

        if (error) {
          showToast('Gagal Memperbarui Kategori', error.message, 'error');
        } else {
          showToast('Kategori Diperbarui', 'Perubahan kategori berhasil disimpan.');
        }
      } catch (err) {
        showToast('Kesalahan Jaringan', 'Gagal menyimpan kategori ke database.', 'error');
      }
    }
  };

  const handleDeleteCategory = async (catId) => {
    setCategories((prev) => deleteCategoryFromList(prev, catId));

    if (isConfigured) {
      try {
        const { error } = await supabase
          .from('categories')
          .delete()
          .eq('id', catId);

        if (error) {
          showToast('Gagal Menghapus Kategori', error.message, 'error');
        } else {
          showToast('Kategori Dihapus', 'Kategori telah dihapus dari database.');
        }
      } catch (err) {
        showToast('Kesalahan Jaringan', 'Gagal menghapus kategori dari database.', 'error');
      }
    }
  };

  const handleSaveStoreSettings = async (settingsData) => {
    setStoreSettings((prev) => ({ ...prev, ...settingsData }));

    if (isConfigured) {
      try {
        const { error } = await supabase
          .from('store_settings')
          .upsert({
            id: 1,
            store_name: settingsData.store_name,
            wa_number: settingsData.wa_number,
            marquee_text: settingsData.marquee_text,
            store_address: settingsData.store_address,
            operational_hours: settingsData.operational_hours,
            updated_at: new Date().toISOString(),
          });

        if (error) {
          showToast('Gagal Menyimpan Pengaturan', error.message, 'error');
        } else {
          showToast('Pengaturan Disimpan', 'Konfigurasi toko berhasil disinkronkan ke Supabase.');
        }
      } catch (err) {
        showToast('Kesalahan Jaringan', 'Gagal memperbarui pengaturan toko.', 'error');
      }
    }
  };

  const handleUpdateOrderStatus = async (orderId, nextStatus) => {
    const targetOrder = recursiveFindItem(orders, orderId);
    const oldStatus = targetOrder ? targetOrder.status : 'pending';

    setOrders((prev) => replaceOrderStatusInList(prev, orderId, nextStatus));

    if (isConfigured) {
      try {
        const { error } = await supabase
          .from('orders')
          .update({ status: nextStatus })
          .eq('id', orderId);

        if (error) {
          showToast('Gagal Mengubah Status', error.message, 'error');
          return;
        }

        if (targetOrder && targetOrder.items) {
          const itemsToSync = Array.isArray(targetOrder.items)
            ? targetOrder.items
            : JSON.parse(targetOrder.items || '[]');

          if (nextStatus === 'cancelled' && oldStatus !== 'cancelled') {
            await recursiveRestoreStock(itemsToSync, 0);
            setProducts((prevProds) => applyLocalStockRestoration(prevProds, itemsToSync, 0));
            showToast(
              'Pesanan Dibatalkan & Stok Dikembalikan',
              `Stok produk pada pesanan #${targetOrder.order_number} telah dikembalikan ke inventaris.`
            );
          } else if (oldStatus === 'cancelled' && nextStatus !== 'cancelled') {
            await recursiveDeductStock(itemsToSync, 0);
            setProducts((prevProds) => applyLocalStockDeduction(prevProds, itemsToSync, 0));
            showToast(
              'Pesanan Diaktifkan & Stok Dipotong',
              `Stok produk pada pesanan #${targetOrder.order_number} telah dipotong dari inventaris.`
            );
          } else {
            showToast(
              'Status Pesanan Diperbarui',
              `Status pesanan #${targetOrder.order_number} diubah menjadi "${nextStatus}".`
            );
          }
        } else {
          showToast('Status Pesanan Diperbarui', `Status order diubah menjadi "${nextStatus}".`);
        }
      } catch (err) {
        showToast('Kesalahan Jaringan', 'Gagal memperbarui status order.', 'error');
      }
    }
  };

  const handleOrderPlaced = ({ orderNumber, customerName, totalFormatted, orderedItems }) => {
    setCartItems([]);
    if (orderedItems && Array.isArray(orderedItems)) {
      setProducts((prevProds) => applyLocalStockDeduction(prevProds, orderedItems, 0));
    }
    fetchOrders();
    showToast(
      'Pesanan Berhasil Disimpan & Stok Dikurangi',
      `Pesanan ${orderNumber} atas nama ${customerName} (${totalFormatted}) berhasil dicatat.`
    );
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    setViewMode('admin');
    fetchOrders();
    fetchCategories();
    fetchStoreSettings();
    if (typeof window !== 'undefined') {
      window.location.hash = '#admin';
    }
    showToast('Login Berhasil', `Selamat datang kembali, ${user.email || 'Admin'}`);
  };

  const handleLogout = async () => {
    if (isConfigured) {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
    setViewMode('store');
    if (typeof window !== 'undefined') {
      window.location.hash = '';
    }
    showToast('Logout Berhasil', 'Anda telah keluar dari portal admin.');
  };

  const handleSwitchToStore = () => {
    setViewMode('store');
    if (typeof window !== 'undefined') {
      window.location.hash = '';
    }
  };

  const handleSwitchToAdmin = () => {
    setViewMode('admin');
    if (typeof window !== 'undefined') {
      window.location.hash = '#admin';
    }
  };

  const cartTotal = calculateCartTotal(cartItems);
  const cartItemCount = calculateCartItemCount(cartItems);
  const cartMap = buildCartMap(cartItems);

  const filteredProducts = recursiveFilter(
    products,
    0,
    searchQuery,
    activeCategory,
    []
  );

  const handleAddToCart = (product) => {
    if (!product) {
      return;
    } else {
      setCartItems((prev) => addCartItem(prev, product));
    }
  };

  const handleIncrement = (productId) => {
    if (!productId) {
      return;
    } else {
      setCartItems((prev) => updateCartItemQuantity(prev, productId, 1));
    }
  };

  const handleDecrement = (productId) => {
    if (!productId) {
      return;
    } else {
      setCartItems((prev) => updateCartItemQuantity(prev, productId, -1));
    }
  };

  const handleRemoveItem = (productId) => {
    if (!productId) {
      return;
    } else {
      setCartItems((prev) => removeCartItem(prev, productId));
    }
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleSelectCategory = (categoryId) => {
    if (categoryId) {
      setActiveCategory(categoryId);
    } else {
      setActiveCategory('all');
    }
  };

  const handleSearchChange = (value) => {
    if (typeof value === 'string') {
      setSearchQuery(value);
    } else if (value && value.target && typeof value.target.value === 'string') {
      setSearchQuery(value.target.value);
    } else {
      setSearchQuery('');
    }
  };

  const handleOpenProductDetail = (product) => {
    if (product) {
      setSelectedDetailProduct(product);
    }
  };

  const handleCloseProductDetail = () => {
    setSelectedDetailProduct(null);
  };

  if (viewMode === 'admin') {
    if (isAuthLoading) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#FFFDF5] p-4 bg-neo-dots font-sans">
          <div className="border-4 border-black bg-[#FFE600] p-8 shadow-[8px_8px_0px_#000000] text-center max-w-sm w-full animate-in zoom-in-95 duration-150">
            <div className="inline-flex items-center justify-center border-2 border-black bg-white p-3 shadow-[3px_3px_0px_#000000] mb-4">
              <Loader2 className="h-8 w-8 stroke-[3] text-black animate-spin" />
            </div>
            <h2 className="font-sans text-xl font-black uppercase tracking-tight text-black">
              MEMUAT SISTEM...
            </h2>
            <p className="mt-2 font-mono text-xs font-bold text-black/80">
              VERIFIKASI OTENTIKASI SUPABASE
            </p>
          </div>
          <Toast toast={activeToast} onClose={() => setActiveToast(null)} />
        </div>
      );
    } else if (!currentUser) {
      return (
        <>
          <AdminLogin
            onLoginSuccess={handleLoginSuccess}
            onBackToStore={handleSwitchToStore}
          />
          <Toast toast={activeToast} onClose={() => setActiveToast(null)} />
        </>
      );
    } else {
      let adminTabContent = null;
      if (adminTab === 'products') {
        adminTabContent = (
          <AdminProducts
            products={products}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            isLoading={isLoadingProducts}
            categories={categories}
          />
        );
      } else if (adminTab === 'orders') {
        adminTabContent = (
          <AdminOrders
            orders={orders}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onRefreshOrders={fetchOrders}
          />
        );
      } else if (adminTab === 'categories') {
        adminTabContent = (
          <AdminCategories
            categories={categories}
            onAddCategory={handleAddCategory}
            onUpdateCategory={handleUpdateCategory}
            onDeleteCategory={handleDeleteCategory}
          />
        );
      } else if (adminTab === 'settings') {
        adminTabContent = (
          <AdminSettings
            storeSettings={storeSettings}
            onSaveSettings={handleSaveStoreSettings}
          />
        );
      } else {
        adminTabContent = (
          <AdminDashboard
            products={products}
            orders={orders}
            onNavigateToProducts={() => setAdminTab('products')}
            onNavigateToOrders={() => setAdminTab('orders')}
          />
        );
      }

      return (
        <>
          <AdminLayout
            activeTab={adminTab}
            onSelectTab={setAdminTab}
            currentUser={currentUser}
            onLogout={handleLogout}
            onSwitchToStore={handleSwitchToStore}
            storeSettings={storeSettings}
          >
            {adminTabContent}
          </AdminLayout>
          <Toast toast={activeToast} onClose={() => setActiveToast(null)} />
        </>
      );
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF5] text-black font-sans">
      <Marquee marqueeText={storeSettings.marquee_text} />

      <Navbar
        cartCount={cartItemCount}
        cartTotal={cartTotal}
        onOpenCart={() => setIsCartOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onClearSearch={() => setSearchQuery('')}
        storeName={storeSettings.store_name}
        storeSettings={storeSettings}
      />

      <main className="flex-1">
        <Hero
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
          totalProductsCount={products.length}
          categories={categories}
        />

        <ProductGrid
          products={filteredProducts}
          cartMap={cartMap}
          onAddToCart={handleAddToCart}
          onIncrement={handleIncrement}
          onDecrement={handleDecrement}
          onOpenDetail={handleOpenProductDetail}
          onResetFilters={() => {
            setActiveCategory('all');
            setSearchQuery('');
          }}
          activeCategory={activeCategory}
          searchQuery={searchQuery}
          isLoading={isLoadingProducts}
          fetchError={fetchError}
          onRetryFetch={fetchActiveProducts}
        />
      </main>

      <Footer onOpenAdmin={handleSwitchToAdmin} storeSettings={storeSettings} />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onIncrement={handleIncrement}
        onDecrement={handleDecrement}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onOrderPlaced={handleOrderPlaced}
        targetWaNumber={storeSettings.wa_number}
      />

      <ProductDetailModal
        isOpen={selectedDetailProduct !== null}
        product={selectedDetailProduct}
        cartQuantity={
          selectedDetailProduct && typeof cartMap[selectedDetailProduct.id] === 'number'
            ? cartMap[selectedDetailProduct.id]
            : 0
        }
        onClose={handleCloseProductDetail}
        onAddToCart={handleAddToCart}
        onIncrement={handleIncrement}
        onDecrement={handleDecrement}
      />

      <Toast toast={activeToast} onClose={() => setActiveToast(null)} />
    </div>
  );
}
