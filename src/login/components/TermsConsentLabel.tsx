/**
 * Story 20.4 (AC 6.1, Q22) — libellé unique de la case de consentement, identique au realm :
 * « J'accepte les conditions d'utilisation (version du {date}) et j'ai pris connaissance de la
 * politique de confidentialité ». L'acceptation porte sur les conditions ; la politique est une
 * information, pas un objet de consentement. Les deux documents sont liés.
 */
export function TermsConsentLabel({
  termsUrl,
  privacyUrl,
  termsVersion,
  linkTabIndex,
}: {
  termsUrl: string;
  privacyUrl: string;
  /** « 24 novembre 2026 », lue dans l'option du realm ; absente : pas de mention de version. */
  termsVersion: string | null;
  linkTabIndex?: number;
}) {
  return (
    <span>
      J'accepte les{' '}
      <a href={termsUrl} target="_blank" rel="noopener noreferrer" className="auth-link" tabIndex={linkTabIndex}>
        conditions d'utilisation
      </a>
      {termsVersion ? ` (version du ${termsVersion})` : ''} et j'ai pris connaissance de la{' '}
      <a href={privacyUrl} target="_blank" rel="noopener noreferrer" className="auth-link" tabIndex={linkTabIndex}>
        politique de confidentialité
      </a>
    </span>
  );
}
