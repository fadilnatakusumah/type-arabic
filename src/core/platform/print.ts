export interface PrintPayload {
  html: string;
}

const PRINT_FRAME_ID = 'typearabic-print-frame';

/**
 * Print through a hidden iframe.
 *
 * The plan called for the webview's own print dialog. WebView2 and WKWebView
 * both expose it only from the host, and Tauri 2 has no portable
 * print command, so an iframe keeps one code path on all three platforms.
 */
export function printHtml(html: string): void {
  document.getElementById(PRINT_FRAME_ID)?.remove();
  const frame = document.createElement('iframe');
  frame.id = PRINT_FRAME_ID;
  frame.setAttribute('aria-hidden', 'true');
  frame.style.position = 'fixed';
  frame.style.right = '100%';
  frame.style.bottom = '100%';
  frame.style.width = '0';
  frame.style.height = '0';
  frame.style.border = '0';
  frame.srcdoc = html;
  frame.addEventListener('load', () => {
    frame.contentWindow?.focus();
    frame.contentWindow?.print();
    window.setTimeout(() => frame.remove(), 1000);
  });
  document.body.appendChild(frame);
}