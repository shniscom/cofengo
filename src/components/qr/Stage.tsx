import Link from "next/link";
import { ArrowLeftIcon, CoffeeIcon } from "@phosphor-icons/react/dist/ssr";
import IconBadge from "@/components/ui/IconBadge";

export default function Stage({
  children,
  title,
  eyebrow,
}: {
  children: React.ReactNode;
  title?: string;
  eyebrow?: string;
}) {
  return (
    <main className="stage flex-1">
      <div className="relative mx-auto w-full max-w-md px-5 pb-16 pt-5">
        {title && (
          <header className="rise">
            <Link href="/qr" className="glass inline-flex rounded-full px-4 py-2 text-sm font-semibold">
              <ArrowLeftIcon size={16} weight="bold" className="mr-1.5 self-center" /> Kartlar
            </Link>
            <div className="mt-6 text-center">
              {eyebrow && <p className="font-script text-2xl text-gold">{eyebrow}</p>}
              <h1 className="font-display text-3xl font-bold">{title}</h1>
            </div>
          </header>
        )}
        {children}
      </div>
    </main>
  );
}

export function Empty({ text }: { text: string }) {
  return (
    <div className="glass rise mt-8 rounded-3xl p-8 text-center">
      <IconBadge icon={CoffeeIcon} tone="coffee" size={72} className="float mx-auto" />
      <p className="mt-4 text-cream/80">{text}</p>
    </div>
  );
}
