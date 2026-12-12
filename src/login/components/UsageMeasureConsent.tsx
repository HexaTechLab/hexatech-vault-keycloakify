import { useState } from 'react';

export const USAGE_MEASURE_TEXT_VERSION = '2026-12-11';

/** Filled synchronously at submit, never on a checkbox click or while merely viewing the page. */
export function prepareUsageConsentSubmission(form: HTMLFormElement, submitter: HTMLElement | null) {
  if (submitter?.getAttribute('name') === 'cancel-aia') return;
  const choice = form.querySelector<HTMLInputElement>('[data-usage-choice]');
  const receipt = form.querySelector<HTMLInputElement>('input[name="usage_measure_consent"]');
  if (!choice || !receipt) return;
  receipt.value = `v1|${USAGE_MEASURE_TEXT_VERSION}|${crypto.randomUUID()}|${choice.checked ? 'granted' : 'refused'}|${Date.now()}`;
}

/** Optional and initially unchecked, independent of any previous Keycloak attribute value. */
export function UsageMeasureConsent() {
  const [checked, setChecked] = useState(false);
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
          <p>Les statistiques sont transmises à PostHog, hébergé dans l’Union européenne,
            sous un identifiant pseudonyme. Refuser ne change rien au service.
            La politique de confidentialité précise les données et leurs durées de conservation.</p>
        </details>
      </div>
    </>
  );
}
