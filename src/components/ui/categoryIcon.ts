import { BowlFoodIcon, BreadIcon, CakeIcon, CoffeeIcon, CookieIcon, ForkKnifeIcon, IceCreamIcon, OrangeSliceIcon, PintGlassIcon, StarIcon, TeaBagIcon } from "@phosphor-icons/react/dist/ssr";
import type { Tone } from "./IconBadge";

// Kategori adina gore ikon secer; eslesmeyen catal-bicak alir.
const RULES = [
  { match: /special|[öo]zel|imza/i, icon: StarIcon, tone: "sun" as Tone },
  { match: /linzer|kurabiye|cookie/i, icon: CookieIcon, tone: "clay" as Tone },
  { match: /so[ğg]uk|buz|ice|milkshake|frappe/i, icon: PintGlassIcon, tone: "sea" as Tone },
  { match: /[çc]ay|bitki/i, icon: TeaBagIcon, tone: "leaf" as Tone },
  { match: /kahve|espresso|s[ıi]cak|coffee|latte/i, icon: CoffeeIcon, tone: "coffee" as Tone },
  { match: /dondurma/i, icon: IceCreamIcon, tone: "plum" as Tone },
  { match: /tatl[ıi]|pasta|cheesecake|kek|dessert/i, icon: CakeIcon, tone: "berry" as Tone },
  { match: /meyve|taze|smoothie|limonata/i, icon: OrangeSliceIcon, tone: "sun" as Tone },
  { match: /kahvalt|sand|tost|at[ıi][şs]t[ıi]r|f[ıi]r[ıi]n/i, icon: BreadIcon, tone: "clay" as Tone },
  { match: /yemek|salata|bowl/i, icon: BowlFoodIcon, tone: "leaf" as Tone },
];

export function categoryIcon(name: string) {
  return RULES.find((r) => r.match.test(name)) ?? { icon: ForkKnifeIcon, tone: "clay" as Tone };
}
