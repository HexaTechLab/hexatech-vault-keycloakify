import { useState } from 'react';

export const USAGE_MEASURE_TEXT_VERSION = '2026-12-11';

const GRANT_RECEIPT = new RegExp(
  `^v1\\|${USAGE_MEASURE_TEXT_VERSION}\\|[0-9a-f-]{36}\\|granted\\|(\\d{13})$`);

/** UUID v4, also outside a secure context (Keycloak served over http in a local setup). */
function receiptId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/**
 * Keycloak redisplays the form with the submitted values after a validation error: a grant
 * submitted a moment ago (same window as the Core, 10 minutes) is this person's choice, not an
 * old attribute value, and must survive the redisplay.
 */
export function submittedGrant(value: string | undefined, now = Date.now()): boolean {
  const match = value ? GRANT_RECEIPT.exec(value) : null;
  if (!match) return false;
  const at = Number(match[1]);
  return at >= now - 600000 && at <= now + 60000;
}

/**
 * Filled synchronously at submit, never on a checkbox click or while merely viewing the page.
 * Only a ticked box sends a receipt (decision D4-1): an unticked box changes nothing, so accepting
 * new terms never withdraws an agreement given in the settings, where refusal is made.
 */
export function prepareUsageConsentSubmission(form: HTMLFormElement, submitter: HTMLElement | null) {
  if (submitter?.getAttribute('name') === 'cancel-aia') return;
  const choice = form.querySelector<HTMLInputElement>('[data-usage-choice]');
  const receipt = form.querySelector<HTMLInputElement>('input[name="usage_measure_consent"]');
  if (!choice || !receipt) return;
  try {
    receipt.value = choice.checked
      ? `v1|${USAGE_MEASURE_TEXT_VERSION}|${receiptId()}|granted|${Date.now()}`
      : '';
  } catch {
    receipt.value = ''; // No receipt rather than a malformed one; the terms submission continues.
  }
}

/** Optional and unchecked, except to restore a choice just submitted (see submittedGrant). */
export function UsageMeasureConsent({ initiallyChecked = false }: { initiallyChecked?: boolean }) {
  const [checked, setChecked] = useState(initiallyChecked);
  return (
    <>
      <label className="auth-check">
        <input type="checkbox" data-usage-choice checked={checked} aria-describedby="measure-details"
          onChange={(event) => setChecked(event.target.checked)} />
        <span className="auth-check-box">
          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 12 5 5L20 7" />
          </svg>
        </span>
        <span>J’accepte la mesure d’usage pour aider à améliorer CryptArc. <em>(facultatif)</em></span>
      </label>
      <input type="hidden" name="usage_measure_consent" />
      <div id="measure-details" className="auth-help" style={{ marginLeft: 28, marginTop: 0 }}>
        Des actions comme « document ajouté », sous un identifiant aléatoire,
        sans votre identité ni les noms ou contenus de vos documents.
        Choix valable 6 mois, retirable dans les paramètres.
        <details style={{ marginTop: 6 }}>
          <summary className="auth-link" style={{ cursor: 'pointer' }}>En savoir plus</summary>
          <p>Les statistiques sont transmises à PostHog, hébergées à Francfort (Union européenne),
            sous un identifiant pseudonyme. Un accès depuis les États-Unis ne peut être exclu.
            Refuser ne change rien au service.
            La politique de confidentialité précise les données et leurs durées de conservation.</p>
        </details>
      </div>
    </>
  );
}
