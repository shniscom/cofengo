"use client";

export default function CodeInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 4))}
      inputMode="numeric"
      autoComplete="off"
      aria-label="4 haneli sipariş kodu"
      placeholder="••••"
      className="mx-auto block w-48 rounded-2xl border border-cream/25 bg-night/60 py-3 text-center font-mono text-3xl tracking-[0.5em] text-cream outline-none focus:border-gold"
    />
  );
}
