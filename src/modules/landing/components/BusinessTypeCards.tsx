import Image, { type StaticImageData } from "next/image";
import fashion from "#/assets/type-fashion.png";
import grocery from "#/assets/type-grocery.png";
import restaurant from "#/assets/type-restaurant.png";
import wellness from "#/assets/type-wellness.png";
import type { BusinessType } from "#/constants/businessTypes";

const ILLUSTRATIONS: Record<BusinessType, StaticImageData> = { restaurant, grocery, wellness, fashion };

export type BusinessTypeCard = { key: BusinessType; title: string; text: string };
type Props = { label: string; types: BusinessTypeCard[] };

/**
 * Types d'établissement : nom et illustration toujours visibles, la description apparaît
 * au survol ou au focus clavier (l'illustration s'estompe alors derrière le texte).
 * Sur écran tactile (pas de survol), la description reste affichée et la carte s'allonge.
 * L'illustration est décorative (le nom suffit) : alt vide.
 */
export function BusinessTypeCards({ label, types }: Props) {
  return (
    <div className="mt-14">
      <p className="text-sm font-semibold tracking-wide text-muted uppercase">{label}</p>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {types.map((type) => (
          <li
            key={type.key}
            tabIndex={0}
            className="group relative flex min-h-72 flex-col overflow-hidden rounded-3xl bg-surface p-6 transition-colors duration-300 outline-none hover:bg-brand-deep hover:text-paper focus-visible:bg-brand-deep focus-visible:text-paper focus-visible:ring-2 focus-visible:ring-accent [@media(hover:none)]:min-h-80"
          >
            <h3 className="relative z-10 font-poster text-2xl font-extrabold">{type.title}</h3>
            <div className="relative z-10 grid grid-rows-[0fr] transition-[grid-template-rows] duration-300 group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr] [@media(hover:none)]:grid-rows-[1fr]">
              <p className="overflow-hidden leading-relaxed text-muted opacity-0 transition-opacity duration-300 group-hover:text-paper/85 group-hover:opacity-100 group-focus-visible:text-paper/85 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100">
                <span className="block pt-2">{type.text}</span>
              </p>
            </div>
            <Image
              src={ILLUSTRATIONS[type.key]}
              alt=""
              sizes="12rem"
              className="pointer-events-none absolute -right-3 -bottom-3 h-36 w-auto transition-[translate,scale,opacity] duration-300 group-hover:opacity-35 group-focus-visible:opacity-35 sm:h-40 lg:h-44 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-105 [@media(hover:none)]:opacity-100"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
