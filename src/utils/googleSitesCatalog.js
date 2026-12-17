import { escapeHtml, safeUrl } from '../html/dom.js';
import { safeJsonForHtmlScript } from './pureHtmlIcons.js';
import { buildAppUrl } from './urlParams.js';

function toSlugSegment(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'page';
}

export function toFullPageFileName(suggestedFileName) {
  const clean = String(suggestedFileName || '').trim();
  if (!clean) return 'km-full-page.html';
  return clean.replace(/^km-(page-)?/, 'km-full-');
}

export function buildGoogleSitesStructureCatalog(state) {
  const categories = [...(state?.categories || [])].sort(
    (a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)
  );
  const topics = Array.isArray(state?.topics) ? state.topics : [];

  const groups = [
    {
      id: 'gs-core',
      title: 'หน้าหลักและรายงานสรุป (Home & Dashboard)',
      badge: 'ระดับที่ 1 · หน้าหลัก',
      colorClass: 'border-[#742B90]/35 bg-[#F7F1FA]',
      accentHex: '#742B90',
      items: [
        {
          key: 'page:home',
          type: 'page',
          title: 'หน้าแรก',
          subtitle: 'ภาพรวมระบบ, เมนูหลัก, ตารางสอนย่อ, อัลบั้มภาพกิจกรรม',
          googleSitesPageName: 'หน้าแรก',
          suggestedSlug: 'home',
          suggestedFileName: 'km-page-home.html',
          exportOptions: { contentOnly: true, initialSection: 'home' },
        },
        {
          key: 'page:dashboard',
          type: 'page',
          title: 'Dashboard ผลงาน',
          subtitle: 'Integrated Framework (ADDIE + IPOO + CIPP + PLC + KPI/PA) · PDCA · 12 หมวด · คลังหลักฐาน',
          googleSitesPageName: 'Dashboard',
          suggestedSlug: 'dashboard',
          suggestedFileName: 'km-page-dashboard.html',
          exportOptions: { contentOnly: true, initialSection: 'dashboard' },
        },
      ],
    },
    {
      id: 'gs-profile',
      title: 'ข้อมูลครูและตารางสอน (PROFILE)',
      badge: 'ระดับที่ 2 · ข้อมูลครู',
      colorClass: 'border-indigo-200 bg-indigo-50/60',
      accentHex: '#4338CA',
      items: [
        {
          key: 'page:profile-personal',
          type: 'page',
          title: 'ประวัติส่วนตัว',
          subtitle: 'ข้อมูลทั่วไป ข้อมูลติดต่อ และปรัชญาการทำงานครู',
          googleSitesPageName: 'ประวัติส่วนตัว',
          suggestedSlug: 'profile-personal',
          suggestedFileName: 'km-page-profile-personal.html',
          exportOptions: { contentOnly: true, initialSection: 'profile-personal' },
        },
        {
          key: 'page:profile-career',
          type: 'page',
          title: 'ประวัติการทำงาน',
          subtitle: 'ตำแหน่ง หน้าที่ และคำสั่งโรงเรียนนครสวรรค์',
          googleSitesPageName: 'ประวัติการทำงาน',
          suggestedSlug: 'profile-career',
          suggestedFileName: 'km-page-profile-career.html',
          exportOptions: { contentOnly: true, initialSection: 'profile-career' },
        },
        {
          key: 'page:profile-subjects',
          type: 'page',
          title: 'รายวิชาที่สอน',
          subtitle: 'รายวิชา ส22107 เศรษฐศาสตร์ 2, ส23105 ศาสนาฯ 6, ส20232',
          googleSitesPageName: 'รายวิชาที่สอน',
          suggestedSlug: 'profile-subjects',
          suggestedFileName: 'km-page-profile-subjects.html',
          exportOptions: { contentOnly: true, initialSection: 'profile-subjects' },
        },
        {
          key: 'page:home-schedule',
          type: 'page',
          title: 'ตารางสอน 2/2569',
          subtitle: 'ตารางสอนรายวัน จันทร์–ศุกร์ คาบ 0–8 พร้อมภาพต้นฉบับ',
          googleSitesPageName: 'ตารางสอน-2-2569',
          suggestedSlug: 'schedule',
          suggestedFileName: 'km-page-schedule.html',
          exportOptions: { contentOnly: true, initialSection: 'home-schedule' },
        },
        {
          key: 'page:home-workload',
          type: 'page',
          title: 'ภาระงาน',
          subtitle: 'สรุปชั่วโมงสอน 18 คาบ/สัปดาห์ และกิจกรรมพัฒนาผู้เรียน/PLC',
          googleSitesPageName: 'ภาระงาน',
          suggestedSlug: 'workload',
          suggestedFileName: 'km-page-workload.html',
          exportOptions: { contentOnly: true, initialSection: 'home-workload' },
        },
      ],
    },
    ...categories.map((cat, cIdx) => {
      const catTopics = topics.filter((t) => t.domainId === cat.id);
      return {
        id: `gs-cat-${cat.id}`,
        title: `หมวดที่ ${cIdx + 1}: ${cat.title}`,
        badge: cat.indicatorsLabel || `${catTopics.length} หัวข้อ`,
        colorClass: 'border-[#D5B9E1] bg-[#FAF6FB]',
        accentHex: '#742B90',
        items: catTopics.map((topic) => ({
          key: `topic:${topic.id}`,
          type: 'topic',
          topicId: topic.id,
          title: topic.menuTitle,
          subtitle: `${topic.indicatorCode} · หลักฐาน ${topic.evidenceRows?.length ?? 0} รายการ`,
          googleSitesPageName: topic.menuTitle,
          suggestedSlug: toSlugSegment(topic.id),
          suggestedFileName: `km-topic-${toSlugSegment(topic.id)}.html`,
          exportOptions: {
            contentOnly: true,
            initialSection: 'topic-view',
            initialTopicId: topic.id,
          },
        })),
      };
    }),
    {
      id: 'gs-drive',
      title: 'คลังไฟล์เอกสารและภาพ Google Drive',
      badge: 'Drive Repository',
      colorClass: 'border-amber-200 bg-amber-50/60',
      accentHex: '#B45309',
      items: [
        {
          key: 'page:drive-docs-images:part1',
          type: 'page',
          title: 'Drive+เอกสาร/ภาพ (ส่วนที่ 1: ทะเบียนเอกสาร)',
          subtitle: 'เปิดตรงแท็บทะเบียนเอกสารหลักฐานจาก Google Drive',
          googleSitesPageName: 'ทะเบียนเอกสาร-Drive',
          suggestedSlug: 'drive-documents',
          suggestedFileName: 'km-page-drive-docs.html',
          exportOptions: {
            contentOnly: true,
            initialSection: 'drive-docs-images',
            initialDriveTab: 'part1',
          },
        },
        {
          key: 'page:drive-docs-images:part2',
          type: 'page',
          title: 'Drive+เอกสาร/ภาพ (ส่วนที่ 2: คลังภาพกิจกรรม)',
          subtitle: 'เปิดตรงแท็บอัลบั้มภาพกิจกรรมและหลักฐานจาก Google Drive',
          googleSitesPageName: 'คลังภาพกิจกรรม-Drive',
          suggestedSlug: 'drive-gallery',
          suggestedFileName: 'km-page-drive-images.html',
          exportOptions: {
            contentOnly: true,
            initialSection: 'drive-docs-images',
            initialDriveTab: 'part2',
          },
        },
      ],
    },
  ].map((grp) => ({
    ...grp,
    items: grp.items.map((item) => ({
      ...item,
      fullPageFileName: toFullPageFileName(item.suggestedFileName),
      fullPageExportOptions: {
        ...item.exportOptions,
        contentOnly: false,
      },
    })),
  }));

  const entries = [];
  let seq = 1;
  for (const grp of groups) {
    for (const item of grp.items) {
      entries.push({
        ...item,
        index: seq,
        groupId: grp.id,
        groupTitle: grp.title,
        groupBadge: grp.badge,
      });
      seq += 1;
    }
  }

  return { groups, entries };
}

