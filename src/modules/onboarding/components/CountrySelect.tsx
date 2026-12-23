"use client";

import { useTranslation } from "react-i18next";
import { Field, Select } from "#/components/ui/Form";
import { SUPPORTED_COUNTRIES, type SupportedCountry } from "#/constants/geography";

type Props = {
  value: SupportedCountry;
  error?: string;
  onChange: (country: SupportedCountry) => void;
};

export function CountrySelect({ value, error, onChange }: Props) {
  const { t } = useTranslation();
  return (
    <Field id="countryCode" label={t("onboarding.fields.countryCode")} error={error}>
      <Select
        id="countryCode"
        value={value}
        invalid={!!error}
        onChange={(e) => onChange(e.target.value as SupportedCountry)}
        required
      >
        {SUPPORTED_COUNTRIES.map((code) => (
          <option key={code} value={code}>
            {t(`onboarding.countries.${code}`)}
          </option>
        ))}
      </Select>
    </Field>
  );
}
