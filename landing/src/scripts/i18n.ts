import { copy, type Lang } from '../i18n/copy';

const STORAGE_KEY = 'typearabic.lang';

/**
 * Pick a language on first visit.
 *
 * Timezone is the stronger signal: someone in Jakarta with an English browser
 * still wants Indonesian. Browser language is the fallback, then English.
 */
function detectLang(): Lang {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'en' || stored === 'id') return stored;
  } catch {
    /* storage can be blocked; fall through to detection */
  }

  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
    if (/^Asia\/(Jakarta|Pontianak|Makassar|Jayapura)$/.test(zone)) return 'id';
  } catch {
    /* no Intl; fall through */
  }

  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of languages) {
    if (!tag) continue;
    const lower = tag.toLowerCase();
    if (lower === 'id' || lower.startsWith('id-') || lower === 'in' || lower.startsWith('in-')) {
      return 'id';
    }
    if (lower.startsWith('en')) return 'en';
  }

  return 'en';
}

function apply(lang: Lang): void {
  const strings = copy[lang];

  document.documentElement.lang = lang;

  for (const node of document.querySelectorAll<HTMLElement>('[data-i18n]')) {
    const key = node.dataset.i18n;
    if (!key) continue;
    const value = strings[key];
    if (value === undefined) continue;
    node.textContent = value;
  }

  // Trusted static markup from copy.ts only — never user input.
  for (const node of document.querySelectorAll<HTMLElement>('[data-i18n-html]')) {
    const key = node.dataset.i18nHtml;
    if (!key) continue;
    const value = strings[key];
    if (value === undefined) continue;
    node.innerHTML = value;
  }

  for (const node of document.querySelectorAll<HTMLElement>('[data-i18n-attr]')) {
    const spec = node.dataset.i18nAttr;
    if (!spec) continue;
    for (const pair of spec.split(';')) {
      const [attribute, key] = pair.split(':').map((part) => part.trim());
      if (!attribute || !key) continue;
      const value = strings[key];
      if (value !== undefined) node.setAttribute(attribute, value);
    }
  }

  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-lang-option]')) {
    const active = button.dataset.langOption === lang;
    button.setAttribute('aria-pressed', String(active));
    button.dataset.active = String(active);
  }

  document.dispatchEvent(new CustomEvent('typearabic:lang', { detail: { lang } }));
}

function init(): void {
  const initial = detectLang();
  apply(initial);

  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-lang-option]')) {
    button.addEventListener('click', () => {
      const next = button.dataset.langOption;
      if (next !== 'en' && next !== 'id') return;
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* preference just will not persist */
      }
      apply(next);
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
