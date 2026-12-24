/** Pays pris en charge par Mboa. */
export const SUPPORTED_COUNTRIES = ["CG", "CM"] as const;
export type SupportedCountry = (typeof SUPPORTED_COUNTRIES)[number];

/** Villes proposées dans les formulaires (République du Congo). */
export const CONGO_CITIES = [
  "Brazzaville",
  "Pointe-Noire",
  "Dolisie",
  "Nkayi",
  "Ouesso",
  "Owando",
  "Oyo",
  "Impfondo",
  "Madingou",
  "Sibiti",
] as const;

/** Villes proposées dans les formulaires (Cameroun). */
export const CAMEROON_CITIES = [
  "Douala",
  "Yaoundé",
  "Bafoussam",
  "Garoua",
  "Bamenda",
  "Limbe",
  "Kribi",
  "Ngaoundéré",
] as const;

/** Villes où Mboa est ouvert, affichées sur la page À propos. Ajouter ici les prochaines villes. */
export const OPEN_CITIES: readonly SupportedCityName[] = ["Yaoundé"];
type SupportedCityName = (typeof CONGO_CITIES)[number] | (typeof CAMEROON_CITIES)[number];

export const ALL_CITIES = [...CONGO_CITIES, ...CAMEROON_CITIES] as const;

export type CongoCity = (typeof CONGO_CITIES)[number];
export type CameroonCity = (typeof CAMEROON_CITIES)[number];
export type SupportedCity = (typeof ALL_CITIES)[number];

export const CITIES_BY_COUNTRY: Record<SupportedCountry, readonly SupportedCity[]> = {
  CG: CONGO_CITIES,
  CM: CAMEROON_CITIES,
};

/** Emprise géographique par pays, pour rejeter les positions GPS aberrantes. */
export const COUNTRY_BOUNDS: Record<
  SupportedCountry,
  { latitude: { min: number; max: number }; longitude: { min: number; max: number } }
> = {
  CG: { latitude: { min: -5.2, max: 3.8 }, longitude: { min: 11, max: 18.7 } },
  CM: { latitude: { min: 1.65, max: 13.1 }, longitude: { min: 8.4, max: 16.2 } },
};

/** Conservé pour compatibilité : emprise Congo. */
export const CONGO_BOUNDS = COUNTRY_BOUNDS.CG;

/** Emprise globale couvrant tous les pays desservis (CG + CM). */
export const SERVICE_BOUNDS = {
  latitude: { min: -5.2, max: 13.1 },
  longitude: { min: 8.4, max: 18.7 },
} as const;

/** Nom du pays par défaut transmis à l'API. */
export const COUNTRY_NAME = "Congo";

export const DEFAULT_CITY_BY_COUNTRY: Record<SupportedCountry, SupportedCity> = {
  CG: "Brazzaville",
  CM: "Douala",
};

/**
 * Centre et rayon de chaque ville : une position GPS trop loin de la ville choisie est refusée.
 * Même table côté API (backend/src/socle/country/country.registry.ts).
 */
export const CITY_CENTERS: Record<SupportedCity, { countryCode: SupportedCountry; latitude: number; longitude: number; radiusKm: number }> = {
  Brazzaville: { countryCode: "CG", latitude: -4.2634, longitude: 15.2429, radiusKm: 30 },
  "Pointe-Noire": { countryCode: "CG", latitude: -4.7761, longitude: 11.8635, radiusKm: 30 },
  Dolisie: { countryCode: "CG", latitude: -4.199, longitude: 12.6666, radiusKm: 20 },
  Nkayi: { countryCode: "CG", latitude: -4.183, longitude: 13.286, radiusKm: 20 },
  Ouesso: { countryCode: "CG", latitude: 1.6136, longitude: 16.0517, radiusKm: 20 },
  Owando: { countryCode: "CG", latitude: -0.4819, longitude: 15.8999, radiusKm: 20 },
  Oyo: { countryCode: "CG", latitude: -1.1667, longitude: 15.9833, radiusKm: 20 },
  Impfondo: { countryCode: "CG", latitude: 1.6181, longitude: 18.0628, radiusKm: 20 },
  Madingou: { countryCode: "CG", latitude: -4.1536, longitude: 13.55, radiusKm: 20 },
  Sibiti: { countryCode: "CG", latitude: -3.6819, longitude: 13.3499, radiusKm: 20 },
  Douala: { countryCode: "CM", latitude: 4.0511, longitude: 9.7679, radiusKm: 30 },
  Yaoundé: { countryCode: "CM", latitude: 3.848, longitude: 11.5021, radiusKm: 30 },
  Bafoussam: { countryCode: "CM", latitude: 5.4778, longitude: 10.4176, radiusKm: 20 },
  Garoua: { countryCode: "CM", latitude: 9.3014, longitude: 13.3977, radiusKm: 20 },
  Bamenda: { countryCode: "CM", latitude: 5.9597, longitude: 10.1459, radiusKm: 20 },
  Limbe: { countryCode: "CM", latitude: 4.0167, longitude: 9.2167, radiusKm: 20 },
  Kribi: { countryCode: "CM", latitude: 2.9373, longitude: 9.9077, radiusKm: 20 },
  Ngaoundéré: { countryCode: "CM", latitude: 7.3167, longitude: 13.5833, radiusKm: 20 },
};

export const countryOfCity = (city: string): SupportedCountry | null =>
  city in CITY_CENTERS ? CITY_CENTERS[city as SupportedCity].countryCode : null;

/** Détecte le pays initial depuis les en-têtes HTTP (Cloudflare `cf-ipcountry`, `x-country-code`). */
export const detectCountryFromHeaders = (h: Pick<Headers, "get">): SupportedCountry => {
  const candidates = [h.get("x-country-code"), h.get("cf-ipcountry"), h.get("x-vercel-ip-country")];
  for (const raw of candidates) {
    const code = raw?.trim().toUpperCase();
    if (code === "CM") return "CM";
    if (code === "CG") return "CG";
  }
  return "CG";
};

export const isInCountryBounds = (country: SupportedCountry, point: { latitude: number; longitude: number }) => {
  const b = COUNTRY_BOUNDS[country];
  return (
    point.latitude >= b.latitude.min &&
    point.latitude <= b.latitude.max &&
    point.longitude >= b.longitude.min &&
    point.longitude <= b.longitude.max
  );
};

/** Distance à vol d'oiseau (km), formule de haversine. */
export const distanceKm = (a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) => {
  const rad = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(rad(b.latitude - a.latitude) / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(rad(b.longitude - a.longitude) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
};

export const isInCity = (city: string, point: { latitude: number; longitude: number }) => {
  const c = CITY_CENTERS[city as SupportedCity];
  return !c || distanceKm(c, point) <= c.radiusKm;
};
