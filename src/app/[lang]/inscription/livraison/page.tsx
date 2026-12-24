import type { Metadata } from "next";
import { headers } from "next/headers";
import { env } from "#/config/env";
import { detectCountryFromHeaders } from "#/constants/geography";
import { getT, resolveLocale } from "#/i18n/server";
import { DeliveryCompanySignupView } from "#/modules/onboarding/views/DeliveryCompanySignupView";

export async function generateMetadata({ params }: PageProps<"/[lang]/inscription/livraison">): Promise<Metadata> {
  const t = getT(await resolveLocale(params));
  return { title: t("meta.fleet_title"), description: t("meta.fleet_description") };
}

export default async function DeliveryCompanySignupPage({ params }: PageProps<"/[lang]/inscription/livraison">) {
  const lang = await resolveLocale(params);
  const reqHeaders = await headers();
  const initialCountry = detectCountryFromHeaders(reqHeaders);
  const maps = env.GOOGLE_MAPS_API_KEY
    ? { apiKey: env.GOOGLE_MAPS_API_KEY, mapId: env.GOOGLE_MAPS_MAP_ID, nonce: reqHeaders.get("x-nonce") ?? undefined }
    : null;
  return <DeliveryCompanySignupView lang={lang} maps={maps} initialCountry={initialCountry} />;
}
