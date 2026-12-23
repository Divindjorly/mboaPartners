import type { SupportedCountry } from "#/constants/geography";
import type { Locale } from "#/i18n/config";
import { getT } from "#/i18n/server";
import { OnboardingFlow } from "../components/OnboardingFlow";
import { SignupPageShell } from "../components/SignupPageShell";

const PERKS = ["invite", "tracking", "control", "history"] as const;

export function DeliveryCompanySignupView({
  lang,
  initialCountry = "CG",
}: {
  lang: Locale;
  initialCountry?: SupportedCountry;
}) {
  const t = getT(lang);
  return (
    <SignupPageShell
      lang={lang}
      image="fleet"
      eyebrow={t("onboarding.fleet.eyebrow")}
      title={t("onboarding.fleet.title")}
      intro={t("onboarding.fleet.intro")}
      perks={PERKS.map((p) => t(`onboarding.fleet.perks.${p}`))}
    >
      <OnboardingFlow kind="livraison" initialCountry={initialCountry} />
    </SignupPageShell>
  );
}
