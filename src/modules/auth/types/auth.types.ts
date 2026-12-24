/**
 * Connexion réussie. `platformUrl` : dossier validé → plateforme du partenaire (MboaDash pour un commerce, panel flotte
 * pour une société de livraison), où le navigateur est envoyé ; absent → espace partenaire (dossier en cours).
 */
export type SignedInResult = { signedIn: true; platformUrl?: string };
export type CodeSentResult = { sent: true };
export type PasswordResetResult = { reset: true };

