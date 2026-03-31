"use client";

import { useTheme } from "@/context/theme";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function Input({ label, className = "", ...props }: InputProps) {
  const { palette } = useTheme();
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label style={{ color: palette.muted }} className="text-xs font-medium">
          {label}
        </label>
      )}
      <input
        style={{
          background: palette.cardAlt,
          border: `1px solid ${palette.border}`,
          color: palette.text,
        }}
        className={`rounded-lg px-3 py-2 text-sm outline-none placeholder-gray-400 focus:ring-2 focus:ring-purple-500 ${className}`}
        {...props}
      />
    </div>
  );
}

