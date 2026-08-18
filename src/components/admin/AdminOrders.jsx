import React, { useState, useEffect } from 'react';
import {
  Search,
  MessageCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Loader2,
  PackageCheck,
  RefreshCw,
  ShoppingBag,
  Layers,
  Sparkles,
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { useRiddleDialog } from '../../context/DialogContext';

function filterAdminOrdersRecursively(orders, statusFilter, searchQuery, index = 0, accumulator = []) {
  if (!orders) {
    return [];
  } else if (!Array.isArray(orders)) {
    return [];
  } else if (index >= orders.length) {
    return accumulator;
  } else {
    const order = orders[index];

    let statusMatch = false;
    if (!statusFilter) {
      statusMatch = true;
    } else if (statusFilter === 'all') {
      statusMatch = true;
    } else if (order.status === statusFilter) {
      statusMatch = true;
    } else {
      statusMatch = false;
    }

    let queryMatch = true;
    if (searchQuery && typeof searchQuery === 'string' && searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase().trim();
      const nameMatch = order.customer_name ? order.customer_name.toLowerCase().includes(q) : false;
      const phoneMatch = order.wa_number ? order.wa_number.toLowerCase().includes(q) : false;
      const orderNumMatch = order.order_number ? order.order_number.toLowerCase().includes(q) : false;
      const addrMatch = order.address ? order.address.toLowerCase().includes(q) : false;

      if (nameMatch) {
        queryMatch = true;
      } else if (phoneMatch) {
        queryMatch = true;
      } else if (orderNumMatch) {
        queryMatch = true;
      } else if (addrMatch) {
        queryMatch = true;
      } else {
        queryMatch = false;
      }
    } else {
      queryMatch = true;
    }

    if (statusMatch && queryMatch) {
      return filterAdminOrdersRecursively(orders, statusFilter, searchQuery, index + 1, [
        ...accumulator,
        order,
      ]);
    } else {
      return filterAdminOrdersRecursively(orders, statusFilter, searchQuery, index + 1, accumulator);
    }
  }
}

function insertSortedOrder(list, item, index = 0, accumulator = []) {
  if (!list || index >= list.length) {
    return [...accumulator, item];
  } else {
    const current = list[index];
    const itemTime = item && item.created_at ? new Date(item.created_at).getTime() : 0;
    const currentTime = current && current.created_at ? new Date(current.created_at).getTime() : 0;

    if (itemTime >= currentTime) {
      return [...accumulator, item, ...list.slice(index)];
    } else {
      return insertSortedOrder(list, item, index + 1, [...accumulator, current]);
    }
  }
}

function sortOrdersDescending(orders, index = 0, accumulator = []) {
  if (!orders) {
    return [];
  } else if (!Array.isArray(orders)) {
    return [];
  } else if (index >= orders.length) {
    return accumulator;
  } else {
    const nextAcc = insertSortedOrder(accumulator, orders[index]);
    return sortOrdersDescending(orders, index + 1, nextAcc);
  }
}

async function recursiveBulkUpdate(ordersList, targetStatus, onUpdateStatus, orderIndex = 0, onProgress) {
  if (!ordersList || !Array.isArray(ordersList)) {
    return { success: true, count: 0 };
  } else if (orderIndex >= ordersList.length) {
    return { success: true, count: orderIndex };
  } else {
    const currentOrder = ordersList[orderIndex];

    if (currentOrder && currentOrder.id) {
      if (onProgress) {
        onProgress(orderIndex + 1, ordersList.length);
      }

      if (currentOrder.status !== targetStatus) {
        await onUpdateStatus(currentOrder.id, targetStatus);
      }

      return recursiveBulkUpdate(ordersList, targetStatus, onUpdateStatus, orderIndex + 1, onProgress);
    } else {
      return recursiveBulkUpdate(ordersList, targetStatus, onUpdateStatus, orderIndex + 1, onProgress);
    }
  }
}

export function AdminOrders({
  orders = [],
  onUpdateOrderStatus,
  onRefreshOrders,
  isUpdating = false,
}) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [bulkProgress, setBulkProgress] = useState({ current: 0, total: 0, status: '' });

  const { showRiddleConfirm } = useRiddleDialog();

  useEffect(() => {
    if (onRefreshOrders) {
      onRefreshOrders();
    }
  }, []);

  const sortedOrders = sortOrdersDescending(orders);
  const filteredOrders = filterAdminOrdersRecursively(sortedOrders, statusFilter, searchQuery);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingOrderId(orderId);
    await onUpdateOrderStatus(orderId, newStatus);
    setUpdatingOrderId(null);
  };

  const handleBulkAction = (targetStatus) => {
    if (filteredOrders.length === 0 || isBulkProcessing) {
      return;
    }

    const actionTitle = targetStatus === 'cancelled' ? 'BATALKAN SEMUA PESANAN' : 'UBAH STATUS MASSAL';
    const confirmMessage = `Apakah Anda yakin ingin mengubah status ${filteredOrders.length} pesanan yang ditampilkan menjadi "${targetStatus.toUpperCase()}"?`;
    const dialogType = targetStatus === 'cancelled' ? 'danger' : 'warning';

    showRiddleConfirm(
      confirmMessage,
      actionTitle,
      async () => {
        setIsBulkProcessing(true);
        setBulkProgress({ current: 0, total: filteredOrders.length, status: targetStatus });

        try {
          await recursiveBulkUpdate(
            filteredOrders,
            targetStatus,
            onUpdateOrderStatus,
            0,
            (current, total) => {
              setBulkProgress({ current, total, status: targetStatus });
            }
          );

          if (onRefreshOrders) {
            await onRefreshOrders();
          }
        } catch (e) {
          console.error('Bulk update error:', e);
        } finally {
          setIsBulkProcessing(false);
          setBulkProgress({ current: 0, total: 0, status: '' });
        }
      },
      {
        type: dialogType,
        confirmText: 'YA, TERAPKAN MASSAL',
        cancelText: 'BATAL',
      }
    );
  };

  return (
    <div className="space-y-6 font-sans select-none">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b-4 border-black pb-5">
        <div>
          <h1 className="font-sans text-2xl font-black uppercase tracking-tight text-black">
            MANAJEMEN PESANAN
          </h1>
          <p className="font-mono text-xs font-bold text-stone-600 mt-1">
            TOTAL {orders.length} PESANAN TERCATAT DI DATABASE SUPABASE
          </p>
        </div>

        {onRefreshOrders ? (
          <button
            type="button"
            disabled={isBulkProcessing}
            onClick={onRefreshOrders}
            className="inline-flex items-center gap-2 border-2 border-black bg-[#00F0FF] px-4 py-2 font-sans text-xs font-black uppercase text-black shadow-[3px_3px_0px_#000000] hover:bg-[#00D8E6] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all self-start sm:self-auto disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 stroke-[3] ${isBulkProcessing ? 'animate-spin' : ''}`} />
            <span>SINKRONKAN PESANAN</span>
          </button>
        ) : null}
      </div>

      <div className="border-2 border-black bg-[#FFE600] p-4 shadow-[4px_4px_0px_#000000] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="border-2 border-black bg-black p-1 text-white">
              <Layers className="h-4 w-4 stroke-[2.5]" />
            </div>
            <div>
              <span className="font-sans text-xs font-black uppercase tracking-tight text-black">
                AKSI MASSAL (BULK ACTIONS)
              </span>
              <span className="font-mono text-[11px] font-bold text-black/80 block">
                Terapkan status sekaligus pada {filteredOrders.length} pesanan di filter saat ini:
              </span>
            </div>
          </div>

          {isBulkProcessing ? (
            <div className="inline-flex items-center gap-2 border-2 border-black bg-white px-3 py-1 font-mono text-xs font-black text-black shadow-[2px_2px_0px_#000000]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-black" />
              <span>MEMPROSES {bulkProgress.current} / {bulkProgress.total}...</span>
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          <button
            type="button"
            disabled={isBulkProcessing || filteredOrders.length === 0}
            onClick={() => handleBulkAction('completed')}
            className="flex items-center justify-center gap-2 border-2 border-black bg-[#A3E635] px-3 py-2.5 font-sans text-xs font-black uppercase text-black shadow-[3px_3px_0px_#000000] hover:bg-[#92D428] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4 stroke-[3]" />
            <span>SELESAIKAN SEMUA (COMPLETED)</span>
          </button>

          <button
            type="button"
            disabled={isBulkProcessing || filteredOrders.length === 0}
            onClick={() => handleBulkAction('processing')}
            className="flex items-center justify-center gap-2 border-2 border-black bg-[#00F0FF] px-3 py-2.5 font-sans text-xs font-black uppercase text-black shadow-[3px_3px_0px_#000000] hover:bg-[#00D8E6] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-50"
          >
            <Clock className="h-4 w-4 stroke-[3]" />
            <span>PROSES SEMUA (PROCESSING)</span>
          </button>

          <button
            type="button"
            disabled={isBulkProcessing || filteredOrders.length === 0}
            onClick={() => handleBulkAction('cancelled')}
            className="flex items-center justify-center gap-2 border-2 border-black bg-[#FF5C00] px-3 py-2.5 font-sans text-xs font-black uppercase text-white shadow-[3px_3px_0px_#000000] hover:bg-[#E55200] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-50"
          >
            <AlertCircle className="h-4 w-4 stroke-[3]" />
            <span>BATALKAN SEMUA & RESTOCK</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 border-2 border-black bg-white p-3.5 shadow-[4px_4px_0px_#000000]">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari no. pesanan, nama pembeli, nomor WA, atau alamat..."
            className="w-full border-2 border-black bg-[#FFFDF5] py-2 pl-9 pr-3 text-xs font-bold text-black placeholder-stone-400 shadow-[2px_2px_0px_#000000] focus:bg-white focus:shadow-[3px_3px_0px_#FFE600] focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border-2 border-black bg-white px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_#000000] focus:outline-none"
        >
          <option value="all">Semua Status Pesanan ({orders.length})</option>
          <option value="pending">Pending (Menunggu)</option>
          <option value="processing">Processing (Sedang Disiapkan)</option>
          <option value="completed">Completed (Selesai)</option>
          <option value="cancelled">Cancelled (Dibatalkan & Restock)</option>
        </select>
      </div>

      <div className="border-2 border-black bg-white shadow-[4px_4px_0px_#000000] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b-2 border-black bg-[#00F0FF] text-black font-mono uppercase text-xs tracking-wider">
              <tr>
                <th className="py-3 px-4">NO. PESANAN</th>
                <th className="py-3 px-4">PELANGGAN</th>
                <th className="py-3 px-4">PRODUK DIBELI</th>
                <th className="py-3 px-4">TOTAL & BAYAR</th>
                <th className="py-3 px-4">STATUS</th>
                <th className="py-3 px-4 text-right">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-black/10 font-sans">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center font-mono font-bold text-stone-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <ShoppingBag className="h-8 w-8 text-stone-400 stroke-[1.5]" />
                      <span>Belum ada pesanan yang tercatat atau cocok dengan filter.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  let statusBadge = null;
                  if (order.status === 'completed') {
                    statusBadge = (
                      <span className="inline-flex items-center gap-1 border border-black bg-[#A3E635] px-2 py-0.5 text-[10px] font-black uppercase text-black shadow-[1px_1px_0px_#000000]">
                        <PackageCheck className="h-3 w-3 stroke-[2.5]" />
                        COMPLETED
                      </span>
                    );
                  } else if (order.status === 'processing') {
                    statusBadge = (
                      <span className="inline-flex items-center gap-1 border border-black bg-[#00F0FF] px-2 py-0.5 text-[10px] font-black uppercase text-black shadow-[1px_1px_0px_#000000]">
                        <Clock className="h-3 w-3 stroke-[2.5]" />
                        PROCESSING
                      </span>
                    );
                  } else if (order.status === 'cancelled') {
                    statusBadge = (
                      <span className="inline-flex items-center gap-1 border border-black bg-[#FF5C00] px-2 py-0.5 text-[10px] font-black uppercase text-white shadow-[1px_1px_0px_#000000]">
                        <AlertCircle className="h-3 w-3 stroke-[2.5]" />
                        CANCELLED
                      </span>
                    );
                  } else {
                    statusBadge = (
                      <span className="inline-flex items-center gap-1 border border-black bg-[#FFE600] px-2 py-0.5 text-[10px] font-black uppercase text-black shadow-[1px_1px_0px_#000000]">
                        <Clock className="h-3 w-3 stroke-[2.5]" />
                        PENDING
                      </span>
                    );
                  }

                  const isRowUpdating = updatingOrderId === order.id;

                  let itemsList = [];
                  if (Array.isArray(order.items)) {
                    itemsList = order.items;
                  } else if (order.items && typeof order.items === 'string') {
                    try {
                      itemsList = JSON.parse(order.items);
                    } catch (e) {
                      itemsList = [];
                    }
                  }

                  const rawTotal =
                    typeof order.total_price === 'number'
                      ? order.total_price
                      : parseFloat(String(order.total_price || 0).replace(/[^0-9.-]/g, '')) || 0;

                  const waClean = (order.wa_number || '').replace(/[^0-9]/g, '');
                  const waChatUrl = waClean ? `https://wa.me/${waClean}` : '#';

                  return (
                    <tr key={order.id || order.order_number} className="hover:bg-yellow-50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-mono">
                          <p className="font-black text-black text-xs">
                            {order.order_number}
                          </p>
                          <p className="text-[10px] font-bold text-stone-500 mt-0.5">
                            {order.created_at
                              ? new Date(order.created_at).toLocaleString('id-ID', {
                                  dateStyle: 'short',
                                  timeStyle: 'short',
                                })
                              : 'Hari ini'}
                          </p>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <p className="font-sans font-black uppercase text-black">
                          {order.customer_name}
                        </p>
                        <p className="font-mono text-[11px] font-bold text-stone-600">
                          {order.wa_number}
                        </p>
                        <p className="text-[10px] font-bold text-stone-500 line-clamp-1 mt-0.5">
                          {order.address}
                        </p>
                      </td>

                      <td className="py-3 px-4">
                        <div className="space-y-0.5 max-w-xs">
                          {itemsList.map((item, idx) => (
                            <p key={idx} className="font-mono text-[11px] font-bold text-black truncate">
                              • {item.name} <span className="font-black">× {item.quantity}</span>
                            </p>
                          ))}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <p className="font-mono text-xs font-black text-black">
                          {formatCurrency(rawTotal)}
                        </p>
                        <p className="font-mono text-[10px] font-bold text-stone-600">
                          {order.payment_method}
                        </p>
                      </td>

                      <td className="py-3 px-4">
                        {isRowUpdating ? (
                          <div className="flex items-center gap-1 font-mono text-[10px] font-bold">
                            <Loader2 className="h-3 w-3 animate-spin" />
                            <span>Updating...</span>
                          </div>
                        ) : (
                          statusBadge
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex flex-col sm:flex-row items-end sm:items-center justify-end gap-1.5">
                          {waClean ? (
                            <a
                              href={waChatUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 border border-black bg-[#25D366] px-2 py-1 font-mono text-[10px] font-black uppercase text-black shadow-[1px_1px_0px_#000000] hover:bg-[#1EBE5D] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                            >
                              <MessageCircle className="h-3 w-3 fill-black text-[#25D366]" />
                              <span>WA</span>
                            </a>
                          ) : null}

                          <select
                            disabled={isRowUpdating || isBulkProcessing}
                            value={order.status}
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                            className="border border-black bg-white px-2 py-1 font-mono text-[10px] font-black uppercase text-black shadow-[1px_1px_0px_#000000] focus:outline-none disabled:opacity-50"
                          >
                            <option value="pending">Set Pending</option>
                            <option value="processing">Set Processing</option>
                            <option value="completed">Set Completed</option>
                            <option value="cancelled">Set Cancelled (Restock)</option>
                          </select>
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
    </div>
  );
}
