import "server-only";

import { partnerGateway } from "#/api/partner";
import { env } from "#/config/env";
import { RATE_LIMITS } from "#/constants/security";
import type { RequestContext } from "#/types/api.types";
import { isApiError } from "#/utils/ApiError";
import { parseInput } from "#/utils/guards";
import { hashIp, logger, maskEmail } from "#/utils/logger";
import { enforceRateLimit, refundRateLimit } from "#/utils/rateLimiter";
import { createSession, destroySession, readSession } from "#/utils/session";
import { loginSchema } from "../schemas/auth.schemas";
import type { PartnerType } from "#/types/partner.types";
import type { SignedInResult } from "../types/auth.types";

/**
 * Connexion par e-mail + mot de passe.
 * Message unique pour un e-mail inconnu ou un mauvais mot de passe (OWASP A07).
 * EMAIL_NOT_VERIFIED : un nouveau code est envoyé, l'écran bascule sur la saisie du code.
 */
/** Plateforme du partenaire : commerce → MboaDash, société de livraison → panel flotte. */
export const platformUrlOf = (partnerType: PartnerType): string => (partnerType === "MERCHANT" ? env.MERCHANT_PLATFORM_URL : env.FLEET_PANEL_URL);

/**
 * Dossier validé → adresse de sa plateforme ; sinon rien (espace partenaire). La connexion reste réussie si le dossier
 * ne peut pas être lu : le partenaire arrive alors sur son espace, qui affiche le bouton vers la plateforme.
 */
const platformOf = async (signedIn: { ref: string; partnerType: PartnerType }, ctx: RequestContext): Promise<{ platformUrl?: string }> => {
  try {
    const application = await partnerGateway.getApplication(ctx, { ...signedIn, expiresAt: 0 });
    return application.status === "APPROVED" ? { platformUrl: platformUrlOf(signedIn.partnerType) } : {};
  } catch {
    return {};
  }
};

export const loginFlow = async (input: unknown, ctx: RequestContext): Promise<SignedInResult> => {
  const { email, password } = parseInput(loginSchema, input, ctx);
  // Par compte : seuls les échecs comptent (connexion réussie décomptée plus bas), comme l'API
  const accountKey = `login:${email}`;
  enforceRateLimit(accountKey, RATE_LIMITS.loginPerEmail, { requestId: ctx.requestId });
  enforceRateLimit(`login-ip:${ctx.clientIp}`, RATE_LIMITS.loginPerIp, { requestId: ctx.requestId });

  const log = { requestId: ctx.requestId, ip: hashIp(ctx.clientIp), email: maskEmail(email) };
  try {
    const signedIn = await partnerGateway.login(ctx, email, password);
    await createSession(signedIn.ref, signedIn.partnerType);
    refundRateLimit(accountKey);
    logger.info("auth.login.succeeded", log);
    return { signedIn: true, ...(await platformOf(signedIn, ctx)) };
  } catch (error) {
    if (isApiError(error)) logger.warn("auth.login.failed", { ...log, code: error.code });
    throw error;
  }
};

export const logoutFlow = async (_input: unknown, ctx: RequestContext): Promise<{ signedOut: true }> => {
  // Session fermée côté serveur (le jeton ne sert plus, même copié) ; en cas d'échec, le cookie est quand même effacé
  const session = await readSession();
  if (session) await partnerGateway.logout(ctx, session.ref).catch(() => undefined);
  await destroySession();
  logger.info("auth.logout", { requestId: ctx.requestId, ip: hashIp(ctx.clientIp) });
  return { signedOut: true };
};
