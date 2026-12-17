import { DASHBOARD_MODULE_SPECS } from '../utils/dashboardMetrics.js';
import { uploadFileToDrive } from '../utils/googleWorkspace.js';
import {
  formatCategoryIndicatorsLabel,
  generateMenuIdFromTitle,
  normalizeCanvaUrls,
  validateKmTopic,
} from '../utils/kmLogic.js';
import { escapeHtml, readFileAsDataUrl, safeUrl } from './dom.js';
import { getTopicEmoji, getTopicIcon, iconSvg } from './icons.js';
import {
  bindRealTopicSpecialView,
  renderRealTopicSpecialView,
} from './realContentViews.js';
import { mountDriveDocsImagesSection } from './driveDocsImagesHtml.js';

export function mountTopicDetailView(container, topic, actions) {
  let creatingDoc = false;

  const renderDetail = () => {
    const state = actions.getState();
    const isEmbed = Boolean(actions?.isEmbedMode?.());
    const isAppsScriptConnected = Boolean(state.sync.appsScriptUrl.trim());
    const topicIcon = getTopicIcon(topic.id, topic.menuTitle);
    const topicEmoji = getTopicEmoji(topic.id, topic.menuTitle);
    const specialHtml = renderRealTopicSpecialView(topic, state);

    const specById = new Map(DASHBOARD_MODULE_SPECS.map((sp) => [sp.topicId, sp]));
    const activeSpec = specById.get(topic.id);

    const sectionJumps = specialHtml
      ? [
          { id: 'topic-sec-main', label: 'เนื้อหาหลัก' },
          { id: 'topic-drive-docs-images-section', label: 'คลัง Drive & ภาพ' },
          { id: 'topic-sec-reflection', label: 'บันทึกสะท้อนผล' },
        ]
      : [
          { id: 'topic-sec-main', label: 'คำอธิบายและวัตถุประสงค์' },
          { id: 'topic-sec-evidence', label: `ตารางหลักฐาน (${topic.evidenceRows.length})` },
          { id: 'topic-sec-attachments', label: `ภาพกิจกรรม (${topic.attachments.length})` },
          { id: 'topic-drive-docs-images-section', label: 'คลัง Drive & ภาพ' },
          { id: 'topic-sec-outcomes', label: 'ผลลัพธ์นักเรียน' },
          { id: 'topic-sec-reflection', label: 'บันทึกสะท้อนผล' },
        ];

    const sectionJumpHtml = sectionJumps
      .map(
        (sec, idx) => `${
          idx > 0 ? '<span aria-hidden="true" class="text-[#D5B9E1]">·</span>' : ''
        }<button
          type="button"
          data-topic-jump="${sec.id}"
          class="inline-flex shrink-0 items-center text-[11px] font-medium text-[#431853] whitespace-nowrap transition cursor-pointer hover:text-[#742B90] hover:underline underline-offset-4"
        >${escapeHtml(sec.label)}</button>`
      )
      .join('');

    const evidenceBodyHtml =
      topic.evidenceRows.length === 0
        ? `<div class="p-8 text-center text-sm text-[#6B4A7A]">
            ยังไม่มีรายการหลักฐานในหมวดนี้ คลิก “แก้ไขข้อมูล” เพื่อเพิ่มรายการหลักฐาน
          </div>`
        : `<div class="km-table-wrap border-0 rounded-none">
            <table class="km-table">
              <caption class="sr-only">รายการหลักฐานและเอกสารหมวด ${escapeHtml(topic.menuTitle)}</caption>
              <thead>
                <tr>
                  <th scope="col" class="w-14 text-center">ลำดับ</th>
                  <th scope="col">รายการหลักฐาน / เอกสาร</th>
                  <th scope="col">ประเภท</th>
                  <th scope="col">วันที่บันทึก</th>
                  <th scope="col">สถานะ</th>
                  <th scope="col" class="text-right">เชื่อมโยงเอกสาร</th>
                </tr>
              </thead>
              <tbody>
                ${topic.evidenceRows
                  .map((ev, index) => {
                    const href = safeUrl(ev.linkUrl);
                    return `<tr>
                      <td class="text-center font-mono text-xs text-[#6B4A7A] tabular-nums">${index + 1}</td>
                      <td>
                        <div class="font-semibold text-black">${escapeHtml(ev.title)}</div>
                        ${ev.note ? `<div class="mt-0.5 text-xs text-zinc-500">${escapeHtml(ev.note)}</div>` : ''}
                      </td>
                      <td class="text-xs font-medium text-[#431853]">${escapeHtml(ev.fileType)}</td>
                      <td class="font-mono text-xs text-zinc-600 tabular-nums">${escapeHtml(ev.recordedDate)}</td>
                      <td class="text-xs font-semibold text-[#431853]">${escapeHtml(ev.status)}</td>
                      <td class="text-right">
                        ${
                          href
                            ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-xs font-semibold text-[#742B90] hover:underline">
                                <span>เปิดไฟล์</span>
                                ${iconSvg('external-link', 'h-3.5 w-3.5')}
                              </a>`
                            : '<span class="text-xs text-zinc-400">—</span>'
                        }
                      </td>
                    </tr>`;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>`;

    const attachmentsHtml =
      topic.attachments.length === 0
        ? `<div class="rounded-lg border border-dashed border-[#B98CCA]/70 bg-[#FAF6FB] p-6 text-center text-xs text-[#6B4A7A]">
            ยังไม่มีภาพหลักฐาน ไฟล์ PDF หรือลิงก์ Canva ในหมวดนี้
          </div>`
        : `<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            ${topic.attachments
              .map((att) => {
                const imgUrl = safeUrl(att.url);
                const embedUrl = safeUrl(att.embedUrl || att.url);
                const previewHtml =
                  att.kind === 'image'
                    ? `<div class="relative aspect-[4/3] bg-zinc-100">
                        <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(att.name)}" referrerpolicy="no-referrer" class="h-full w-full object-cover" />
                        <button type="button" data-lightbox-id="${escapeHtml(att.id)}" aria-label="ขยายภาพ ${escapeHtml(att.name)}" class="absolute bottom-2 right-2 rounded-lg bg-black/70 p-1.5 text-white hover:bg-black">
                          ${iconSvg('maximize-2', 'h-3.5 w-3.5')}
                        </button>
                      </div>`
                    : att.kind === 'canva'
                      ? `<div class="relative aspect-[4/3] bg-gradient-to-br from-[#00C4CC]/10 to-[#742B90]/10">
                          <iframe src="${escapeHtml(embedUrl)}" title="${escapeHtml(att.name)}" loading="lazy" allowfullscreen class="h-full w-full border-0"></iframe>
                          <div class="absolute bottom-2 right-2 flex items-center gap-1.5">
                            <a href="${escapeHtml(imgUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#742B90] shadow-sm hover:bg-white">
                              <span>เปิดใน Canva</span>
                              ${iconSvg('external-link', 'h-3 w-3')}
                            </a>
                            <button type="button" data-lightbox-id="${escapeHtml(att.id)}" aria-label="ขยายดู ${escapeHtml(att.name)}" class="rounded-lg bg-black/75 p-1.5 text-white hover:bg-black">
                              ${iconSvg('maximize-2', 'h-3.5 w-3.5')}
                            </button>
                          </div>
                        </div>`
                      : `<div class="flex aspect-[4/3] flex-col items-center justify-center bg-[#F4ECF7]/75 p-4 text-center">
                          ${iconSvg('file-text', 'h-10 w-10 text-[#742B90]')}
                          <span class="mt-2 text-xs font-semibold text-[#431853]">${escapeHtml(att.name)}</span>
                          <a href="${escapeHtml(imgUrl)}" target="_blank" rel="noopener noreferrer" class="mt-2 text-xs font-semibold text-[#742B90] hover:underline">เปิดไฟล์ PDF</a>
                        </div>`;

                return `<article class="overflow-hidden rounded-lg border border-[#D5B9E1] bg-white">
                  <figure class="m-0">
                    ${previewHtml}
                    <figcaption class="flex items-start justify-between gap-2 p-3">
                      <div class="min-w-0">
                        <div class="truncate text-xs font-bold text-[#2A0F35]">${escapeHtml(att.name)}</div>
                        <div class="mt-0.5 line-clamp-2 text-[11px] text-zinc-600">${escapeHtml(att.caption || att.uploadedAt)}</div>
                      </div>
                      ${
                        isEmbed
                          ? ''
                          : `<button type="button" data-del-att="${escapeHtml(att.id)}" aria-label="ลบภาพ ${escapeHtml(att.name)}" class="rounded p-1 text-zinc-400 hover:bg-red-50 hover:text-red-600 shrink-0">
                        ${iconSvg('trash-2', 'h-3.5 w-3.5')}
                      </button>`
                      }
                    </figcaption>
                  </figure>
                </article>`;
              })
              .join('')}
          </div>`;

    const metricsHtml =
      topic.studentMetrics.length > 0
        ? `<div class="grid gap-4 sm:grid-cols-3">
            ${topic.studentMetrics
              .map(
                (m) => `<div class="rounded-xl border border-[#D5B9E1] bg-[#F4ECF7]/75 px-4 py-3">
                  <div class="text-xs font-medium text-[#431853]">${escapeHtml(m.label)}</div>
                  <div class="mt-1 text-xl font-bold text-[#742B90] tabular-nums">${escapeHtml(m.value)}</div>
                </div>`
              )
              .join('')}
          </div>`
        : '';

    const headerActionsHtml = isEmbed
      ? ''
      : `<div class="flex flex-wrap items-center gap-2 shrink-0">
          <button type="button" id="topic-create-doc-btn" ${
            !isAppsScriptConnected ? 'disabled' : ''
          } title="${
            isAppsScriptConnected
              ? 'สร้างเอกสารรายงานใน Google Docs ผ่าน Apps Script'
              : 'กรุณาตั้งค่า Web App URL ของ Apps Script ก่อนสร้าง Google Docs'
          }" class="km-btn-secondary disabled:opacity-50">
            ${iconSvg('file-text', 'h-3.5 w-3.5 text-[#742B90]')}
            <span id="topic-create-doc-label">ส่งออก Google Docs</span>
          </button>
          <button type="button" data-topic-edit="true" class="km-btn-primary">
            ${iconSvg('edit-3', 'h-3.5 w-3.5')}
            <span>แก้ไขข้อมูล (edit)</span>
          </button>
        </div>`;

    container.innerHTML = `<article class="km-page">
      <header class="overflow-hidden rounded-2xl border border-[#D5B9E1] bg-white shadow-[0_2px_12px_-2px_rgba(116,43,144,0.06)]">
        <div>
          <div aria-hidden="true" class="h-1 w-full bg-gradient-to-r from-[#531D69] via-[#742B90] to-[#F59E0B]"></div>

          <!-- ส่วนหัวเรื่องหลักแบบ Editorial สะอาดตา -->
          <div class="flex flex-col justify-between gap-4 bg-white px-5 py-4 sm:px-6 sm:py-5 lg:flex-row lg:items-center">
            <div class="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center">
              <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D5B9E1] bg-[#FAF6FB] text-[#742B90]">
                ${topicEmoji ? `<span class="text-xl leading-none" aria-hidden="true">${topicEmoji}</span>` : iconSvg(topicIcon, 'h-5 w-5')}
              </span>
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-[#742B90]">
                  ${activeSpec ? `<span class="font-mono tabular-nums">หมวดที่ ${activeSpec.order}</span><span aria-hidden="true" class="text-[#D5B9E1]">·</span>` : ''}
                  <span>${escapeHtml(topic.domainTitle)}</span>
                  <span aria-hidden="true" class="text-[#D5B9E1]">·</span>
                  <span class="tabular-nums">ปีการศึกษา ${escapeHtml(topic.academicYear)}</span>
                  <span aria-hidden="true" class="text-[#D5B9E1]">·</span>
                  <span class="${topic.status === 'ครบถ้วน' ? 'text-emerald-700' : 'text-amber-700'}">${escapeHtml(topic.status)}</span>
                </div>
                <h1 class="mt-1 font-display text-xl font-bold tracking-tight text-[#2A0F35] sm:text-2xl">${escapeHtml(topic.menuTitle)}</h1>
                ${topic.indicatorCode ? `<p class="mt-0.5 text-xs font-medium text-[#6B4A7A]">${escapeHtml(topic.indicatorCode)}</p>` : ''}
              </div>
            </div>
            ${headerActionsHtml}
          </div>

          <!-- สารบัญส่วนเนื้อหาในหน้านี้ (ข้อความล้วนโปร่งตา) -->
          <nav aria-label="สารบัญส่วนเนื้อหาในหน้านี้" class="flex flex-wrap items-center justify-between gap-2 border-t border-[#E7D8EF] bg-[#FAF6FB]/50 px-5 py-2 text-xs sm:px-6">
            <div class="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
              <span class="font-semibold text-[#6B4A7A] whitespace-nowrap">สารบัญในหน้า:</span>
              ${sectionJumpHtml}
            </div>
            <span class="font-mono text-[11px] text-[#6B4A7A] tabular-nums whitespace-nowrap">
              หลักฐาน ${topic.evidenceRows.length} รายการ · อัปเดต ${escapeHtml(topic.updatedAt)}
            </span>
          </nav>
        </div>
      </header>

      ${
        specialHtml
          ? `<div id="topic-sec-main" class="scroll-mt-20">${specialHtml}</div>

      <div id="topic-drive-docs-images-section" class="space-y-5 scroll-mt-20"></div>

      <section id="topic-sec-reflection" class="km-card scroll-mt-20">
        <div class="km-card-head-soft">
          <div class="flex min-w-0 items-center gap-2">
            ${iconSvg('sparkles', 'h-4 w-4 text-[#742B90]')}
            <h2 class="km-h2">บันทึกสะท้อนผลและแนวทางต่อยอดของครู</h2>
          </div>
          ${
            isEmbed
              ? ''
              : '<button type="button" data-topic-edit="true" class="km-btn-secondary">แก้ไขบันทึก</button>'
          }
        </div>
        <div class="km-card-body grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
          <div class="km-subcard">
            <h3 class="km-h3 text-[#065f46]">จุดเด่นและผลลัพธ์เชิงประจักษ์</h3>
            <p class="km-prose mt-2 text-xs whitespace-pre-line ${
              topic.reflection?.trim() ? '' : 'text-zinc-400'
            }">${escapeHtml(
              topic.reflection?.trim()
                ? topic.reflection
                : 'ยังไม่มีข้อมูลบันทึกจุดเด่นในส่วนนี้...'
            )}</p>
          </div>
          <div class="km-subcard">
            <h3 class="km-h3 text-[#92400e]">สิ่งที่ควรพัฒนาเพิ่มเติม</h3>
            <p class="km-prose mt-2 text-xs whitespace-pre-line ${
              topic.improvementNotes?.trim() ? '' : 'text-zinc-400'
            }">${escapeHtml(
              topic.improvementNotes?.trim()
                ? topic.improvementNotes
                : 'ยังไม่มีบันทึกประเด็นที่ควรพัฒนาเพิ่มเติม...'
            )}</p>
          </div>
          <div class="km-subcard">
            <h3 class="km-h3">แนวทางต่อยอดภาคเรียน 2/2569</h3>
            <p class="km-prose mt-2 text-xs whitespace-pre-line ${
              topic.nextSteps?.trim() ? '' : 'text-zinc-400'
            }">${escapeHtml(
              topic.nextSteps?.trim()
                ? topic.nextSteps
                : 'ยังไม่มีบันทึกแนวทางพัฒนาต่อยอด...'
            )}</p>
          </div>
        </div>
      </section>`
          : `
      <section id="topic-sec-main" class="km-card scroll-mt-20">
        <div class="km-card-head">
          <div class="flex min-w-0 items-center gap-2.5">
            <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 text-[#FDE68A] ring-1 ring-white/25">
              ${topicEmoji ? `<span class="text-base leading-none" aria-hidden="true">${topicEmoji}</span>` : iconSvg(topicIcon, 'h-4 w-4')}
            </span>
            <div class="min-w-0">
              <h2 class="km-h2-white">คำอธิบายและวัตถุประสงค์ · ${escapeHtml(topic.menuTitle)}</h2>
              <div class="text-[11px] font-medium text-white/85">เกณฑ์ระบบ KM โรงเรียนนครสวรรค์ (${escapeHtml(topic.indicatorCode)})</div>
            </div>
          </div>
          <span class="rounded-md border border-white/30 bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-[#FDE68A] tabular-nums">
            ${topic.objectives.length} วัตถุประสงค์
          </span>
        </div>
        <div class="km-card-body">
          <p class="km-prose">${escapeHtml(topic.description)}</p>
          <div class="km-subcard mt-5">
            <h3 class="km-h3 flex items-center gap-2">
              ${iconSvg('check', 'h-3.5 w-3.5 text-[#742B90]')}
              <span>วัตถุประสงค์การดำเนินงาน (${escapeHtml(topic.menuTitle)})</span>
            </h3>
            <ol class="km-prose mt-2.5 list-decimal space-y-2 pl-5">
              ${topic.objectives.map((obj) => `<li>${escapeHtml(obj)}</li>`).join('')}
            </ol>
          </div>
        </div>
      </section>

      <section id="topic-sec-evidence" class="km-card scroll-mt-20">
        <div class="km-card-head">
          <div class="flex min-w-0 items-center gap-2.5">
            <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 text-[#FDE68A] ring-1 ring-white/25">
              ${iconSvg('file-check-2', 'h-4 w-4')}
            </span>
            <div class="min-w-0">
              <h2 class="km-h2-white">รายการเอกสาร${escapeHtml(topic.menuTitle)}</h2>
              <p class="text-[11px] font-medium text-white/85 tabular-nums">ทั้งหมด ${topic.evidenceRows.length} รายการ · อัปเดตล่าสุด ${escapeHtml(topic.updatedAt)}</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="rounded-md border border-white/30 bg-white/15 px-2 py-0.5 text-[11px] font-bold text-[#FDE68A] tabular-nums">
              ${topic.evidenceRows.length}
            </span>
            ${
              isEmbed
                ? ''
                : '<button type="button" data-topic-edit="true" class="km-btn-hero-ghost">+ เพิ่ม/แก้ไขหลักฐาน</button>'
            }
          </div>
        </div>
        <div>${evidenceBodyHtml}</div>
      </section>

      <section id="topic-sec-attachments" class="km-card scroll-mt-20">
        <div class="km-card-head">
          <div class="flex min-w-0 items-center gap-2.5">
            <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 text-[#FDE68A] ring-1 ring-white/25">
              ${iconSvg('camera', 'h-4 w-4')}
            </span>
            <div class="min-w-0">
              <h2 class="km-h2-white">ภาพกิจกรรมที่เกี่ยวข้องกับ${escapeHtml(topic.menuTitle)}</h2>
              <p class="text-[11px] font-medium text-white/85">คลังภาพหลักฐาน ไฟล์ PDF และสื่อนำเสนอที่เกี่ยวข้องกับหัวข้อนี้</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="rounded-md border border-white/30 bg-white/15 px-2 py-0.5 text-[11px] font-bold text-[#FDE68A] tabular-nums">
              ${topic.attachments.length}
            </span>
            ${
              isEmbed
                ? ''
                : '<button type="button" data-topic-edit="true" class="km-btn-hero-ghost">อัปโหลด / เชื่อมต่อ Canva</button>'
            }
          </div>
        </div>

        <div class="km-card-body">
          ${attachmentsHtml}
        </div>
      </section>

      <div id="topic-drive-docs-images-section" class="space-y-5 scroll-mt-20"></div>

      <section id="topic-sec-outcomes" class="km-card scroll-mt-20">
        <div class="km-card-head">
          <div class="flex min-w-0 items-center gap-2.5">
            <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 text-[#FDE68A] ring-1 ring-white/25">
              ${iconSvg('award', 'h-4 w-4')}
            </span>
            <div class="min-w-0">
              <h2 class="km-h2-white">ผลลัพธ์ที่เกิดกับนักเรียน</h2>
              <div class="text-[11px] font-medium text-white/85">ตัวชี้วัดและผลสัมฤทธิ์ทางการเรียน</div>
            </div>
          </div>
          <span class="rounded-md border border-white/30 bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-[#FDE68A] tabular-nums">
            ${topic.studentMetrics.length} ตัวชี้วัด
          </span>
        </div>
        <div class="km-card-body">
          ${metricsHtml}
          <p class="${topic.studentMetrics.length > 0 ? 'mt-4 ' : ''}km-prose">${escapeHtml(topic.studentOutcomes)}</p>
        </div>
      </section>

      <section id="topic-sec-reflection" class="km-card scroll-mt-20">
        <div class="km-card-head">
          <div class="flex min-w-0 items-center gap-2.5">
            <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 text-[#FDE68A] ring-1 ring-white/25">
              ${iconSvg('sparkles', 'h-4 w-4')}
            </span>
            <div class="min-w-0">
              <h2 class="km-h2-white">บทเรียนและการพัฒนาต่อเนื่อง</h2>
              <div class="text-[11px] font-medium text-white/85">การสะท้อนผลและแนวทางพัฒนาต่อยอด</div>
            </div>
          </div>
          ${
            isEmbed
              ? ''
              : '<button type="button" data-topic-edit="true" class="km-btn-hero-ghost">แก้ไขข้อมูลส่วนนี้</button>'
          }
        </div>

        <div class="km-card-body grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
          <div class="km-subcard">
            <h3 class="km-h3 text-[#065f46]">จุดเด่นและความสำเร็จ</h3>
            <p class="km-prose mt-2 whitespace-pre-line ${
              topic.reflection?.trim() ? '' : 'text-zinc-400'
            }">${escapeHtml(
              topic.reflection?.trim()
                ? topic.reflection
                : 'ระบุจุดเด่นและปัจจัยความสำเร็จของการดำเนินงานในหมวดนี้...'
            )}</p>
          </div>

          <div class="km-subcard">
            <h3 class="km-h3 text-[#92400e]">สิ่งที่ควรปรับปรุงพัฒนา</h3>
            <p class="km-prose mt-2 whitespace-pre-line ${
              topic.improvementNotes?.trim() ? '' : 'text-zinc-400'
            }">${escapeHtml(
              topic.improvementNotes?.trim()
                ? topic.improvementNotes
                : 'ระบุประเด็นปัญหา อุปสรรค หรือสิ่งที่ควรปรับปรุงพัฒนา...'
            )}</p>
          </div>

          <div class="km-subcard">
            <h3 class="km-h3">แนวทางพัฒนาต่อยอด</h3>
            <p class="km-prose mt-2 whitespace-pre-line ${
              topic.nextSteps?.trim() ? '' : 'text-zinc-400'
            }">${escapeHtml(
              topic.nextSteps?.trim()
                ? topic.nextSteps
                : 'ระบุแนวทางพัฒนาต่อยอดหรือการขยายผลในภาคเรียนถัดไป...'
            )}</p>
          </div>
        </div>
      </section>`
      }
    </article>`;

    bindRealTopicSpecialView(container, renderDetail, actions);

    container.querySelectorAll('[data-topic-jump]').forEach((btn) => {
      btn.onclick = () => {
        const targetId = btn.dataset.topicJump;
        const el = targetId ? document.getElementById(targetId) : null;
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };
    });

    const driveSectionHost = container.querySelector('#topic-drive-docs-images-section');
    if (driveSectionHost) {
      mountDriveDocsImagesSection(
        driveSectionHost,
        { topicId: topic.id, menuTitle: topic.menuTitle },
        actions
      );
    }

    container.querySelectorAll('[data-topic-edit]').forEach((btn) => {
      btn.onclick = () => actions.setEditingTopic(true);
    });

    const createDocBtn = container.querySelector('#topic-create-doc-btn');
    if (createDocBtn) {
      createDocBtn.onclick = async () => {
        if (creatingDoc || !isAppsScriptConnected) return;
        creatingDoc = true;
        createDocBtn.disabled = true;
        const lbl = createDocBtn.querySelector('#topic-create-doc-label');
        if (lbl) lbl.textContent = 'กำลังสร้าง Docs...';
        try {
          await actions.createGoogleDoc(topic);
        } finally {
          creatingDoc = false;
          if (createDocBtn.isConnected) {
            createDocBtn.disabled = false;
            if (lbl) lbl.textContent = 'ส่งออก Google Docs';
          }
        }
      };
    }

    container.querySelectorAll('[data-lightbox-id]').forEach((btn) => {
      btn.onclick = () => {
        const att = topic.attachments.find((a) => a.id === btn.dataset.lightboxId);
        if (att) actions.openLightbox(att);
      };
    });

    container.querySelectorAll('[data-del-att]').forEach((btn) => {
      btn.onclick = () => {
        const att = topic.attachments.find((a) => a.id === btn.dataset.delAtt);
        if (!att) return;
        actions.openConfirm({
          title: 'ยืนยันการลบไฟล์หลักฐาน',
          description: `ต้องการลบไฟล์ "${att.name}"${att.driveFileId ? ' (รวมถึงไฟล์บน Google Drive)' : ''} หรือไม่?`,
          confirmLabel: 'ลบไฟล์',
          onConfirm: () => actions.deleteAttachment(topic.id, att),
        });
      };
    });
  };

  renderDetail();
}

export function mountTopicEditView(container, topic, actions) {
  const state = actions.getState();
  const categories = state.categories;
  const existingTopicIds = state.topics.map((t) => t.id);
  const appsScriptUrl = state.sync.appsScriptUrl;
  const driveFolderId = state.sync.driveFolderId;
  const isAppsScriptConnected = Boolean(appsScriptUrl.trim());

  let draft = {
    ...topic,
    objectives: [...topic.objectives],
    evidenceRows: topic.evidenceRows.map((r) => ({ ...r })),
    attachments: topic.attachments.map((a) => ({ ...a })),
    workspaceLinks: { ...topic.workspaceLinks },
    studentMetrics: topic.studentMetrics.map((m) => ({ ...m })),
  };

  let errors = {};
  let uploadingDrive = false;
  let uploadError = '';
  let canvaLinkInput = '';
  let canvaTitleInput = '';
  let canvaError = '';

  const syncDomToDraft = () => {
    const val = (id) => container.querySelector(`#${id}`)?.value;
    if (val('edit-menu-title') !== undefined) draft.menuTitle = val('edit-menu-title');
    if (val('edit-menu-id') !== undefined) draft.id = val('edit-menu-id');
    if (val('edit-category-id') !== undefined) {
      const domId = val('edit-category-id');
      const cat = categories.find((c) => c.id === domId);
      draft.domainId = domId;
      if (cat) {
        draft.domainTitle = cat.title;
        draft.indicatorCountLabel = cat.indicatorsLabel;
      }
    }
    if (val('edit-academic-year') !== undefined) draft.academicYear = val('edit-academic-year');
    if (val('edit-fiscal-year') !== undefined) draft.fiscalYear = val('edit-fiscal-year');
    if (val('edit-indicator-code') !== undefined) draft.indicatorCode = val('edit-indicator-code');
    if (val('edit-status') !== undefined) draft.status = val('edit-status');
    if (val('edit-description') !== undefined) draft.description = val('edit-description');
    if (val('edit-drive-url') !== undefined) draft.workspaceLinks.driveFolderUrl = val('edit-drive-url');
    if (val('edit-docs-url') !== undefined) draft.workspaceLinks.docsUrl = val('edit-docs-url');
    if (val('edit-slides-url') !== undefined) draft.workspaceLinks.slidesUrl = val('edit-slides-url');
    if (val('edit-canva-url') !== undefined) draft.workspaceLinks.canvaUrl = val('edit-canva-url');
    if (val('edit-outcomes') !== undefined) draft.studentOutcomes = val('edit-outcomes');
    if (val('edit-reflection') !== undefined) draft.reflection = val('edit-reflection');
    if (val('edit-improvement') !== undefined) draft.improvementNotes = val('edit-improvement');
    if (val('edit-next-steps') !== undefined) draft.nextSteps = val('edit-next-steps');
    if (val('canva-link-input') !== undefined) canvaLinkInput = val('canva-link-input');
    if (val('canva-title-input') !== undefined) canvaTitleInput = val('canva-title-input');
  };

  const render = () => {
    const objRowsHtml = draft.objectives
      .map(
        (obj, idx) => `<div class="flex items-center gap-2">
          <span class="w-6 text-center font-mono text-xs text-zinc-500 tabular-nums">${idx + 1}.</span>
          <input type="text" data-obj-idx="${idx}" aria-label="วัตถุประสงค์ข้อที่ ${idx + 1}" value="${escapeHtml(obj)}" class="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm text-black" placeholder="ระบุวัตถุประสงค์..." />
          <button type="button" data-del-obj="${idx}" aria-label="ลบวัตถุประสงค์ข้อ ${idx + 1}" class="rounded-lg p-2 text-zinc-400 hover:bg-red-50 hover:text-red-600">
            ${iconSvg('trash-2', 'h-4 w-4')}
          </button>
        </div>`
      )
      .join('');

    const evidenceRowsHtml = draft.evidenceRows
      .map(
        (ev, idx) => `<div class="grid gap-3 rounded-lg border border-zinc-200 bg-zinc-50 p-4 sm:grid-cols-12">
          <div class="sm:col-span-4">
            <label for="edit-ev-title-${idx}" class="block text-[11px] font-medium text-zinc-600">ชื่อรายการที่ ${idx + 1}</label>
            <input id="edit-ev-title-${idx}" type="text" data-ev-id="${escapeHtml(ev.id)}" data-ev-field="title" value="${escapeHtml(ev.title)}" placeholder="ชื่อเอกสารหรือหลักฐาน..." class="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-black" />
          </div>
          <div class="sm:col-span-2">
            <label for="edit-ev-type-${idx}" class="block text-[11px] font-medium text-zinc-600">ประเภท</label>
            <select id="edit-ev-type-${idx}" data-ev-id="${escapeHtml(ev.id)}" data-ev-field="fileType" class="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-sm text-black">
              ${['PDF', 'รูปภาพ', 'Google Docs', 'Google Slides', 'Google Drive', 'Canva', 'เอกสาร']
                .map(
                  (ft) =>
                    `<option value="${ft}" ${ev.fileType === ft ? 'selected' : ''}>${ft}</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="sm:col-span-2">
            <label for="edit-ev-date-${idx}" class="block text-[11px] font-medium text-zinc-600">วันที่บันทึก</label>
            <input id="edit-ev-date-${idx}" type="date" data-ev-id="${escapeHtml(ev.id)}" data-ev-field="recordedDate" value="${escapeHtml(ev.recordedDate)}" class="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-xs text-black tabular-nums" />
          </div>
          <div class="sm:col-span-3">
            <label for="edit-ev-url-${idx}" class="block text-[11px] font-medium text-zinc-600">URL ลิงก์ Drive / Docs / Canva</label>
            <input id="edit-ev-url-${idx}" type="url" data-ev-id="${escapeHtml(ev.id)}" data-ev-field="linkUrl" value="${escapeHtml(ev.linkUrl)}" placeholder="https://..." class="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs text-black" />
          </div>
          <div class="flex items-end justify-end sm:col-span-1">
            <button type="button" data-del-ev="${escapeHtml(ev.id)}" aria-label="ลบหลักฐาน ${escapeHtml(ev.title || String(idx + 1))}" class="rounded-lg p-2 text-zinc-500 hover:bg-red-50 hover:text-red-600">
              ${iconSvg('trash-2', 'h-4 w-4')}
            </button>
          </div>
        </div>`
      )
      .join('');

    const attGridHtml =
      draft.attachments.length === 0
        ? ''
        : `<div class="grid gap-4 sm:grid-cols-3">
            ${draft.attachments
              .map((att, idx) => {
                const url = safeUrl(att.url);
                const body =
                  att.kind === 'image'
                    ? `<img src="${escapeHtml(url)}" alt="${escapeHtml(att.name)}" class="aspect-[4/3] w-full rounded object-cover bg-zinc-100" />`
                    : att.kind === 'canva'
                      ? `<div class="flex aspect-[4/3] flex-col items-center justify-center gap-1.5 rounded bg-gradient-to-br from-[#00C4CC]/15 to-[#742B90]/15 p-3 text-center">
                          ${iconSvg('palette', 'h-7 w-7 text-[#742B90]')}
                          <span class="line-clamp-2 text-xs font-bold text-black">${escapeHtml(att.name)}</span>
                          <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="text-[11px] font-semibold text-[#742B90] hover:underline">เปิดตรวจสอบใน Canva</a>
                        </div>`
                      : `<div class="flex aspect-[4/3] items-center justify-center rounded bg-[#F7F1FA] text-xs font-bold text-[#742B90]">PDF: ${escapeHtml(att.name)}</div>`;
                return `<div class="rounded-lg border border-zinc-200 p-3 space-y-2">
                  ${body}
                  <input type="text" data-att-caption-idx="${idx}" aria-label="คำบรรยายไฟล์ ${escapeHtml(att.name)}" value="${escapeHtml(att.caption)}" placeholder="คำบรรยายภาพ..." class="w-full rounded border border-zinc-300 px-2.5 py-1.5 text-xs text-black" />
                  <div class="flex items-center justify-between text-[11px] text-zinc-500">
                    <span class="truncate">${escapeHtml(att.name)}</span>
                    <button type="button" data-del-att-edit="${escapeHtml(att.id)}" class="font-semibold text-red-600 hover:underline shrink-0">ลบภาพ</button>
                  </div>
                </div>`;
              })
              .join('')}
          </div>`;

    const metricsHtml = draft.studentMetrics
      .map(
        (m, idx) => `<div class="flex gap-2 rounded-lg border border-zinc-200 p-2.5">
          <div class="flex-1 space-y-1.5">
            <input type="text" data-metric-idx="${idx}" data-metric-field="label" aria-label="ชื่อตัวชี้วัดที่ ${idx + 1}" placeholder="ชื่อตัวชี้วัด" value="${escapeHtml(m.label)}" class="w-full rounded border border-zinc-300 px-2 py-1 text-xs text-black" />
            <input type="text" data-metric-idx="${idx}" data-metric-field="value" aria-label="ค่าผลลัพธ์ตัวชี้วัดที่ ${idx + 1}" placeholder="ค่าผลลัพธ์ (เช่น 29 / 30 คะแนน)" value="${escapeHtml(m.value)}" class="w-full rounded border border-zinc-300 px-2 py-1 text-xs font-bold text-[#742B90]" />
          </div>
          <button type="button" data-del-metric="${idx}" aria-label="ลบสถิติ" class="self-start p-1 text-zinc-400 hover:text-red-600">
            ${iconSvg('trash-2', 'h-3.5 w-3.5')}
          </button>
        </div>`
      )
      .join('');

    container.innerHTML = `<form id="topic-edit-form" class="km-page">
      ${renderPageHeroHeaderHtml({
        tag: 'header',
        bannerUrl: state.profile.bannerUrl,
        eyebrowHtml: `โหมดแก้ไขข้อมูล (รูปแบบ edit.jpg) · ${escapeHtml(draft.domainTitle)}`,
        titleHtml: `แก้ไขหมวด: ${escapeHtml(draft.menuTitle || 'ระบุชื่อหัวข้อ')}`,
        actionsHtml: `<button type="button" data-edit-cancel="true" class="km-btn-hero-ghost">
            ${iconSvg('arrow-left', 'h-3.5 w-3.5')}
            <span>ยกเลิก</span>
          </button>
          <button type="submit" class="km-btn-hero-gold">
            ${iconSvg('save', 'h-3.5 w-3.5')}
            <span>บันทึกข้อมูล</span>
          </button>`,
      })}

      <section class="km-card">
        <div class="km-card-head-soft">
          <h2 class="km-h2">1. ข้อมูลหน้าปกหัวข้อ และรหัสเมนู (menu_id)</h2>
        </div>
        <div class="km-card-body grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div class="sm:col-span-2">
            <label for="edit-menu-title" class="km-label">ชื่อหัวข้อ / เมนู *</label>
            <input id="edit-menu-title" type="text" value="${escapeHtml(draft.menuTitle)}" class="km-input" />
            ${errors.menuTitle ? `<p class="mt-1 text-xs text-red-600">${escapeHtml(errors.menuTitle)}</p>` : ''}
          </div>
          <div class="sm:col-span-2">
            <label for="edit-menu-id" class="km-label">รหัสเมนู (menu_id จากชื่อเมนู) *</label>
            <div class="mt-1 flex gap-2">
              <input id="edit-menu-id" type="text" value="${escapeHtml(draft.id)}" class="km-input !mt-0 flex-1 font-mono text-xs" />
              <button type="button" id="edit-gen-id-btn" class="km-btn-secondary">สร้าง ID จากชื่อเมนู</button>
            </div>
            ${errors.id ? `<p class="mt-1 text-xs text-red-600">${escapeHtml(errors.id)}</p>` : ''}
          </div>
          <div class="sm:col-span-2">
            <label for="edit-category-id" class="km-label">หมวดหมู่เมนู (Category)</label>
            <select id="edit-category-id" class="km-input">
              ${categories
                .map(
                  (cat) =>
                    `<option value="${escapeHtml(cat.id)}" ${draft.domainId === cat.id ? 'selected' : ''}>${escapeHtml(cat.title)} (${escapeHtml(formatCategoryIndicatorsLabel(cat.id, cat.indicatorsLabel))})</option>`
                )
                .join('')}
            </select>
          </div>
          <div>
            <label for="edit-academic-year" class="km-label">ปีการศึกษา *</label>
            <input id="edit-academic-year" type="text" value="${escapeHtml(draft.academicYear)}" class="km-input tabular-nums" />
            ${errors.academicYear ? `<p class="mt-1 text-xs text-red-600">${escapeHtml(errors.academicYear)}</p>` : ''}
          </div>
          <div>
            <label for="edit-fiscal-year" class="km-label">ปีงบประมาณ *</label>
            <input id="edit-fiscal-year" type="text" value="${escapeHtml(draft.fiscalYear)}" class="km-input tabular-nums" />
            ${errors.fiscalYear ? `<p class="mt-1 text-xs text-red-600">${escapeHtml(errors.fiscalYear)}</p>` : ''}
          </div>
          <div class="sm:col-span-2">
            <label for="edit-indicator-code" class="km-label">รหัสตัวชี้วัด</label>
            <input id="edit-indicator-code" type="text" value="${escapeHtml(draft.indicatorCode)}" class="km-input" />
          </div>
          <div class="sm:col-span-2">
            <label for="edit-status" class="km-label">สถานะความสมบูรณ์</label>
            <select id="edit-status" class="km-input">
              <option value="ครบถ้วน" ${draft.status === 'ครบถ้วน' ? 'selected' : ''}>ครบถ้วน</option>
              <option value="กำลังดำเนินการ" ${draft.status === 'กำลังดำเนินการ' ? 'selected' : ''}>กำลังดำเนินการ</option>
              <option value="รอตรวจสอบ" ${draft.status === 'รอตรวจสอบ' ? 'selected' : ''}>รอตรวจสอบ</option>
            </select>
          </div>
        </div>
      </section>

      <section class="km-card">
        <div class="km-card-head-soft">
          <h2 class="km-h2">2. คำอธิบายและวัตถุประสงค์</h2>
        </div>
        <div class="km-card-body space-y-4">
          <div>
            <label for="edit-description" class="km-label">คำอธิบายหัวข้อ *</label>
            <textarea id="edit-description" rows="3" class="km-input">${escapeHtml(draft.description)}</textarea>
            ${errors.description ? `<p class="mt-1 text-xs text-red-600">${escapeHtml(errors.description)}</p>` : ''}
          </div>
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <span class="km-label">รายการวัตถุประสงค์ *</span>
              <button type="button" id="edit-add-obj" class="inline-flex items-center gap-1 text-xs font-semibold text-[#742B90] hover:underline">
                ${iconSvg('plus', 'h-3.5 w-3.5')}
                <span>เพิ่มวัตถุประสงค์</span>
              </button>
            </div>
            ${objRowsHtml}
            ${errors.objectives ? `<p class="text-xs text-red-600">${escapeHtml(errors.objectives)}</p>` : ''}
          </div>
        </div>
      </section>

      <section class="km-card">
        <div class="km-card-head-soft">
          <h2 class="km-h2">3. ตารางสรุปรายการหลักฐาน</h2>
          <button type="button" id="edit-add-ev" class="km-btn-primary">
            ${iconSvg('file-plus', 'h-3.5 w-3.5')}
            <span>เพิ่มรายการหลักฐาน</span>
          </button>
        </div>
        <div class="km-card-body space-y-3">${evidenceRowsHtml}</div>
      </section>

      <section class="km-card">
        <div class="km-card-head-soft">
          <h2 class="km-h2">4. ภาพหลักฐาน / PDF และลิงก์ Google Workspace &amp; Canva</h2>
          <div class="flex flex-wrap gap-2">
            <label for="edit-local-upload" class="km-btn-secondary cursor-pointer">
              ${iconSvg('image-plus', 'h-4 w-4')}
              <span>อัปโหลดรูปภาพ / PDF (ในเครื่อง)</span>
              <input id="edit-local-upload" type="file" accept="image/*,.pdf" class="sr-only" />
            </label>
            <label for="edit-drive-upload" class="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white ${
              isAppsScriptConnected ? 'cursor-pointer bg-[#742B90] hover:bg-[#531D69]' : 'cursor-not-allowed bg-zinc-400'
            }" title="${
              isAppsScriptConnected
                ? 'อัปโหลดไปยัง Google Drive ผ่าน Apps Script ทันที'
                : 'กรุณาตั้งค่า Web App URL ของ Apps Script ก่อนอัปโหลดขึ้น Drive'
            }">
              ${iconSvg('cloud-upload', 'h-4 w-4')}
              <span>${uploadingDrive ? 'กำลังอัปโหลด...' : 'อัปโหลดขึ้น Google Drive'}</span>
              <input id="edit-drive-upload" type="file" accept="image/*,.pdf" ${
                !isAppsScriptConnected || uploadingDrive ? 'disabled' : ''
              } class="sr-only" />
            </label>
          </div>
        </div>

        <div class="km-card-body space-y-5">
          <div class="km-subcard space-y-2.5">
            <div class="flex items-center gap-2 text-xs font-bold text-[#431853]">
              ${iconSvg('palette', 'h-4 w-4 text-[#00C4CC]')}
              <span>เชื่อมต่องานออกแบบและภาพหลักฐานจาก Canva</span>
            </div>
            <div class="grid gap-2.5 sm:grid-cols-12">
              <input id="canva-link-input" type="url" aria-label="ลิงก์งานออกแบบ Canva" placeholder="วางลิงก์ Canva (เช่น https://www.canva.com/design/.../view)" value="${escapeHtml(canvaLinkInput)}" class="km-input !mt-0 text-xs sm:col-span-6" />
              <input id="canva-title-input" type="text" aria-label="ชื่องานออกแบบ Canva" placeholder="ชื่อภาพหลักฐาน / สื่อ Canva (ไม่บังคับ)" value="${escapeHtml(canvaTitleInput)}" class="km-input !mt-0 text-xs sm:col-span-4" />
              <button type="button" id="edit-add-canva" class="km-btn-primary sm:col-span-2">
                ${iconSvg('plus', 'h-3.5 w-3.5')}
                <span>เพิ่มจาก Canva</span>
              </button>
            </div>
            ${canvaError ? `<p class="text-xs text-red-600">${escapeHtml(canvaError)}</p>` : ''}
          </div>

          ${uploadError ? `<div class="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">${escapeHtml(uploadError)}</div>` : ''}
          ${attGridHtml}

          <div class="grid gap-3 border-t border-[#E7D8EF] pt-4 sm:grid-cols-2">
            <div>
              <label for="edit-drive-url" class="km-label">ลิงก์โฟลเดอร์ Google Drive</label>
              <input id="edit-drive-url" type="url" value="${escapeHtml(draft.workspaceLinks.driveFolderUrl)}" class="km-input text-xs" />
            </div>
            <div>
              <label for="edit-docs-url" class="km-label">ลิงก์ Google Docs</label>
              <input id="edit-docs-url" type="url" value="${escapeHtml(draft.workspaceLinks.docsUrl)}" class="km-input text-xs" />
            </div>
            <div>
              <label for="edit-slides-url" class="km-label">ลิงก์ Google Slides</label>
              <input id="edit-slides-url" type="url" value="${escapeHtml(draft.workspaceLinks.slidesUrl)}" class="km-input text-xs" />
            </div>
            <div>
              <label for="edit-canva-url" class="km-label">ลิงก์ Canva (งานออกแบบ / สื่อการสอน / อินโฟกราฟิก)</label>
              <input id="edit-canva-url" type="url" placeholder="https://www.canva.com/design/..." value="${escapeHtml(draft.workspaceLinks.canvaUrl ?? '')}" class="km-input text-xs" />
            </div>
          </div>
        </div>
      </section>

      <section class="km-card">
        <div class="km-card-head-soft">
          <h2 class="km-h2">5. ผลลัพธ์ที่เกิดกับนักเรียน</h2>
          <button type="button" id="edit-add-metric" class="km-btn-secondary">+ เพิ่มตัวเลขสถิติ</button>
        </div>
        <div class="km-card-body space-y-4">
          <div class="grid gap-3 sm:grid-cols-3">${metricsHtml}</div>
          <textarea id="edit-outcomes" rows="3" aria-label="สรุปผลลัพธ์ที่เกิดกับนักเรียน" placeholder="สรุปผลลัพธ์เชิงคุณภาพและเชิงปริมาณที่เกิดกับผู้เรียน..." class="km-input">${escapeHtml(draft.studentOutcomes)}</textarea>
        </div>
      </section>

      <section class="km-card">
        <div class="km-card-head-soft">
          <div>
            <span class="block text-xs font-bold text-[#742B90]">06. บทเรียนและการพัฒนาต่อเนื่อง</span>
            <h2 class="km-h2 mt-0.5">การสะท้อนผลและแนวทางพัฒนาต่อยอด</h2>
          </div>
        </div>
        <div class="km-card-body grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
          <div class="km-subcard">
            <h3 class="km-h3 text-[#065f46]">จุดเด่นและความสำเร็จ</h3>
            <textarea id="edit-reflection" rows="4" aria-label="จุดเด่นและความสำเร็จ" placeholder="ระบุจุดเด่นและปัจจัยความสำเร็จของการดำเนินงานในหมวดนี้..." class="km-input text-sm leading-relaxed">${escapeHtml(draft.reflection)}</textarea>
          </div>
          <div class="km-subcard">
            <h3 class="km-h3 text-[#92400e]">สิ่งที่ควรปรับปรุงพัฒนา</h3>
            <textarea id="edit-improvement" rows="4" aria-label="สิ่งที่ควรปรับปรุงพัฒนา" placeholder="ระบุประเด็นปัญหา อุปสรรค หรือสิ่งที่ควรปรับปรุงพัฒนา..." class="km-input text-sm leading-relaxed">${escapeHtml(draft.improvementNotes ?? '')}</textarea>
          </div>
          <div class="km-subcard">
            <h3 class="km-h3">แนวทางพัฒนาต่อยอด</h3>
            <textarea id="edit-next-steps" rows="4" aria-label="แนวทางพัฒนาต่อยอด" placeholder="ระบุแนวทางพัฒนาต่อยอดหรือการขยายผลในภาคเรียนถัดไป..." class="km-input text-sm leading-relaxed">${escapeHtml(draft.nextSteps)}</textarea>
          </div>
        </div>
      </section>

      <div class="flex items-center justify-end gap-3 border-t border-[#E7D8EF] pt-4">
        <button type="button" data-edit-cancel="true" class="km-btn-secondary">ยกเลิก</button>
        <button type="submit" class="km-btn-primary">
          ${iconSvg('save', 'h-4 w-4')}
          <span>บันทึกการเปลี่ยนแปลง</span>
        </button>
      </div>
    </form>`;

    // Live bind array inputs without full re-render so focus stays smooth
    container.querySelectorAll('[data-obj-idx]').forEach((inp) => {
      inp.oninput = () => {
        const idx = Number(inp.dataset.objIdx);
        draft.objectives[idx] = inp.value;
      };
    });

    container.querySelectorAll('[data-ev-id]').forEach((el) => {
      const evId = el.dataset.evId;
      const field = el.dataset.evField;
      el.oninput = () => {
        const row = draft.evidenceRows.find((r) => r.id === evId);
        if (row && field) {
          row[field] = el.value;
        }
      };
    });

    container.querySelectorAll('[data-att-caption-idx]').forEach((inp) => {
      inp.oninput = () => {
        const idx = Number(inp.dataset.attCaptionIdx);
        if (draft.attachments[idx]) draft.attachments[idx].caption = inp.value;
      };
    });

    container.querySelectorAll('[data-metric-idx]').forEach((inp) => {
      inp.oninput = () => {
        const idx = Number(inp.dataset.metricIdx);
        const field = inp.dataset.metricField;
        if (draft.studentMetrics[idx]) draft.studentMetrics[idx][field] = inp.value;
      };
    });

    // Buttons
    container.querySelectorAll('[data-edit-cancel]').forEach((btn) => {
      btn.onclick = () => actions.setEditingTopic(false);
    });

    const genBtn = container.querySelector('#edit-gen-id-btn');
    if (genBtn) {
      genBtn.onclick = () => {
        syncDomToDraft();
        const otherIds = existingTopicIds.filter((id) => id !== topic.id);
        draft.id = generateMenuIdFromTitle(draft.menuTitle, otherIds);
        render();
      };
    }

    const addObjBtn = container.querySelector('#edit-add-obj');
    if (addObjBtn) {
      addObjBtn.onclick = () => {
        syncDomToDraft();
        draft.objectives.push('');
        render();
      };
    }

    container.querySelectorAll('[data-del-obj]').forEach((btn) => {
      btn.onclick = () => {
        syncDomToDraft();
        const idx = Number(btn.dataset.delObj);
        draft.objectives = draft.objectives.filter((_, i) => i !== idx);
        render();
      };
    });

    const addEvBtn = container.querySelector('#edit-add-ev');
    if (addEvBtn) {
      addEvBtn.onclick = () => {
        syncDomToDraft();
        draft.evidenceRows.push({
          id: `ev-${Date.now()}`,
          title: '',
          fileType: 'PDF',
          recordedDate: new Date().toISOString().slice(0, 10),
          linkUrl: '',
          status: 'ครบถ้วน',
          note: '',
        });
        render();
      };
    }

    container.querySelectorAll('[data-del-ev]').forEach((btn) => {
      btn.onclick = () => {
        syncDomToDraft();
        const row = draft.evidenceRows.find((r) => r.id === btn.dataset.delEv);
        if (!row) return;
        actions.openConfirm({
          title: 'ยืนยันการลบรายการหลักฐาน',
          description: `ต้องการลบ "${row.title || 'รายการหลักฐานนี้'}" ออกจากตารางหรือไม่?`,
          confirmLabel: 'ลบรายการ',
          onConfirm: () => {
            draft.evidenceRows = draft.evidenceRows.filter((r) => r.id !== row.id);
            render();
          },
        });
      };
    });

    const localUpload = container.querySelector('#edit-local-upload');
    if (localUpload) {
      localUpload.onchange = async () => {
        const file = localUpload.files?.[0];
        if (!file) return;
        syncDomToDraft();
        uploadError = '';
        const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
        const dataUrl = await readFileAsDataUrl(file);
        draft.attachments.push({
          id: `att-${Date.now()}`,
          name: file.name,
          kind: isPdf ? 'pdf' : 'image',
          url: dataUrl,
          uploadedAt: new Date().toISOString().slice(0, 10),
          caption: isPdf ? 'เอกสาร PDF หลักฐาน' : 'ภาพถ่ายหลักฐานประกอบการประเมิน',
        });
        render();
      };
    }

    const driveUpload = container.querySelector('#edit-drive-upload');
    if (driveUpload) {
      driveUpload.onchange = async () => {
        const file = driveUpload.files?.[0];
        if (!file) return;
        syncDomToDraft();
        uploadingDrive = true;
        uploadError = '';
        render();
        try {
          const uploaded = await uploadFileToDrive(
            appsScriptUrl,
            file,
            driveFolderId
          );
          const isPdf = uploaded.mimeType === 'application/pdf';
          const previewUrl = isPdf
            ? uploaded.webViewLink || 'https://drive.google.com'
            : await readFileAsDataUrl(file);
          draft.attachments.push({
            id: `att-drive-${Date.now()}`,
            name: uploaded.name,
            kind: isPdf ? 'pdf' : 'image',
            url: previewUrl,
            driveFileId: uploaded.id,
            uploadedAt: new Date().toISOString().slice(0, 10),
            caption: 'ซิงค์และจัดเก็บบน Google Drive',
          });
        } catch (err) {
          uploadError = err instanceof Error ? err.message : 'อัปโหลดไปยัง Google Drive ไม่สำเร็จ';
        } finally {
          uploadingDrive = false;
          driveUpload.value = '';
          render();
        }
      };
    }

    const addCanvaBtn = container.querySelector('#edit-add-canva');
    if (addCanvaBtn) {
      addCanvaBtn.onclick = () => {
        syncDomToDraft();
        const normalized = normalizeCanvaUrls(canvaLinkInput);
        if (!normalized.valid) {
          canvaError = normalized.error || 'ลิงก์ Canva ไม่ถูกต้อง';
          render();
          return;
        }
        canvaError = '';
        const nextTitle = canvaTitleInput.trim() || 'งานออกแบบหลักฐานจาก Canva';
        draft.attachments.push({
          id: `att-canva-${Date.now()}`,
          name: nextTitle,
          kind: 'canva',
          url: normalized.viewUrl,
          embedUrl: normalized.embedUrl,
          uploadedAt: new Date().toISOString().slice(0, 10),
          caption: 'เชื่อมต่องานออกแบบและภาพหลักฐานจาก Canva',
        });
        if (!draft.workspaceLinks.canvaUrl?.trim()) {
          draft.workspaceLinks.canvaUrl = normalized.viewUrl;
        }
        canvaLinkInput = '';
        canvaTitleInput = '';
        render();
      };
    }

    container.querySelectorAll('[data-del-att-edit]').forEach((btn) => {
      btn.onclick = () => {
        syncDomToDraft();
        const att = draft.attachments.find((a) => a.id === btn.dataset.delAttEdit);
        if (!att) return;
        actions.openConfirm({
          title: 'ยืนยันการลบไฟล์ภาพ / PDF',
          description: `ต้องการลบไฟล์ "${att.name}" ออกจากหมวดนี้หรือไม่?`,
          confirmLabel: 'ลบไฟล์',
          onConfirm: async () => {
            draft.attachments = draft.attachments.filter((a) => a.id !== att.id);
            await actions.deleteAttachment(topic.id, att);
            render();
          },
        });
      };
    });

    const addMetricBtn = container.querySelector('#edit-add-metric');
    if (addMetricBtn) {
      addMetricBtn.onclick = () => {
        syncDomToDraft();
        draft.studentMetrics.push({ label: '', value: '' });
        render();
      };
    }

    container.querySelectorAll('[data-del-metric]').forEach((btn) => {
      btn.onclick = () => {
        syncDomToDraft();
        const idx = Number(btn.dataset.delMetric);
        draft.studentMetrics = draft.studentMetrics.filter((_, i) => i !== idx);
        render();
      };
    });

    const form = container.querySelector('#topic-edit-form');
    if (form) {
      form.onsubmit = (e) => {
        e.preventDefault();
        syncDomToDraft();
        const trimmedId = draft.id.trim();
        const otherIds = existingTopicIds.filter((id) => id !== topic.id);
        const validation = validateKmTopic({ ...draft, id: trimmedId });
        if (trimmedId && otherIds.includes(trimmedId)) {
          validation.valid = false;
          validation.errors.id = 'รหัสเมนู (menu_id) นี้ถูกใช้งานในเมนูอื่นแล้ว';
        }
        if (!validation.valid) {
          errors = validation.errors;
          render();
          return;
        }
        errors = {};
        const selectedCategory = categories.find((c) => c.id === draft.domainId);
        actions.saveTopic(
          {
            ...draft,
            id: trimmedId,
            menuTitle: draft.menuTitle.trim(),
            academicYear: draft.academicYear.trim(),
            fiscalYear: draft.fiscalYear.trim(),
            indicatorCode: String(draft.indicatorCode || '').trim(),
            description: draft.description.trim(),
            studentOutcomes: String(draft.studentOutcomes || '').trim(),
            reflection: String(draft.reflection || '').trim(),
            improvementNotes: String(draft.improvementNotes || '').trim(),
            nextSteps: String(draft.nextSteps || '').trim(),
            domainTitle: selectedCategory?.title ?? draft.domainTitle,
            indicatorCountLabel: selectedCategory?.indicatorsLabel ?? draft.indicatorCountLabel,
            objectives: draft.objectives.map((o) => o.trim()).filter(Boolean),
            updatedAt: new Date().toISOString().slice(0, 10),
          },
          topic.id
        );
      };
    }
  };

  render();
}