export function renderGoogleSitesMenuStructureDiagramHtml(catalog, selectedKey = '') {
  const { groups, entries } = catalog;
  const totalMenus = entries.length;
  const topicCount = entries.filter((e) => e.type === 'topic').length;
  const pageCount = totalMenus - topicCount;

  const branchCardsHtml = groups
    .map((grp, idx) => {
      const nodeButtons = grp.items
        .map((item) => {
          const isSelected = selectedKey === item.key;
          return `<button
            type="button"
            data-gs-pick-entry="${escapeHtml(item.key)}"
            class="flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${
              isSelected
                ? 'border-[#742B90] bg-[#742B90] font-bold text-white shadow-xs'
                : 'border-zinc-200 bg-white text-black hover:border-[#742B90] hover:bg-[#F7F1FA]'
            }"
          >
            <span class="truncate font-semibold">${escapeHtml(item.title)}</span>
            <span class="shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] ${
              isSelected ? 'bg-white/20 text-white' : 'bg-zinc-100 text-zinc-600'
            }">${item.type === 'topic' ? 'หัวข้อ KM' : 'หน้าหลัก'}</span>
          </button>`;
        })
        .join('');

      return `<article class="flex flex-col rounded-xl border p-3.5 shadow-2xs ${grp.colorClass}">
        <div class="mb-2.5 flex items-center justify-between gap-2 border-b border-black/10 pb-2">
          <div class="min-w-0">
            <div class="km-hero-eyebrow text-[10px] text-[#742B90]">สาขาที่ ${idx + 1} · ${escapeHtml(grp.badge)}</div>
            <h3 class="km-h3 mt-0.5 truncate text-xs">${escapeHtml(grp.title)}</h3>
          </div>
          <span class="shrink-0 rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-[#431853] ring-1 ring-black/10">${grp.items.length} หน้า</span>
        </div>
        <div class="space-y-1.5">${nodeButtons}</div>
      </article>`;
    })
    .join('');

  return `<section class="km-card">
    <div class="km-card-head-soft flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
      <div>
        <div class="km-hero-eyebrow text-[#742B90]">VISUAL SITEMAP · แผนภาพโครงสร้างเมนูและการแยกหน้า Google Sites</div>
        <h2 class="km-h2 mt-1">รูปภาพโครงสร้างเมนูและหน้าเนื้อหา (คลิกแต่ละกล่องเพื่อดู/คัดลอกโค้ดทันที)</h2>
        <p class="km-prose mt-0.5 text-xs">แสดงโครงสร้างทั้ง ${totalMenus} หน้า (${pageCount} หน้าหลัก/ข้อมูลครู/Drive + ${topicCount} หัวข้อ KM) แบ่งเป็นส่วน "เมนูนำทาง" และ "เนื้อหาเฉพาะหน้า" ไม่ต้องเขียนพารามิเตอร์เอง</p>
      </div>
      <div class="flex flex-wrap items-center gap-2 shrink-0 text-xs font-semibold">
        <span class="rounded-lg bg-[#F7F1FA] px-3 py-1.5 text-[#742B90] border border-[#D5B9E1]">1) โค้ดเมนูนำทาง (1 ชุด)</span>
        <span class="text-zinc-400">+</span>
        <span class="rounded-lg bg-emerald-50 px-3 py-1.5 text-emerald-800 border border-emerald-200">2) โค้ดเนื้อหาแยกหน้า (${totalMenus} หน้า)</span>
      </div>
    </div>

    <div class="km-card-body space-y-5">

    <!-- SVG Architecture Diagram -->
    <div class="overflow-x-auto rounded-xl border border-[#E7D8EF] bg-[#FAF6FB] p-3">
      <svg
        viewBox="0 0 960 230"
        class="mx-auto block w-full min-w-[680px] max-w-[960px]"
        role="img"
        aria-label="แผนภาพโครงสร้างเมนูและเนื้อหาแยกหน้าสำหรับ Google Sites"
      >
        <defs>
          <linearGradient id="gsRootGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#531D69" />
            <stop offset="100%" stop-color="#742B90" />
          </linearGradient>
          <marker id="gsArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#742B90" />
          </marker>
        </defs>

        <!-- Root Node -->
        <rect x="290" y="10" width="380" height="54" rx="12" fill="url(#gsRootGrad)" />
        <text x="480" y="33" text-anchor="middle" fill="#FDE68A" font-size="11" font-weight="700" font-family="Prompt, Sarabun, sans-serif">GOOGLE SITES · ระบบ KM ครูพัชรา ทาเอื้อ</text>
        <text x="480" y="51" text-anchor="middle" fill="#FFFFFF" font-size="13" font-weight="700" font-family="Prompt, Sarabun, sans-serif">โครงสร้างเมนูแยกหน้า + เนื้อหา (${totalMenus} หน้าพร้อมฝัง)</text>

        <!-- Connectors Root -> 2 Pillars -->
        <path d="M 480 64 L 480 86 L 235 86 L 235 104" fill="none" stroke="#742B90" stroke-width="2" marker-end="url(#gsArrow)" />
        <path d="M 480 64 L 480 86 L 725 86 L 725 104" fill="none" stroke="#742B90" stroke-width="2" marker-end="url(#gsArrow)" />

        <!-- Left Pillar: Separated Menu -->
        <rect x="35" y="106" width="400" height="52" rx="10" fill="#FFFFFF" stroke="#742B90" stroke-width="2" />
        <text x="235" y="128" text-anchor="middle" fill="#742B90" font-size="13" font-weight="700" font-family="Prompt, Sarabun, sans-serif">1. กล่องเมนูนำทางแยก (Menu Embed Code)</text>
        <text x="235" y="147" text-anchor="middle" fill="#3F3F46" font-size="11" font-family="Sarabun, sans-serif">วางบนหัวเว็บ/แถบข้าง Google Sites · เลือกรูปแบบแนวนอนหรือแนวตั้ง</text>

        <!-- Right Pillar: Separated Content -->
        <rect x="525" y="106" width="400" height="52" rx="10" fill="#FFFFFF" stroke="#059669" stroke-width="2" />
        <text x="725" y="128" text-anchor="middle" fill="#047857" font-size="13" font-weight="700" font-family="Prompt, Sarabun, sans-serif">2. กล่องเนื้อหาเฉพาะหน้า (Content Embed Code)</text>
        <text x="725" y="147" text-anchor="middle" fill="#3F3F46" font-size="11" font-family="Sarabun, sans-serif">ฝังในแต่ละหน้า Google Sites โดยตรง · ล็อกหน้าให้ทันทีไม่ต้องใส่ ?page</text>

        <!-- Connectors -> 4 Content Branches -->
        <path d="M 725 158 L 725 174 L 125 174 L 125 186" fill="none" stroke="#8D4AA2" stroke-width="1.6" />
        <path d="M 725 174 L 365 174 L 365 186" fill="none" stroke="#8D4AA2" stroke-width="1.6" />
        <path d="M 725 174 L 605 174 L 605 186" fill="none" stroke="#8D4AA2" stroke-width="1.6" />
        <path d="M 725 174 L 840 174 L 840 186" fill="none" stroke="#8D4AA2" stroke-width="1.6" />

        <!-- 4 Branch Summary Nodes -->
        <rect x="20" y="186" width="210" height="36" rx="8" fill="#F4ECF7" stroke="#B98CCA" />
        <text x="125" y="208" text-anchor="middle" fill="#431853" font-size="11.5" font-weight="700" font-family="Sarabun, sans-serif">หน้าแรก · Dashboard บูรณาการ</text>

        <rect x="250" y="186" width="230" height="36" rx="8" fill="#EEF2FF" stroke="#A5B4FC" />
        <text x="365" y="208" text-anchor="middle" fill="#312E81" font-size="11.5" font-weight="700" font-family="Sarabun, sans-serif">PROFILE (ประวัติ · ตารางสอน · ภาระงาน)</text>

        <rect x="500" y="186" width="210" height="36" rx="8" fill="#F4ECF7" stroke="#B98CCA" />
        <text x="605" y="208" text-anchor="middle" fill="#431853" font-size="11.5" font-weight="700" font-family="Sarabun, sans-serif">3 หมวดสาระ KM (${topicCount} หัวข้อ)</text>

        <rect x="730" y="186" width="210" height="36" rx="8" fill="#FEF3C7" stroke="#F59E0B" />
        <text x="835" y="208" text-anchor="middle" fill="#78350F" font-size="11.5" font-weight="700" font-family="Sarabun, sans-serif">Drive เอกสาร (1) &amp; ภาพกิจกรรม (2)</text>
      </svg>
    </div>

    <!-- Interactive Sitemap Cards -->
    <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      ${branchCardsHtml}
    </div>
    </div>
  </section>`;
}

