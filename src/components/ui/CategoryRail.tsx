import IconBadge from "./IconBadge";
import { categoryIcon } from "./categoryIcon";

export default function CategoryRail({ categories }: { categories: { id: string; name: string }[] }) {
  return (
    <nav aria-label="Kategoriler" className="flex gap-4 overflow-x-auto px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {categories.map((c) => {
        const { icon, tone } = categoryIcon(c.name);
        return (
          <a key={c.id} href={`#kategori-${c.id}`} className="group flex w-18 flex-none flex-col items-center gap-1.5 first:ml-auto last:mr-auto">
            <IconBadge icon={icon} tone={tone} size={52} className="transition-transform group-hover:-translate-y-0.5 group-active:scale-95" />
            <span className="line-clamp-2 text-center text-[11px] font-semibold leading-tight text-espresso-light">{c.name}</span>
          </a>
        );
      })}
    </nav>
  );
}
