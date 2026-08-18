import React from 'react';
import {
  Package,
  ShoppingBag,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  Plus,
  Clock,
  BarChart3,
  PieChart as PieIcon,
  Flame,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { formatCurrency } from '../../utils/formatters';
import { getProductImage, handleImageError } from '../../utils/imageUtils';
import {
  aggregateDailyRevenue,
  aggregateCategoryDistribution,
  parseNumeric,
  CATEGORY_COLORS,
} from '../../utils/analyticsUtils';

function calculateTotalRevenue(orders, index = 0, currentSum = 0) {
  if (!orders) {
    return 0;
  } else if (!Array.isArray(orders)) {
    return 0;
  } else if (index >= orders.length) {
    return currentSum;
  } else {
    const order = orders[index];
    const rawVal = order && order.total_price != null ? order.total_price : 0;
    const orderTotal = parseNumeric(rawVal);

    if (order && order.status !== 'cancelled') {
      return calculateTotalRevenue(orders, index + 1, currentSum + orderTotal);
    } else {
      return calculateTotalRevenue(orders, index + 1, currentSum);
    }
  }
}

function countTotalOrders(orders, index = 0, currentCount = 0) {
  if (!orders) {
    return 0;
  } else if (!Array.isArray(orders)) {
    return 0;
  } else if (index >= orders.length) {
    return currentCount;
  } else {
    const order = orders[index];
    if (order) {
      return countTotalOrders(orders, index + 1, currentCount + 1);
    } else {
      return countTotalOrders(orders, index + 1, currentCount);
    }
  }
}

function countOrdersByStatus(orders, targetStatus, index = 0, currentCount = 0) {
  if (!orders) {
    return 0;
  } else if (!Array.isArray(orders)) {
    return 0;
  } else if (index >= orders.length) {
    return currentCount;
  } else {
    const order = orders[index];
    if (order && order.status === targetStatus) {
      return countOrdersByStatus(orders, targetStatus, index + 1, currentCount + 1);
    } else {
      return countOrdersByStatus(orders, targetStatus, index + 1, currentCount);
    }
  }
}

function findLowStockProducts(products, threshold = 10, index = 0, accumulator = []) {
  if (!products) {
    return [];
  } else if (!Array.isArray(products)) {
    return [];
  } else if (index >= products.length) {
    return accumulator;
  } else {
    const product = products[index];
    const stockQty = typeof product.stock === 'number' ? product.stock : parseNumeric(product.stock);
    if (stockQty <= threshold && product.status === 'active') {
      return findLowStockProducts(products, threshold, index + 1, [...accumulator, product]);
    } else {
      return findLowStockProducts(products, threshold, index + 1, accumulator);
    }
  }
}

function countActiveProducts(products, index = 0, currentCount = 0) {
  if (!products) {
    return 0;
  } else if (!Array.isArray(products)) {
    return 0;
  } else if (index >= products.length) {
    return currentCount;
  } else {
    const product = products[index];
    if (product && product.status === 'active') {
      return countActiveProducts(products, index + 1, currentCount + 1);
    } else {
      return countActiveProducts(products, index + 1, currentCount);
    }
  }
}

function RevenueTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="border-2 border-black bg-white p-3 shadow-[3px_3px_0px_#000000] font-mono text-xs select-none">
        <p className="font-black text-black uppercase border-b-2 border-black pb-1 mb-1.5">
          TANGGAL: {label}
        </p>
        <p className="font-black text-black">
          Pendapatan: <span className="text-[#FF5C00]">{formatCurrency(data.revenue || 0)}</span>
        </p>
        <p className="font-bold text-stone-600 mt-0.5">
          Pesanan: {data.ordersCount || 0} Transaksi
        </p>
      </div>
    );
  }
  return null;
}

function CategoryTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="border-2 border-black bg-white p-3 shadow-[3px_3px_0px_#000000] font-mono text-xs select-none">
        <p className="font-black text-black uppercase border-b-2 border-black pb-1 mb-1.5">
          {data.name}
        </p>
        <p className="font-black text-black">
          Jumlah: {data.count} Produk
        </p>
      </div>
    );
  }
  return null;
}

