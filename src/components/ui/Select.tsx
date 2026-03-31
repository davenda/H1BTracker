"use client";

import { useTheme } from "@/context/theme";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string; label: string }[];
}

export function Select({ label, options, className = "", ...props }: SelectProps) {
  const { palette } = useTheme();
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label style={{ color: palette.muted }} className="text-xs font-medium">
          {label}
        </label>
      )}
      <select
        style={{
          background: palette.cardAlt,
          border: `1px solid ${palette.border}`,
          color: palette.text,
        }}
        className={`rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-purple-500 ${className}`}
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

