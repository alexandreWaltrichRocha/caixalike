'use client';

import { Toaster, toast, type ToastT } from 'sonner';

export { toast };

export function ToastProvider({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Toaster
        position="bottom-right"
        theme="dark"
        toastOptions={{
          classNames: {
            toast: 'bg-s1 border border-border rounded-card px-4 py-3 shadow-card',
            title: 'font-semibold text-white',
            description: 'text-sm text-muted',
            closeButton: 'text-muted hover:text-white',
            actionButton: 'bg-red text-white hover:bg-red-dark',
            cancelButton: 'bg-s2 text-white hover:bg-s3',
          },
          duration: 4000,
        }}
      />
    </>
  );
}

export function showSuccess(message: string, description?: string) {
  return toast.success(message, { description });
}

export function showError(message: string, description?: string) {
  return toast.error(message, { description });
}

export function showInfo(message: string, description?: string) {
  return toast(message, { description, icon: 'ℹ️' });
}

export function showLoading(message: string) {
  return toast.loading(message);
}

export function dismissToast(toastId: string | number) {
  toast.dismiss(toastId);
}
