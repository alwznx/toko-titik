import React, { useState } from 'react';
import {
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  ArrowLeft,
  Loader2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

export function AdminLogin({ onLoginSuccess, onBackToStore }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleTogglePassword = () => {
    if (showPassword === true) {
      setShowPassword(false);
    } else {
      setShowPassword(true);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email) {
      setErrorMessage('Email admin wajib diisi.');
      return;
    } else if (!email.includes('@')) {
      setErrorMessage('Format email tidak valid.');
      return;
    } else if (!password) {
      setErrorMessage('Password wajib diisi.');
      return;
    } else if (password.length < 6) {
      setErrorMessage('Password minimal 6 karakter.');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      });

      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          setErrorMessage('Email atau password salah. Pastikan akun admin telah terdaftar di Supabase Auth.');
        } else if (error.message.includes('Email not confirmed')) {
          setErrorMessage('Email belum dikonfirmasi di Supabase.');
        } else {
          setErrorMessage(error.message);
        }
      } else if (data && data.session && data.session.user) {
        onLoginSuccess(data.session.user);
      } else {
        setErrorMessage('Sesi autentikasi tidak valid.');
      }
    } catch (err) {
      if (err && err.message) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Terjadi kendala koneksi saat menghubungi server Supabase.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF5] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans bg-neo-dots select-none">
      <div className="sm:mx-auto sm:w-full sm:max-w-md mb-4">
        <button
          type="button"
          onClick={onBackToStore}
          className="inline-flex items-center gap-2 border-2 border-black bg-white px-3.5 py-1.5 text-xs font-black uppercase text-black shadow-[2px_2px_0px_#000000] hover:bg-[#FFE600] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
        >
          <ArrowLeft className="h-3.5 w-3.5 stroke-[3]" />
          <span>Kembali ke Katalog Belanja</span>
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="border-4 border-black bg-white shadow-[8px_8px_0px_#000000] overflow-hidden">
          <div className="border-b-4 border-black bg-[#FFE600] p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full border border-black bg-[#FF5C00]" />
                <span className="h-3 w-3 rounded-full border border-black bg-[#FFE600]" />
                <span className="h-3 w-3 rounded-full border border-black bg-[#A3E635]" />
              </div>
              <span className="font-mono text-xs font-black uppercase tracking-wider text-black ml-1.5">
                AUTH // PORTAL PENGELOLA
              </span>
            </div>
            <span className="border border-black bg-black text-white px-1.5 py-0.5 font-mono text-[10px] font-black uppercase">
              SECURE
            </span>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3">
              <div className="border-2 border-black bg-[#FFE600] p-2.5 shadow-[2px_2px_0px_#000000] shrink-0 text-black">
                <Lock className="h-6 w-6 stroke-[2.5]" />
              </div>
              <div>
                <h1 className="font-sans text-xl font-black uppercase tracking-tight text-black">
                  MASUK ADMIN TOKO
                </h1>
                <p className="font-mono text-[10px] font-bold text-stone-600">
                  AUTENTIKASI SUPABASE AUTH RESTRICTED
                </p>
              </div>
            </div>

            {errorMessage ? (
              <div className="flex items-start gap-2.5 border-2 border-black bg-[#FF5C00] p-3 text-xs font-bold text-white shadow-[3px_3px_0px_#000000] animate-in fade-in duration-150">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 stroke-[2.5]" />
                <div className="leading-relaxed">{errorMessage}</div>
              </div>
            ) : null}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
                  Email Admin
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@tokotitik.com"
                    className="w-full border-2 border-black bg-[#FFFDF5] py-2.5 pl-9 pr-3 text-xs font-bold text-black placeholder-stone-400 shadow-[2px_2px_0px_#000000] focus:bg-white focus:shadow-[4px_4px_0px_#FFE600] focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] font-black uppercase text-black mb-1">
                  Password
                </label>
                <div className="relative flex items-center">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full border-2 border-black bg-[#FFFDF5] py-2.5 pl-9 pr-11 text-xs font-bold text-black placeholder-stone-400 shadow-[2px_2px_0px_#000000] focus:bg-white focus:shadow-[4px_4px_0px_#FFE600] focus:outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={handleTogglePassword}
                    aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                    className="absolute right-2 border-2 border-black bg-white p-1 text-black shadow-[2px_2px_0px_#000000] hover:bg-[#FFE600] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
                  >
                    {showPassword ? (
                      <EyeOff className="h-3.5 w-3.5 stroke-[2.5]" />
                    ) : (
                      <Eye className="h-3.5 w-3.5 stroke-[2.5]" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-4 flex w-full items-center justify-center gap-2 border-2 border-black bg-[#FFE600] py-3 font-sans text-xs font-black uppercase text-black shadow-[4px_4px_0px_#000000] hover:bg-[#FFD600] hover:shadow-[5px_5px_0px_#000000] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-black" />
                    <span>MEMVERIFIKASI KREDENSIAL...</span>
                  </>
                ) : (
                  <>
                    <span>MASUK KE CONSOLE ADMIN</span>
                    <ArrowRight className="h-4 w-4 stroke-[3]" />
                  </>
                )}
              </button>
            </form>

            <div className="border-t-2 border-black pt-4 text-center">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold text-stone-700">
                <ShieldCheck className="h-4 w-4 text-black stroke-[2.5]" />
                <span>Supabase Auth Session Persistence Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
