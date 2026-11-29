import React from "react";

interface BrutalInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function BrutalInput({ label, error, className = "", id, ...props }: BrutalInputProps) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-bold text-black">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`min-h-[44px] w-full border-2 border-black bg-white px-3 py-2.5 text-sm text-black placeholder:text-[#52525B] focus:outline-none focus:shadow-[3px_3px_0px_#000] ${className}`}
        {...props}
      />
      {error && (
        <p className="border border-black bg-[#FF6B6B] px-2 py-1 text-xs font-bold text-black">
          {error}
        </p>
      )}
    </div>
  );
}
