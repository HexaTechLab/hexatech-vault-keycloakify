import type { Attribute } from 'keycloakify/login';

/**
 * Revue 20.3 (décision E4) — valeur envoyée pour un consentement déclaré dans le user profile du
 * realm. `terms_accepted` porte la version des conditions acceptée (seule option du validateur
 * `options`, par ex. `2026-11-22`) : changer cette option dans le realm rend invalide la valeur des
 * comptes existants et Keycloak redemande l'acceptation à leur prochaine connexion. Realm sans
 * version (option `true`) ou attribut sans validateur : `true`, comme avant.
 */
export function consentValue(attribute: Attribute | undefined): string {
  return attribute?.validators.options?.options[0] ?? 'true';
}

/** Vrai si le compte a déjà donné ce consentement, dans la version demandée. */
export function consentGiven(attribute: Attribute | undefined): boolean {
  return attribute !== undefined && attribute.value === consentValue(attribute);
}

/** « 22 novembre 2026 » pour une version datée `AAAA-MM-JJ`, sinon rien. */
export function termsVersionLabel(version: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(version);
  if (!match) return null;
  const [, year, month, day] = match.map(Number);
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

/** Attributs de consentement rendus en cases à cocher, jamais en champs texte. */
export const CONSENT_ATTRIBUTES = ['age_confirmed', 'terms_accepted', 'marketing_consent'];

/**
 * Story 20.4 (reçu de la 20.1, recette du 2026-12-11) — à l'affichage de l'action « vérifier le
 * profil », Keycloak valide déjà le profil et renvoie « Veuillez renseigner ce champ. » pour chaque
 * consentement manquant, avant toute saisie. Le message d'une case n'est donc montré qu'après une
 * interaction (case décochée par la personne) et jamais quand la case est cochée. Le bouton
 * d'envoi reste inactif tant qu'un consentement requis manque : c'est lui qui bloque.
 */
export function consentErrorVisible(state: { checked: boolean; touched: boolean; error?: string }): boolean {
  return Boolean(state.error) && state.touched && !state.checked;
}
