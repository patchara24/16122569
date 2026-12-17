import { SCHOOL_LOGO_URL } from '../data/seedData.js';
import { ACTIVITY_ROOT_FOLDER_ID, getDriveFolderUrl } from '../utils/driveAlbums.js';
import {
  computeDashboardSummary,
  DASHBOARD_MODULE_SPECS,
  filterEvidenceBankRows,
  flattenEvidenceBankRows,
  getHighlightedTopicIds,
  INTEGRATED_FRAMEWORK_PILLARS,
  OUTCOME_PILLARS,
  PDCA_STAGES,
  QUICK_EVIDENCE_LINKS,
} from '../utils/dashboardMetrics.js';
import { escapeHtml, safeUrl } from './dom.js';
import { getTopicEmoji, iconSvg } from './icons.js';

let activeSubView = 'overview';
let activePdcaStage = 'all';
let activeFramework = 'all';
let activePortfolioStatus = 'all';
let evidenceSearchQuery = '';
let evidenceFileType = 'all';

export function getDashboardHighlightedTopicIds() {
  if (activeSubView !== 'overview') {
    return null;
  }
  return getHighlightedTopicIds(DASHBOARD_MODULE_SPECS, activePdcaStage, activeFramework);
}

function renderDonutSvg(percent) {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = 36;
  const circumference = 2 * Math.PI * r;
  const dash = (clamped / 100) * circumference;

  return `<svg viewBox="0 0 92 92" class="h-24 w-24 shrink-0 -rotate-90" role="img" aria-label="ความก้าวหน้า 12 หมวดงาน ${clamped}%">
    <circle cx="46" cy="46" r="${r}" fill="none" stroke="#E7D8EF" stroke-width="11" />
    <circle cx="46" cy="46" r="${r}" fill="none" stroke="#16A34A" stroke-width="11" stroke-linecap="round" stroke-dasharray="${dash.toFixed(2)} ${circumference.toFixed(2)}" />
  </svg>`;
}

