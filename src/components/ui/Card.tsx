"use client";

import { useTheme } from "@/context/theme";
import { ReactNode } from "react";

interface CardProps {
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Card({ title, children, className = "" }: CardProps) {
  const { palette } = useTheme();
  return (
    <div
      style={{ background: palette.card, border: `1px solid ${palette.border}` }}
      className={`rounded-xl p-5 ${className}`}
    >
      {title && (
        <h2 style={{ color: palette.text }} className="text-sm font-semibold uppercase tracking-wider mb-4">
          {title}
        </h2>
      )}
      {children}
    </div>
  );
}

