import { formatDay } from "@/lib/time";

export default function NextInfo({ changesOn, hasNext }: { changesOn: string | null; hasNext: boolean }) {
  if (!changesOn || !hasNext) return null;
  return <p className="mt-6 text-center text-xs text-cream/50">Yenisi {formatDay(changesOn)} tarihinde ✨</p>;
}
