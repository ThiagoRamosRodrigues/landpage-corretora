/**
 * Medição própria (api/_crm/routes/metrics.py): só soma totais por dia.
 * Sem cookie: a origem da visita fica no sessionStorage e some quando a aba fecha.
 */
export type HitKind = 'visit' | 'view' | 'whatsapp' | 'email' | 'instagram';

const SOURCE_KEY = 'mt-origem';
const OWNER_KEY = 'mt-equipe';
let memorySource = '';

function detectSource(): string {
  const q = new URLSearchParams(window.location.search);
  if (q.has('gclid') || q.has('gbraid') || q.has('wbraid')) return 'google_ads';
  const text = (q.get('utm_source') || '').toLowerCase();
  let host = '';
  try {
    host = document.referrer ? new URL(document.referrer).hostname : '';
  } catch {
    /* endereço de origem inválido */
  }
  if (host === window.location.hostname) host = '';
  const from = text || host;
  if (!from) return 'direto';
  if (/instagram|^ig$/.test(from)) return 'instagram';
  if (/facebook|^fb/.test(from)) return 'facebook';
  if (/whatsapp|^wa\./.test(from)) return 'whatsapp';
  if (/google/.test(from)) return /cpc|ppc|paid/.test((q.get('utm_medium') || '').toLowerCase()) ? 'google_ads' : 'google';
  return 'outros';
}

function send(kind: HitKind, source: string) {
  try {
    const path = window.location.pathname.replace(/(.)\/$/, '$1');
    navigator.sendBeacon('/api/hit', new Blob([JSON.stringify({ kind, path, source })], { type: 'application/json' }));
  } catch {
    /* medir nunca pode atrapalhar a visita */
  }
}

export function track(kind: HitKind) {
  try {
    if (localStorage.getItem(OWNER_KEY)) return;
  } catch {
    /* armazenamento bloqueado: conta assim mesmo */
  }
  let source = memorySource;
  try {
    source ||= sessionStorage.getItem(SOURCE_KEY) || '';
  } catch {
    /* idem */
  }
  if (!source) {
    source = detectSource();
    try {
      sessionStorage.setItem(SOURCE_KEY, source);
    } catch {
      /* idem */
    }
    send('visit', source);
  }
  memorySource = source;
  send(kind, source);
}

export function trackLink(href: string) {
  if (href.startsWith('https://wa.me/')) track('whatsapp');
  else if (href.startsWith('mailto:')) track('email');
  else if (href.includes('instagram.com')) track('instagram');
}

/** Quem entra no admin neste navegador deixa de contar nas visitas. */
export function ignoreThisBrowser() {
  try {
    localStorage.setItem(OWNER_KEY, '1');
  } catch {
    /* idem */
  }
}
