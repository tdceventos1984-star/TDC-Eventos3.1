import React, { ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  hideHeader?: boolean;
}

export function Modal({ isOpen, onClose, title = '', children, hideHeader = false }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-surface rounded-2xl border border-white/10 shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {!hideHeader && (
          <div className="flex items-center justify-between p-4 border-b border-white/10">
            <h2 className="font-headline text-lg font-bold text-on-surface">{title}</h2>
            <button onClick={onClose} className="p-1 rounded-md text-on-surface-variant hover:text-on-surface hover:bg-white/5 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        <div className="p-4 max-h-[85vh] overflow-y-auto hide-scrollbar">
          {children}
        </div>
      </div>
    </div>
  );
}
