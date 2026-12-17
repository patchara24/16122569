import { SCHOOL_LOGO_URL } from '../data/seedData.js';
import { iconSvg } from './icons.js';

export function escapeHtml(value) {
  const str = value == null ? '' : String(value);
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function safeUrl(raw, fallback = '') {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/')) return trimmed;
  if (
    /^data:(image\/[a-zA-Z0-9+.-]+|application\/pdf);base64,/i.test(trimmed) ||
    /^data:image\/svg\+xml;charset=utf-8,/i.test(trimmed)
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export const HOME_BANNER_URL = '/assets/aistudio/Nakhonsawan_Teacher_Banner_29300ee6.png';

export function schoolLogoHtml(className = 'w-10 h-10') {
  return `<img src="${escapeHtml(SCHOOL_LOGO_URL)}" alt="ตราประจำโรงเรียนนครสวรรค์" data-school-logo="true" class="${escapeHtml(className)} object-contain shrink-0 rounded-md bg-white" />`;
}

export function renderPageHeroHeaderHtml(opts = {}) {
  const tag = opts.tag === 'section' ? 'section' : 'header';
  const bannerSrc = safeUrl(opts.bannerUrl || HOME_BANNER_URL, HOME_BANNER_URL);
  const mediaHtml = opts.mediaHtml ?? schoolLogoHtml('h-12 w-12 rounded-xl bg-white p-1 ring-2 ring-white/30 shadow-sm');
  const eyebrowHtml = opts.eyebrowHtml || '';
  const titleHtml = opts.titleHtml || '';
  const titleAttrs = opts.titleAttrs ? ` ${opts.titleAttrs}` : '';
  const subtitleHtml = opts.subtitleHtml || '';
  const actionsHtml = opts.actionsHtml || '';
  const footerStripHtml = opts.footerStripHtml || '';
  const bodyPadding = opts.paddingClass ? ` ${opts.paddingClass}` : '';

  return `<${tag} class="km-hero">
    <div class="km-hero-head${bodyPadding}">
      ${
        bannerSrc
          ? `<img src="${escapeHtml(bannerSrc)}" alt="" aria-hidden="true" referrerpolicy="no-referrer" class="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover object-center opacity-35 blur-[2px]" />`
          : ''
      }
      <div aria-hidden="true" class="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#431853]/92 via-[#672482]/85 to-[#814297]/82"></div>
      <div class="relative z-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div class="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center">
          ${mediaHtml}
          <div class="min-w-0 flex-1">
            ${eyebrowHtml ? `<div class="km-hero-eyebrow">${eyebrowHtml}</div>` : ''}
            <h1${titleAttrs} class="km-hero-title">${titleHtml}</h1>
            ${subtitleHtml ? `<div class="km-hero-sub">${subtitleHtml}</div>` : ''}
          </div>
        </div>
        ${actionsHtml ? `<div class="flex flex-wrap items-center gap-2 shrink-0">${actionsHtml}</div>` : ''}
      </div>
    </div>
    ${footerStripHtml}
  </${tag}>`;
}

export function renderSectionBannerBarHtml(opts = {}) {
  const bannerSrc = safeUrl(opts.bannerUrl || HOME_BANNER_URL, HOME_BANNER_URL);
  const leftHtml = opts.leftHtml || '';
  const rightHtml = opts.rightHtml || '';
  const paddingClass = opts.paddingClass || 'px-5 py-3';
  const extraClass = opts.extraClass ? ` ${opts.extraClass}` : '';

  return `<div class="relative overflow-hidden bg-[#5B2072] ${paddingClass} text-white${extraClass}">
    ${
      bannerSrc
        ? `<img src="${escapeHtml(bannerSrc)}" alt="" aria-hidden="true" referrerpolicy="no-referrer" class="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover object-center opacity-25 blur-[2px]" />`
        : ''
    }
    <div aria-hidden="true" class="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#531D69]/90 via-[#742B90]/84 to-[#9A5DAE]/82"></div>
    <div class="relative z-10 flex flex-wrap items-center justify-between gap-2">
      ${leftHtml}
      ${rightHtml}
    </div>
  </div>`;
}

export function schoolLogoFallbackSvg(className = 'w-10 h-10') {
  return `<svg viewBox="0 0 64 64" class="${escapeHtml(className)} shrink-0" role="img" aria-label="ตราประจำโรงเรียนนครสวรรค์">
    <rect width="64" height="64" rx="12" fill="#742B90" />
    <circle cx="32" cy="32" r="23" fill="none" stroke="#FFFFFF" stroke-width="2.5" />
    <path d="M32 14 L38 24 L46 24 L40 31 L43 42 L32 36 L21 42 L24 31 L18 24 L26 24 Z" fill="#FFFFFF" />
    <text x="32" y="53" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="700" font-family="sans-serif">นว</text>
  </svg>`;
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('ไม่สามารถอ่านไฟล์ได้'));
      }
    };
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์ที่เลือกได้'));
    reader.readAsDataURL(file);
  });
}

