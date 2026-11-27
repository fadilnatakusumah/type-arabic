import naskhRegular from '@fontsource/noto-naskh-arabic/files/noto-naskh-arabic-arabic-400-normal.woff2?url';
import naskhBold from '@fontsource/noto-naskh-arabic/files/noto-naskh-arabic-arabic-700-normal.woff2?url';
import amiriRegular from '@fontsource/amiri/files/amiri-arabic-400-normal.woff2?url';
import amiriBold from '@fontsource/amiri/files/amiri-arabic-700-normal.woff2?url';

export interface HtmlExportOptions {
  text: string;
  title: string;
  font: 'naskh' | 'amiri';
  fontSize: number;
  lineHeight: number;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let fontCache: { regular: string; bold: string; family: string } | null = null;

async function embedFont(font: 'naskh' | 'amiri'): Promise<{ regular: string; bold: string; family: string }> {
  if (fontCache) return fontCache;
  const [regularUrl, boldUrl] = font === 'amiri' ? [amiriRegular, amiriBold] : [naskhRegular, naskhBold];
  const [regular, bold] = await Promise.all([
    fetch(regularUrl).then((response) => response.arrayBuffer()),
    fetch(boldUrl).then((response) => response.arrayBuffer()),
  ]);
  fontCache = {
    regular: toBase64(regular),
    bold: toBase64(bold),
    family: font === 'amiri' ? 'Amiri' : 'Noto Naskh Arabic',
  };
  return fontCache;
}

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return btoa(binary);
}

/**
 * A standalone HTML file: the chosen Arabic font is embedded as base64 woff2,
 * so the document looks the same on a machine that has none of our fonts.
 */
export async function buildHtmlDocument(options: HtmlExportOptions): Promise<string> {
  const embedded = await embedFont(options.font);

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(options.title)}</title>
<style>
  @font-face {
    font-family: "${embedded.family}";
    font-style: normal;
    font-weight: 400;
    font-display: swap;
    src: url(data:font/woff2;base64,${embedded.regular}) format("woff2");
  }
  @font-face {
    font-family: "${embedded.family}";
    font-style: normal;
    font-weight: 700;
    font-display: swap;
    src: url(data:font/woff2;base64,${embedded.bold}) format("woff2");
  }
  :root { color-scheme: light; }
  body {
    margin: 0;
    padding: 56px 24px;
    background: #fbfaf7;
    color: #14161a;
  }
  article {
    max-width: 72ch;
    margin: 0 auto;
    font-family: "${embedded.family}", "Traditional Arabic", serif;
    font-size: ${options.fontSize}px;
    line-height: ${options.lineHeight};
    white-space: pre-wrap;
    word-wrap: break-word;
    text-align: right;
    direction: rtl;
  }
  @media print {
    body { background: #fff; padding: 0; }
    @page { margin: 22mm 18mm; }
  }
</style>
</head>
<body>
<article>${escapeHtml(options.text)}</article>
</body>
</html>`;
}

/** Trigger a download for generated content. Works in the browser and in the webview. */
export function downloadText(fileName: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
}