type Props = { label: string; types: { title: string; text: string }[] };

/**
 * Types d'établissement : le nom est toujours visible, la description apparaît
 * au survol ou au focus clavier. Sur écran tactile (pas de survol), elle reste affichée.
 */
export function BusinessTypeCards({ label, types }: Props) {
  return (
    <div className="mt-14">
      <p className="text-sm font-semibold tracking-wide text-muted uppercase">{label}</p>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {types.map((type) => (
          <li
            key={type.title}
            tabIndex={0}
            className="group flex min-h-40 flex-col justify-end rounded-3xl bg-surface p-6 transition-colors duration-300 outline-none hover:bg-brand-deep hover:text-paper focus-visible:bg-brand-deep focus-visible:text-paper focus-visible:ring-2 focus-visible:ring-accent"
          >
            <h3 className="font-poster text-2xl font-extrabold">{type.title}</h3>
            <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-300 group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr] [@media(hover:none)]:grid-rows-[1fr]">
              <p className="overflow-hidden leading-relaxed text-muted opacity-0 transition-opacity duration-300 group-hover:text-paper/85 group-hover:opacity-100 group-focus-visible:text-paper/85 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100">
                <span className="block pt-2">{type.text}</span>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