export function renderConfirmModalHtml(opts) {
  const danger = opts.danger ?? true;
  const confirmLabel = opts.confirmLabel ?? 'ยืนยันดำเนินการ';
  const cancelLabel = opts.cancelLabel ?? 'ยกเลิก';
  return `<div
    id="confirm-dialog-overlay"
    class="fixed inset-0 z-50 flex items-center justify-center bg-[#2A0F35]/60 backdrop-blur-xs p-4"
    role="dialog"
    aria-modal="true"
    aria-labelledby="confirm-dialog-title"
  >
    <div class="w-full max-w-md rounded-2xl border border-[#B98CCA] bg-white p-6 shadow-xl">
      <div class="flex items-start justify-between gap-4">
        <div class="flex items-start gap-3">
          <div class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
            danger ? 'bg-red-50 text-red-700' : 'bg-[#FAF6FB] text-[#742B90]'
          }">
            ${iconSvg('alert-triangle', 'h-5 w-5')}
          </div>
          <div>
            <h2 id="confirm-dialog-title" class="km-h2">
              ${escapeHtml(opts.title)}
            </h2>
            <p class="km-prose mt-1.5">
              ${escapeHtml(opts.description)}
            </p>
          </div>
        </div>
        <button
          type="button"
          data-confirm-cancel="true"
          aria-label="ปิดหน้าต่างยืนยัน"
          class="rounded-lg p-1.5 text-zinc-500 hover:bg-[#FAF6FB] hover:text-[#431853]"
        >
          ${iconSvg('x', 'h-4 w-4')}
        </button>
      </div>
      <div class="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          data-confirm-cancel="true"
          class="km-btn-secondary"
        >
          ${escapeHtml(cancelLabel)}
        </button>
        <button
          type="button"
          data-confirm-ok="true"
          class="rounded-lg px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer ${
            danger ? 'bg-red-600 hover:bg-red-700' : 'bg-[#742B90] hover:bg-[#531D69]'
          }"
        >
          ${escapeHtml(confirmLabel)}
        </button>
      </div>
    </div>
  </div>`;
}

export function renderLightboxModalHtml(att) {
  const isCanva = att.kind === 'canva';
  const safeHref = safeUrl(att.url);
  const safeEmbed = safeUrl(att.embedUrl || att.url);
  return `<div
    id="lightbox-overlay"
    class="fixed inset-0 z-50 flex items-center justify-center bg-[#2A0F35]/85 backdrop-blur-xs p-4"
    role="dialog"
    aria-modal="true"
    aria-labelledby="lightbox-dialog-title"
  >
    <div class="relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-[#B98CCA] bg-white shadow-2xl">
      <div class="km-card-head-soft">
        <h2 id="lightbox-dialog-title" class="km-h2 flex items-center gap-2">
          ${
            isCanva
              ? iconSvg('palette', 'h-4 w-4 text-[#00C4CC]')
              : iconSvg('image', 'h-4 w-4 text-[#742B90]')
          }
          <span>${escapeHtml(att.name)}</span>
        </h2>
        <div class="flex items-center gap-2">
          ${
            isCanva && safeHref
              ? `<a href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer" class="km-btn-secondary">
                  <span>เปิดใน Canva</span>
                  ${iconSvg('external-link', 'h-3.5 w-3.5')}
                </a>`
              : ''
          }
          <button
            type="button"
            data-lightbox-close="true"
            aria-label="ปิดภาพขยาย"
            class="rounded-lg p-1.5 text-zinc-500 hover:bg-[#E7D8EF] hover:text-[#431853]"
          >
            ${iconSvg('x', 'h-5 w-5')}
          </button>
        </div>
      </div>
      ${
        isCanva
          ? `<iframe src="${escapeHtml(safeEmbed)}" title="${escapeHtml(att.name)}" allowfullscreen class="h-[70vh] w-full border-0 bg-[#FAF6FB]"></iframe>`
          : `<img src="${escapeHtml(safeHref)}" alt="${escapeHtml(att.name)}" class="max-h-[75vh] w-full object-contain bg-zinc-950" />`
      }
      ${
        att.caption
          ? `<div class="border-t border-[#E7D8EF] bg-[#FAF6FB] px-5 py-3 text-xs leading-relaxed text-[#431853]">${escapeHtml(att.caption)}</div>`
          : ''
      }
    </div>
  </div>`;
}
