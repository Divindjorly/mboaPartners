/**
 * Types d'établissement : liste du formulaire d'inscription et cartes de l'accueil.
 * Libellés sous `onboarding.business_types.<valeur>`, descriptions sous `home.restaurants.types.<valeur>`.
 */
export const BUSINESS_TYPES = ["restaurant", "grocery", "wellness", "fashion"] as const;

export type BusinessType = (typeof BUSINESS_TYPES)[number];
