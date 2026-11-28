/**
 * Show only the download row for the visitor's OS, and point everyone else at
 * the full release list.
 *
 * Every platform links to the same releases page, so listing all three is
 * noise. The markup ships all of them (works without JS); this just hides the
 * ones that don't apply. Unknown OS => show everything.
 */
type Platform = 'windows' | 'linux' | 'macos';

const LABELS: Record<Platform, string> = {
  windows: 'Windows',
  linux: 'Linux',
  macos: 'macOS',
};

function detectPlatform(): Platform | null {
  // UA reduction still keeps the OS token, and `navigator.platform` is
  // deprecated and lies under spoofing, so the UA string is the only signal.
  const ua = (navigator.userAgent ?? '').toLowerCase();

  if (ua.includes('windows') || ua.includes('win64') || ua.includes('win32')) return 'windows';
  if (ua.includes('android')) return 'linux';
  if (ua.includes('iphone') || ua.includes('ipad') || ua.includes('mac os') || ua.includes('macintosh')) {
    return 'macos';
  }
  if (ua.includes('linux') || ua.includes('x11')) return 'linux';
  return null;
}

/** Localised platform name, read from the row the i18n script already filled. */
function labelFor(platform: Platform): string {
  const node = document.querySelector<HTMLElement>(
    `[data-platform="${platform}"] [data-i18n^="download.platform."]`,
  );
  return node?.textContent?.trim() || LABELS[platform];
}

function apply(): void {
  const platform = detectPlatform();
  if (!platform) return;

  for (const row of document.querySelectorAll<HTMLElement>('[data-platform]')) {
    row.hidden = row.dataset.platform !== platform;
  }

  // The Linux packaging caveat is only relevant to Linux visitors.
  for (const note of document.querySelectorAll<HTMLElement>('[data-note="linux"]')) {
    note.hidden = platform !== 'linux';
  }

  const other = document.getElementById('download-other');
  const otherText = document.getElementById('download-other-text');
  if (!other || !otherText) return;

  const others = (Object.keys(LABELS) as Platform[])
    .filter((key) => key !== platform)
    .map(labelFor);

  const or = otherText.dataset.or || 'or';
  const list =
    others.length > 1 ? `${others.slice(0, -1).join(', ')} ${or} ${others.at(-1)}` : others[0];

  // The template lives in copy.ts; only the platform names are substituted.
  otherText.textContent = (otherText.textContent ?? '').replace('{others}', list);
  other.hidden = false;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', apply, { once: true });
} else {
  apply();
}

// i18n rewrites `[data-i18n]` text, which restores the `{others}` placeholder.
document.addEventListener('typearabic:lang', apply);
