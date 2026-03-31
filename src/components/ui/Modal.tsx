"use client";

import { useTheme } from "@/context/theme";
import { ReactNode } from "react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function Modal({ open, onClose, title, children }: ModalProps) {
  const { palette } = useTheme();
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.6)" }}
      onClick={onClose}
    >
      <div
        style={{ background: palette.card, border: `1px solid ${palette.border}` }}
        className="w-full max-w-lg rounded-2xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 style={{ color: palette.text }} className="text-lg font-semibold">
            {title}
          </h2>
          <button
            onClick={onClose}
            style={{ color: palette.muted }}
            className="text-xl leading-none hover:opacity-70 transition-opacity"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

