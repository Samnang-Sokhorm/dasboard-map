import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

declare global {
  interface Window {
    gm_authFailure?: () => void;
  }
}

function dispatchGmpEvent(type: 'auth' | 'quota' | 'load', detail?: string) {
  window.dispatchEvent(
    new CustomEvent('gmp-runtime-error', {detail: {type, message: detail ?? ''}}),
  );
}

window.gm_authFailure = () => {
  dispatchGmpEvent('auth', 'Google Maps API authorization failed.');
};

const origConsoleError = console.error.bind(console);
console.error = (...args: unknown[]) => {
  const text = args
    .map((a) => (typeof a === 'string' ? a : a instanceof Error ? a.message : ''))
    .join(' ');
  if (
    text.includes('OverQuotaMapError') ||
    text.includes('RESOURCE_EXHAUSTED') ||
    text.includes('QuotaExceeded')
  ) {
    dispatchGmpEvent('quota', text);
  } else if (
    text.includes('InvalidKeyMapError') ||
    text.includes('ApiNotActivatedMapError') ||
    text.includes('RefererNotAllowedMapError') ||
    text.includes('BillingNotEnabledMapError') ||
    text.includes('MissingKeyMapError')
  ) {
    dispatchGmpEvent('auth', text);
  }
  origConsoleError(...args);
};

createRoot(document.getElementById('root')!).render(<App />);