export function AdminDashboard({
  products = [],
  orders = [],
  onNavigateToProducts,
  onNavigateToOrders,
}) {
  const totalRevenue = calculateTotalRevenue(orders);
  const totalOrdersCount = countTotalOrders(orders);
  const completedOrdersCount = countOrdersByStatus(orders, 'completed');
  const pendingOrdersCount = countOrdersByStatus(orders, 'pending');
  const activeProductsCount = countActiveProducts(products);
  const lowStockList = findLowStockProducts(products, 10);

  const dailyRevenueData = aggregateDailyRevenue(orders);
  const categoryDistributionData = aggregateCategoryDistribution(products);

  return (
    <div className="space-y-8 select-none font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b-4 border-black pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="flex h-3 w-3 bg-[#FFE600] border border-black shadow-[1px_1px_0px_#000000]"></span>
            <span className="font-mono text-xs font-black uppercase tracking-widest text-[#FF5C00]">
              RINGKASAN OPERASIONAL & ANALITIK
            </span>
          </div>
          <h1 className="font-sans text-2xl sm:text-3xl font-black uppercase tracking-tight text-black">
            DASHBOARD TOKO TITIK
          </h1>
          <p className="font-mono text-xs font-bold text-stone-600 mt-1">
            PANTAU PERFORMA PENJUALAN, DISTRIBUSI STOK, & TRANSAKSI REAL-TIME
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onNavigateToProducts}
            className="inline-flex items-center gap-2 border-2 border-black bg-[#FFE600] px-4 py-2 font-sans text-xs font-black uppercase text-black shadow-[3px_3px_0px_#000000] hover:bg-[#FFD600] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
            <span>Kelola Produk</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="border-2 border-black bg-white p-4 shadow-[4px_4px_0px_#000000]">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-black uppercase text-black">TOTAL KATALOG</span>
            <div className="border-2 border-black bg-[#FFE600] p-1.5 shadow-[2px_2px_0px_#000000]">
              <Package className="h-4 w-4 stroke-[2.5]" />
            </div>
          </div>
          <div className="mt-3">
            <span className="font-mono text-3xl font-black text-black">
              {products.length}
            </span>
            <span className="ml-2 border border-black bg-[#A3E635] px-1.5 py-0.5 font-mono text-[10px] font-black uppercase">
              {activeProductsCount} AKTIF
            </span>
          </div>
        </div>

        <div className="border-2 border-black bg-[#00F0FF] p-4 shadow-[4px_4px_0px_#000000] text-black">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-black uppercase text-black">TOTAL PESANAN</span>
            <div className="border-2 border-black bg-white p-1.5 shadow-[2px_2px_0px_#000000]">
              <ShoppingBag className="h-4 w-4 stroke-[2.5]" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-black text-black">
              {totalOrdersCount}
            </span>
            <span className="border border-black bg-white px-1.5 py-0.5 font-mono text-[10px] font-black uppercase">
              {pendingOrdersCount} PENDING
            </span>
          </div>
        </div>

        <div className="border-2 border-black bg-[#A3E635] p-4 shadow-[4px_4px_0px_#000000] text-black">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-black uppercase text-black">TOTAL PENJUALAN</span>
            <div className="border-2 border-black bg-white p-1.5 shadow-[2px_2px_0px_#000000]">
              <TrendingUp className="h-4 w-4 stroke-[2.5]" />
            </div>
          </div>
          <div className="mt-3">
            <span className="font-mono text-2xl sm:text-3xl font-black text-black truncate block">
              {formatCurrency(totalRevenue)}
            </span>
            <p className="font-mono text-[10px] font-bold text-black/80 mt-0.5">
              DARI {totalOrdersCount} PESANAN TERCATAT
            </p>
          </div>
        </div>

        <div className="border-2 border-black bg-[#FF5C00] p-4 shadow-[4px_4px_0px_#000000] text-white">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-black uppercase text-white">PERLU RESTOCK</span>
            <div className="border-2 border-black bg-white text-black p-1.5 shadow-[2px_2px_0px_#000000]">
              <AlertTriangle className="h-4 w-4 stroke-[2.5]" />
            </div>
          </div>
          <div className="mt-3">
            <span className="font-mono text-3xl font-black text-white">
              {lowStockList.length}
            </span>
            <span className="ml-2 border border-black bg-[#FFE600] text-black px-1.5 py-0.5 font-mono text-[10px] font-black uppercase">
              STOK ≤ 10
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 border-2 border-black bg-white p-5 sm:p-6 shadow-[5px_5px_0px_#000000]">
          <div className="flex items-center justify-between border-b-2 border-black pb-4 mb-6">
            <div className="flex items-center gap-2">
              <div className="border-2 border-black bg-[#00F0FF] p-1 shadow-[2px_2px_0px_#000000]">
                <BarChart3 className="h-4 w-4 text-black stroke-[2.5]" />
              </div>
              <div>
                <h3 className="font-sans text-base font-black uppercase tracking-tight text-black">
                  TREN PENJUALAN HARIAN
                </h3>
                <p className="font-mono text-[11px] font-bold text-stone-500">
                  GRAFIK PENDAPATAN DARI PESANAN TERCATAT
                </p>
              </div>
            </div>
            <div className="border border-black bg-[#FFE600] px-2 py-0.5 font-mono text-[10px] font-black uppercase">
              BAR CHART
            </div>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dailyRevenueData}
                margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" vertical={false} />
                <XAxis
                  dataKey="date"
                  stroke="#000000"
                  tick={{ fill: '#000000', fontSize: 11, fontFamily: 'monospace', fontWeight: 'bold' }}
                  tickLine={{ stroke: '#000000', strokeWidth: 1.5 }}
                  axisLine={{ stroke: '#000000', strokeWidth: 2 }}
                />
                <YAxis
                  stroke="#000000"
                  tick={{ fill: '#000000', fontSize: 10, fontFamily: 'monospace', fontWeight: 'bold' }}
                  tickLine={{ stroke: '#000000', strokeWidth: 1.5 }}
                  axisLine={{ stroke: '#000000', strokeWidth: 2 }}
                  tickFormatter={(val) => `Rp${val > 999 ? (val / 1000).toFixed(0) + 'k' : val}`}
                />
                <Tooltip content={<RevenueTooltip />} />
                <Bar
                  dataKey="revenue"
                  fill="#00F0FF"
                  stroke="#000000"
                  strokeWidth={2}
                  radius={[0, 0, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="border-2 border-black bg-white p-5 sm:p-6 shadow-[5px_5px_0px_#000000] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b-2 border-black pb-4 mb-4">
              <div className="flex items-center gap-2">
                <div className="border-2 border-black bg-[#FFE600] p-1 shadow-[2px_2px_0px_#000000]">
                  <PieIcon className="h-4 w-4 text-black stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="font-sans text-base font-black uppercase tracking-tight text-black">
                    PORSI KATEGORI
                  </h3>
                  <p className="font-mono text-[11px] font-bold text-stone-500">
                    DISTRIBUSI PRODUK AKTIF
                  </p>
                </div>
              </div>
              <div className="border border-black bg-[#A3E635] px-2 py-0.5 font-mono text-[10px] font-black uppercase">
                SHARE
              </div>
            </div>

            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryDistributionData}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    stroke="#000000"
                    strokeWidth={2}
                    paddingAngle={2}
                  >
                    {categoryDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip content={<CategoryTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="border-t-2 border-black pt-3 mt-2 grid grid-cols-2 gap-2">
            {categoryDistributionData.map((cat) => (
              <div key={cat.categoryId} className="flex items-center gap-2">
                <span
                  className="h-3 w-3 border border-black shrink-0"
                  style={{ backgroundColor: cat.fill }}
                ></span>
                <span className="font-mono text-[11px] font-bold text-black truncate">
                  {cat.name} ({cat.count})
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="border-2 border-black bg-white p-5 sm:p-6 shadow-[5px_5px_0px_#000000]">
        <div className="flex items-center justify-between border-b-2 border-black pb-4 mb-4">
          <div className="flex items-center gap-2">
            <div className="border-2 border-black bg-[#FF5C00] p-1 text-white shadow-[2px_2px_0px_#000000]">
              <Flame className="h-4 w-4 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-sans text-base font-black uppercase tracking-tight text-black">
                PERINGATAN STOK MENIPIS (≤ 10 UNIT)
              </h3>
              <p className="font-mono text-[11px] font-bold text-stone-500">
                PRODUK BERIKUT MEMERLUKAN RESTOCK DARI DISTRIBUTOR
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onNavigateToProducts}
            className="hidden sm:inline-flex items-center gap-1.5 font-mono text-xs font-black uppercase text-black hover:underline"
          >
            <span>Semua Produk</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {lowStockList.length === 0 ? (
          <div className="border-2 border-dashed border-stone-300 p-8 text-center font-mono text-xs font-bold text-stone-600">
            ✓ SEMUA STOK PRODUK AMAN DI ATAS 10 UNIT
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {lowStockList.map((product) => (
              <div
                key={product.id}
                className="flex items-center gap-3 border-2 border-black bg-[#FFFDF5] p-3 shadow-[2px_2px_0px_#000000]"
              >
                <img
                  src={getProductImage(product)}
                  alt={product.name}
                  onError={handleImageError}
                  className="h-12 w-12 border-2 border-black object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <h4 className="font-sans text-xs font-black uppercase text-black truncate">
                    {product.name}
                  </h4>
                  <p className="font-mono text-[11px] font-bold text-stone-600">
                    {formatCurrency(product.price)} / {product.unit}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="border border-black bg-[#FF5C00] px-1.5 py-0.2 font-mono text-[10px] font-black text-white">
                      SISA: {product.stock}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-2 border-black bg-[#FFE600] p-4 shadow-[4px_4px_0px_#000000]">
        <div className="flex items-center gap-3">
          <div className="border-2 border-black bg-black p-2 text-white">
            <ShoppingBag className="h-5 w-5 stroke-[2.5]" />
          </div>
          <div>
            <h4 className="font-sans text-sm font-black uppercase tracking-tight text-black">
              INGIN MELIHAT SEMUA DETAIL PESANAN?
            </h4>
            <p className="font-mono text-xs font-bold text-black/80">
              Akses halaman pesanan untuk verifikasi nomor WhatsApp dan pengiriman barang.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onNavigateToOrders}
          className="border-2 border-black bg-white px-4 py-2 font-sans text-xs font-black uppercase text-black shadow-[3px_3px_0px_#000000] hover:bg-black hover:text-white active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all shrink-0"
        >
          Lihat Pesanan
        </button>
      </div>
    </div>
  );
}
