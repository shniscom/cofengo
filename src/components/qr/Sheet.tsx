"use client";

import { XIcon } from "@phosphor-icons/react/dist/ssr";
export default function Sheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="sheet-reset fixed inset-0 z-50 flex items-end justify-center bg-night/70" onClick={onClose}>
      <div
        role="dialog"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="rise max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-cream p-6 text-espresso"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Kapat" className="px-2 text-lg">
            <XIcon size={20} weight="bold" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
