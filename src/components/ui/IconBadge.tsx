import type { Icon } from "@phosphor-icons/react";

export const TONES = {
  coffee: "linear-gradient(145deg,#c8905c,#7a4a2a)",
  berry: "linear-gradient(145deg,#ff8a7a,#c83f55)",
  leaf: "linear-gradient(145deg,#8fc9a3,#3f7d68)",
  sea: "linear-gradient(145deg,#79b8d8,#3c6c9c)",
  plum: "linear-gradient(145deg,#c7a0e0,#76519c)",
  sun: "linear-gradient(145deg,#ffd27a,#e08a2e)",
  clay: "linear-gradient(145deg,#f2a477,#b85c38)",
};
export type Tone = keyof typeof TONES;

export default function IconBadge({ icon: Glyph, tone, size = 56, className = "" }: { icon: Icon; tone: Tone; size?: number; className?: string }) {
  return (
    <span
      className={`flex flex-none items-center justify-center rounded-full text-white shadow-[0_10px_20px_-8px_rgba(59,42,32,0.55),inset_0_1px_1px_rgba(255,255,255,0.45)] ${className}`}
      style={{ width: size, height: size, background: TONES[tone] }}
    >
      <Glyph size={Math.round(size * 0.5)} weight="fill" />
    </span>
  );
}
