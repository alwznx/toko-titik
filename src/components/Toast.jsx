import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export function Toast({ toast, onClose }) {
  if (!toast) {
    return null;
  } else if (!toast.message) {
    return null;
  }

  let icon = null;
  let containerStyle = '';

  if (toast.type === 'error') {
    icon = <AlertCircle className="h-5 w-5 text-white shrink-0 mt-0.5 stroke-[2.5]" />;
    containerStyle = 'border-2 border-black bg-[#FF5C00] text-white shadow-[4px_4px_0px_#000000]';
  } else if (toast.type === 'info') {
    icon = <Info className="h-5 w-5 text-black shrink-0 mt-0.5 stroke-[2.5]" />;
    containerStyle = 'border-2 border-black bg-[#00F0FF] text-black shadow-[4px_4px_0px_#000000]';
  } else {
    icon = <CheckCircle2 className="h-5 w-5 text-black shrink-0 mt-0.5 stroke-[2.5]" />;
    containerStyle = 'border-2 border-black bg-[#A3E635] text-black shadow-[4px_4px_0px_#000000]';
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm animate-in slide-in-from-bottom-5 duration-200">
      <div
        className={`flex items-start gap-3 p-4 text-xs ${containerStyle}`}
        role="alert"
      >
        {icon}
        <div className="flex-1 min-w-0">
          {toast.title ? (
            <h4 className="font-sans font-black uppercase text-inherit text-xs mb-0.5">
              {toast.title}
            </h4>
          ) : null}
          <p className="font-bold leading-relaxed">{toast.message}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="border border-black bg-white/40 p-1 text-black hover:bg-black hover:text-white transition-colors"
          aria-label="Tutup notifikasi"
        >
          <X className="h-3.5 w-3.5 stroke-[3]" />
        </button>
      </div>
    </div>
  );
}
