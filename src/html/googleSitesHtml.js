import { INITIAL_KM_STATE } from '../data/seedData.js';
import {
  buildEntryFullPageLink,
  buildEntryInternalEmbedUrl,
  buildGoogleSitesStructureCatalog,
  generatePureHtmlMenuWidget,
  renderGoogleSitesMenuStructureDiagramHtml,
} from '../utils/googleSitesCatalog.js';
import { generateAppsScriptCode, validateAppsScriptUrl } from '../utils/kmLogic.js';
import { generatePureHtmlGoogleSitesPage } from '../utils/pureHtmlExport.js';
import {
  buildGoogleSitesInstallGuideHtml,
  buildGoogleSitesInstallGuideText,
  buildGoogleSitesZipBlob,
  DEFAULT_GOOGLE_SITES_FULLPAGES_ZIP_FILENAME,
  DEFAULT_GOOGLE_SITES_ZIP_FILENAME,
} from '../utils/googleSitesZip.js';
import { escapeHtml, renderPageHeroHeaderHtml, safeUrl } from './dom.js';
import { iconSvg } from './icons.js';

let gsBannerOverride = '';
let gsAvatarOverride = '';
let gsNotice = '';
let gsError = '';
let gsMenuLayout = 'horizontal';
let gsLinkMode = 'internal';
let gsInternalAppUrl = typeof window !== 'undefined' ? window.location.origin : '';
let gsSitesBaseUrl = '';
let gsShowMenuPreview = false;
let gsMenuCodeOpen = false;
let gsTocFilterGroup = 'all';
let gsTocSearch = '';
let gsSelectedEntryKey = 'page:home';
let gsShowSelectedPreview = false;
let gsShowSelectedCode = false;
let gsFullLinkMode = 'in-app';
let gsHtmlFilesBaseUrl = '';
let gsFullFilterGroup = 'all';
let gsFullSearch = '';
let gsFullSelectedKey = 'page:home';
let gsFullShowPreview = false;
let gsFullShowCode = false;
let gsShowAdvancedAppsScript = false;
let gsZipBusy = false;
let gsShowGuidePreview = false;

