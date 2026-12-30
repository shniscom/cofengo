import { FacebookLogoIcon, InstagramLogoIcon, TiktokLogoIcon } from "@phosphor-icons/react/dist/ssr";
import { getConfig } from "@/lib/config";
import { getSettings } from "@/lib/data";
import { socialUrl } from "@/lib/social";

const BRANDS = {
  instagram: "linear-gradient(45deg,#feda75,#fa7e1e 30%,#d62976 60%,#4f5bd5)",
  tiktok: "#111014",
  facebook: "#1877f2",
};

export default function SocialLinks({ className = "" }: { className?: string }) {
  const settings = getSettings();
  const links = [
    { key: "instagram" as const, label: "Instagram", Icon: InstagramLogoIcon, href: socialUrl(settings.instagram) },
    { key: "tiktok" as const, label: "TikTok", Icon: TiktokLogoIcon, href: socialUrl(getConfig().tiktok) },
    { key: "facebook" as const, label: "Facebook", Icon: FacebookLogoIcon, href: socialUrl(settings.facebook) },
  ].filter((l) => l.href);

  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      {links.map(({ key, label, Icon, href }) => (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={label}
          className="flex h-11 w-11 items-center justify-center rounded-full text-white shadow-lg transition-transform hover:-translate-y-0.5"
          style={{ background: BRANDS[key] }}
        >
          <Icon size={22} weight="fill" />
        </a>
      ))}
    </div>
  );
}