export function buildEntryInternalEmbedUrl(entry, appBaseUrl = '', embed = true) {
  const cleanBase = String(appBaseUrl || '').trim().replace(/\/+$/, '');
  const baseUrl = cleanBase ? `${cleanBase}/` : '';
  const opts = entry?.exportOptions || {};
  if (opts.initialTopicId) {
    return buildAppUrl({
      baseUrl,
      topic: opts.initialTopicId,
      embed,
    });
  }
  const section = opts.initialSection || 'home';
  if (section === 'home') {
    const baseQuery = embed ? '?page=home&embed=1' : '?page=home';
    return baseUrl ? `${baseUrl}${baseQuery}` : baseQuery;
  }
  return buildAppUrl({
    baseUrl,
    page: section,
    tab: opts.initialDriveTab || '',
    embed,
  });
}

export function buildEntryFullPageLink(entry, options = {}) {
  const mode =
    options.mode === 'google-sites' || options.mode === 'html-files'
      ? options.mode
      : 'in-app';
  const cleanSitesBase = String(options.googleSitesBaseUrl || '').trim().replace(/\/+$/, '');
  const safeSitesBase = cleanSitesBase ? safeUrl(cleanSitesBase, '') : '';
  const cleanHtmlBase = String(options.htmlFilesBaseUrl || '').trim().replace(/\/+$/, '');
  const safeHtmlBase = cleanHtmlBase ? safeUrl(cleanHtmlBase, '') : '';
  const fileName = entry?.fullPageFileName || toFullPageFileName(entry?.suggestedFileName);

  if (mode === 'google-sites') {
    if (safeSitesBase) {
      return `${safeSitesBase}/${encodeURIComponent(entry?.suggestedSlug || 'home')}`;
    }
    return `/${encodeURIComponent(entry?.suggestedSlug || 'home')}`;
  }

  if (safeHtmlBase) {
    return `${safeHtmlBase}/${encodeURIComponent(fileName)}`;
  }
  return fileName;
}

