"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ALL_CITIES,
  CITY_CENTERS,
  DEFAULT_CITY_BY_COUNTRY,
  isInCountryBounds,
  type SupportedCity,
  type SupportedCountry,
} from "#/constants/geography";
import { useLocationPicker } from "../hooks/useLocationPicker";
import type { MapsConfig } from "../types/onboarding.types";
import { LocationMap } from "./LocationMap";

type Props = {
  maps: MapsConfig | null;
  countryCode: SupportedCountry;
  city: string;
  addressLine: string;
  error?: string;
  onChange: () => void;
  /** Titre du bloc ; par défaut « Position de l'établissement ». */
  label?: string;
};

const isCity = (v: string): v is SupportedCity => (ALL_CITIES as readonly string[]).includes(v);

/**
 * Position GPS de l'établissement (Congo CG / Cameroun CM), au choix :
 * recherche d'adresse sur la carte, géocodage automatique via l'API, repère posé ou glissé, ou coordonnées manuelles.
 * Si les coordonnées restent vides, le backend géocode automatiquement l'adresse à l'inscription.
 */
export function LocationField({ maps, countryCode, city, addressLine, error, onChange, label }: Props) {
  const { t } = useTranslation();
  const [mapFailed, setMapFailed] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [geocodeStatus, setGeocodeStatus] = useState<"idle" | "error">("idle");
  const withMap = maps !== null && !mapFailed;
  const { coords, point, follow, manual, toggleManual, setPoint, resetPoint, setManualValue } = useLocationPicker(onChange, maps === null);
  const showManual = manual || !withMap;

  useEffect(() => {
    if (!point) return;
    if (!isInCountryBounds(countryCode, { latitude: point.lat, longitude: point.lng })) {
      resetPoint();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countryCode]);

  // Objet stable par pays + ville (évite de recentrer la carte à chaque rendu)
  const area = useMemo(() => {
    const fallbackCity = DEFAULT_CITY_BY_COUNTRY[countryCode];
    const c = CITY_CENTERS[isCity(city) ? city : fallbackCity];
    return { center: { lat: c.latitude, lng: c.longitude }, radiusM: c.radiusKm * 1000 };
  }, [countryCode, city]);

  const handleGeocode = async () => {
    const addr = addressLine.trim();
    if (!addr) return;
    setGeocoding(true);
    setGeocodeStatus("idle");
    try {
      const q = new URLSearchParams({ address: addr, countryCode });
      if (city) q.set("city", city);
      const res = await fetch(`/api/partenaire/geocode?${q.toString()}`);
      if (!res.ok) {
        setGeocodeStatus("error");
        return;
      }
      const data = (await res.json()) as { latitude?: number; longitude?: number };
      if (typeof data.latitude === "number" && typeof data.longitude === "number") {
        setPoint(data.latitude, data.longitude);
      } else {
        setGeocodeStatus("error");
      }
    } catch {
      setGeocodeStatus("error");
    } finally {
      setGeocoding(false);
    }
  };

  const defaultCenter = CITY_CENTERS[DEFAULT_CITY_BY_COUNTRY[countryCode]];

  return (
    <div className="sm:col-span-2">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold">{label ?? t("onboarding.location.label")}</p>
        {addressLine.trim().length >= 3 && (
          <button
            type="button"
            disabled={geocoding}
            onClick={() => void handleGeocode()}
            className="link-underline text-xs font-medium text-brand disabled:opacity-50"
          >
            {geocoding ? t("onboarding.location.geocoding") : t("onboarding.location.geocode_button")}
          </button>
        )}
      </div>
      <div className={`rounded-2xl border bg-surface p-4 sm:p-5 ${error ? "border-danger" : "border-transparent"}`}>
        {withMap ? (
          <LocationMap
            maps={maps}
            countryCode={countryCode}
            center={area.center}
            radiusM={area.radiusM}
            point={point}
            follow={follow}
            onPick={setPoint}
            onUnavailable={() => setMapFailed(true)}
          />
        ) : (
          <p className="text-[13px] text-muted">{maps && mapFailed ? t("onboarding.location.map_unavailable") : t("onboarding.location.manual_only")}</p>
        )}

        {geocodeStatus === "error" && (
          <p className="mt-2 text-[13px] text-danger">{t("onboarding.location.search_error")}</p>
        )}

        {withMap && (
          <button type="button" className="link-underline mt-4 text-sm text-muted" aria-expanded={manual} onClick={toggleManual}>
            {manual ? t("onboarding.location.manual_hide") : t("onboarding.location.manual_show")}
          </button>
        )}

        {/* Toujours dans le formulaire (masquées quand la carte suffit) : ce sont elles qui sont envoyées */}
        <div className={showManual ? "mt-4 grid gap-4 sm:grid-cols-2" : "hidden"}>
          {(["latitude", "longitude"] as const).map((key) => (
            <label key={key} className="text-[13px] text-muted">
              {t(`onboarding.location.${key}`)}
              <input
                name={key}
                inputMode="decimal"
                maxLength={12}
                placeholder={
                  key === "latitude"
                    ? defaultCenter.latitude.toFixed(6)
                    : defaultCenter.longitude.toFixed(6)
                }
                value={coords[key]}
                onChange={(e) => setManualValue(key, e.target.value)}
                className="mt-1.5 block h-11 w-full rounded-xl border border-ink/20 bg-paper px-3 text-[15px] text-ink tabular-nums focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none"
              />
            </label>
          ))}
          <p className="text-[13px] text-muted sm:col-span-2">{t("onboarding.location.manual_hint")}</p>
        </div>

        {withMap && point && !showManual && (
          <p className="mt-3 text-[13px] text-ink tabular-nums">
            ✓ {t("onboarding.location.saved")} · {coords.latitude}, {coords.longitude}
          </p>
        )}
      </div>
      {error && <p className="mt-2 text-[13px] font-medium text-danger">{error}</p>}
    </div>
  );
}
