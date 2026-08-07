"use client";

// Bu, sadece tiklama olayinin (ornegin bir <details>/<summary> acip
// kapama tetikleyicisinin) ust elemanlara yayilmasini (bubbling) engellemek
// icin var. Server Component'ler DOM elemanlarina dogrudan onClick gibi
// event handler'lar veremez ("Event handlers cannot be passed to Client
// Component props" hatasi); bu yuzden bu kucuk sarmalayici Client
// Component olarak ayriliyor.
export default function StopClickPropagation({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className} onClick={(e) => e.stopPropagation()}>
      {children}
    </div>
  );
}
