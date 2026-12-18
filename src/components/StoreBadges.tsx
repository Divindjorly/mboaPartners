/**
 * Badges App Store / Google Play au format des badges officiels (fond noir, logo, deux lignes).
 * Non cliquables tant que les applications ne sont pas publiées : il suffira alors
 * d'envelopper chaque badge dans un lien vers la fiche du store.
 */
type Store = { top: string; name: string };
export type StoreBadgesProps = {
  appStore: Store;
  googlePlay: Store;
  /** « Bientôt disponible » : affiché sous les badges et lu sur chaque badge, tant que les apps ne sont pas en ligne. */
  soonLabel: string;
};

/** Textes officiels des badges, traduits (clés `stores.*`). */
export function storeBadges(t: (key: string) => string): StoreBadgesProps {
  return {
    appStore: { top: t("stores.app_store_top"), name: t("stores.app_store_name") },
    googlePlay: { top: t("stores.google_play_top"), name: t("stores.google_play_name") },
    soonLabel: t("stores.app_soon_full"),
  };
}

function AppleLogo() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-7 shrink-0 fill-white">
      <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
    </svg>
  );
}

/** Triangle Google Play en quatre couleurs. */
function PlayLogo() {
  return (
    <svg aria-hidden viewBox="0 0 24 26" className="size-7 shrink-0">
      <path fill="#00A0FF" d="M2.6 1.2 13.6 13 2.6 24.8c-.4-.3-.6-.8-.6-1.4V2.6c0-.6.2-1.1.6-1.4Z" />
      <path fill="#00E676" d="M2.6 1.2c.5-.4 1.2-.4 1.9 0l13.4 7.6-4.3 4.2Z" />
      <path fill="#FF3D44" d="M13.6 13l4.3 4.2-13.4 7.6c-.7.4-1.4.4-1.9 0Z" />
      <path fill="#FFD400" d="m17.9 8.8 3.7 2.1c1.2.7 1.2 1.6 0 2.3l-3.7 2-4.3-4.2Z" />
    </svg>
  );
}

function Badge({ logo, store, soon }: { logo: React.ReactNode; store: Store; soon: string }) {
  return (
    <li
      aria-label={`${store.top} ${store.name} — ${soon}`}
      className="flex h-12 w-[10.5rem] items-center gap-2.5 rounded-[0.6rem] border border-[#a6a6a6] bg-black px-3 text-white"
    >
      {logo}
      <span aria-hidden className="min-w-0 leading-none">
        <span className="block text-[0.7rem] font-medium tracking-wide whitespace-nowrap">{store.top}</span>
        <span className="mt-0.5 block text-[1.3rem] font-semibold tracking-tight whitespace-nowrap">{store.name}</span>
      </span>
    </li>
  );
}

/** `row` : badges côte à côte dès 400 px (section clients). */
export function StoreBadges({ appStore, googlePlay, soonLabel, row = false }: StoreBadgesProps & { row?: boolean }) {
  return (
    <div>
      <ul className={`flex gap-2.5 ${row ? "flex-col min-[400px]:flex-row min-[400px]:flex-wrap" : "flex-col"}`}>
        <Badge logo={<AppleLogo />} store={appStore} soon={soonLabel} />
        <Badge logo={<PlayLogo />} store={googlePlay} soon={soonLabel} />
      </ul>
      {/* Mention visible : les apps ne sont pas encore publiées */}
      <p aria-hidden className="mt-2 text-sm font-medium text-muted">{soonLabel}</p>
    </div>
  );
}
