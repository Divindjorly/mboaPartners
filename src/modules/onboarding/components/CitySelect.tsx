"use client";

import { useTranslation } from "react-i18next";
import { Field, Select } from "#/components/ui/Form";
import { CITIES_BY_COUNTRY, type SupportedCountry } from "#/constants/geography";

type Props = {
  countryCode: SupportedCountry;
  value: string;
  error?: string;
  onChange: (city: string) => void;
};

export function CitySelect({ countryCode, value, error, onChange }: Props) {
  const { t } = useTranslation();
  const cities = CITIES_BY_COUNTRY[countryCode];
  return (
    <Field id="city" label={t("onboarding.fields.city")} error={error}>
      <Select id="city" value={value} invalid={!!error} onChange={(e) => onChange(e.target.value)} required>
        <option value="" disabled>
          {t("onboarding.fields.city_placeholder")}
        </option>
        {cities.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </Select>
    </Field>
  );
}
