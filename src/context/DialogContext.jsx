import React, { createContext, useContext, useState, useCallback } from 'react';
import { RiddleDialog } from '../components/RiddleDialog';

const DialogContext = createContext({
  showRiddleAlert: () => {},
  showRiddleConfirm: () => {},
  closeDialog: () => {},
});

export function DialogProvider({ children }) {
  const [dialogState, setDialogState] = useState({
    isOpen: false,
    type: 'info',
    title: '',
    message: '',
    confirmText: 'OK',
    cancelText: 'BATAL',
    onConfirm: null,
    onCancel: null,
    isLoading: false,
  });

  const closeDialog = useCallback(() => {
    setDialogState((prev) => ({
      ...prev,
      isOpen: false,
      isLoading: false,
    }));
  }, []);

  const showRiddleAlert = useCallback((message, title = 'INFORMASI', type = 'info', onConfirmCallback = null) => {
    setDialogState({
      isOpen: true,
      type: type,
      title: title,
      message: message,
      confirmText: 'MENGERTI',
      cancelText: '',
      onConfirm: () => {
        if (typeof onConfirmCallback === 'function') {
          onConfirmCallback();
        }
        closeDialog();
      },
      onCancel: null,
      isLoading: false,
    });
  }, [closeDialog]);

  const showRiddleConfirm = useCallback((
    message,
    title = 'KONFIRMASI TINDAKAN',
    onConfirmCallback = null,
    options = {}
  ) => {
    const dialogType = options.type ? options.type : 'warning';
    const confirmLabel = options.confirmText ? options.confirmText : 'YA, LANJUTKAN';
    const cancelLabel = options.cancelText ? options.cancelText : 'BATAL';

    setDialogState({
      isOpen: true,
      type: dialogType,
      title: title,
      message: message,
      confirmText: confirmLabel,
      cancelText: cancelLabel,
      onConfirm: async () => {
        if (typeof onConfirmCallback === 'function') {
          setDialogState((prev) => ({ ...prev, isLoading: true }));
          try {
            await onConfirmCallback();
          } catch (err) {
            console.error('Dialog confirm action error:', err);
          } finally {
            closeDialog();
          }
        } else {
          closeDialog();
        }
      },
      onCancel: () => {
        if (typeof options.onCancel === 'function') {
          options.onCancel();
        }
        closeDialog();
      },
      isLoading: false,
    });
  }, [closeDialog]);

  return (
    <DialogContext.Provider
      value={{
        showRiddleAlert,
        showRiddleConfirm,
        closeDialog,
      }}
    >
      {children}
      <RiddleDialog
        isOpen={dialogState.isOpen}
        type={dialogState.type}
        title={dialogState.title}
        message={dialogState.message}
        confirmText={dialogState.confirmText}
        cancelText={dialogState.cancelText}
        onConfirm={dialogState.onConfirm}
        onCancel={dialogState.onCancel || closeDialog}
        isLoading={dialogState.isLoading}
      />
    </DialogContext.Provider>
  );
}

export function useRiddleDialog() {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error('useRiddleDialog must be used within a DialogProvider');
  }
  return context;
}
