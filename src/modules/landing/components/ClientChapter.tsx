import { ImageSlot } from "#/components/ImageSlot";
import { StoreBadges, type StoreBadgesProps } from "#/components/StoreBadges";
import type { ImageKey } from "#/constants/images";

type Props = {
  title: string;
  text: string;
  badges: StoreBadgesProps;
  image: { name: ImageKey; alt: string };
};

/**
 * Encart clients, à la manière du bloc « C'est mieux dans l'application » de Glovo :
 * un titre, une phrase, les badges des stores et une illustration. Rien de plus.
 */
export function ClientChapter({ title, text, badges, image }: Props) {
  return (
    <section id="clients" className="px-3 pt-12 sm:px-4 sm:pt-16">
      <div className="mx-auto grid max-w-6xl items-center gap-6 rounded-[2rem] bg-surface px-6 py-10 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-10 sm:rounded-[2.5rem] sm:px-12 sm:py-12">
        <div className="min-w-0 text-center sm:text-left">
          <h2 className="font-poster text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1] font-black text-balance">{title}</h2>
          <p className="mx-auto mt-3 max-w-md text-lg text-ink/80 sm:mx-0">{text}</p>
          <div className="mt-6 flex justify-center sm:justify-start">
            <StoreBadges row {...badges} />
          </div>
        </div>

        {/* Illustration sur fond blanc, fondue dans la carte grise */}
        <div className="relative mx-auto aspect-square w-40 mix-blend-multiply sm:w-52 lg:w-60">
          <ImageSlot name={image.name} alt={image.alt} sizes="15rem" />
        </div>
      </div>
    </section>
  );
}