function downloadBlobFile(fileName, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadTextFile(fileName, content, mimeType = 'text/html;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  downloadBlobFile(fileName, blob);
}

export function mountGoogleSitesExportView(container, actions) {
  const initial = actions.getState();
  let driveFolderIdInput = initial.sync.driveFolderId || INITIAL_KM_STATE.sync.driveFolderId;
  let scriptUrlInput = initial.sync.appsScriptUrl || '';

  const buildHtmlOutput = (extraOptions = {}) => {
    const latest = actions.getState();
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return generatePureHtmlGoogleSitesPage(latest, {
      appsScriptUrl: scriptUrlInput.trim(),
      assetBaseUrl: origin,
      bannerUrlOverride: gsBannerOverride.trim() || undefined,
      avatarUrlOverride: gsAvatarOverride.trim() || undefined,
      embedMode: extraOptions.embedMode ?? 'google-sites',
      ...extraOptions,
    });
  };

  const getExportPackageOptions = (extra = {}) => {
    const latest = actions.getState();
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return {
      googleSitesBaseUrl: gsSitesBaseUrl.trim(),
      internalAppBaseUrl: gsInternalAppUrl.trim() || origin,
      htmlFilesBaseUrl: gsHtmlFilesBaseUrl.trim(),
      linkMode: gsLinkMode,
      fullPageLinkMode: gsFullLinkMode,
      assetBaseUrl: origin,
      appsScriptUrl: scriptUrlInput.trim(),
      driveFolderId: driveFolderIdInput.trim() || latest.sync.driveFolderId,
      bannerUrlOverride: gsBannerOverride.trim() || undefined,
      avatarUrlOverride: gsAvatarOverride.trim() || undefined,
      ...extra,
    };
  };

  const buildFullPageOutput = (entry) => {
    if (!entry) return '';
    return buildHtmlOutput({
      ...entry.fullPageExportOptions,
      contentOnly: false,
      fullPageLinkMode: gsFullLinkMode,
      googleSitesBaseUrl: gsSitesBaseUrl.trim(),
      htmlFilesBaseUrl: gsHtmlFilesBaseUrl.trim(),
    });
  };

  const buildMenuHtml = () => {
    const latest = actions.getState();
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return generatePureHtmlMenuWidget(latest, {
      layout: gsMenuLayout,
      linkMode: gsLinkMode,
      internalAppBaseUrl: gsInternalAppUrl.trim() || origin,
      googleSitesBaseUrl: gsSitesBaseUrl.trim(),
      activeKey: gsSelectedEntryKey,
    });
  };

  const copyTextSafely = async (text, noticeMsg, toastMsg) => {
    try {
      await navigator.clipboard.writeText(text);
      gsError = '';
      gsNotice = noticeMsg;
      actions.showToast(toastMsg);
    } catch {
      gsNotice = '';
      gsError = 'ไม่สามารถคัดลอกอัตโนมัติได้ กรุณากดปุ่มดูตัวอย่างโค้ดแล้วคัดลอกข้อความโดยตรง';
      actions.showToast('คัดลอกไปยังคลิปบอร์ดไม่สำเร็จ');
    }
    render();
  };

  const render = () => {
    const state = actions.getState();
    const catalog = buildGoogleSitesStructureCatalog(state);
    const scriptCheck = validateAppsScriptUrl(scriptUrlInput);

    const selectedEntry =
      catalog.entries.find((e) => e.key === gsSelectedEntryKey) || catalog.entries[0];
    if (selectedEntry) {
      gsSelectedEntryKey = selectedEntry.key;
    }

    const selectedFullEntry =
      catalog.entries.find((e) => e.key === gsFullSelectedKey) || catalog.entries[0];
    if (selectedFullEntry) {
      gsFullSelectedKey = selectedFullEntry.key;
    }

    const menuHtml = buildMenuHtml();
    const menuKb = Math.round(new Blob([menuHtml]).size / 1024);

    const fullHtml = buildHtmlOutput({ embedMode: 'google-sites' });
    const fullKb = Math.round(new Blob([fullHtml]).size / 1024);

    const selectedEntryHtml = selectedEntry
      ? buildHtmlOutput(selectedEntry.exportOptions)
      : '';
    const selectedEntryKb = selectedEntryHtml
      ? Math.round(new Blob([selectedEntryHtml]).size / 1024)
      : 0;

    const selectedFullEntryHtml = selectedFullEntry
      ? buildFullPageOutput(selectedFullEntry)
      : '';
    const selectedFullEntryKb = selectedFullEntryHtml
      ? Math.round(new Blob([selectedFullEntryHtml]).size / 1024)
      : 0;

    const cleanSearch = gsTocSearch.trim().toLowerCase();
    const filteredEntries = catalog.entries.filter((entry) => {
      if (gsTocFilterGroup !== 'all' && entry.groupId !== gsTocFilterGroup) {
        return false;
      }
      if (!cleanSearch) return true;
      return (
        entry.title.toLowerCase().includes(cleanSearch) ||
        entry.subtitle.toLowerCase().includes(cleanSearch) ||
        entry.googleSitesPageName.toLowerCase().includes(cleanSearch) ||
        entry.suggestedSlug.toLowerCase().includes(cleanSearch)
      );
    });

    const cleanFullSearch = gsFullSearch.trim().toLowerCase();
    const filteredFullEntries = catalog.entries.filter((entry) => {
      if (gsFullFilterGroup !== 'all' && entry.groupId !== gsFullFilterGroup) {
        return false;
      }
      if (!cleanFullSearch) return true;
      return (
        entry.title.toLowerCase().includes(cleanFullSearch) ||
        entry.subtitle.toLowerCase().includes(cleanFullSearch) ||
        entry.googleSitesPageName.toLowerCase().includes(cleanFullSearch) ||
        entry.suggestedSlug.toLowerCase().includes(cleanFullSearch) ||
        entry.fullPageFileName.toLowerCase().includes(cleanFullSearch)
      );
    });

    const diagramHtml = renderGoogleSitesMenuStructureDiagramHtml(catalog, gsSelectedEntryKey);
    const safeSitesPreviewUrl = gsSitesBaseUrl.trim() ? safeUrl(gsSitesBaseUrl.trim(), '') : '';

    container.innerHTML = `<div class="km-page">
      ${renderPageHeroHeaderHtml({
        tag: 'header',
        bannerUrl: state.profile.bannerUrl,
        eyebrowHtml: 'GOOGLE SITES · FULL-PAGE &amp; SEPARATED EMBED SYSTEM',
        titleHtml: 'ส่งขึ้น Google Sites (ทั้งแบบฝังทั้งหน้า &amp; แบบแยกเมนู-เนื้อหา)',
        subtitleHtml:
          'คัดลอกโค้ด HTML + CSS + JS แบบแยกส่วนระหว่าง “เมนูนำทาง” กับ “เนื้อหาเฉพาะหน้า” พร้อมรูปภาพโครงสร้างเมนูและสารบัญให้ฝังโค้ดได้ทันทีโดยไม่ต้องเขียนพารามิเตอร์เอง',
        actionsHtml: `<button type="button" id="gs-download-zip-btn" ${gsZipBusy ? 'disabled' : ''} class="km-btn-hero-gold">
            ${iconSvg('download', 'h-4 w-4')}
            <span>${gsZipBusy ? 'กำลังสร้างไฟล์ ZIP...' : `ดาวน์โหลด ZIP ทั้งชุด (${catalog.entries.length + 8} ไฟล์)`}</span>
          </button>
          <a href="/km-google-sites.html" target="_blank" rel="noopener noreferrer" class="km-btn-hero-ghost">
            ${iconSvg('external-link', 'h-3.5 w-3.5')}
            <span>เปิดดูแบบรวมทั้งระบบ</span>
          </a>
          <button type="button" id="gs-download-html-btn" class="km-btn-hero-ghost">
            ${iconSvg('download', 'h-4 w-4')}
            <span>โหลดไฟล์รวม (${fullKb} KB)</span>
          </button>`,
      })}

      ${gsNotice ? `<div role="status" class="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">${escapeHtml(gsNotice)}</div>` : ''}
      ${gsError ? `<div role="alert" class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">${escapeHtml(gsError)}</div>` : ''}

      <!-- 0. Complete ZIP Package & Installation Guide Banner -->
      <section class="km-card">
        <div class="km-card-head-soft">
          <div>
            <div class="text-xs font-bold text-[#742B90]">ALL-IN-ONE ZIP BUNDLE · แยกหน้าเมนู + เนื้อหา + คู่มือติดตั้งละเอียด</div>
            <h2 class="km-h2 mt-0.5">ดาวน์โหลดแพ็กเกจไฟล์ HTML ทั้งชุดพร้อมคู่มือติดตั้ง (.ZIP)</h2>
            <p class="km-prose mt-0.5 text-xs">
              รวมไฟล์ <strong>เมนูนำทาง (แนวนอน &amp; แนวตั้ง)</strong> + <strong>ไฟล์เนื้อหาแยกหน้าครบทั้ง ${catalog.entries.length} หน้า</strong> + <strong>คู่มือการติดตั้งอย่างละเอียด (HTML &amp; TXT)</strong> + ไฟล์รวมและ Apps Script ไว้ในไฟล์เดียว
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button type="button" id="gs-download-zip-card-btn" ${gsZipBusy ? 'disabled' : ''} class="km-btn-primary">
              ${iconSvg('download', 'h-4 w-4')}
              <span>${gsZipBusy ? 'กำลังบีบอัดไฟล์ ZIP...' : `ดาวน์โหลด ${DEFAULT_GOOGLE_SITES_ZIP_FILENAME}`}</span>
            </button>
            <button type="button" id="gs-download-fullpages-banner-btn" ${gsZipBusy ? 'disabled' : ''} class="km-btn-secondary">
              ${iconSvg('download', 'h-4 w-4')}
              <span>ZIP ทั้งหน้าแยก ${catalog.entries.length} ไฟล์</span>
            </button>
            <button type="button" id="gs-toggle-guide-preview-btn" class="km-btn-secondary">
              ${iconSvg('book-open', 'h-4 w-4')}
              <span>${gsShowGuidePreview ? 'ซ่อนตัวอย่างคู่มือติดตั้ง' : 'อ่านคู่มือติดตั้งอย่างละเอียด'}</span>
            </button>
            <button type="button" id="gs-download-guide-html-btn" class="km-btn-secondary">
              ${iconSvg('file-text', 'h-3.5 w-3.5')}
              <span>โหลดคู่มือ (.html)</span>
            </button>
            <button type="button" id="gs-download-guide-txt-btn" class="km-btn-secondary">
              ${iconSvg('file-text', 'h-3.5 w-3.5')}
              <span>โหลดคู่มือ (.txt)</span>
            </button>
          </div>
        </div>

        <div class="km-card-body space-y-4">
          <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <div class="km-subcard">
              <div class="font-bold text-[#742B90]">00 · คู่มือติดตั้งละเอียด (2 ไฟล์)</div>
              <p class="mt-1 text-[11px] leading-relaxed text-zinc-600">ไฟล์คู่มือเปิดดูในเบราว์เซอร์ (พร้อมตารางจับคู่ 22 หน้า) และไฟล์ข้อความ .txt</p>
            </div>
            <div class="km-subcard">
              <div class="font-bold text-[#742B90]">01-เมนูนำทาง/ (2 ไฟล์)</div>
              <p class="mt-1 text-[11px] leading-relaxed text-zinc-600">มีทั้ง <code>km-menu-horizontal.html</code> (แนวนอน) และ <code>km-menu-vertical.html</code> (แนวตั้ง)</p>
            </div>
            <div class="km-subcard border-emerald-200 bg-emerald-50/40">
              <div class="font-bold text-emerald-800">02-เนื้อหาแยกหน้า/ (${catalog.entries.length} ไฟล์)</div>
              <p class="mt-1 text-[11px] leading-relaxed text-zinc-600">แยกไฟล์ .html ล็อกเนื้อหาเฉพาะหน้าครบทุกเมนู วางใน Google Sites ได้เลย</p>
            </div>
            <div class="km-subcard border-[#B98CCA] bg-[#F4ECF7]/60">
              <div class="font-bold text-[#431853]">แบบทั้งหน้าแยกไฟล์ (${catalog.entries.length} ไฟล์)</div>
              <p class="mt-1 text-[11px] leading-relaxed text-zinc-600">รวมเมนู + เนื้อหาครบทั้งหน้าใน <code>km-full-*.html</code> แยกรายหน้า ไม่ต้องใส่พารามิเตอร์</p>
            </div>
          </div>

          ${
            gsShowGuidePreview
              ? `<div class="km-subcard bg-white space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-xs font-bold text-[#742B90]">ตัวอย่างคู่มือการติดตั้ง (00-คู่มือการติดตั้ง-Google-Sites.html)</span>
                    <span class="text-[11px] text-zinc-500">รวมอยู่ภายในไฟล์ ZIP แล้ว</span>
                  </div>
                  <iframe
                    title="ตัวอย่างคู่มือการติดตั้ง Google Sites"
                    srcdoc="${escapeHtml(buildGoogleSitesInstallGuideHtml(state, catalog, getExportPackageOptions()))}"
                    class="h-[520px] w-full rounded-lg border border-[#D5B9E1] bg-white"
                  ></iframe>
                </div>`
              : ''
          }
        </div>
      </section>

      <!-- 1. Visual Sitemap / Menu Structure Diagram -->
      ${diagramHtml}

      <!-- 1B. Full-Page Per-HTML Embed Directory (Non-Separated Menu + Content) -->
      <section id="gs-fullpage-section" class="km-card">
        <div class="km-card-head-soft">
          <div>
            <div class="text-xs font-bold text-[#431853]">รูปแบบใหม่ · ฝังโค้ด (Embed code) ทั้งหน้า (ไม่แยกเมนูและเนื้อหา)</div>
            <h2 class="km-h2 mt-0.5">เชื่อมต่อ Google Sites แบบฝังโค้ดทั้งหน้า แยกลิงก์แต่ละหน้า HTML โดยไม่ต้องใส่พารามิเตอร์</h2>
            <p class="km-prose mt-0.5 text-xs">
              แต่ละรายการมี <strong>แถบเมนูหลัก + เนื้อหาเฉพาะหน้าครบในกล่องเดียว</strong> (<code>contentOnly: false</code>) และเปิดตรงหน้านั้นทันทีเมื่อวางใน Google Sites <strong>แทรก → ฝัง → ฝังโค้ด (Embed code)</strong> โดยไม่ต้องเขียน <code>?page=</code> หรือ <code>?topic=</code>
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button type="button" id="gs-download-fullpages-zip-btn" ${gsZipBusy ? 'disabled' : ''} class="km-btn-primary">
              ${iconSvg('download', 'h-3.5 w-3.5')}
              <span>${gsZipBusy ? 'กำลังสร้างไฟล์ ZIP...' : `ดาวน์โหลด ZIP ทั้งหน้า (${catalog.entries.length} ไฟล์)`}</span>
            </button>
          </div>
        </div>

        <div class="km-card-body space-y-4">
          <div class="grid gap-4 lg:grid-cols-2">
            <div>
              <label for="gs-full-link-mode" class="km-label">พฤติกรรมลิงก์เมนูภายในโค้ดทั้งหน้า</label>
              <select id="gs-full-link-mode" class="km-input text-xs font-semibold">
                <option value="in-app" ${gsFullLinkMode === 'in-app' ? 'selected' : ''}>สลับหน้าในกล่องเดียวอัตโนมัติ (แนะนำสำหรับฝังโค้ดใน Google Sites) + แนบลิงก์ km-full-*.html</option>
                <option value="google-sites" ${gsFullLinkMode === 'google-sites' ? 'selected' : ''}>คลิกเมนูแล้วเปิดข้ามหน้าย่อย Google Sites (/slug) ด้วย target=&quot;_top&quot;</option>
                <option value="html-files" ${gsFullLinkMode === 'html-files' ? 'selected' : ''}>คลิกเมนูแล้วเปิดข้ามไฟล์ .html แยกหน้าโดยตรง (km-full-*.html)</option>
              </select>
            </div>
            <div>
              ${
                gsFullLinkMode === 'google-sites'
                  ? `<label for="gs-full-sites-base-url" class="km-label">ลิงก์ Google Sites หลักสำหรับเชื่อมข้ามหน้า</label>
                    <input
                      id="gs-full-sites-base-url"
                      type="url"
                      value="${escapeHtml(gsSitesBaseUrl)}"
                      placeholder="เช่น https://sites.google.com/nssc.ac.th/patchara-km"
                      class="km-input font-mono text-xs"
                    />
                    <p class="mt-1 text-[11px] text-zinc-500">ปุ่มเมนูในโค้ดทั้งหน้าจะชี้ไปที่ <code>[URL หลัก]/[สลัก URL]</code> โดยไม่ต้องใส่พารามิเตอร์</p>`
                  : gsFullLinkMode === 'html-files'
                    ? `<label for="gs-full-html-base-url" class="km-label">โฟลเดอร์เก็บไฟล์ .html แยกหน้า (เว้นว่างเพื่อใช้ชื่อไฟล์สัมพัทธ์)</label>
                      <input
                        id="gs-full-html-base-url"
                        type="url"
                        value="${escapeHtml(gsHtmlFilesBaseUrl)}"
                        placeholder="เช่น https://km.school.ac.th/pages หรือเว้นว่างเพื่อใช้ km-full-*.html"
                        class="km-input font-mono text-xs"
                      />
                      <p class="mt-1 text-[11px] text-zinc-500">ทุกปุ่มเมนูจะเชื่อมไปยังไฟล์ <code>km-full-*.html</code> ของหน้านั้นโดยตรง ไม่ต้องใส่พารามิเตอร์</p>`
                    : `<div class="km-subcard h-full bg-[#FAF6FB]/80">
                        <div class="text-xs font-bold text-[#742B90]">พร้อมวางใน Google Sites → ฝังโค้ด (Embed code) ได้ทันที</div>
                        <p class="mt-1 text-[11px] leading-relaxed text-zinc-600">
                          แต่ละหน้ามีไฟล์และโค้ดเฉพาะของตนเอง (<code>km-full-home.html</code>, <code>km-full-dashboard.html</code>, ...) เปิดตรงหน้าพร้อมเมนูครบชุด และสลับข้ามหน้าได้ในกล่องเดียว
                        </p>
                      </div>`
              }
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="text-xs font-semibold text-zinc-700">
              แสดง ${filteredFullEntries.length} จาก ${catalog.entries.length} หน้า (ทั้งหน้าพร้อมเมนู · ไม่ต้องใส่พารามิเตอร์)
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <select id="gs-full-group-filter" aria-label="กรองสารบัญแบบทั้งหน้าตามหมวดหมู่" class="km-input !mt-0 !w-auto !py-1.5 !text-xs font-semibold">
                <option value="all" ${gsFullFilterGroup === 'all' ? 'selected' : ''}>ทุกหมวด (${catalog.entries.length} หน้า)</option>
                ${catalog.groups
                  .map(
                    (grp) =>
                      `<option value="${escapeHtml(grp.id)}" ${gsFullFilterGroup === grp.id ? 'selected' : ''}>${escapeHtml(grp.title)} (${grp.items.length})</option>`
                  )
                  .join('')}
              </select>
              <input
                id="gs-full-search"
                type="search"
                value="${escapeHtml(gsFullSearch)}"
                placeholder="ค้นหาชื่อหน้าหรือไฟล์ km-full-..."
                aria-label="ค้นหาหน้าในสารบัญแบบทั้งหน้า"
                class="km-input !mt-0 !w-52 sm:!w-64 !py-1.5 !text-xs"
              />
            </div>
          </div>

          <div class="km-table-wrap">
            <table class="km-table">
              <caption class="sr-only">สารบัญการเชื่อมต่อ Google Sites แบบฝังโค้ดทั้งหน้า (ไม่แยกเมนูและเนื้อหา) แยกรายหน้า HTML</caption>
              <thead>
                <tr>
                  <th scope="col" class="text-center w-12">ที่</th>
                  <th scope="col">สารบัญหมวด / ระดับเมนู</th>
                  <th scope="col">ชื่อเมนู &amp; หน้า Google Sites แนะนำ</th>
                  <th scope="col">สลัก URL / ชื่อไฟล์</th>
                  <th scope="col" class="text-right">เครื่องมือฝังโค้ด (ไม่ต้องใส่พารามิเตอร์)</th>
                </tr>
              </thead>
              <tbody>
                ${
                  filteredFullEntries.length === 0
                    ? `<tr><td colspan="5" class="px-4 py-8 text-center text-zinc-500">ไม่พบรายการที่ตรงกับคำค้นหา</td></tr>`
                    : filteredFullEntries
                        .map((entry) => {
                          const isSelected = entry.key === gsFullSelectedKey;
                          const resolvedLink = buildEntryFullPageLink(entry, {
                            mode: gsFullLinkMode,
                            googleSitesBaseUrl: gsSitesBaseUrl.trim(),
                            htmlFilesBaseUrl: gsHtmlFilesBaseUrl.trim(),
                          });
                          return `<tr class="${isSelected ? 'bg-[#F7F1FA]/80' : 'hover:bg-zinc-50'}">
                            <td class="px-3 py-2.5 text-center font-mono font-bold text-[#742B90]">${entry.index}</td>
                            <td class="px-3 py-2.5 align-top">
                              <span class="inline-block rounded-md bg-[#F4ECF7] px-2 py-0.5 text-[11px] font-semibold text-[#431853]">${escapeHtml(entry.groupBadge)}</span>
                              <div class="mt-1 text-[11px] text-zinc-500 max-w-[200px]">${escapeHtml(entry.groupTitle)}</div>
                            </td>
                            <td class="px-3 py-2.5 align-top">
                              <div class="font-bold text-black">${escapeHtml(entry.title)}</div>
                              <div class="mt-0.5 text-[11px] text-zinc-600">${escapeHtml(entry.subtitle)}</div>
                              <div class="mt-0.5 text-[11px] text-emerald-700 font-medium">หน้าแนะนำ: ${escapeHtml(entry.googleSitesPageName)}</div>
                            </td>
                            <td class="px-3 py-2.5 align-top font-mono text-[11px] text-zinc-700">
                              <div class="font-semibold text-[#742B90]">/${escapeHtml(entry.suggestedSlug)}</div>
                              <div class="mt-0.5 text-zinc-600">${escapeHtml(entry.fullPageFileName)}</div>
                              <div class="mt-0.5 text-[10px] text-zinc-500 break-all">ลิงก์: ${escapeHtml(resolvedLink)}</div>
                            </td>
                            <td class="px-3 py-2.5 align-top">
                              <div class="flex flex-wrap items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  data-gs-copy-full-entry="${escapeHtml(entry.key)}"
                                  class="inline-flex items-center gap-1 rounded-lg bg-[#742B90] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#581E6E]"
                                >
                                  ${iconSvg('copy', 'h-3 w-3')}
                                  <span>คัดลอก Embed Code ทั้งหน้า</span>
                                </button>
                                <button
                                  type="button"
                                  data-gs-download-full-entry="${escapeHtml(entry.key)}"
                                  class="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-black hover:bg-zinc-50"
                                >
                                  ${iconSvg('download', 'h-3 w-3')}
                                  <span>โหลด .html</span>
                                </button>
                                <button
                                  type="button"
                                  data-gs-inspect-full-entry="${escapeHtml(entry.key)}"
                                  class="inline-flex items-center gap-1 rounded-lg border ${
                                    isSelected ? 'border-[#742B90] bg-[#F7F1FA] text-[#742B90]' : 'border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50'
                                  } px-2.5 py-1.5 text-[11px] font-semibold"
                                >
                                  ${iconSvg('eye', 'h-3 w-3')}
                                  <span>ดูตัวอย่าง/โค้ด</span>
                                </button>
                              </div>
                            </td>
                          </tr>`;
                        })
                        .join('')
                }
              </tbody>
            </table>
          </div>

          ${
            selectedFullEntry
              ? `<div id="gs-full-entry-inspector" class="km-subcard space-y-3">
                  <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <div class="text-[11px] font-bold text-[#742B90]">หน้าทั้งหน้า (เมนู + เนื้อหา) ที่เลือก (#${selectedFullEntry.index})</div>
                      <h3 class="km-h3 mt-0.5">${escapeHtml(selectedFullEntry.title)}</h3>
                      <p class="km-prose text-xs">
                        ไฟล์: <span class="font-mono font-semibold text-[#742B90]">${escapeHtml(selectedFullEntry.fullPageFileName)}</span> (${selectedFullEntryKb} KB)
                        · สลัก URL: <span class="font-mono">/${escapeHtml(selectedFullEntry.suggestedSlug)}</span>
                        · ลิงก์หน้า: <span class="font-mono">${escapeHtml(buildEntryFullPageLink(selectedFullEntry, {
                          mode: gsFullLinkMode,
                          googleSitesBaseUrl: gsSitesBaseUrl.trim(),
                          htmlFilesBaseUrl: gsHtmlFilesBaseUrl.trim(),
                        }))}</span>
                      </p>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 shrink-0">
                      <button type="button" id="gs-full-inspector-copy-btn" class="km-btn-primary">
                        ${iconSvg('copy', 'h-3.5 w-3.5')}
                        <span>คัดลอก Embed Code ทั้งหน้า</span>
                      </button>
                      <button type="button" id="gs-full-inspector-download-btn" class="km-btn-secondary">
                        ${iconSvg('download', 'h-3.5 w-3.5')}
                        <span>โหลด ${escapeHtml(selectedFullEntry.fullPageFileName)}</span>
                      </button>
                      <button type="button" id="gs-full-inspector-toggle-preview-btn" class="km-btn-secondary">
                        ${iconSvg('eye', 'h-3.5 w-3.5')}
                        <span>${gsFullShowPreview ? 'ซ่อนพรีวิวทั้งหน้า' : 'พรีวิวทั้งหน้า'}</span>
                      </button>
                      <button type="button" id="gs-full-inspector-toggle-code-btn" class="km-btn-secondary">
                        ${iconSvg('code', 'h-3.5 w-3.5')}
                        <span>${gsFullShowCode ? 'ซ่อนโค้ด' : 'ดูโค้ด HTML'}</span>
                      </button>
                    </div>
                  </div>

                  ${
                    gsFullShowPreview
                      ? `<div class="rounded-xl border border-[#D5B9E1] bg-white p-2">
                          <iframe
                            title="ตัวอย่างหน้าทั้งหน้า ${escapeHtml(selectedFullEntry.title)}"
                            srcdoc="${escapeHtml(selectedFullEntryHtml)}"
                            class="h-[560px] w-full rounded-lg border border-[#E7D8EF] bg-white"
                          ></iframe>
                        </div>`
                      : ''
                  }

                  ${
                    gsFullShowCode
                      ? `<pre class="max-h-80 overflow-auto rounded-lg border border-[#D5B9E1] bg-white p-3 font-mono text-[11px] leading-relaxed text-zinc-800">${escapeHtml(selectedFullEntryHtml)}</pre>`
                      : ''
                  }
                </div>`
              : ''
          }
        </div>
      </section>

      <!-- 2. Part 1: Separated Menu Embed Widget -->
      <section class="km-card">
        <div class="km-card-head-soft">
          <div>
            <div class="text-xs font-bold text-[#742B90]">ส่วนที่ 1 (แบบแยกส่วน) · โค้ดแถบเมนูนำทางแยก (MENU EMBED CODE)</div>
            <h2 class="km-h2 mt-0.5">สร้างโค้ดเมนูสำหรับวางบนหัวเว็บหรือแถบข้างของ Google Sites</h2>
            <p class="km-prose mt-0.5 text-xs">ไฟล์เมนูขนาดกะทัดรัด (<span id="gs-menu-subtitle-size">${menuKb} KB</span>) มี CSS/JS ในตัว ใช้คู่กับการสร้างหน้าย่อยใน Google Sites ได้ทั้งแบบแนวนอนและแนวตั้ง</p>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button type="button" id="gs-copy-menu-btn" class="km-btn-primary">
              ${iconSvg('copy', 'h-3.5 w-3.5')}
              <span>คัดลอกโค้ดเมนู (<span id="gs-copy-menu-size">${menuKb} KB</span>)</span>
            </button>
            <button type="button" id="gs-download-menu-btn" class="km-btn-secondary">
              ${iconSvg('download', 'h-3.5 w-3.5')}
              <span>โหลด km-menu.html</span>
            </button>
          </div>
        </div>

        <div class="km-card-body space-y-4">
          <div class="grid gap-4 lg:grid-cols-3">
            <div>
              <label for="gs-menu-layout" class="km-label">รูปแบบการแสดงผลเมนู</label>
              <select id="gs-menu-layout" class="km-input text-xs font-semibold">
                <option value="horizontal" ${gsMenuLayout === 'horizontal' ? 'selected' : ''}>แถบเมนูแนวนอนแบบหมวดหมู่ (วางส่วนหัวหน้า)</option>
                <option value="vertical" ${gsMenuLayout === 'vertical' ? 'selected' : ''}>เมนูแนวตั้งกาง/พับหมวด (วางคอลัมน์ด้านซ้าย)</option>
              </select>
            </div>
            <div>
              <label for="gs-link-mode" class="km-label">โหมดการเชื่อมโยงลิงก์เมนู</label>
              <select id="gs-link-mode" class="km-input text-xs font-semibold">
                <option value="internal" ${gsLinkMode === 'internal' ? 'selected' : ''}>ใช้ระบบภายในเชื่อม Google Sites (?page / ?topic &amp;embed=1)</option>
                <option value="google-sites" ${gsLinkMode === 'google-sites' ? 'selected' : ''}>ใช้ลิงก์หน้าย่อยของ Google Sites (/slug)</option>
              </select>
            </div>
            <div>
              ${
                gsLinkMode === 'internal'
                  ? `<label for="gs-internal-app-url" class="km-label">ลิงก์ระบบภายในหลัก (เชื่อมเข้า Google Sites ตรงจุด)</label>
                    <input
                      id="gs-internal-app-url"
                      type="url"
                      value="${escapeHtml(gsInternalAppUrl)}"
                      placeholder="https://.../?page=...&amp;embed=1"
                      class="km-input font-mono text-xs"
                    />
                    <p id="gs-sites-base-url-hint" class="mt-1 text-[11px] text-zinc-500">
                      ทุกปุ่มเมนูจะเชื่อมไปยังระบบภายในด้วย <code>?page=...&amp;embed=1</code> หรือ <code>?topic=...&amp;embed=1</code> โดยอัตโนมัติ
                    </p>`
                  : `<label for="gs-sites-base-url" class="km-label">ลิงก์ Google Sites หลักของคุณ</label>
                    <input
                      id="gs-sites-base-url"
                      type="url"
                      value="${escapeHtml(gsSitesBaseUrl)}"
                      placeholder="เช่น https://sites.google.com/nssc.ac.th/patchara-km"
                      class="km-input font-mono text-xs"
                    />
                    <p id="gs-sites-base-url-hint" class="mt-1 text-[11px] text-zinc-500">
                      ${
                        safeSitesPreviewUrl
                          ? `ระบบจะเชื่อมลิงก์เมนูแต่ละรายการไปที่ ${escapeHtml(safeSitesPreviewUrl.replace(/\/+$/, ''))}/[ชื่อสลักหน้า]`
                          : 'ระบุ URL Google Sites หลัก เพื่อเชื่อมเมนูไปแต่ละหน้าย่อย (/home, /dashboard, ...)'
                      }
                    </p>`
              }
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button type="button" id="gs-toggle-menu-preview-btn" class="km-btn-secondary">
              ${iconSvg('eye', 'h-3.5 w-3.5')}
              <span>${gsShowMenuPreview ? 'ซ่อนตัวอย่างเมนูสด' : 'แสดงตัวอย่างเมนูสด'}</span>
            </button>
            <button type="button" id="gs-toggle-menu-code-btn" class="km-btn-secondary">
              ${iconSvg('code', 'h-3.5 w-3.5')}
              <span>${gsMenuCodeOpen ? 'ซ่อนโค้ด HTML เมนู' : 'ดูโค้ด HTML เมนู'}</span>
            </button>
          </div>

          ${
            gsShowMenuPreview
              ? `<div class="km-subcard bg-white space-y-2">
                  <div class="text-[11px] font-bold text-[#742B90]">ตัวอย่างการแสดงผลเมนูเมื่อนำไปวางบน Google Sites (${gsMenuLayout === 'vertical' ? 'แนวตั้ง' : 'แนวนอน'})</div>
                  <iframe
                    id="gs-menu-preview-iframe"
                    title="ตัวอย่างเมนูนำทาง Google Sites"
                    srcdoc="${escapeHtml(menuHtml)}"
                    class="w-full rounded-lg border border-[#D5B9E1] bg-white ${gsMenuLayout === 'vertical' ? 'h-[420px]' : 'h-[290px]'}"
                  ></iframe>
                </div>`
              : ''
          }

          ${
            gsMenuCodeOpen
              ? `<div class="km-subcard bg-white space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-bold text-[#742B90]">โค้ด HTML + CSS + JS เฉพาะส่วนเมนูนำทาง</span>
                    <span id="gs-menu-code-size" class="font-mono text-[11px] text-zinc-500">${menuKb} KB</span>
                  </div>
                  <pre id="gs-menu-code-pre" class="max-h-72 overflow-auto rounded-lg border border-[#E7D8EF] bg-[#FAF6FB] p-3 font-mono text-[11px] leading-relaxed text-zinc-800">${escapeHtml(menuHtml)}</pre>
                </div>`
              : ''
          }
        </div>
      </section>

      <!-- 3. Part 2: Complete Table of Contents (Menu <-> Content Embed Code) -->
      <section id="gs-toc-section" class="km-card">
        <div class="km-card-head-soft">
          <div>
            <div class="text-xs font-bold text-[#047857]">ส่วนที่ 2 · สารบัญเมนูกับเนื้อหาที่จะฝังโค้ด (CONTENT EMBED DIRECTORY)</div>
            <h2 class="km-h2 mt-0.5">สารบัญแยกหน้าเนื้อหาทั้ง ${catalog.entries.length} หน้า (คัดลอกวางได้เลย ไม่ต้องเขียนพารามิเตอร์)</h2>
            <p class="km-prose mt-0.5 text-xs">ใน Google Sites ให้สร้างหน้าตามชื่อในตาราง → กด <strong>แทรก (Insert) → ฝัง (Embed) → ฝังโค้ด (Embed code)</strong> แล้ววางโค้ดของหน้านั้นได้ทันที</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <select id="gs-toc-group-filter" aria-label="กรองตามหมวดหมู่" class="km-input !mt-0 !w-auto !py-1.5 !text-xs font-semibold">
              <option value="all" ${gsTocFilterGroup === 'all' ? 'selected' : ''}>ทุกหมวด (${catalog.entries.length} หน้า)</option>
              ${catalog.groups
                .map(
                  (grp) =>
                    `<option value="${escapeHtml(grp.id)}" ${gsTocFilterGroup === grp.id ? 'selected' : ''}>${escapeHtml(grp.title)} (${grp.items.length})</option>`
                )
                .join('')}
            </select>
            <input
              id="gs-toc-search"
              type="search"
              value="${escapeHtml(gsTocSearch)}"
              placeholder="ค้นหาชื่อหน้าหรือหัวข้อ..."
              aria-label="ค้นหาหน้าในสารบัญ"
              class="km-input !mt-0 !w-48 sm:!w-56 !py-1.5 !text-xs"
            />
          </div>
        </div>

        <div class="km-card-body space-y-4">
          <div class="km-table-wrap">
            <table class="km-table">
              <caption class="sr-only">สารบัญเมนูและโค้ดฝังเนื้อหาแยกหน้าสำหรับ Google Sites</caption>
              <thead>
                <tr>
                  <th scope="col" class="text-center w-12">ที่</th>
                  <th scope="col">หมวด / ระดับเมนู</th>
                  <th scope="col">ชื่อเมนู &amp; หน้า Google Sites แนะนำ</th>
                  <th scope="col">สลัก URL / ชื่อไฟล์</th>
                  <th scope="col" class="text-right">เครื่องมือฝังโค้ด (ไม่ต้องใส่พารามิเตอร์)</th>
                </tr>
              </thead>
              <tbody>
              ${
                filteredEntries.length === 0
                  ? `<tr><td colspan="5" class="px-4 py-8 text-center text-zinc-500">ไม่พบรายการที่ตรงกับคำค้นหา</td></tr>`
                  : filteredEntries
                      .map((entry) => {
                        const isSelected = entry.key === gsSelectedEntryKey;
                        const internalQueryPath = buildEntryInternalEmbedUrl(entry, '', true);
                        return `<tr class="${isSelected ? 'bg-[#F7F1FA]/80' : 'hover:bg-zinc-50'}">
                          <td class="px-3 py-2.5 text-center font-mono font-bold text-[#742B90]">${entry.index}</td>
                          <td class="px-3 py-2.5 align-top">
                            <span class="inline-block rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-700">${escapeHtml(entry.groupBadge)}</span>
                            <div class="mt-1 text-[11px] text-zinc-500 max-w-[200px]">${escapeHtml(entry.groupTitle)}</div>
                          </td>
                          <td class="px-3 py-2.5 align-top">
                            <div class="font-bold text-black">${escapeHtml(entry.title)}</div>
                            <div class="mt-0.5 text-[11px] text-zinc-600">${escapeHtml(entry.subtitle)}</div>
                          </td>
                          <td class="px-3 py-2.5 align-top font-mono text-[11px] text-zinc-700">
                            <div class="text-[#742B90] font-semibold">${escapeHtml(internalQueryPath)}</div>
                            <div class="mt-0.5 text-zinc-500">/${escapeHtml(entry.suggestedSlug)} · ${escapeHtml(entry.suggestedFileName)}</div>
                          </td>
                          <td class="px-3 py-2.5 align-top">
                            <div class="flex flex-wrap items-center justify-end gap-1.5">
                              <button
                                type="button"
                                data-gs-copy-url="${escapeHtml(entry.key)}"
                                class="inline-flex items-center gap-1 rounded-lg border border-[#B98CCA] bg-[#F4ECF7] px-2.5 py-1.5 text-[11px] font-semibold text-[#431853] hover:bg-[#E7D8EF]"
                              >
                                ${iconSvg('external-link', 'h-3 w-3')}
                                <span>คัดลอกลิงก์ระบบภายใน</span>
                              </button>
                              <button
                                type="button"
                                data-gs-copy-entry="${escapeHtml(entry.key)}"
                                class="inline-flex items-center gap-1 rounded-lg bg-[#742B90] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#581E6E]"
                              >
                                ${iconSvg('copy', 'h-3 w-3')}
                                <span>คัดลอก Embed Code</span>
                              </button>
                              <button
                                type="button"
                                data-gs-download-entry="${escapeHtml(entry.key)}"
                                class="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-black hover:bg-zinc-50"
                              >
                                ${iconSvg('download', 'h-3 w-3')}
                                <span>โหลด .html</span>
                              </button>
                              <button
                                type="button"
                                data-gs-inspect-entry="${escapeHtml(entry.key)}"
                                class="inline-flex items-center gap-1 rounded-lg border ${
                                  isSelected ? 'border-[#742B90] bg-[#F7F1FA] text-[#742B90]' : 'border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50'
                                } px-2.5 py-1.5 text-[11px] font-semibold"
                              >
                                ${iconSvg('eye', 'h-3 w-3')}
                                <span>ดูตัวอย่าง/โค้ด</span>
                              </button>
                            </div>
                          </td>
                        </tr>`;
                      })
                      .join('')
              }
            </tbody>
          </table>
          </div>

          <!-- Selected Entry Inspector -->
          ${
            selectedEntry
              ? `<div id="gs-entry-inspector" class="km-subcard space-y-3">
                  <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <div class="text-[11px] font-bold text-[#742B90]">รายการที่เลือกจากโครงสร้าง/สารบัญ (#${selectedEntry.index})</div>
                      <h3 class="km-h3 mt-0.5">${escapeHtml(selectedEntry.title)}</h3>
                      <p class="km-prose text-xs">
                        ลิงก์ระบบภายใน: <span class="font-mono font-semibold text-[#742B90]">${escapeHtml(buildEntryInternalEmbedUrl(selectedEntry, gsInternalAppUrl.trim(), true))}</span>
                        · ไฟล์: <span class="font-mono">${escapeHtml(selectedEntry.suggestedFileName)}</span> (${selectedEntryKb} KB)
                      </p>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 shrink-0">
                      <button type="button" id="gs-inspector-copy-url-btn" class="km-btn-secondary">
                        ${iconSvg('external-link', 'h-3.5 w-3.5')}
                        <span>คัดลอกลิงก์ระบบภายใน</span>
                      </button>
                      <button type="button" id="gs-inspector-copy-btn" class="km-btn-primary">
                        ${iconSvg('copy', 'h-3.5 w-3.5')}
                        <span>คัดลอกโค้ดหน้านี้</span>
                      </button>
                      <button type="button" id="gs-inspector-toggle-preview-btn" class="km-btn-secondary">
                        ${iconSvg('eye', 'h-3.5 w-3.5')}
                        <span>${gsShowSelectedPreview ? 'ซ่อนพรีวิวหน้านี้' : 'พรีวิวหน้านี้'}</span>
                      </button>
                      <button type="button" id="gs-inspector-toggle-code-btn" class="km-btn-secondary">
                        ${iconSvg('code', 'h-3.5 w-3.5')}
                        <span>${gsShowSelectedCode ? 'ซ่อนโค้ด' : 'ดูโค้ด HTML'}</span>
                      </button>
                    </div>
                  </div>

                  ${
                    gsShowSelectedPreview
                      ? `<div class="rounded-xl border border-[#D5B9E1] bg-white p-2">
                          <iframe
                            title="ตัวอย่างเนื้อหา ${escapeHtml(selectedEntry.title)}"
                            srcdoc="${escapeHtml(selectedEntryHtml)}"
                            class="h-[520px] w-full rounded-lg border border-[#E7D8EF] bg-white"
                          ></iframe>
                        </div>`
                      : ''
                  }

                  ${
                    gsShowSelectedCode
                      ? `<pre class="max-h-80 overflow-auto rounded-lg border border-[#D5B9E1] bg-white p-3 font-mono text-[11px] leading-relaxed text-zinc-800">${escapeHtml(selectedEntryHtml)}</pre>`
                      : ''
                  }
                </div>`
              : ''
          }
        </div>
      </section>

      <!-- 4. Advanced Settings & Apps Script Deployment (Collapsible) -->
      <section class="km-card">
        <div class="km-card-head-soft">
          <div>
            <h2 class="km-h2">ตั้งค่าเพิ่มเติม: Google Drive, รูปแบนเนอร์ และการอัปโหลดผ่าน Apps Script (Code.gs + Index.html)</h2>
            <p class="km-prose mt-0.5 text-xs">ใช้กรณีต้องการเปลี่ยน Folder ID, URL ภาพแบนเนอร์/โปรไฟล์ หรือ Deploy ขึ้น script.google.com</p>
          </div>
          <button type="button" id="gs-toggle-advanced-btn" class="km-btn-secondary">
            ${iconSvg('chevron-down', 'h-3.5 w-3.5')}
            <span>${gsShowAdvancedAppsScript ? 'ซ่อนการตั้งค่าเพิ่มเติม' : 'เปิดตั้งค่า Drive / Apps Script'}</span>
          </button>
        </div>

        ${
          gsShowAdvancedAppsScript
            ? `<div class="km-card-body space-y-4">
                <div class="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label for="gs-drive-folder-input" class="km-label">Google Drive Folder ID (คลังเอกสารและภาพกิจกรรม)</label>
                    <input id="gs-drive-folder-input" type="text" value="${escapeHtml(driveFolderIdInput)}" placeholder="เช่น 1NkaasNsllImra6G4wGQfewpKmbolPP1C" class="km-input font-mono text-xs" />
                  </div>
                  <div>
                    <label for="gs-script-url-input" class="km-label">Google Apps Script Web App URL (/exec) (ไม่บังคับ)</label>
                    <input id="gs-script-url-input" type="url" value="${escapeHtml(scriptUrlInput)}" placeholder="https://script.google.com/macros/s/.../exec" class="km-input font-mono text-xs" />
                    <p id="gs-script-url-hint" class="mt-1 text-[11px] ${scriptUrlInput.trim() && !scriptCheck.valid ? 'text-red-600' : 'text-zinc-500'}">
                      ${scriptUrlInput.trim() && !scriptCheck.valid ? escapeHtml(scriptCheck.error ?? '') : 'ใช้สำหรับโหลดอัลบั้มภาพจาก Google Drive หรือฝังหน้าเว็บผ่าน Apps Script'}
                    </p>
                  </div>
                  <div>
                    <label for="gs-banner-url-input" class="km-label">ลิงก์ภาพแบนเนอร์หัวเว็บ (HTTPS, ไม่บังคับ)</label>
                    <input id="gs-banner-url-input" type="url" value="${escapeHtml(gsBannerOverride)}" placeholder="เว้นว่างเพื่อใช้แบนเนอร์ปัจจุบันของระบบ" class="km-input font-mono text-xs" />
                  </div>
                  <div>
                    <label for="gs-avatar-url-input" class="km-label">ลิงก์รูปโปรไฟล์ครู (HTTPS, ไม่บังคับ)</label>
                    <input id="gs-avatar-url-input" type="url" value="${escapeHtml(gsAvatarOverride)}" placeholder="เว้นว่างเพื่อใช้รูปโปรไฟล์ปัจจุบันของระบบ" class="km-input font-mono text-xs" />
                  </div>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                  <button type="button" id="gs-save-cfg-btn" class="km-btn-primary">
                    ${iconSvg('save', 'h-3.5 w-3.5')}
                    <span>บันทึกการตั้งค่า</span>
                  </button>
                  <button type="button" id="gs-copy-codegs-btn" class="km-btn-secondary">
                    ${iconSvg('copy', 'h-3.5 w-3.5')}
                    <span>คัดลอกโค้ด Code.gs</span>
                  </button>
                  <button type="button" id="gs-copy-indexhtml-btn" class="km-btn-secondary">
                    ${iconSvg('copy', 'h-3.5 w-3.5')}
                    <span>คัดลอก Index.html (Apps Script)</span>
                  </button>
                  <button type="button" id="gs-download-indexhtml-btn" class="km-btn-secondary">
                    ${iconSvg('download', 'h-3.5 w-3.5')}
                    <span>โหลด Index.html</span>
                  </button>
                </div>
              </div>`
            : ''
        }
      </section>
    </div>`;

    const handleZipDownload = async (zipScope = 'separated') => {
      if (gsZipBusy) return;
      gsZipBusy = true;
      gsError = '';
      gsNotice =
        zipScope === 'full-pages'
          ? `กำลังสร้างไฟล์ ${DEFAULT_GOOGLE_SITES_FULLPAGES_ZIP_FILENAME} กรุณารอสักครู่...`
          : 'กำลังสร้างไฟล์ ZIP แพ็กเกจ Google Sites ทั้งชุด กรุณารอสักครู่...';
      render();
      try {
        const result = await buildGoogleSitesZipBlob(
          actions.getState(),
          getExportPackageOptions({ zipScope })
        );
        downloadBlobFile(result.fileName, result.archive);
        gsError = '';
        gsNotice =
          zipScope === 'full-pages'
            ? `ดาวน์โหลด ${result.fileName} สำเร็จ (รวม ${result.fileCount} ไฟล์: หน้าทั้งหน้าแยก ${result.pageCount} ไฟล์ + คู่มือ + Apps Script)`
            : `ดาวน์โหลด ${result.fileName} สำเร็จ (รวม ${result.fileCount} ไฟล์: เมนู 2 แบบ + เนื้อหาแยก ${result.pageCount} หน้า + คู่มือติดตั้งละเอียด + Apps Script)`;
        actions.showToast(`ดาวน์โหลด ${result.fileName} (${result.fileCount} ไฟล์) แล้ว`);
      } catch (err) {
        gsNotice = '';
        gsError = `สร้างไฟล์ ZIP ไม่สำเร็จ: ${err instanceof Error ? err.message : 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ'}`;
        actions.showToast('สร้างไฟล์ ZIP ไม่สำเร็จ');
      } finally {
        gsZipBusy = false;
        render();
      }
    };

    container.querySelector('#gs-download-zip-btn')?.addEventListener('click', () => {
      void handleZipDownload('separated');
    });
    container.querySelector('#gs-download-zip-card-btn')?.addEventListener('click', () => {
      void handleZipDownload('separated');
    });
    container.querySelector('#gs-download-fullpages-zip-btn')?.addEventListener('click', () => {
      void handleZipDownload('full-pages');
    });
    container.querySelector('#gs-download-fullpages-banner-btn')?.addEventListener('click', () => {
      void handleZipDownload('full-pages');
    });

    container.querySelector('#gs-full-link-mode')?.addEventListener('change', (e) => {
      const val = e.target.value;
      gsFullLinkMode = val === 'google-sites' || val === 'html-files' ? val : 'in-app';
      render();
    });

    container.querySelector('#gs-full-sites-base-url')?.addEventListener('input', (e) => {
      gsSitesBaseUrl = e.target.value;
    });

    container.querySelector('#gs-full-html-base-url')?.addEventListener('input', (e) => {
      gsHtmlFilesBaseUrl = e.target.value;
    });

    container.querySelector('#gs-full-group-filter')?.addEventListener('change', (e) => {
      gsFullFilterGroup = e.target.value || 'all';
      render();
    });

    container.querySelector('#gs-full-search')?.addEventListener('input', (e) => {
      gsFullSearch = e.target.value || '';
      const activeId = document.activeElement?.id;
      const selStart = e.target.selectionStart;
      render();
      if (activeId === 'gs-full-search') {
        const nextInput = container.querySelector('#gs-full-search');
        if (nextInput) {
          nextInput.focus();
          if (typeof selStart === 'number') {
            nextInput.setSelectionRange(selStart, selStart);
          }
        }
      }
    });

    container.querySelectorAll('[data-gs-copy-full-entry]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-gs-copy-full-entry');
        const entry = catalog.entries.find((e) => e.key === key);
        if (!entry) return;
        gsFullSelectedKey = entry.key;
        const html = buildFullPageOutput(entry);
        void copyTextSafely(
          html,
          `คัดลอก Embed Code ทั้งหน้า (เมนู + เนื้อหา) หน้า "${entry.title}" เรียบร้อยแล้ว (ไม่ต้องใส่พารามิเตอร์)`,
          `คัดลอกโค้ดทั้งหน้า "${entry.title}" แล้ว`
        );
      });
    });

    container.querySelectorAll('[data-gs-download-full-entry]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-gs-download-full-entry');
        const entry = catalog.entries.find((e) => e.key === key);
        if (!entry) return;
        gsFullSelectedKey = entry.key;
        const html = buildFullPageOutput(entry);
        downloadTextFile(entry.fullPageFileName, html);
        gsError = '';
        gsNotice = `ดาวน์โหลดไฟล์ทั้งหน้า ${entry.fullPageFileName} (${entry.title}) เรียบร้อยแล้ว`;
        actions.showToast(`ดาวน์โหลด ${entry.fullPageFileName} แล้ว`);
        render();
      });
    });

    container.querySelectorAll('[data-gs-inspect-full-entry]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-gs-inspect-full-entry');
        if (!key) return;
        gsFullSelectedKey = key;
        gsFullShowPreview = true;
        render();
        container.querySelector('#gs-full-entry-inspector')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    container.querySelector('#gs-full-inspector-copy-btn')?.addEventListener('click', () => {
      if (!selectedFullEntry) return;
      const html = buildFullPageOutput(selectedFullEntry);
      void copyTextSafely(
        html,
        `คัดลอก Embed Code ทั้งหน้า "${selectedFullEntry.title}" แล้ว`,
        `คัดลอกโค้ดทั้งหน้า "${selectedFullEntry.title}" แล้ว`
      );
    });

    container.querySelector('#gs-full-inspector-download-btn')?.addEventListener('click', () => {
      if (!selectedFullEntry) return;
      const html = buildFullPageOutput(selectedFullEntry);
      downloadTextFile(selectedFullEntry.fullPageFileName, html);
      gsError = '';
      gsNotice = `ดาวน์โหลดไฟล์ ${selectedFullEntry.fullPageFileName} (${selectedFullEntry.title}) เรียบร้อยแล้ว`;
      actions.showToast(`ดาวน์โหลด ${selectedFullEntry.fullPageFileName} แล้ว`);
      render();
    });

    container.querySelector('#gs-full-inspector-toggle-preview-btn')?.addEventListener('click', () => {
      gsFullShowPreview = !gsFullShowPreview;
      render();
    });

    container.querySelector('#gs-full-inspector-toggle-code-btn')?.addEventListener('click', () => {
      gsFullShowCode = !gsFullShowCode;
      render();
    });

    container.querySelector('#gs-toggle-guide-preview-btn')?.addEventListener('click', () => {
      gsShowGuidePreview = !gsShowGuidePreview;
      render();
    });

    container.querySelector('#gs-download-guide-html-btn')?.addEventListener('click', () => {
      const latest = actions.getState();
      const latestCatalog = buildGoogleSitesStructureCatalog(latest);
      const html = buildGoogleSitesInstallGuideHtml(latest, latestCatalog, getExportPackageOptions());
      downloadTextFile('00-คู่มือการติดตั้ง-Google-Sites.html', html, 'text/html;charset=utf-8');
      gsError = '';
      gsNotice = 'ดาวน์โหลดคู่มือติดตั้ง 00-คู่มือการติดตั้ง-Google-Sites.html เรียบร้อยแล้ว';
      actions.showToast('ดาวน์โหลดคู่มือติดตั้ง HTML แล้ว');
      render();
    });

    container.querySelector('#gs-download-guide-txt-btn')?.addEventListener('click', () => {
      const latest = actions.getState();
      const latestCatalog = buildGoogleSitesStructureCatalog(latest);
      const txt = buildGoogleSitesInstallGuideText(latest, latestCatalog, getExportPackageOptions());
      downloadTextFile('00-วิธีการติดตั้ง-Google-Sites.txt', txt, 'text/plain;charset=utf-8');
      gsError = '';
      gsNotice = 'ดาวน์โหลดคู่มือติดตั้ง 00-วิธีการติดตั้ง-Google-Sites.txt เรียบร้อยแล้ว';
      actions.showToast('ดาวน์โหลดคู่มือติดตั้ง TXT แล้ว');
      render();
    });

    container.querySelector('#gs-download-html-btn')?.addEventListener('click', () => {
      const html = buildHtmlOutput({ embedMode: 'google-sites' });
      downloadTextFile('km-google-sites.html', html);
      gsError = '';
      gsNotice = 'ดาวน์โหลดไฟล์ km-google-sites.html (รวมทั้งระบบในไฟล์เดียว) เรียบร้อยแล้ว';
      actions.showToast('ดาวน์โหลดไฟล์ km-google-sites.html แล้ว');
      render();
    });

    container.querySelector('#gs-menu-layout')?.addEventListener('change', (e) => {
      gsMenuLayout = e.target.value === 'vertical' ? 'vertical' : 'horizontal';
      render();
    });

    container.querySelector('#gs-link-mode')?.addEventListener('change', (e) => {
      gsLinkMode = e.target.value === 'google-sites' ? 'google-sites' : 'internal';
      render();
    });

    const refreshLiveMenuOutputs = () => {
      const nextMenuHtml = buildMenuHtml();
      const nextMenuKb = `${Math.round(new Blob([nextMenuHtml]).size / 1024)} KB`;
      const subtitleSizeEl = container.querySelector('#gs-menu-subtitle-size');
      if (subtitleSizeEl) subtitleSizeEl.textContent = nextMenuKb;
      const copySizeEl = container.querySelector('#gs-copy-menu-size');
      if (copySizeEl) copySizeEl.textContent = nextMenuKb;
      const codeSizeEl = container.querySelector('#gs-menu-code-size');
      if (codeSizeEl) codeSizeEl.textContent = nextMenuKb;
      const preEl = container.querySelector('#gs-menu-code-pre');
      if (preEl) preEl.textContent = nextMenuHtml;
      const previewIframe = container.querySelector('#gs-menu-preview-iframe');
      if (previewIframe) previewIframe.srcdoc = nextMenuHtml;
    };

    container.querySelector('#gs-internal-app-url')?.addEventListener('input', (e) => {
      gsInternalAppUrl = e.target.value;
      refreshLiveMenuOutputs();
    });

    container.querySelector('#gs-sites-base-url')?.addEventListener('input', (e) => {
      gsSitesBaseUrl = e.target.value;
      const nextPreviewUrl = gsSitesBaseUrl.trim() ? safeUrl(gsSitesBaseUrl.trim(), '') : '';
      const hintEl = container.querySelector('#gs-sites-base-url-hint');
      if (hintEl) {
        hintEl.textContent = nextPreviewUrl
          ? `ระบบจะเชื่อมลิงก์เมนูแต่ละรายการไปที่ ${nextPreviewUrl.replace(/\/+$/, '')}/[ชื่อสลักหน้า]`
          : 'ระบุ URL Google Sites หลัก เพื่อเชื่อมเมนูไปแต่ละหน้าย่อย (/home, /dashboard, ...)';
      }
      refreshLiveMenuOutputs();
    });

    container.querySelector('#gs-copy-menu-btn')?.addEventListener('click', () => {
      const html = buildMenuHtml();
      void copyTextSafely(
        html,
        'คัดลอกโค้ดเมนูนำทางแล้ว นำไปวางใน Google Sites → แทรก → ฝัง → ฝังโค้ด ได้ทันที',
        'คัดลอกโค้ดเมนูนำทางแล้ว'
      );
    });

    container.querySelector('#gs-download-menu-btn')?.addEventListener('click', () => {
      const html = buildMenuHtml();
      downloadTextFile('km-menu-widget.html', html);
      gsError = '';
      gsNotice = 'ดาวน์โหลดไฟล์เมนู km-menu-widget.html เรียบร้อยแล้ว';
      actions.showToast('ดาวน์โหลดไฟล์ km-menu-widget.html แล้ว');
      render();
    });

    container.querySelector('#gs-toggle-menu-preview-btn')?.addEventListener('click', () => {
      gsShowMenuPreview = !gsShowMenuPreview;
      render();
    });

    container.querySelector('#gs-toggle-menu-code-btn')?.addEventListener('click', () => {
      gsMenuCodeOpen = !gsMenuCodeOpen;
      render();
    });

    container.querySelector('#gs-toc-group-filter')?.addEventListener('change', (e) => {
      gsTocFilterGroup = e.target.value || 'all';
      render();
    });

    container.querySelector('#gs-toc-search')?.addEventListener('input', (e) => {
      gsTocSearch = e.target.value || '';
      const activeId = document.activeElement?.id;
      const selStart = e.target.selectionStart;
      render();
      if (activeId === 'gs-toc-search') {
        const nextInput = container.querySelector('#gs-toc-search');
        if (nextInput) {
          nextInput.focus();
          if (typeof selStart === 'number') {
            nextInput.setSelectionRange(selStart, selStart);
          }
        }
      }
    });

    container.querySelectorAll('[data-gs-pick-entry]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-gs-pick-entry');
        if (!key) return;
        gsSelectedEntryKey = key;
        gsShowSelectedPreview = true;
        render();
        container.querySelector('#gs-entry-inspector')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    container.querySelectorAll('[data-gs-copy-url]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-gs-copy-url');
        const entry = catalog.entries.find((e) => e.key === key);
        if (!entry) return;
        gsSelectedEntryKey = entry.key;
        const base = gsInternalAppUrl.trim() || (typeof window !== 'undefined' ? window.location.origin : '');
        const internalUrl = buildEntryInternalEmbedUrl(entry, base, true);
        void copyTextSafely(
          internalUrl,
          `คัดลอกลิงก์ระบบภายในหน้า "${entry.title}" (${internalUrl}) แล้ว — นำไปวางใน Google Sites → แทรก → ฝัง → ด้วย URL ได้ทันที`,
          `คัดลอกลิงก์ "${entry.title}" แล้ว`
        );
      });
    });

    container.querySelectorAll('[data-gs-copy-entry]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-gs-copy-entry');
        const entry = catalog.entries.find((e) => e.key === key);
        if (!entry) return;
        gsSelectedEntryKey = entry.key;
        const html = buildHtmlOutput(entry.exportOptions);
        void copyTextSafely(
          html,
          `คัดลอก Embed Code หน้า "${entry.title}" เรียบร้อยแล้ว (วางใน Google Sites → แทรก → ฝัง → ฝังโค้ด ได้ทันทีโดยไม่ต้องใส่พารามิเตอร์)`,
          `คัดลอกโค้ด "${entry.title}" แล้ว`
        );
      });
    });

    container.querySelectorAll('[data-gs-download-entry]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-gs-download-entry');
        const entry = catalog.entries.find((e) => e.key === key);
        if (!entry) return;
        gsSelectedEntryKey = entry.key;
        const html = buildHtmlOutput(entry.exportOptions);
        downloadTextFile(entry.suggestedFileName, html);
        gsError = '';
        gsNotice = `ดาวน์โหลดไฟล์ ${entry.suggestedFileName} (${entry.title}) เรียบร้อยแล้ว`;
        actions.showToast(`ดาวน์โหลด ${entry.suggestedFileName} แล้ว`);
        render();
      });
    });

    container.querySelectorAll('[data-gs-inspect-entry]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-gs-inspect-entry');
        if (!key) return;
        gsSelectedEntryKey = key;
        gsShowSelectedPreview = true;
        render();
        container.querySelector('#gs-entry-inspector')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    container.querySelector('#gs-inspector-copy-url-btn')?.addEventListener('click', () => {
      if (!selectedEntry) return;
      const base = gsInternalAppUrl.trim() || (typeof window !== 'undefined' ? window.location.origin : '');
      const internalUrl = buildEntryInternalEmbedUrl(selectedEntry, base, true);
      void copyTextSafely(
        internalUrl,
        `คัดลอกลิงก์ระบบภายในหน้า "${selectedEntry.title}" (${internalUrl}) แล้ว`,
        `คัดลอกลิงก์ "${selectedEntry.title}" แล้ว`
      );
    });

    container.querySelector('#gs-inspector-copy-btn')?.addEventListener('click', () => {
      if (!selectedEntry) return;
      const html = buildHtmlOutput(selectedEntry.exportOptions);
      void copyTextSafely(
        html,
        `คัดลอก Embed Code หน้า "${selectedEntry.title}" แล้ว`,
        `คัดลอกโค้ด "${selectedEntry.title}" แล้ว`
      );
    });

    container.querySelector('#gs-inspector-toggle-preview-btn')?.addEventListener('click', () => {
      gsShowSelectedPreview = !gsShowSelectedPreview;
      render();
    });

    container.querySelector('#gs-inspector-toggle-code-btn')?.addEventListener('click', () => {
      gsShowSelectedCode = !gsShowSelectedCode;
      render();
    });

    container.querySelector('#gs-toggle-advanced-btn')?.addEventListener('click', () => {
      gsShowAdvancedAppsScript = !gsShowAdvancedAppsScript;
      render();
    });

    const folderEl = container.querySelector('#gs-drive-folder-input');
    const urlEl = container.querySelector('#gs-script-url-input');
    const bannerEl = container.querySelector('#gs-banner-url-input');
    const avatarEl = container.querySelector('#gs-avatar-url-input');

    folderEl?.addEventListener('input', () => {
      driveFolderIdInput = folderEl.value.trim();
    });
    urlEl?.addEventListener('input', () => {
      scriptUrlInput = urlEl.value;
      const check = validateAppsScriptUrl(scriptUrlInput);
      const scriptHintEl = container.querySelector('#gs-script-url-hint');
      if (scriptHintEl) {
        const hasErr = Boolean(scriptUrlInput.trim() && !check.valid);
        scriptHintEl.className = `mt-1 text-[11px] ${hasErr ? 'text-red-600' : 'text-zinc-500'}`;
        scriptHintEl.textContent = hasErr
          ? (check.error ?? '')
          : 'ใช้สำหรับโหลดอัลบั้มภาพจาก Google Drive หรือฝังหน้าเว็บผ่าน Apps Script';
      }
    });
    bannerEl?.addEventListener('input', () => {
      gsBannerOverride = bannerEl.value;
    });
    avatarEl?.addEventListener('input', () => {
      gsAvatarOverride = avatarEl.value;
    });

    container.querySelector('#gs-save-cfg-btn')?.addEventListener('click', () => {
      const cleanScriptUrl = scriptUrlInput.trim();
      if (cleanScriptUrl && !validateAppsScriptUrl(cleanScriptUrl).valid) {
        gsError = validateAppsScriptUrl(cleanScriptUrl).error || 'URL ของ Apps Script ไม่ถูกต้อง';
        gsNotice = '';
        render();
        return;
      }
      gsError = '';
      gsNotice = 'บันทึกการตั้งค่าสำหรับส่งออก HTML และ Google Sites เรียบร้อยแล้ว';
      actions.updateSyncMeta(driveFolderIdInput.trim(), cleanScriptUrl);
    });

    container.querySelector('#gs-copy-codegs-btn')?.addEventListener('click', () => {
      const latestAppsScriptCode = generateAppsScriptCode(
        driveFolderIdInput || actions.getState().sync.driveFolderId
      );
      void copyTextSafely(
        latestAppsScriptCode,
        'คัดลอกโค้ด Code.gs (พร้อมรองรับ Google Sites XFrameOptionsMode.ALLOWALL) เรียบร้อยแล้ว',
        'คัดลอกโค้ด Code.gs แล้ว'
      );
    });

    container.querySelector('#gs-copy-indexhtml-btn')?.addEventListener('click', () => {
      const html = buildHtmlOutput({ embedMode: 'apps-script' });
      void copyTextSafely(
        html,
        'คัดลอกโค้ด Index.html สำหรับวางใน Google Apps Script เรียบร้อยแล้ว',
        'คัดลอกโค้ด Index.html แล้ว'
      );
    });

    container.querySelector('#gs-download-indexhtml-btn')?.addEventListener('click', () => {
      const html = buildHtmlOutput({ embedMode: 'apps-script' });
      downloadTextFile('Index.html', html);
      gsError = '';
      gsNotice = 'ดาวน์โหลดไฟล์ Index.html สำหรับ Google Apps Script เรียบร้อยแล้ว';
      actions.showToast('ดาวน์โหลดไฟล์ Index.html แล้ว');
      render();
    });
  };

  render();
}
