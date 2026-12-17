import { useState } from 'react';
import type { KcContext } from '../KcContext';
import type { I18n } from '../i18n';
import AuthCardPage from '../components/AuthCardPage';
import FormField from '../components/FormField';
import { CONSENT_ATTRIBUTES, CONSENT_REQUIRED_MESSAGE, consentErrorVisible, consentGiven, consentValue, termsVersionLabel } from '../consent';
import { UsageMeasureConsent, prepareUsageConsentSubmission, submittedGrant } from '../components/UsageMeasureConsent';
import { TermsConsentLabel } from '../components/TermsConsentLabel';

interface LoginUpdateProfileProps {
  kcContext: KcContext & { pageId: 'login-update-profile.ftl' };
  i18n: I18n;
}

const IcoCheck = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="m5 12 5 5L20 7"/>
  </svg>
);

const AUTOCOMPLETE: Record<string, string> = {
  firstName: 'given-name',
  lastName: 'family-name',
  email: 'email',
  username: 'username',
};

/**
 * Revue 20.3 (décision E6) — mise à jour du profil, y compris l'acceptation des conditions demandée
 * par Keycloak à la connexion d'un compte existant (AC 4.1) ou après un changement de version
 * (E4). Les liens vers les CGU et la politique sont cliquables et accessibles au clavier ; les
 * consentements sont des cases à cocher, les autres attributs du user profile des champs texte.
 */
export default function LoginUpdateProfile({ kcContext, i18n }: LoginUpdateProfileProps) {
  const { url, message, messagesPerField, isAppInitiatedAction, profile } = kcContext;
  const { msg, advancedMsgStr } = i18n;
  const attributes = profile.attributesByName;
  const termsUrl = kcContext.properties?.termsUrl ?? '/terms';
  const privacyUrl = kcContext.properties?.privacyUrl ?? '/privacy';

  const ageAttribute = attributes['age_confirmed'];
  const termsAttribute = attributes['terms_accepted'];
  const marketingAttribute = attributes['marketing_consent'];
  const termsVersion = termsAttribute ? termsVersionLabel(consentValue(termsAttribute)) : null;

  const [adult, setAdult] = useState(() => consentGiven(ageAttribute));
  const [terms, setTerms] = useState(() => consentGiven(termsAttribute));
  const [marketing, setMarketing] = useState(() => consentGiven(marketingAttribute));
  const [adultTouched, setAdultTouched] = useState(false);
  const [termsTouched, setTermsTouched] = useState(false);
  // Redisplay after a validation error: the submitted terms look accepted, so the choice is kept
  // visible (and ticked) when a grant was submitted a moment ago.
  const keptGrant = submittedGrant(attributes.usage_measure_consent?.value);
  const showUsageChoice = kcContext.properties.USAGE_MEASURE_ENABLED === 'true'
    && !!attributes.usage_measure_consent && !attributes.usage_measure_consent.readOnly
    && !!termsAttribute && (!consentGiven(termsAttribute) || keptGrant)
    && !(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
  const canSubmit = (!termsAttribute || terms) && (!ageAttribute || adult);

  const textAttributes = Object.values(attributes).filter(
    (attribute) => !CONSENT_ATTRIBUTES.includes(attribute.name),
  );
  const fieldError = (name: string) =>
    messagesPerField.existsError(name) ? messagesPerField.get(name) : undefined;
  // Erreurs de validation initiales de Keycloak sur les consentements : voir consentErrorVisible.
  const adultError = consentErrorVisible({ checked: adult, touched: adultTouched });
  const termsError = consentErrorVisible({ checked: terms, touched: termsTouched });
  const hasFieldError = Object.keys(attributes).some((name) => messagesPerField.existsError(name));

  return (
    <AuthCardPage title={msg('loginProfileTitle')} message={hasFieldError ? undefined : message}>
      <form id="kc-update-profile-form" className="auth-form" action={url.loginAction} method="post"
        onSubmit={(event) => prepareUsageConsentSubmission(event.currentTarget,
          (event.nativeEvent as SubmitEvent).submitter)}>

        {textAttributes.map((attribute, index) => (
          <FormField
            key={attribute.name}
            type={attribute.name === 'email' ? 'email' : 'text'}
            name={attribute.name}
            label={advancedMsgStr(attribute.displayName ?? attribute.name)}
            defaultValue={attribute.value ?? ''}
            readOnly={attribute.readOnly}
            required={attribute.required}
            autoComplete={AUTOCOMPLETE[attribute.name]}
            autoFocus={index === 0 && !attribute.readOnly}
            icon={attribute.name === 'email' ? 'mail' : undefined}
            error={fieldError(attribute.name)}
          />
        ))}

        <div className="auth-checks-block">
          {ageAttribute && (
            <>
              <label className="auth-check required">
                <input
                  type="checkbox"
                  name="age_confirmed"
                  value={consentValue(ageAttribute)}
                  required
                  checked={adult}
                  onChange={(e) => {
                    setAdult(e.target.checked);
                    setAdultTouched(true);
                  }}
                />
                <span className="auth-check-box"><IcoCheck /></span>
                <span>Je certifie avoir <strong>au moins 18 ans</strong>.</span>
              </label>
              {adultError && <div className="auth-field-error" role="alert">{CONSENT_REQUIRED_MESSAGE}</div>}
            </>
          )}

          {termsAttribute && (
            <>
              <label className="auth-check required">
                <input
                  type="checkbox"
                  name="terms_accepted"
                  value={consentValue(termsAttribute)}
                  required
                  checked={terms}
                  onChange={(e) => {
                    setTerms(e.target.checked);
                    setTermsTouched(true);
                  }}
                />
                <span className="auth-check-box"><IcoCheck /></span>
                <TermsConsentLabel termsUrl={termsUrl} privacyUrl={privacyUrl} termsVersion={termsVersion} />
              </label>
              {termsError && <div className="auth-field-error" role="alert">{CONSENT_REQUIRED_MESSAGE}</div>}
            </>
          )}

          {showUsageChoice && <UsageMeasureConsent initiallyChecked={keptGrant} />}

          {marketingAttribute && (
            <label className="auth-check">
              <input
                type="checkbox"
                name="marketing_consent"
                value={consentValue(marketingAttribute)}
                checked={marketing}
                onChange={(e) => setMarketing(e.target.checked)}
              />
              <span className="auth-check-box"><IcoCheck /></span>
              <span>Recevoir les conseils de protection <em>(1 email par mois max.)</em></span>
            </label>
          )}
        </div>

        <button type="submit" className="auth-cta" disabled={!canSubmit}>{msg('doSubmit')}</button>
        {isAppInitiatedAction && (
          <button type="submit" name="cancel-aia" value="true" formNoValidate className="auth-btn-ghost">
            {msg('doCancel')}
          </button>
        )}
      </form>
    </AuthCardPage>
  );
}