export function buildFullPageLinksMap(catalog, options = {}) {
  const mode =
    options.mode === 'google-sites' || options.mode === 'html-files'
      ? options.mode
      : 'in-app';
  const sections = {};
  const topics = {};
  const entries = Array.isArray(catalog?.entries) ? catalog.entries : [];

  for (const entry of entries) {
    const link = buildEntryFullPageLink(entry, options);
    const opts = entry.exportOptions || {};
    if (opts.initialTopicId) {
      topics[opts.initialTopicId] = link;
    } else if (opts.initialSection) {
      if (!sections[opts.initialSection]) {
        sections[opts.initialSection] = link;
      }
    }
  }

  return { mode, sections, topics };
}

function resolveMenuLinkHref(entry, options) {
  const {
    googleSitesBaseUrl = '',
    internalAppBaseUrl = '',
    linkMode = 'auto',
    embedInLinks = true,
    customLinks = {},
  } = options || {};

  const override = String(customLinks?.[entry.key] || '').trim();
  if (override) {
    return safeUrl(override, '#');
  }

  const cleanSitesBase = String(googleSitesBaseUrl || '').trim().replace(/\/+$/, '');
  const cleanAppBase = String(internalAppBaseUrl || '').trim().replace(/\/+$/, '');
  const useInternal =
    linkMode === 'internal' ||
    (linkMode === 'auto' && !cleanSitesBase && Boolean(cleanAppBase));

  if (useInternal) {
    return buildEntryInternalEmbedUrl(entry, cleanAppBase, embedInLinks);
  }

  if (cleanSitesBase) {
    const safeBase = safeUrl(cleanSitesBase, '');
    if (safeBase) {
      return `${safeBase}/${encodeURIComponent(entry.suggestedSlug)}`;
    }
  }
  return `#${entry.suggestedSlug}`;
}

