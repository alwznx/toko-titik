import React from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Layers,
  Settings,
  LogOut,
  Store,
  ExternalLink,
  Menu,
  X,
  Database,
} from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';
import { useRiddleDialog } from '../../context/DialogContext';

export function AdminLayout({
  activeTab,
  onSelectTab,
  currentUser,
  onLogout,
  onSwitchToStore,
  storeSettings = {},
  children,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const isConnected = isSupabaseConfigured();
  const { showRiddleConfirm } = useRiddleDialog();

  const storeName = storeSettings.store_name || 'Toko Titik';

  const navItems = [
    { id: 'dashboard', label: 'Dashboard Ringkasan', icon: LayoutDashboard },
    { id: 'products', label: 'Katalog & Inventaris', icon: Package },
    { id: 'orders', label: 'Daftar Pesanan Masuk', icon: ShoppingBag },
    { id: 'categories', label: 'Kelola Kategori', icon: Layers },
    { id: 'settings', label: 'Pengaturan Toko', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#FFFDF5] flex flex-col md:flex-row text-black font-sans select-none">
      <div className="md:hidden flex items-center justify-between border-b-4 border-black bg-[#FFE600] px-4 py-3 text-black">
        <div className="flex items-center gap-2">
          <span className="font-sans text-base font-black uppercase tracking-tight truncate max-w-[160px]">
            {storeName}
          </span>
          <span className="border border-black bg-black px-1.5 py-0.5 font-mono text-[9px] font-black text-white">
            ADMIN
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="border-2 border-black bg-white p-1 text-black shadow-[2px_2px_0px_#000000]"
        >
          {mobileMenuOpen ? <X className="h-5 w-5 stroke-[3]" /> : <Menu className="h-5 w-5 stroke-[3]" />}
        </button>
      </div>

      <aside
        className={`w-full md:w-64 shrink-0 bg-white border-r-4 border-black flex flex-col justify-between ${
          mobileMenuOpen ? 'block' : 'hidden md:flex'
        }`}
      >
        <div>
          <div className="hidden md:flex items-center justify-between border-b-4 border-black bg-[#FFE600] px-4 py-3.5">
            <div className="flex items-center gap-1.5">
              <div className="border-2 border-black bg-black px-2 py-0.5 text-white">
                <span className="font-sans text-xs font-black uppercase tracking-tight">TOKO</span>
              </div>
              <div className="border-2 border-black bg-white px-2 py-0.5 text-black">
                <span className="font-sans text-xs font-black uppercase tracking-tight">TITIK.</span>
              </div>
            </div>
            <span className="border border-black bg-black px-1.5 py-0.5 font-mono text-[10px] font-black text-white uppercase shrink-0">
              ADMIN
            </span>
          </div>

          <nav className="p-3 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              let itemClass = '';
              if (activeTab === item.id) {
                itemClass =
                  'border-2 border-black bg-[#FFE600] font-black text-black shadow-[3px_3px_0px_#000000] translate-x-[-1px] translate-y-[-1px]';
              } else {
                itemClass =
                  'border-2 border-transparent text-black font-bold hover:border-black hover:bg-stone-100 hover:shadow-[2px_2px_0px_#000000]';
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 font-sans text-xs uppercase transition-all ${itemClass}`}
                >
                  <Icon className="h-4 w-4 shrink-0 stroke-[2.5]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t-4 border-black p-3 space-y-3 bg-[#FFFDF5]">
          <div className="flex items-center justify-between border-2 border-black bg-[#A3E635] px-3 py-2 text-[11px] font-mono font-black uppercase shadow-[2px_2px_0px_#000000]">
            <span className="flex items-center gap-1.5 text-black">
              <Database className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>DATABASE</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-black animate-ping" />
              <span>{isConnected ? 'SUPABASE' : 'MOCK'}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={onSwitchToStore}
            className="w-full flex items-center justify-between border-2 border-black bg-[#00F0FF] px-3 py-2.5 font-sans text-xs font-black uppercase text-black shadow-[2px_2px_0px_#000000] hover:bg-[#00D8E6] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
          >
            <div className="flex items-center gap-2">
              <Store className="h-4 w-4 stroke-[2.5]" />
              <span>LIHAT TOKO PUBLIK</span>
            </div>
            <ExternalLink className="h-3.5 w-3.5 stroke-[2.5]" />
          </button>

          <div className="flex items-center justify-between pt-2 border-t-2 border-black">
            <div className="min-w-0 pr-2">
              <p className="font-sans text-xs font-black text-black truncate">
                {currentUser ? currentUser.email : 'admin@tokotitik.com'}
              </p>
              <p className="font-mono text-[10px] font-bold text-stone-600">PENGELOLA TOKO</p>
            </div>
            <button
              type="button"
              onClick={() => {
                showRiddleConfirm(
                  'Apakah Anda yakin ingin keluar (log out) dari Portal Manajemen Admin Toko Titik?',
                  'KELUAR DARI ADMIN',
                  onLogout,
                  {
                    type: 'danger',
                    confirmText: 'YA, LOG OUT',
                    cancelText: 'BATAL',
                  }
                );
              }}
              className="border-2 border-black bg-[#FF5C00] p-1.5 text-white shadow-[2px_2px_0px_#000000] hover:bg-red-600 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
              title="Keluar / Log Out"
            >
              <LogOut className="h-4 w-4 stroke-[2.5]" />
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto bg-[#FFFDF5] bg-neo-dots">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
