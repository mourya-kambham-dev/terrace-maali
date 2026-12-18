import React from 'react';
import { MaterialIcon } from '../MaterialIcon';

interface SheetDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

/** Accessible 28px-radius modal / bottom sheet container. */
export function SheetDrawer({ isOpen, onClose, title, children }: SheetDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="bg-surface border border-border rounded-t-3xl sm:rounded-3xl w-full max-w-2xl max-h-[90dvh] overflow-y-auto p-5 sm:p-6 shadow-soft flex flex-col gap-4">
        <header className="flex items-center justify-between gap-3">
          <h2 className="font-headline text-headline-md text-text-primary">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="w-11 h-11 rounded-full bg-raised border border-border text-text-primary inline-flex items-center justify-center hover:border-selected-border"
          >
            <MaterialIcon name="close" size={18} />
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}
