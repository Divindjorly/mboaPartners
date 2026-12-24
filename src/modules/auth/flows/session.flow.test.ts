import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "#/utils/ApiError";

const login = vi.fn();
const getApplication = vi.fn();
vi.mock("#/api/partner", () => ({ partnerGateway: { login: (...a: unknown[]) => login(...a), getApplication: (...a: unknown[]) => getApplication(...a), logout: vi.fn() } }));
vi.mock("#/utils/session", () => ({ createSession: vi.fn(), destroySession: vi.fn(), readSession: vi.fn() }));

const { loginFlow } = await import("./session.flow");

let n = 0;
const ok = { ref: "jeton", partnerType: "DELIVERY_COMPANY" };
const wrong = async () => {
  throw new ApiError("Invalid credentials", "INVALID_CREDENTIALS", 401);
};
/** Une tentative de connexion (chaque fois depuis une autre adresse) : « OK » ou le code d'erreur. */
const attempt = async (email: string, password = "un-bon-mot-de-passe") => {
  try {
    await loginFlow({ email, password, locale: "fr" }, { requestId: "r", clientIp: `10.0.0.${++n}`, locale: "fr" });
    return "OK";
  } catch (e) {
    return e instanceof ApiError ? e.code : "?";
  }
};

describe("loginFlow : limite par compte", () => {
  beforeEach(() => {
    login.mockReset();
    getApplication.mockReset().mockResolvedValue({ status: "IN_REVIEW" });
  });

  it("ne bloque jamais un partenaire qui se reconnecte après s'être déconnecté", async () => {
    login.mockResolvedValue(ok);
    const results = [];
    for (let i = 0; i < 6; i++) results.push(await attempt("flotte@example.com"));
    expect(results).toEqual(["OK", "OK", "OK", "OK", "OK", "OK"]);
  });

  it("bloque après 3 échecs sur le même compte", async () => {
    login.mockImplementation(wrong);
    const results = [];
    for (let i = 0; i < 4; i++) results.push(await attempt("essais@example.com", "faux"));
    expect(results).toEqual(["INVALID_CREDENTIALS", "INVALID_CREDENTIALS", "INVALID_CREDENTIALS", "RATE_LIMITED"]);
  });

  it("une connexion réussie ne compte pas parmi les échecs", async () => {
    login.mockImplementationOnce(wrong).mockImplementationOnce(wrong).mockResolvedValueOnce(ok).mockImplementationOnce(wrong);
    const results = [await attempt("mixte@example.com", "faux"), await attempt("mixte@example.com", "faux"), await attempt("mixte@example.com"), await attempt("mixte@example.com", "faux")];
    expect(results).toEqual(["INVALID_CREDENTIALS", "INVALID_CREDENTIALS", "OK", "INVALID_CREDENTIALS"]);
  });
});

describe("loginFlow : destination après connexion", () => {
  const signIn = (email: string) => loginFlow({ email, password: "un-bon-mot-de-passe", locale: "fr" }, { requestId: "r", clientIp: `10.9.0.${++n}`, locale: "fr" });
  beforeEach(() => {
    login.mockReset();
    getApplication.mockReset();
  });

  it("commerce validé → MboaDash", async () => {
    login.mockResolvedValue({ ref: "jeton", partnerType: "MERCHANT" });
    getApplication.mockResolvedValue({ status: "APPROVED" });
    expect(await signIn("resto@example.com")).toEqual({ signedIn: true, platformUrl: "https://mboadash.bokokoromel.workers.dev" });
  });

  it("flotte validée → panel flotte", async () => {
    login.mockResolvedValue({ ref: "jeton", partnerType: "DELIVERY_COMPANY" });
    getApplication.mockResolvedValue({ status: "APPROVED" });
    expect(await signIn("flotte-ok@example.com")).toEqual({ signedIn: true, platformUrl: "https://mboa-flotte.mboa-admin.workers.dev" });
  });

  it("dossier en cours → espace partenaire", async () => {
    login.mockResolvedValue({ ref: "jeton", partnerType: "DELIVERY_COMPANY" });
    getApplication.mockResolvedValue({ status: "IN_REVIEW" });
    expect(await signIn("flotte-attente@example.com")).toEqual({ signedIn: true });
  });

  it("dossier illisible → connexion réussie quand même, vers l'espace", async () => {
    login.mockResolvedValue({ ref: "jeton", partnerType: "MERCHANT" });
    getApplication.mockImplementation(async () => {
      throw new ApiError("Upstream timeout", "UPSTREAM_TIMEOUT", 504);
    });
    expect(await signIn("resto-lent@example.com")).toEqual({ signedIn: true });
  });
});
