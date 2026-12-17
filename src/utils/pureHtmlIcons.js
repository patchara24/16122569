import { escapeHtml } from '../html/dom.js';
import { getCategoryIcon, getTopicEmoji, getTopicIcon, ICON_PATHS } from '../html/icons.js';
import { PURE_HTML_COMPILED_CSS } from './pureHtmlCss.js';

export function resolveAssetUrl(rawUrl, assetBaseUrl) {
  const trimmed = String(rawUrl ?? '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:') || /^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  const cleanBase = String(assetBaseUrl ?? '').trim().replace(/\/+$/, '');
  if (cleanBase && trimmed.startsWith('/')) {
    return `${cleanBase}${trimmed}`;
  }
  return trimmed;
}

export function safeJsonForHtmlScript(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function buildPureHtmlShellDocument(
  pageTitle,
  pageDescription,
  seedJson,
  clientScript
) {
  const safePureCss = String(PURE_HTML_COMPILED_CSS || '').replace(/<\/style/gi, '<\\/style');
  return `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(pageDescription)}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Prompt:wght@500;600;700&family=Sarabun:wght@400;500;600;700&display=swap" rel="stylesheet" />
  ${safePureCss ? `<style id="km-pure-css">${safePureCss}</style>` : ''}
  <style>
    html {
      font-family: 'Sarabun', 'IBM Plex Sans Thai', -apple-system, BlinkMacSystemFont, sans-serif;
      color: #1F2937;
      background-color: #ffffff;
      scroll-behavior: smooth;
      line-height: 1.6;
    }
    body {
      margin: 0;
      padding: 0;
      background-color: #ffffff;
    }
    h1, h2, h3, h4, .font-display, .font-heading {
      font-family: 'Prompt', 'Sarabun', sans-serif;
    }
    h1 {
      line-height: 1.3;
    }
    h2, h3, h4 {
      line-height: 1.38;
    }
    .tabular-nums {
      font-variant-numeric: tabular-nums;
    }
    @media print {
      .no-print { display: none !important; }
    }
  </style>
  <script>
    window.addEventListener('error', function (e) {
      var m = e && e.message ? String(e.message) : '';
      if (m.indexOf('ResizeObserver loop completed') !== -1 || m.indexOf('ResizeObserver loop limit exceeded') !== -1) {
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    }, true);
  </script>
</head>
<body class="bg-white text-black antialiased selection:bg-[#742B90] selection:text-white">
  <a href="#main-viewport" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-[#742B90] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white focus:shadow-lg">ข้ามไปยังเนื้อหาหลัก</a>
  <div id="app-shell" class="flex min-h-screen flex-col bg-white text-black">
    <header id="top-header" class="sticky top-0 z-30 border-b border-zinc-200 bg-white no-print"></header>

    <div class="mx-auto flex w-full max-w-[1440px] flex-1">
      <aside id="desktop-sidebar" aria-label="แถบนำทางด้านซ้าย" class="hidden w-[296px] shrink-0 border-r border-zinc-200 bg-[#FAF6FB] lg:block no-print">
        <div id="desktop-sidebar-scroll" class="sticky top-16 h-[calc(100vh-4rem)]"></div>
      </aside>

      <div id="mobile-drawer" class="fixed inset-0 z-40 hidden lg:hidden" role="dialog" aria-modal="true" aria-hidden="true" aria-label="เมนูนำทาง">
        <div id="mobile-drawer-backdrop" class="fixed inset-0 bg-black/40" aria-hidden="true"></div>
        <aside id="mobile-sidebar-host" aria-label="แถบนำทางมือถือ" class="relative z-10 h-full w-72 bg-white shadow-xl"></aside>
      </div>

      <main id="main-viewport" tabindex="-1" class="min-w-0 flex-1 bg-white p-3 pb-6 sm:pb-8 focus:outline-none"></main>
    </div>

    <footer id="app-footer" class="border-t border-zinc-200 bg-zinc-50 px-6 py-4 text-xs text-zinc-600 no-print"></footer>
  </div>

  <div id="modal-root"></div>
  <div id="toast-root" role="status" aria-live="polite" class="hidden fixed bottom-5 right-5 z-50 rounded-lg bg-black px-4 py-3 text-xs font-semibold text-white shadow-lg"></div>

  <script id="km-seed-json" type="application/json">${seedJson}</script>

  <script>
${clientScript}
  </script>
</body>
</html>`;
}

export function buildPureHtmlIconHelpersJs() {
  return `
    function schoolCrestSvg(cls) {
      return '<svg viewBox="0 0 64 64" class="' + esc(cls || 'w-10 h-10') + ' shrink-0" role="img" aria-label="ตราประจำโรงเรียนนครสวรรค์">' +
        '<rect width="64" height="64" rx="12" fill="#742B90"/>' +
        '<circle cx="32" cy="32" r="23" fill="none" stroke="#FFFFFF" stroke-width="2.5"/>' +
        '<path d="M32 14 L38 24 L46 24 L40 31 L43 42 L32 36 L21 42 L24 31 L18 24 L26 24 Z" fill="#FFFFFF"/>' +
        '<text x="32" y="53" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="700" font-family="sans-serif">นว</text>' +
      '</svg>';
    }

    function schoolLogoHtml(cls) {
      var c = cls || 'w-10 h-10';
      var logoUrl = safeUrl(state.schoolLogoUrl);
      if (!logoUrl) return schoolCrestSvg(c);
      return '<img src="' + esc(logoUrl) + '" alt="ตราประจำโรงเรียนนครสวรรค์" referrerpolicy="no-referrer" data-school-logo="true" data-logo-cls="' + esc(c) + '" class="' + esc(c) + ' object-contain shrink-0 rounded-md bg-white" />';
    }

    var ICON_PATHS = ${JSON.stringify(ICON_PATHS)};

    function svgIcon(name, cls, styleAttr) {
      var st = styleAttr ? ' style="' + styleAttr + '"' : '';
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="' + esc(cls || 'h-4 w-4') + '"' + st + '>' + (ICON_PATHS[name] || ICON_PATHS['file-text']) + '</svg>';
    }

    var getCategoryIcon = ${getCategoryIcon.toString()};

    var getTopicEmoji = ${getTopicEmoji.toString()};

    var getTopicIcon = ${getTopicIcon.toString()};
`;
}
