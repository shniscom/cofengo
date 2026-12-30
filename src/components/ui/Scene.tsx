/* eslint-disable @next/next/no-img-element */
// Katmanli dalga basligi: arkada kafenin fotografi (varsa), onde kahve tonlarinda dalgalar.
export default function Scene({ photo, children, className = "" }: { photo?: string | null; children: React.ReactNode; className?: string }) {
  return (
    <div className={`scene ${className}`}>
      {photo && <img src={photo} alt="" className="absolute inset-0 h-full w-full object-cover" />}
      <div className="scene-tint" />
      <div className="relative z-10">{children}</div>
      <svg className="scene-waves" viewBox="0 0 400 110" preserveAspectRatio="none" aria-hidden="true">
        <path fill="#e9a878" d="M0 52C58 20 108 18 170 44s112 30 160 4c30-16 52-18 70-12v74H0Z" />
        <path fill="#b9704a" d="M0 74c48-22 96-24 148-4s108 24 158 2c38-17 70-16 94-6v44H0Z" />
        <path fill="#faf5ee" d="M0 94c62-24 118-18 178-2s122 14 170-6c22-9 40-9 52-6v30H0Z" />
      </svg>
    </div>
  );
}