function renderEvidenceBankTable(state) {
  const allRows = flattenEvidenceBankRows(state.topics);
  const filtered = filterEvidenceBankRows(allRows, evidenceSearchQuery, evidenceFileType);

  const countLabel = `<span id="dash-ev-count-label" class="text-xs font-semibold text-zinc-600 tabular-nums">แสดง ${filtered.length} / ${allRows.length} รายการ</span>`;

  if (filtered.length === 0) {
    return `${countLabel}
    <div class="mt-3 rounded-xl border border-[#E7D8EF] bg-[#FAF6FB] py-12 text-center text-sm text-zinc-500">
      ไม่พบรายการหลักฐานที่ตรงกับคำค้นหา
    </div>`;
  }

  return `<div class="mb-2 flex items-center justify-end">${countLabel}</div>
  <div class="km-table-wrap">
    <table class="km-table min-w-[680px]">
      <caption class="sr-only">คลังหลักฐานและเอกสารอ้างอิงทั้ง 12 หมวดงานครู</caption>
      <thead>
        <tr>
          <th scope="col" class="w-12">ที่</th>
          <th scope="col">รายการหลักฐาน</th>
          <th scope="col">หมวดแฟ้มงาน</th>
          <th scope="col">ประเภท</th>
          <th scope="col">วันที่บันทึก</th>
          <th scope="col">สถานะ</th>
          <th scope="col" class="text-right">เชื่อมโยง</th>
        </tr>
      </thead>
      <tbody>
        ${filtered
          .map(({ topic, ev }, idx) => {
            const href = safeUrl(ev.linkUrl);
            const statusTone =
              ev.status === 'ครบถ้วน'
                ? 'text-emerald-700'
                : ev.status === 'กำลังดำเนินการ'
                  ? 'text-amber-700'
                  : 'text-zinc-600';
            return `<tr class="hover:bg-[#FAF6FB]">
              <td class="font-mono text-zinc-500 tabular-nums">${idx + 1}</td>
              <td>
                <div class="font-bold text-[#2A0F35]">${escapeHtml(ev.title)}</div>
                ${ev.note ? `<div class="text-[11px] text-zinc-500">${escapeHtml(ev.note)}</div>` : ''}
              </td>
              <td>
                <button
                  type="button"
                  data-open-topic="${escapeHtml(topic.id)}"
                  class="text-left font-semibold text-[#742B90] hover:underline"
                >${escapeHtml(topic.menuTitle)}</button>
              </td>
              <td class="whitespace-nowrap">${escapeHtml(ev.fileType)}</td>
              <td class="font-mono whitespace-nowrap tabular-nums">${escapeHtml(ev.recordedDate)}</td>
              <td class="whitespace-nowrap font-semibold ${statusTone}">${escapeHtml(ev.status)}</td>
              <td class="text-right whitespace-nowrap">
                ${
                  href
                    ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 font-semibold text-[#742B90] hover:underline">
                        <span>เปิด</span>
                        ${iconSvg('external-link', 'h-3 w-3')}
                      </a>`
                    : '—'
                }
              </td>
            </tr>`;
          })
          .join('')}
      </tbody>
    </table>
  </div>`;
}

function renderPortfolioSubView(state, summary) {
  const topics = state.topics ?? [];
  const filtered = topics.filter(
    (t) => activePortfolioStatus === 'all' || t.status === activePortfolioStatus
  );
  const statuses = ['all', 'ครบถ้วน', 'กำลังดำเนินการ', 'รอตรวจสอบ'];

  return `<section class="km-card">
    <div class="km-card-head-soft">
      <div>
        <div class="km-hero-eyebrow text-[#742B90]">TEACHER E-PORTFOLIO · แฟ้มงานครู 12 หมวด</div>
        <h2 class="km-h2 mt-0.5">แฟ้มงานทั้งหมด (${filtered.length} / ${summary.totalModules} หมวด)</h2>
      </div>
      <div class="flex flex-wrap items-center gap-1.5">
        ${statuses
          .map((st) => {
            const active = activePortfolioStatus === st;
            return `<button type="button" data-dash-portfolio-status="${escapeHtml(st)}" class="${
              active ? 'km-btn-primary' : 'km-btn-secondary'
            }">${escapeHtml(st === 'all' ? 'ทั้งหมด' : st)}</button>`;
          })
          .join('')}
        <button type="button" data-dash-subview="overview" class="km-btn-secondary">
          ${iconSvg('arrow-left', 'h-3.5 w-3.5')}
          <span>กลับโครงสร้าง 3 คอลัมน์</span>
        </button>
      </div>
    </div>
    <div class="km-card-body">
      ${
        filtered.length === 0
          ? `<div class="py-12 text-center text-sm text-zinc-500">ไม่พบหมวดงานในสถานะที่เลือก</div>`
          : `<div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              ${filtered
                .map((topic) => {
                  const emoji = getTopicEmoji(topic.id, topic.menuTitle);
                  const statusBadge =
                    topic.status === 'ครบถ้วน'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : topic.status === 'กำลังดำเนินการ'
                        ? 'border-amber-200 bg-amber-50 text-amber-700'
                        : 'border-zinc-200 bg-zinc-100 text-zinc-700';
                  return `<button
                    type="button"
                    data-open-topic="${escapeHtml(topic.id)}"
                    class="flex flex-col justify-between rounded-xl border border-[#D5B9E1] bg-[#FAF6FB]/65 p-4 text-left transition hover:border-[#742B90] hover:bg-white hover:shadow-xs"
                  >
                    <span class="block w-full">
                      <span class="flex items-center justify-between gap-2">
                        <span class="text-xl leading-none" aria-hidden="true">${escapeHtml(emoji || '📄')}</span>
                        <span class="rounded-md border px-2 py-0.5 text-[11px] font-bold ${statusBadge}">${escapeHtml(topic.status)}</span>
                      </span>
                      <span class="mt-2.5 block text-sm font-bold text-[#2A0F35]">${escapeHtml(topic.menuTitle)}</span>
                      <span class="mt-1 block line-clamp-2 text-xs text-zinc-600">${escapeHtml(topic.description)}</span>
                    </span>
                    <span class="mt-3 flex w-full items-center justify-between border-t border-[#E7D8EF] pt-2.5 text-[11px] font-semibold text-[#742B90]">
                      <span class="truncate tabular-nums">${(topic.evidenceRows ?? []).length} หลักฐาน · ${escapeHtml(topic.indicatorCode || topic.domainTitle)}</span>
                      <span class="shrink-0">เปิดดู →</span>
                    </span>
                  </button>`;
                })
                .join('')}
            </div>`
      }
    </div>
  </section>`;
}

function renderEvidenceSubView(state) {
  const allRows = flattenEvidenceBankRows(state.topics);
  const fileTypes = ['all'];
  for (const row of allRows) {
    if (row.ev.fileType && !fileTypes.includes(row.ev.fileType)) {
      fileTypes.push(row.ev.fileType);
    }
  }

  return `<section class="km-card">
    <div class="km-card-head-soft sm:items-end">
      <div>
        <div class="km-hero-eyebrow text-[#742B90]">EVIDENCE BANK · หลักฐานเชิงประจักษ์</div>
        <h2 class="km-h2 mt-0.5">คลังหลักฐานและเอกสารอ้างอิง (${allRows.length} รายการ)</h2>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <input
          id="dash-ev-search-input"
          type="search"
          aria-label="ค้นหาชื่อเอกสาร หรือหมวดแฟ้มงาน"
          value="${escapeHtml(evidenceSearchQuery)}"
          placeholder="ค้นหาชื่อเอกสาร หรือหมวด..."
          class="km-input mt-0 w-auto py-1.5 text-xs"
        />
        <select
          id="dash-ev-type-select"
          aria-label="กรองตามประเภทไฟล์"
          class="km-input mt-0 w-auto py-1.5 text-xs"
        >
          ${fileTypes
            .map(
              (ft) => `<option value="${escapeHtml(ft)}" ${
                evidenceFileType === ft ? 'selected' : ''
              }>${escapeHtml(ft === 'all' ? 'ทุกประเภทไฟล์' : ft)}</option>`
            )
            .join('')}
        </select>
        <button type="button" data-dash-subview="overview" class="km-btn-secondary">
          ${iconSvg('arrow-left', 'h-3.5 w-3.5')}
          <span>กลับโครงสร้าง 3 คอลัมน์</span>
        </button>
      </div>
    </div>
    <div id="dash-ev-results-host" class="km-card-body">
      ${renderEvidenceBankTable(state)}
    </div>
  </section>`;
}

function renderIntegratedThreeColumnView(state, summary) {
  const profile = state.profile;
  const avatarSrc = safeUrl(profile.avatarUrl);
  const posLine = profile.academicStanding
    ? `ตำแหน่ง ${profile.position} (${profile.academicStanding})`
    : `ตำแหน่ง ${profile.position}`;

  const activeFrameworkObj =
    INTEGRATED_FRAMEWORK_PILLARS.find((f) => f.id === activeFramework) || null;

  // Integrated Framework Column (expanded to fit page after removing left 12-module column)
  const centerColumnHtml = `<section class="km-card flex flex-col xl:col-span-8">
    <div class="km-card-head justify-center">
      <h2 class="km-h2-white text-center">กรอบการพัฒนางานครูแบบบูรณาการ (Integrated Framework)</h2>
    </div>

    <div class="km-card-body space-y-4 p-3.5">
      <!-- 1. Five Integrated Framework Pillars (ADDIE + IPOO + CIPP + PLC + KPI/PA) -->
      <div>
        <div class="mb-2 flex items-center justify-between gap-2 text-[11px]">
          <span class="font-bold text-[#431853]">5 เสาหลักกรอบการพัฒนา (คลิกเพื่อไฮไลต์หมวดงานที่เกี่ยวข้อง)</span>
          ${
            activeFramework !== 'all'
              ? `<button type="button" data-dash-framework="all" class="font-bold text-[#742B90] hover:underline">แสดงทั้งหมด</button>`
              : ''
          }
        </div>
        <div class="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
          ${INTEGRATED_FRAMEWORK_PILLARS.map((pillar) => {
            const isActive = activeFramework === pillar.id;
            return `<button
              type="button"
              data-dash-framework="${escapeHtml(pillar.id)}"
              aria-pressed="${isActive}"
              class="flex flex-col overflow-hidden rounded-xl border text-center transition ${
                isActive
                  ? 'border-[#742B90] ring-2 ring-[#742B90]/35 shadow-sm'
                  : pillar.cardClass
              }"
            >
              <span class="block w-full bg-gradient-to-r ${escapeHtml(pillar.headerBgClass)} px-1.5 py-1.5 font-display text-xs font-bold tracking-tight text-white">${escapeHtml(pillar.code)}</span>
              <span class="flex flex-1 items-center justify-center px-1.5 py-2 text-[10.5px] font-semibold leading-snug text-[#2A0F35]">${escapeHtml(pillar.titleTh)}</span>
            </button>`;
          }).join('')}
        </div>
        ${
          activeFrameworkObj
            ? `<div class="mt-2 rounded-lg border border-[#D5B9E1] bg-[#FAF6FB] px-3 py-1.5 text-[11px] text-[#431853]">
                <strong class="text-[#742B90]">${escapeHtml(activeFrameworkObj.code)}:</strong>
                <span>${escapeHtml(activeFrameworkObj.detail)}</span>
              </div>`
            : ''
        }
      </div>

      <!-- 2. Interactive 4-Stage PDCA Cycle -->
      <div class="rounded-2xl border border-[#E7D8EF] bg-[#FAF6FB]/75 p-3">
        <div class="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-bold text-[#742B90]">วงจรพัฒนาคุณภาพ PDCA (คลิกขั้นเพื่อกรองหมวดงาน)</span>
          ${
            activePdcaStage !== 'all'
              ? `<button type="button" data-dash-pdca="all" class="rounded-md border border-[#D5B9E1] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#742B90] hover:bg-[#F4ECF7]">แสดงครบ 4 ขั้น</button>`
              : `<span class="text-[11px] text-zinc-500">Plan → Do → Check → Act</span>`
          }
        </div>

        <!-- Central Core Objective Banner -->
        <div class="mb-3 flex items-center justify-center gap-3 rounded-xl border border-[#B98CCA] bg-gradient-to-r from-[#531D69] via-[#742B90] to-[#814297] px-3.5 py-2.5 text-white shadow-xs">
          ${
            avatarSrc
              ? `<img src="${escapeHtml(avatarSrc)}" alt="${escapeHtml(profile.fullName)}" referrerpolicy="no-referrer" class="h-10 w-10 shrink-0 rounded-full border-2 border-[#FDE68A] object-cover object-top bg-white" />`
              : `<span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#FDE68A] bg-white/15 text-[#FDE68A]">${iconSvg('user', 'h-5 w-5')}</span>`
          }
          <div class="min-w-0 text-left">
            <div class="text-[10px] font-bold uppercase tracking-wider text-[#FDE68A]">แกนกลางการพัฒนางาน</div>
            <div class="font-display text-xs font-bold leading-snug sm:text-sm">การจัดการเรียนรู้สู่การพัฒนาผู้เรียนอย่างมีคุณภาพ</div>
          </div>
        </div>

        <!-- 2x2 PDCA Interactive Quadrants -->
        <div class="grid gap-2.5 sm:grid-cols-2">
          ${PDCA_STAGES.map((stage) => {
            const isAct = activePdcaStage === stage.code;
            return `<button
              type="button"
              data-dash-pdca="${escapeHtml(stage.code)}"
              aria-pressed="${isAct}"
              class="flex flex-col rounded-xl border p-3 text-left transition ${stage.cardTone} ${
                isAct ? 'ring-2 ring-[#742B90] shadow-sm' : ''
              }"
            >
              <span class="flex w-full items-center justify-between gap-2 border-b border-black/10 pb-2">
                <span class="flex items-center gap-2">
                  <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-display text-xs font-bold ${stage.badgeTone}">${escapeHtml(stage.code)}</span>
                  <span class="block">
                    <span class="block font-display text-xs font-bold text-[#2A0F35]">${escapeHtml(stage.nameEn)} · ${escapeHtml(stage.titleTh)}</span>
                    <span class="block text-[10px] text-zinc-600">${escapeHtml(stage.subtitleTh)}</span>
                  </span>
                </span>
                <span class="font-mono text-[10px] font-bold text-[#742B90] tabular-nums">${summary.modules.filter((m) => m.pdca.includes(stage.code)).length} หมวด</span>
              </span>
              <span class="mt-2 block space-y-1">
                ${stage.bullets
                  .map(
                    (b) => `<span class="flex items-start gap-1.5 text-[11px] leading-snug text-zinc-700">
                      <span class="mt-1.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full" style="background-color: ${escapeHtml(stage.accentHex)}"></span>
                      <span>${escapeHtml(b)}</span>
                    </span>`
                  )
                  .join('')}
              </span>
            </button>`;
          }).join('')}
        </div>
      </div>

      <!-- 3. Bottom Outcomes (ผลลัพธ์ที่เกิดขึ้น: ครู + นักเรียน) -->
      <div class="rounded-2xl border border-[#D5B9E1] bg-white p-3">
        <div class="mb-2.5 flex items-center justify-center">
          <span class="rounded-full bg-[#742B90] px-4 py-1 font-display text-xs font-bold text-white shadow-2xs">ผลลัพธ์ที่เกิดขึ้น</span>
        </div>
        <div class="grid gap-3 sm:grid-cols-2">
          <div class="rounded-xl border border-sky-200 bg-sky-50/70 p-3">
            <h3 class="km-h3 flex items-center gap-1.5 text-xs text-sky-950">
              ${iconSvg('teacher-prof-dev', 'h-4 w-4 text-sky-700')}
              <span>${escapeHtml(OUTCOME_PILLARS.teacher.title)}</span>
            </h3>
            <ul class="mt-2 space-y-1 text-[11px] text-zinc-700">
              ${OUTCOME_PILLARS.teacher.bullets
                .map(
                  (item) => `<li class="flex items-start gap-1.5">
                    <span class="mt-0.5 shrink-0 text-sky-600">${iconSvg('check', 'h-3 w-3')}</span>
                    <span>${escapeHtml(item)}</span>
                  </li>`
                )
                .join('')}
            </ul>
          </div>

          <div class="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
            <h3 class="km-h3 flex items-center gap-1.5 text-xs text-emerald-950">
              ${iconSvg('student-works', 'h-4 w-4 text-emerald-700')}
              <span>${escapeHtml(OUTCOME_PILLARS.student.title)}</span>
            </h3>
            <ul class="mt-2 space-y-1 text-[11px] text-zinc-700">
              ${OUTCOME_PILLARS.student.bullets
                .map(
                  (item) => `<li class="flex items-start gap-1.5">
                    <span class="mt-0.5 shrink-0 text-emerald-600">${iconSvg('check', 'h-3 w-3')}</span>
                    <span>${escapeHtml(item)}</span>
                  </li>`
                )
                .join('')}
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>`;

  // Right Column: Dashboard ภาพรวมผลงานครู
  const rightColumnHtml = `<aside class="flex flex-col gap-3.5 xl:col-span-4">
    <!-- Card 1: Teacher Summary -->
    <section class="km-card">
      <div class="km-card-head justify-between">
        <h2 class="km-h2-white flex items-center gap-1.5">
          ${iconSvg('layout-dashboard', 'h-4 w-4 text-[#FDE68A]')}
          <span>Dashboard ภาพรวมผลงานครู</span>
        </h2>
        <button type="button" data-nav="profile-personal" class="km-btn-hero-ghost px-2 py-1 text-[11px]">ประวัติครู</button>
      </div>
      <div class="km-card-body flex items-center gap-3 p-3.5">
        ${
          avatarSrc
            ? `<img src="${escapeHtml(avatarSrc)}" alt="${escapeHtml(profile.fullName)}" referrerpolicy="no-referrer" class="h-14 w-14 shrink-0 rounded-full border-2 border-[#B98CCA] object-cover object-top bg-[#FAF6FB]" />`
            : `<div class="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[#B98CCA] bg-[#FAF6FB] text-[#742B90]">${iconSvg('user', 'h-6 w-6')}</div>`
        }
        <div class="min-w-0 flex-1">
          <div class="font-display text-sm font-bold text-[#2A0F35] truncate">${escapeHtml(profile.fullName)}</div>
          <div class="text-[11px] font-medium text-zinc-700 truncate">${escapeHtml(posLine)} · ${escapeHtml(profile.subjectGroup)}</div>
          <div class="mt-1 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#742B90]">
            ${iconSvg('calendar', 'h-3.5 w-3.5')}
            <span>ภาคเรียนที่ 2 ปีการศึกษา 2569</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Card 2: ความก้าวหน้า 12 หมวดงาน -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h3 class="km-h3 text-xs">ความก้าวหน้า 12 หมวดงาน</h3>
        <button type="button" data-dash-subview="portfolio" class="text-[11px] font-bold text-[#742B90] hover:underline">ดูรายหมวด →</button>
      </div>
      <div class="km-card-body flex items-center gap-4 p-3.5">
        <div class="relative flex items-center justify-center">
          ${renderDonutSvg(summary.overallProgressPercent)}
          <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span class="font-display text-lg font-bold leading-none text-[#16A34A] tabular-nums">${summary.overallProgressPercent}%</span>
            <span class="mt-0.5 text-[9.5px] font-semibold text-zinc-500">หลักฐาน</span>
          </div>
        </div>
        <div class="min-w-0 flex-1 space-y-1 text-xs tabular-nums">
          <div class="font-display text-sm font-bold text-[#2A0F35]">
            เสร็จสมบูรณ์ ${summary.completedModules} / ${summary.totalModules} หมวด
          </div>
          <div class="flex items-center justify-between text-[11px] text-zinc-600">
            <span>กำลังดำเนินการ</span>
            <span class="font-bold text-amber-700">${summary.inProgressModules} หมวด</span>
          </div>
          <div class="flex items-center justify-between text-[11px] text-zinc-600">
            <span>หลักฐานครบถ้วน</span>
            <span class="font-bold text-[#742B90]">${summary.completedEvidence} / ${summary.totalEvidence} รายการ</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Card 3: ระดับผลการดำเนินงาน (ภาพรวม 5 ด้าน) -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h3 class="km-h3 text-xs">ระดับผลการดำเนินงาน (ภาพรวม)</h3>
        <span class="font-mono text-[10.5px] font-semibold text-[#742B90]">คำนวณจากหลักฐานจริง</span>
      </div>
      <div class="km-card-body p-3.5">
        <div class="grid grid-cols-5 items-end gap-2 pt-2">
          ${summary.performanceBars
            .map((bar) => {
              const barH = Math.max(20, Math.round((bar.percent / 100) * 76));
              return `<button
                type="button"
                data-open-topic="${escapeHtml(bar.targetTopicId)}"
                class="group flex flex-col items-center text-center"
              >
                <span class="mb-1 font-mono text-[11px] font-bold text-[#2A0F35] tabular-nums">${bar.percent}%</span>
                <span class="flex h-20 w-full items-end justify-center rounded-lg bg-zinc-100 p-1">
                  <span
                    class="block w-full rounded-md transition-opacity group-hover:opacity-85"
                    style="height: ${barH}px; background-color: ${escapeHtml(bar.colorHex)}"
                  ></span>
                </span>
                <span class="mt-1.5 block text-[10px] font-semibold leading-tight text-zinc-700 group-hover:text-[#742B90]">${escapeHtml(bar.label)}</span>
              </button>`;
            })
            .join('')}
        </div>
      </div>
    </section>

    <!-- Card 4: สรุปผลประเมินแผนฯ และข้อมูลรายวิชาจริง -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h3 class="km-h3 text-xs">ผลประเมินแผนฯ และความครบถ้วนจริง</h3>
        <span class="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 tabular-nums">29/30 (ดีมาก)</span>
      </div>
      <div class="km-card-body space-y-2.5 p-3.5">
        ${summary.verifiedCurriculumBars
          .map(
            (item) => `<button
              type="button"
              data-open-topic="${escapeHtml(item.topicId)}"
              class="group block w-full text-left"
            >
              <span class="flex items-center justify-between gap-2 text-[11px]">
                <span class="font-semibold text-zinc-700 group-hover:text-[#742B90]">${escapeHtml(item.label)}</span>
                <span class="font-mono font-bold text-[#2A0F35] tabular-nums">${escapeHtml(item.valueLabel)}</span>
              </span>
              <span class="mt-1 block h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                <span class="block h-full rounded-full" style="width: ${item.percent}%; background-color: ${escapeHtml(item.colorHex)}"></span>
              </span>
            </button>`
          )
          .join('')}
        <div class="grid grid-cols-3 gap-1.5 border-t border-[#E7D8EF] pt-2.5 text-center text-[10.5px] tabular-nums">
          <div class="rounded-lg bg-[#FAF6FB] px-2 py-1.5">
            <div class="text-zinc-500">สัดส่วน K:P:A</div>
            <div class="font-mono font-bold text-[#742B90]">60:20:20</div>
          </div>
          <div class="rounded-lg bg-[#FAF6FB] px-2 py-1.5">
            <div class="text-zinc-500">เอกสาร PDF</div>
            <div class="font-mono font-bold text-[#2A0F35]">${summary.totalPdfCount} ไฟล์ (${summary.totalPdfPages} น.)</div>
          </div>
          <div class="rounded-lg bg-[#FAF6FB] px-2 py-1.5">
            <div class="text-zinc-500">ภาระงานสอน</div>
            <div class="font-mono font-bold text-[#2A0F35]">${summary.totalTeachingHours} ชม./สัปดาห์</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Card 5: ลิงก์หลักฐาน/แฟ้มงาน (8 ช่องทางด่วน) -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h3 class="km-h3 text-xs">ลิงก์หลักฐาน/แฟ้มงาน</h3>
        <button type="button" data-dash-subview="evidence" class="text-[11px] font-bold text-[#742B90] hover:underline">คลังหลักฐาน (${summary.totalEvidence}) →</button>
      </div>
      <div class="km-card-body grid grid-cols-2 gap-2 p-3 sm:grid-cols-4">
        ${QUICK_EVIDENCE_LINKS.map(
          (ql) => `<button
            type="button"
            data-open-topic="${escapeHtml(ql.topicId)}"
            class="flex flex-col items-center justify-center rounded-xl border p-2 text-center transition hover:shadow-xs ${ql.tone}"
          >
            <span class="flex h-8 w-8 items-center justify-center rounded-lg ${ql.iconTone}">
              ${iconSvg(ql.icon, 'h-4 w-4')}
            </span>
            <span class="mt-1.5 block text-[10.5px] font-bold leading-tight">${escapeHtml(ql.label)}</span>
          </button>`
        ).join('')}
      </div>
    </section>
  </aside>`;

  return `<div class="grid gap-4 xl:grid-cols-12">
    ${centerColumnHtml}
    ${rightColumnHtml}
  </div>`;
}

export function mountDashboardView(container, actions) {
  const render = () => {
    const state = actions.getState();
    const summary = computeDashboardSummary(state);
    const driveUrl = getDriveFolderUrl(
      state.sync.driveFolderId.trim() || ACTIVITY_ROOT_FOLDER_ID
    );

    const heroHtml = `<section class="km-hero">
      <div class="km-hero-head">
        <div class="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div class="flex items-center gap-3">
            <img
              src="${SCHOOL_LOGO_URL}"
              alt="ตราโรงเรียนนครสวรรค์"
              class="h-12 w-12 shrink-0 rounded-full bg-white p-0.5 object-contain shadow-sm"
            />
            <div>
              <div class="km-hero-eyebrow text-[#FDE68A]">
                ${escapeHtml(state.profile.schoolName)} · ${escapeHtml(state.profile.affiliation)}
              </div>
              <h1 class="km-hero-title">ระบบแฟ้มงานครูและ Dashboard ผลงาน</h1>
              <p class="km-hero-sub">
                เส้นทางการพัฒนาคุณภาพครู → สู่ผลลัพธ์ที่ดีของผู้เรียน · ส22107 เศรษฐศาสตร์ 2 · ส23105 ศาสนาฯ 6
              </p>
            </div>
          </div>

          <div class="flex flex-col items-start gap-2 lg:items-end shrink-0">
            <span class="inline-flex items-center gap-1.5 rounded-full border border-[#FDE68A]/50 bg-white/15 px-3 py-1 text-[11px] font-bold text-[#FDE68A]">
              ${iconSvg('sparkles', 'h-3.5 w-3.5')}
              <span>Integrated Framework: ADDIE + PLC + CIPP + IPOO + KPI/PA</span>
            </span>
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" data-nav="profile-personal" class="km-btn-hero-ghost">
                ${iconSvg('user', 'h-3.5 w-3.5 text-[#FDE68A]')}
                <span>ประวัติครูผู้สอน</span>
              </button>
              <a href="${escapeHtml(driveUrl)}" target="_blank" rel="noopener noreferrer" class="km-btn-hero-gold">
                ${iconSvg('folder-open', 'h-3.5 w-3.5')}
                <span>Google Drive</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div class="km-hero-foot flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div class="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-dash-subview="overview"
            class="${activeSubView === 'overview' ? 'km-btn-primary' : 'km-btn-secondary'}"
          >โครงสร้างบูรณาการ (3 คอลัมน์)</button>
          <button
            type="button"
            data-dash-subview="portfolio"
            class="${activeSubView === 'portfolio' ? 'km-btn-primary' : 'km-btn-secondary'}"
          >แฟ้มงาน ${summary.totalModules} หมวด</button>
          <button
            type="button"
            data-dash-subview="evidence"
            class="${activeSubView === 'evidence' ? 'km-btn-primary' : 'km-btn-secondary'}"
          >คลังหลักฐาน (${summary.totalEvidence})</button>
        </div>
        <div class="flex flex-wrap items-center gap-3 text-xs text-zinc-600 tabular-nums">
          <span>ตรวจแผนฯ 2 วิชา: <strong class="text-emerald-700">29/30 (ดีมาก)</strong></span>
          <span aria-hidden="true">·</span>
          <span>PDF ต้นฉบับ: <strong class="text-[#742B90]">${summary.totalPdfCount} ฉบับ (${summary.totalPdfPages} หน้า)</strong></span>
        </div>
      </div>
    </section>`;

    let mainBodyHtml = '';
    if (activeSubView === 'portfolio') {
      mainBodyHtml = renderPortfolioSubView(state, summary);
    } else if (activeSubView === 'evidence') {
      mainBodyHtml = renderEvidenceSubView(state);
    } else {
      mainBodyHtml = renderIntegratedThreeColumnView(state, summary);
    }

    container.innerHTML = `<div class="km-page pb-2">
      ${heroHtml}
      ${mainBodyHtml}
    </div>`;

    container.querySelectorAll('[data-open-topic]').forEach((btn) => {
      btn.onclick = () => {
        const tid = btn.dataset.openTopic;
        if (tid) actions.openTopic(tid);
      };
    });

    container.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.onclick = () => {
        const navTarget = btn.dataset.nav;
        if (navTarget) actions.navigate(navTarget);
      };
    });

    container.querySelectorAll('[data-dash-subview]').forEach((btn) => {
      btn.onclick = () => {
        const next = btn.dataset.dashSubview;
        if (!next) return;
        activeSubView = next;
        if (next === 'portfolio' && !btn.dataset.dashPortfolioStatus) {
          activePortfolioStatus = 'all';
        }
        render();
        actions.onDashboardFilterChange?.(getDashboardHighlightedTopicIds());
      };
    });

    container.querySelectorAll('[data-dash-portfolio-status]').forEach((btn) => {
      btn.onclick = () => {
        activePortfolioStatus = btn.dataset.dashPortfolioStatus || 'all';
        activeSubView = 'portfolio';
        render();
        actions.onDashboardFilterChange?.(getDashboardHighlightedTopicIds());
      };
    });

    container.querySelectorAll('[data-dash-pdca]').forEach((btn) => {
      btn.onclick = () => {
        const next = btn.dataset.dashPdca || 'all';
        activePdcaStage = next === 'all' ? 'all' : activePdcaStage === next ? 'all' : next;
        render();
        actions.onDashboardFilterChange?.(getDashboardHighlightedTopicIds());
      };
    });

    container.querySelectorAll('[data-dash-framework]').forEach((btn) => {
      btn.onclick = () => {
        const next = btn.dataset.dashFramework || 'all';
        activeFramework = next === 'all' ? 'all' : activeFramework === next ? 'all' : next;
        render();
        actions.onDashboardFilterChange?.(getDashboardHighlightedTopicIds());
      };
    });

    container.querySelectorAll('[data-dash-reset-filter]').forEach((btn) => {
      btn.onclick = () => {
        activePdcaStage = 'all';
        activeFramework = 'all';
        render();
        actions.onDashboardFilterChange?.(getDashboardHighlightedTopicIds());
      };
    });

    const searchInput = container.querySelector('#dash-ev-search-input');
    const typeSelect = container.querySelector('#dash-ev-type-select');
    const resultsHost = container.querySelector('#dash-ev-results-host');
    const updateEvidenceResults = () => {
      if (!resultsHost) return;
      resultsHost.innerHTML = renderEvidenceBankTable(actions.getState());
      resultsHost.querySelectorAll('[data-open-topic]').forEach((btn) => {
        btn.onclick = () => {
          const tid = btn.dataset.openTopic;
          if (tid) actions.openTopic(tid);
        };
      });
    };

    if (searchInput) {
      searchInput.oninput = () => {
        evidenceSearchQuery = searchInput.value;
        updateEvidenceResults();
      };
    }

    if (typeSelect) {
      typeSelect.onchange = () => {
        evidenceFileType = typeSelect.value;
        updateEvidenceResults();
      };
    }
  };

  render();
}