export function generatePureHtmlMenuWidget(state, options = {}) {
  const layout = options.layout === 'vertical' ? 'vertical' : 'horizontal';
  const googleSitesBaseUrl = String(options.googleSitesBaseUrl ?? '').trim();
  const internalAppBaseUrl = String(options.internalAppBaseUrl ?? '').trim();
  const linkMode =
    options.linkMode === 'internal' || options.linkMode === 'google-sites'
      ? options.linkMode
      : 'auto';
  const embedInLinks = options.embedInLinks !== false;
  const customLinks = options.customLinks && typeof options.customLinks === 'object' ? options.customLinks : {};
  const activeKey = String(options.activeKey ?? '').trim();
  const catalog = buildGoogleSitesStructureCatalog(state);

  const resolvedModeIsInternal =
    linkMode === 'internal' ||
    (linkMode === 'auto' && !googleSitesBaseUrl && Boolean(internalAppBaseUrl));

  const menuData = catalog.groups.map((grp) => ({
    id: grp.id,
    title: grp.title,
    badge: grp.badge,
    items: grp.items.map((item) => ({
      key: item.key,
      title: item.title,
      pageName: item.googleSitesPageName,
      slug: item.suggestedSlug,
      href: resolveMenuLinkHref(item, {
        googleSitesBaseUrl,
        internalAppBaseUrl,
        linkMode,
        embedInLinks,
        customLinks,
      }),
      active: activeKey === item.key,
    })),
  }));

  const fullName = state?.profile?.fullName || 'นางสาวพัชรา ทาเอื้อ';
  const schoolName = state?.profile?.schoolName || 'โรงเรียนนครสวรรค์';
  const hasExternalBase =
    resolvedModeIsInternal ||
    Boolean(googleSitesBaseUrl) ||
    Object.values(customLinks).some((v) => String(v || '').trim().startsWith('http'));

  const menuJson = safeJsonForHtmlScript({
    layout,
    teacherName: fullName,
    schoolName,
    linkMode: resolvedModeIsInternal ? 'internal' : 'google-sites',
    hasExternalBase,
    groups: menuData,
  });

  return `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>เมนูนำทาง KM · ${escapeHtml(fullName)} · ${escapeHtml(schoolName)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Prompt:wght@500;600;700&family=Sarabun:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: transparent;
      font-family: 'Sarabun', -apple-system, BlinkMacSystemFont, sans-serif;
      color: #1F2937;
    }
    .km-menu-shell {
      width: 100%;
      background: #ffffff;
      border: 1.5px solid #B98CCA;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 18px -2px rgba(116, 43, 144, 0.1);
    }
    .km-menu-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 13px 18px;
      background: linear-gradient(95deg, #431853 0%, #672482 52%, #814297 100%);
      color: #ffffff;
    }
    .km-menu-brand {
      font-family: 'Prompt', 'Sarabun', sans-serif;
      font-size: 16px;
      font-weight: 700;
      margin: 0;
      line-height: 1.3;
    }
    .km-menu-sub {
      font-size: 11px;
      color: #FDE68A;
      margin-top: 2px;
    }
    .km-nav-horizontal {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      padding: 12px 16px;
      background: #FAF6FB;
    }
    .km-group-pill {
      position: relative;
    }
    .km-group-btn {
      appearance: none;
      border: 1px solid #D5B9E1;
      background: #ffffff;
      color: #431853;
      border-radius: 10px;
      padding: 7px 12px;
      font-family: 'Prompt', 'Sarabun', sans-serif;
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.15s ease;
    }
    .km-group-btn:hover, .km-group-btn[aria-expanded="true"] {
      background: #742B90;
      border-color: #742B90;
      color: #ffffff;
    }
    .km-dropdown-panel {
      margin-top: 8px;
      padding: 10px;
      border-radius: 12px;
      border: 1px solid #D5B9E1;
      background: #ffffff;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
      gap: 8px;
    }
    .km-menu-vertical {
      padding: 12px;
      background: #FAF6FB;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .km-vgroup {
      border: 1px solid #D5B9E1;
      border-radius: 12px;
      background: #ffffff;
      overflow: hidden;
    }
    .km-vgroup-title {
      width: 100%;
      appearance: none;
      border: 0;
      border-bottom: 1px solid #E7D8EF;
      background: #FAF6FB;
      color: #431853;
      padding: 9px 12px;
      font-family: 'Prompt', 'Sarabun', sans-serif;
      font-size: 12.5px;
      font-weight: 700;
      text-align: left;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .km-vgroup-list {
      list-style: none;
      margin: 0;
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .km-link {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      text-decoration: none;
      border: 1px solid #E7D8EF;
      border-radius: 8px;
      padding: 7px 10px;
      font-size: 12.5px;
      font-weight: 600;
      color: #2A0F35;
      background: #FAF6FB;
      transition: all 0.15s ease;
    }
    .km-link:hover, .km-link.is-active {
      background: #742B90;
      border-color: #742B90;
      color: #ffffff;
    }
    .km-link-slug {
      font-size: 10.5px;
      opacity: 0.75;
      font-family: monospace;
    }
    .km-status-bar {
      padding: 8px 16px;
      border-top: 1px solid #E7D8EF;
      background: #ffffff;
      font-size: 11.5px;
      color: #52525B;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .km-hidden { display: none !important; }
  </style>
</head>
<body>
  <nav id="km-menu-widget" class="km-menu-shell" aria-label="เมนูนำทาง Google Sites"></nav>
  <script id="km-menu-seed" type="application/json">${menuJson}</script>
  <script>
    (function () {
      'use strict';
      var data = { layout: 'horizontal', groups: [] };
      try {
        data = JSON.parse(document.getElementById('km-menu-seed').textContent || '{}');
      } catch (e) {}

      var host = document.getElementById('km-menu-widget');
      var activeGroupId = (data.groups && data.groups[0] && data.groups[0].id) || '';
      var activeItemKey = '';
      var collapsedMap = {};

      function esc(s) {
        return String(s == null ? '' : s)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      function notifyHeight() {
        try {
          if (window.parent && window.parent !== window) {
            window.parent.postMessage({ type: 'nssc-km-resize', height: host.scrollHeight || document.body.scrollHeight }, '*');
          }
        } catch (e) {}
      }

      function render() {
        var groups = Array.isArray(data.groups) ? data.groups : [];
        var headHtml = '<div class="km-menu-head">' +
          '<div>' +
            '<h1 class="km-menu-brand">ระบบจัดการความรู้ (KM) · ' + esc(data.teacherName || '') + '</h1>' +
            '<div class="km-menu-sub">' + esc(data.schoolName || '') + ' · เมนูนำทางแยกหน้าสำหรับ Google Sites</div>' +
          '</div>' +
        '</div>';

        var bodyHtml = '';
        if (data.layout === 'vertical') {
          bodyHtml = '<div class="km-menu-vertical">' + groups.map(function (grp) {
            var isClosed = Boolean(collapsedMap[grp.id]);
            var itemsHtml = grp.items.map(function (item) {
              var isHttp = /^https?:\\/\\//i.test(item.href || '');
              var isAct = item.active || activeItemKey === item.key;
              return '<li><a href="' + esc(item.href) + '"' + (isHttp ? ' target="_top" rel="noopener noreferrer"' : '') +
                ' data-menu-key="' + esc(item.key) + '" data-page-name="' + esc(item.pageName) + '" class="km-link' + (isAct ? ' is-active' : '') + '">' +
                '<span>' + esc(item.title) + '</span>' +
                '<span class="km-link-slug">' + (isHttp ? '↗' : '/' + esc(item.slug)) + '</span>' +
              '</a></li>';
            }).join('');
            return '<div class="km-vgroup">' +
              '<button type="button" data-toggle-vgrp="' + esc(grp.id) + '" class="km-vgroup-title" aria-expanded="' + (!isClosed) + '">' +
                '<span>' + esc(grp.title) + '</span>' +
                '<span>' + grp.items.length + '</span>' +
              '</button>' +
              '<ul class="km-vgroup-list' + (isClosed ? ' km-hidden' : '') + '">' + itemsHtml + '</ul>' +
            '</div>';
          }).join('') + '</div>';
        } else {
          var currentGrp = groups.find(function (g) { return g.id === activeGroupId; }) || groups[0];
          var tabsHtml = groups.map(function (grp) {
            var expanded = currentGrp && currentGrp.id === grp.id;
            return '<div class="km-group-pill">' +
              '<button type="button" data-select-hgrp="' + esc(grp.id) + '" aria-expanded="' + expanded + '" class="km-group-btn">' +
                '<span>' + esc(grp.title) + '</span>' +
                '<span>(' + grp.items.length + ')</span>' +
              '</button>' +
            '</div>';
          }).join('');

          var panelItemsHtml = currentGrp ? currentGrp.items.map(function (item) {
            var isHttp = /^https?:\\/\\//i.test(item.href || '');
            var isAct = item.active || activeItemKey === item.key;
            return '<a href="' + esc(item.href) + '"' + (isHttp ? ' target="_top" rel="noopener noreferrer"' : '') +
              ' data-menu-key="' + esc(item.key) + '" data-page-name="' + esc(item.pageName) + '" class="km-link' + (isAct ? ' is-active' : '') + '">' +
              '<span>' + esc(item.title) + '</span>' +
              '<span class="km-link-slug">' + (isHttp ? '↗' : '/' + esc(item.slug)) + '</span>' +
            '</a>';
          }).join('') : '';

          bodyHtml = '<div class="km-nav-horizontal">' +
            tabsHtml +
            '<div class="km-dropdown-panel" style="width:100%">' + panelItemsHtml + '</div>' +
          '</div>';
        }

        var selectedItem = null;
        groups.forEach(function (g) {
          g.items.forEach(function (it) {
            if (it.key === activeItemKey) selectedItem = it;
          });
        });

        var statusHtml = '<div class="km-status-bar">' +
          '<span>' + (selectedItem
            ? 'หน้าที่เลือก: <strong>' + esc(selectedItem.pageName) + '</strong> (' + esc(selectedItem.href) + ')'
            : 'คลิกเลือกหมวดหมู่และหน้าเนื้อหาที่ต้องการเปิดใน Google Sites') + '</span>' +
          '<span>' + (data.linkMode === 'internal'
            ? 'เชื่อมลิงก์ระบบภายใน (?page / ?topic) พร้อมใช้งาน'
            : (data.hasExternalBase
              ? 'โหมดลิงก์ Google Sites พร้อมใช้งาน'
              : 'แสดงโครงสร้างเมนูพร้อมสลักหน้า (ระบุ URL ก่อนส่งออกเพื่อเปิดข้ามหน้า)')) + '</span>' +
        '</div>';

        host.innerHTML = headHtml + bodyHtml + statusHtml;
        notifyHeight();
      }

      host.addEventListener('click', function (e) {
        var t = e.target;
        if (!t || !t.closest) return;
        var hBtn = t.closest('[data-select-hgrp]');
        if (hBtn) {
          activeGroupId = hBtn.getAttribute('data-select-hgrp') || activeGroupId;
          render();
          return;
        }
        var vBtn = t.closest('[data-toggle-vgrp]');
        if (vBtn) {
          var gid = vBtn.getAttribute('data-toggle-vgrp');
          if (gid) collapsedMap[gid] = !collapsedMap[gid];
          render();
          return;
        }
        var link = t.closest('[data-menu-key]');
        if (link) {
          var href = link.getAttribute('href') || '';
          activeItemKey = link.getAttribute('data-menu-key') || '';
          if (!/^https?:\\/\\//i.test(href)) {
            e.preventDefault();
            render();
          }
        }
      });

      if (typeof ResizeObserver === 'function') {
        new ResizeObserver(notifyHeight).observe(host);
      }
      render();
    })();
  </script>
</body>
</html>`;
}
