import React, { useEffect } from 'react';
import {
  AlertTriangle,
  HelpCircle,
  Info,
  CheckCircle2,
  X,
  AlertCircle,
  Loader2,
  ShieldAlert,
} from 'lucide-react';

export function RiddleDialog({
  isOpen = false,
  type = 'info',
  title = 'PEMBERITAHUAN',
  message = '',
  confirmText = 'MENGERTI',
  cancelText = '',
  onConfirm,
  onCancel,
  isLoading = false,
}) {
  useEffect(() => {
    if (typeof document !== 'undefined') {
      if (isOpen) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    }
    return () => {
      if (typeof document !== 'undefined') {
        document.body.style.overflow = '';
      }
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  let headerBg = 'bg-[#00F0FF]';
  let headerTitleColor = 'text-black';
  let iconComponent = null;
  let confirmBtnBg = 'bg-[#00F0FF] hover:bg-[#00D8E6] text-black';
  let badgeLabel = 'INFORMASI';

  if (type === 'danger') {
    headerBg = 'bg-[#FF5C00]';
    headerTitleColor = 'text-white';
    iconComponent = <AlertCircle className="h-6 w-6 stroke-[3] text-white" />;
    confirmBtnBg = 'bg-[#FF5C00] hover:bg-[#E55200] text-white';
    badgeLabel = 'BAHAYA / PERINGATAN';
  } else if (type === 'warning' || type === 'confirm') {
    headerBg = 'bg-[#FFE600]';
    headerTitleColor = 'text-black';
    iconComponent = <AlertTriangle className="h-6 w-6 stroke-[3] text-black" />;
    confirmBtnBg = 'bg-[#FFE600] hover:bg-[#FFD600] text-black';
    badgeLabel = 'KONFIRMASI';
  } else if (type === 'success') {
    headerBg = 'bg-[#A3E635]';
    headerTitleColor = 'text-black';
    iconComponent = <CheckCircle2 className="h-6 w-6 stroke-[3] text-black" />;
    confirmBtnBg = 'bg-[#A3E635] hover:bg-[#92D428] text-black';
    badgeLabel = 'SUKSES';
  } else {
    headerBg = 'bg-[#00F0FF]';
    headerTitleColor = 'text-black';
    iconComponent = <Info className="h-6 w-6 stroke-[3] text-black" />;
    confirmBtnBg = 'bg-[#00F0FF] hover:bg-[#00D8E6] text-black';
    badgeLabel = 'INFORMASI';
  }

  const isConfirmDialog = cancelText && cancelText.trim().length > 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150 select-none font-sans"
    >
      <div className="relative w-full max-w-md border-4 border-black bg-white shadow-[8px_8px_0px_#000000] animate-in zoom-in-95 duration-150 overflow-hidden">
        <div className={`flex items-center justify-between border-b-4 border-black ${headerBg} px-4 py-3`}>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full border-2 border-black bg-[#FF5C00]" />
              <span className="h-3 w-3 rounded-full border-2 border-black bg-[#FFE600]" />
              <span className="h-3 w-3 rounded-full border-2 border-black bg-[#A3E635]" />
            </div>
            <span className={`font-mono text-[10px] font-black uppercase tracking-wider ml-1.5 px-1.5 py-0.5 border border-black bg-white text-black shadow-[1px_1px_0px_#000000]`}>
              {badgeLabel}
            </span>
          </div>

          <button
            type="button"
            disabled={isLoading}
            onClick={onCancel}
            aria-label="Tutup dialog"
            className="border-2 border-black bg-white p-1 text-black shadow-[2px_2px_0px_#000000] hover:bg-black hover:text-white active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-50"
          >
            <X className="h-4 w-4 stroke-[3]" />
          </button>
        </div>

        <div className="p-6 sm:p-7 space-y-5 bg-[#FFFDF5]">
          <div className="flex items-start gap-4">
            <div className={`border-2 border-black ${headerBg} p-2.5 shadow-[3px_3px_0px_#000000] shrink-0`}>
              {iconComponent}
            </div>

            <div className="space-y-1.5 min-w-0 flex-1">
              <h3 className="font-sans text-lg font-black uppercase tracking-tight text-black leading-snug">
                {title}
              </h3>
              <div className="font-sans text-xs font-bold text-stone-700 leading-relaxed whitespace-pre-wrap">
                {message}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t-2 border-black/10 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
            {isConfirmDialog ? (
              <button
                type="button"
                disabled={isLoading}
                onClick={onCancel}
                className="inline-flex items-center justify-center border-2 border-black bg-white px-4 py-2 font-sans text-xs font-black uppercase text-black shadow-[3px_3px_0px_#000000] hover:bg-stone-100 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-50"
              >
                {cancelText}
              </button>
            ) : null}

            <button
              type="button"
              disabled={isLoading}
              onClick={onConfirm}
              className={`inline-flex items-center justify-center gap-2 border-2 border-black ${confirmBtnBg} px-5 py-2 font-sans text-xs font-black uppercase shadow-[3px_3px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-50`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>MEMPROSES...</span>
                </>
              ) : (
                <span>{confirmText}</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
