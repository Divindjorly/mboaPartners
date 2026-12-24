import { describe, expect, it } from "vitest";
import { deliveryCompanySchema } from "./onboarding.schemas";

/** Formulaire valide d'une entreprise de livraison à Brazzaville (champs FormData : chaînes). */
const base = {
  companyName: "Rapide Express",
  contactPhone: "+242061234567",
  contactEmail: "contact@rapide.cg",
  addressLine: "Rue Bayonne, Bacongo",
  countryCode: "CG",
  city: "Brazzaville",
  managerFirstName: "Jean",
  managerLastName: "Mavoungou",
  managerPhone: "+242061234568",
  managerEmail: "jean@rapide.cg",
  payoutMethod: "MOBILE_MONEY",
  payoutOperator: "MTN",
  payoutPhone: "+242061234569",
  payoutHolder: "Rapide Express",
  password: "Velo-Bleu-Fleuve-2026",
  confirmPassword: "Velo-Bleu-Fleuve-2026",
  consent: "on",
};

const issuesOf = (input: Record<string, string>) => {
  const r = deliveryCompanySchema.safeParse(input);
  return r.success ? [] : r.error.issues.map((i) => `${i.path.join(".")}:${i.message}`);
};

describe("position du siège (entreprise de livraison)", () => {
  it("reste facultative : sans coordonnées le formulaire passe", () => {
    expect(issuesOf({ ...base, latitude: "", longitude: "" })).toEqual([]);
  });

  it("accepte un point dans Brazzaville et le convertit en nombres", () => {
    const r = deliveryCompanySchema.safeParse({ ...base, latitude: "-4.289595", longitude: "15.249184" });
    expect(r.success).toBe(true);
    expect(r.data).toMatchObject({ latitude: -4.289595, longitude: 15.249184 });
  });

  it("refuse une latitude sans longitude", () => {
    expect(issuesOf({ ...base, latitude: "-4.28" })).toContain("longitude:validation.coordinates_required");
  });

  it("refuse un point loin de la ville choisie", () => {
    expect(issuesOf({ ...base, latitude: "-4.78", longitude: "11.86" })).toContain("latitude:validation.far_from_city");
  });
});
