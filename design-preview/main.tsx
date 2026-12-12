import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import LoginUpdateProfile from '../src/login/pages/LoginUpdateProfile';
import type { KcContext } from '../src/login/KcContext';
import type { I18n } from '../src/login/i18n';
import '../src/shared/tokens.css';
import '../src/login/styles.css';

const scenario = new URLSearchParams(location.search).get('scenario');
Object.defineProperty(navigator, 'globalPrivacyControl', { value: scenario === 'gpc', configurable: true });
const attributes = {
  age_confirmed: { name: 'age_confirmed', validators: { options: { options: ['true'] } } },
  terms_accepted: { name: 'terms_accepted', value: scenario === 'terms-current' ? '2026-11-24' : '',
    validators: { options: { options: ['2026-11-24'] } } },
  ...(scenario === 'missing-attribute' ? {} : { usage_measure_consent: {
    name: 'usage_measure_consent', validators: {}, readOnly: scenario === 'readonly',
    // An old grant must never precheck the box.
    value: 'v1|2026-12-11|744d5780-c748-4efb-8bdf-4b037ba72d55|granted|1797000000000',
  } }),
};
const kcContext = {
  pageId: 'login-update-profile.ftl',
  properties: { USAGE_MEASURE_ENABLED: scenario === 'disabled' ? 'false' : 'true',
    termsUrl: 'https://app.cryptarc.fr/legal/terms', privacyUrl: 'https://app.cryptarc.fr/legal/privacy' },
  profile: { attributesByName: attributes },
  url: { loginAction: '/demo-only' },
  messagesPerField: { existsError: () => false, get: () => '' },
} as unknown as KcContext & { pageId: 'login-update-profile.ftl' };
const i18n = {
  msg: (key: string) => key === 'loginProfileTitle' ? 'Bienvenue dans CryptArc' : 'Continuer',
  advancedMsgStr: (key: string) => key,
} as unknown as I18n;

function Preview() {
  const [submitted, setSubmitted] = useState<string>();
  return (
    <div onSubmit={(event) => {
      event.preventDefault();
      const choice = new FormData(event.target as HTMLFormElement).get('usage_measure_consent');
      setSubmitted(typeof choice === 'string' && choice.includes('|granted|') ? 'accord' : 'aucun accord');
    }}>
      <div className="auth-help" style={{ textAlign: 'center', padding: '8px 16px' }}>
        Proposition 20.5 — formulaire réel, contexte de démonstration, aucune donnée enregistrée
        {submitted && <p role="status">Vous pouvez continuer — {submitted} à la mesure d’usage.</p>}
      </div>
      <LoginUpdateProfile kcContext={kcContext} i18n={i18n} />
    </div>
  );
}
createRoot(document.getElementById('root')!).render(<Preview />);
