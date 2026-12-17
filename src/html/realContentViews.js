import {
  ALL_SYLLABUS_ASSIGNMENTS,
  LESSON_PLANS_S22107,
  LESSON_PLANS_S23105,
  NSSC_CURRICULUM_FRAMEWORKS,
  OFFICIAL_APPROVAL_MEMO,
  OFFICIAL_APPROVAL_MEMO_S23105,
  REAL_PDF_DOCUMENTS,
  SUPERVISION_EVALUATION,
  SUPERVISION_EVALUATION_S23105,
  SYLLABUS_S22107,
  SYLLABUS_S23105,
} from '../data/realCurriculumData.js';
import { escapeHtml, safeUrl } from './dom.js';
import { iconSvg } from './icons.js';

// Interactive per-topic UI state preserved across re-renders
let activeLessonSubMenu = 'plans';
export function getActiveLessonSubMenu() {
  return activeLessonSubMenu;
}
export function setActiveLessonSubMenu(sub) {
  if (sub === 'syllabus' || sub === 'plans' || sub === 'assessment') {
    activeLessonSubMenu = sub;
  }
}
let activeSyllabusTab = 'S22107';
export function setActiveSyllabusTab(tab) {
  activeSyllabusTab = tab;
}
let activeLessonSubject = 'S22107';
export function setActiveLessonSubject(sub) {
  if (sub === 'S22107' || sub === 'S23105') {
    activeLessonSubject = sub;
    activeLessonUnitNumber = 1;
  }
}
let activeAssessSubject = 'S22107';
let activeSupervisionSubject = 'S22107';
let showSyllabusPdfPreview = false;
let activeLessonUnitNumber = 1;
let showLessonPdfPreview = false;
let activeAssignmentFilter = 'all';
let activeArchivePdfId = REAL_PDF_DOCUMENTS[0]?.id ?? 'pdf-plan-s22107';

function renderPdfEmbedBox(pdfUrl, title) {
  const href = safeUrl(pdfUrl);
  if (!href) return '';
  return `<div class="km-card mt-4">
    <div class="km-card-head-soft text-xs">
      <span class="km-h3">เอกสารต้นฉบับ: ${escapeHtml(title)}</span>
      <div class="flex items-center gap-3">
        <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="km-btn-primary">
          <span>เปิดเต็มหน้าจอ</span>
          ${iconSvg('external-link', 'h-3.5 w-3.5')}
        </a>
        <a href="${escapeHtml(href)}" download class="km-btn-secondary">
          ${iconSvg('download', 'h-3.5 w-3.5')}
          <span>ดาวน์โหลด PDF</span>
        </a>
      </div>
    </div>
    <iframe src="${escapeHtml(href)}" title="${escapeHtml(title)}" class="h-[520px] w-full border-0 bg-zinc-100"></iframe>
  </div>`;
}

function renderSyllabusView() {
  const s = activeSyllabusTab === 'S22107' ? SYLLABUS_S22107 : SYLLABUS_S23105;
  const totalHours = s.scheduleRows.reduce((sum, r) => sum + r.hours, 0);
  const totalWeight = s.scheduleRows.reduce((sum, r) => sum + r.weightScore, 0);

  return `<div class="km-page">
    <!-- Subject Switcher -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <div class="flex flex-wrap gap-2">
          <button type="button" data-syllabus-tab="S22107" class="${
            activeSyllabusTab === 'S22107' ? 'km-btn-primary' : 'km-btn-secondary'
          }">ส22107 เศรษฐศาสตร์ 2 (ม.2 · 8 ตัวชี้วัด)</button>
          <button type="button" data-syllabus-tab="S23105" class="${
            activeSyllabusTab === 'S23105' ? 'km-btn-primary' : 'km-btn-secondary'
          }">ส23105 ศาสนา ศีลธรรม จริยธรรม 6 (ม.3 · 10 ตัวชี้วัด)</button>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" id="toggle-syllabus-pdf" class="km-btn-secondary">
            ${iconSvg('file-text', 'h-3.5 w-3.5')}
            <span>${showSyllabusPdfPreview ? 'ซ่อนเอกสาร PDF ต้นฉบับ' : 'เปิดอ่าน PDF โครงการสอน'}</span>
          </button>
          <a href="${escapeHtml(safeUrl(s.pdfUrl))}" target="_blank" rel="noopener noreferrer" class="km-btn-secondary">
            <span>ไฟล์ PDF ฉบับเต็ม</span>
            ${iconSvg('external-link', 'h-3.5 w-3.5')}
          </a>
        </div>
      </div>

      <div class="km-card-body">
        <dl class="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div class="km-subcard">
            <dt class="km-meta-label">รหัสวิชา / รายวิชา</dt>
            <dd class="km-meta-value">${escapeHtml(s.subjectCode)} ${escapeHtml(s.subjectName)}</dd>
          </div>
          <div class="km-subcard">
            <dt class="km-meta-label">หน่วยกิต / เวลาเรียน</dt>
            <dd class="km-meta-value tabular-nums">${s.credits.toFixed(1)} หน่วยกิต · ${s.hoursPerWeek} ชม./สัปดาห์ (${s.totalHours} ชม.)</dd>
          </div>
          <div class="km-subcard">
            <dt class="km-meta-label">ระดับชั้น / ภาคเรียน</dt>
            <dd class="km-meta-value">${escapeHtml(s.gradeLevel)}</dd>
          </div>
          <div class="km-subcard">
            <dt class="km-meta-label">ครูผู้สอนในโครงการสอน</dt>
            <dd class="km-meta-value text-[#431853]">${escapeHtml(s.teachers.join(', '))}</dd>
          </div>
        </dl>

        ${showSyllabusPdfPreview ? renderPdfEmbedBox(s.pdfUrl, `โครงการสอน ${s.subjectCode} ${s.subjectName}`) : ''}
      </div>
    </section>

    <!-- Course Description + Indicators -->
    <div class="grid gap-5 lg:grid-cols-12">
      <section class="km-card lg:col-span-5">
        <div class="km-card-head-soft">
          <h2 class="km-h2">คำอธิบายรายวิชา (${escapeHtml(s.subjectCode)})</h2>
        </div>
        <div class="km-card-body km-prose space-y-2.5">
          ${s.courseDescription.map((para) => `<p>${escapeHtml(para)}</p>`).join('')}
        </div>
      </section>

      <section class="km-card lg:col-span-7">
        <div class="km-card-head-soft">
          <h2 class="km-h2">มาตรฐานการเรียนรู้และตัวชี้วัด</h2>
          <span class="font-mono text-xs font-bold text-[#742B90] tabular-nums">รวม ${s.indicators.length} ตัวชี้วัด</span>
        </div>
        <div class="km-card-body">
          <ol class="divide-y divide-[#E7D8EF] text-sm">
            ${s.indicators
              .map(
                (ind, i) => `<li class="flex gap-3 py-2.5">
                  <span class="w-6 shrink-0 font-mono font-bold text-[#742B90] tabular-nums">${i + 1}.</span>
                  <div>
                    <span class="font-mono font-bold text-[#431853]">${escapeHtml(ind.code)}</span>
                    <span class="ml-1.5 text-[#1F2937]">${escapeHtml(ind.description)}</span>
                  </div>
                </li>`
              )
              .join('')}
          </ol>
        </div>
      </section>
    </div>

    <!-- 20-Week / Unit Teaching Schedule -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h2 class="km-h2">กำหนดการสอนและกิจกรรมตลอดภาคเรียน (${escapeHtml(s.semester)})</h2>
        <span class="font-mono text-xs font-bold text-[#742B90] tabular-nums">รวม ${totalHours} ชั่วโมง · ${totalWeight} คะแนน</span>
      </div>
      <div class="km-table-wrap rounded-none border-0">
        <table class="km-table">
          <caption class="sr-only">กำหนดการสอนและกิจกรรมตลอดภาคเรียน ${escapeHtml(s.subjectCode)}</caption>
          <thead>
            <tr>
              <th scope="col" class="whitespace-nowrap">สัปดาห์ / หน่วย</th>
              <th scope="col">หน่วยการเรียนรู้ / รายการ</th>
              <th scope="col" class="whitespace-nowrap">ตัวชี้วัด</th>
              <th scope="col">สาระสำคัญ / ความคิดรวบยอด</th>
              <th scope="col" class="text-right whitespace-nowrap">เวลา (ชม.)</th>
              <th scope="col" class="text-right whitespace-nowrap">คะแนน</th>
            </tr>
          </thead>
          <tbody>
            ${s.scheduleRows
              .map(
                (row) => `<tr class="${row.isExam ? '!bg-[#FAF6FB] font-semibold' : ''}">
                  <td class="font-mono text-[#431853] whitespace-nowrap tabular-nums">${escapeHtml(row.weeksOrOrder)}</td>
                  <td class="font-bold text-[#2A0F35]">${escapeHtml(row.unitTitle)}</td>
                  <td class="font-mono text-[#742B90] whitespace-nowrap">${escapeHtml(row.indicators)}</td>
                  <td class="text-[#1F2937]">${escapeHtml(row.coreConcept)}</td>
                  <td class="text-right font-mono tabular-nums">${row.hours}</td>
                  <td class="text-right font-mono font-bold text-[#742B90] tabular-nums">${row.weightScore}</td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </section>

    <!-- Score Ratio, Assessment Matrix, Signatories -->
    <div class="grid gap-5 lg:grid-cols-12">
      <section class="km-card lg:col-span-5 flex flex-col">
        <div class="km-card-head-soft">
          <h2 class="km-h2">โครงสร้างอัตราส่วนคะแนน</h2>
        </div>
        <div class="km-card-body space-y-4">
          <div class="grid grid-cols-2 gap-3 text-center">
            <div class="km-subcard">
              <div class="km-meta-label">ระหว่างภาค : ปลายภาค</div>
              <div class="mt-1 font-mono text-lg font-bold text-[#742B90] tabular-nums">${escapeHtml(s.ratioMidtermToFinal)}</div>
            </div>
            <div class="km-subcard">
              <div class="km-meta-label">อัตราส่วน K : P : A</div>
              <div class="mt-1 font-mono text-lg font-bold text-[#742B90] tabular-nums">${escapeHtml(s.ratioKpa)}</div>
            </div>
          </div>
          <div class="space-y-2 text-xs">
            ${s.scoreBreakdown
              .map(
                (item) => `<div class="flex items-center justify-between border-b border-[#E7D8EF]/70 py-1.5">
                  <span class="text-[#1F2937]">${escapeHtml(item.label)}</span>
                  <span class="font-mono font-bold text-[#431853] tabular-nums">${item.score} คะแนน</span>
                </div>`
              )
              .join('')}
            <div class="flex items-center justify-between pt-1 font-bold text-[#742B90]">
              <span>รวมคะแนนทั้งสิ้น</span>
              <span class="font-mono tabular-nums">100 คะแนน</span>
            </div>
          </div>
          <div class="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <span class="font-bold">เกณฑ์ภาระงาน: </span>${escapeHtml(s.missingWorkRule)}
          </div>
        </div>
      </section>

      <section class="km-card lg:col-span-7 flex flex-col justify-between">
        <div>
          <div class="km-card-head-soft">
            <h2 class="km-h2">5.1 แผนการวัดและประเมินผล</h2>
          </div>
          <div class="km-table-wrap rounded-none border-0">
            <table class="km-table">
              <caption class="sr-only">แผนการวัดและประเมินผล ${escapeHtml(s.subjectCode)}</caption>
              <thead>
                <tr>
                  <th scope="col">การประเมิน</th>
                  <th scope="col" class="text-right">คะแนน</th>
                  <th scope="col">วิธีวัด / เครื่องมือ</th>
                  <th scope="col">ตัวชี้วัด / เวลา</th>
                </tr>
              </thead>
              <tbody>
                ${s.assessmentRows
                  .map(
                    (ar) => `<tr>
                      <td class="font-bold text-[#2A0F35] whitespace-nowrap">${escapeHtml(ar.phase)}</td>
                      <td class="text-right font-mono font-bold text-[#742B90] tabular-nums">${ar.score}</td>
                      <td>
                        <div class="font-semibold text-[#1F2937]">${escapeHtml(ar.method)}</div>
                        <div class="text-[11px] text-zinc-500">${escapeHtml(ar.tools)}</div>
                      </td>
                      <td>
                        <div class="font-mono text-[11px]">${escapeHtml(ar.indicators)}</div>
                        <div class="text-[11px] text-zinc-500 tabular-nums">${escapeHtml(ar.durationOrFrequency)}</div>
                      </td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
        <div class="grid gap-3 border-t border-[#E7D8EF] bg-[#FAF6FB] px-5 py-3 text-[11px] text-zinc-700 sm:grid-cols-3">
          <div><span class="km-meta-label">หัวหน้ากลุ่มสาระฯ:</span><div class="font-bold text-[#2A0F35]">${escapeHtml(s.departmentHead)} <span class="font-medium text-emerald-700">(ลงนามแล้ว)</span></div></div>
          <div><span class="km-meta-label">รองผู้อำนวยการฝ่ายวิชาการ:</span><div class="font-bold text-[#2A0F35]">${escapeHtml(s.deputyDirector)} <span class="font-normal text-amber-700">(รอลงนามพิจารณาอนุมัติ)</span></div></div>
          <div><span class="km-meta-label">ผู้อำนวยการโรงเรียน:</span><div class="font-bold text-[#2A0F35]">${escapeHtml(s.director)} <span class="font-normal text-amber-700">(รอลงนามพิจารณาอนุมัติ)</span></div></div>
        </div>
      </section>
    </div>

    ${
      Array.isArray(s.unitAssessmentRows) && s.unitAssessmentRows.length > 0
        ? `<section class="km-card">
            <div class="km-card-head-soft">
              <h2 class="km-h2">แผนการวัดและประเมินผลรายหน่วย (หน้า 18 เล่มแผนฯ ${escapeHtml(s.subjectCode)})</h2>
              ${
                s.planPdfUrl
                  ? `<a href="${escapeHtml(safeUrl(s.planPdfUrl))}" target="_blank" rel="noopener noreferrer" class="km-btn-secondary">
                      <span>เปิดอ่านเล่มแผนฯ ${escapeHtml(s.subjectCode)} (62 หน้า)</span>
                      ${iconSvg('external-link', 'h-3.5 w-3.5')}
                    </a>`
                  : ''
              }
            </div>
            <div class="km-table-wrap rounded-none border-0">
              <table class="km-table">
                <caption class="sr-only">แผนการวัดและประเมินผลรายหน่วย ${escapeHtml(s.subjectCode)}</caption>
                <thead>
                  <tr>
                    <th scope="col" class="whitespace-nowrap">หน่วย / รายการ</th>
                    <th scope="col">ชื่อหน่วยการเรียนรู้</th>
                    <th scope="col" class="text-right whitespace-nowrap">เวลา (ชม.)</th>
                    <th scope="col" class="text-right whitespace-nowrap">คะแนน</th>
                    <th scope="col">ชิ้นงาน / ภาระงานและเครื่องมือวัดผล</th>
                  </tr>
                </thead>
                <tbody>
                  ${s.unitAssessmentRows
                    .map(
                      (ur) => `<tr>
                        <td class="font-mono font-bold text-[#742B90] whitespace-nowrap">${escapeHtml(ur.unitLabel)}</td>
                        <td class="font-bold text-[#2A0F35]">${escapeHtml(ur.unitTitle)}</td>
                        <td class="text-right font-mono tabular-nums">${ur.hours}</td>
                        <td class="text-right font-mono font-bold text-[#742B90] tabular-nums">${ur.score}</td>
                        <td>
                          <ul class="list-disc space-y-0.5 pl-4">
                            ${(ur.tasks ?? []).map((tk) => `<li>${escapeHtml(tk)}</li>`).join('')}
                          </ul>
                        </td>
                      </tr>`
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          </section>`
        : ''
    }
  </div>`;
}

function renderLessonPlanView() {
  const plans = activeLessonSubject === 'S23105' ? LESSON_PLANS_S23105 : LESSON_PLANS_S22107;
  const memo = activeLessonSubject === 'S23105' ? OFFICIAL_APPROVAL_MEMO_S23105 : OFFICIAL_APPROVAL_MEMO;
  const pdfDoc =
    activeLessonSubject === 'S23105'
      ? (REAL_PDF_DOCUMENTS[3] ?? REAL_PDF_DOCUMENTS[0])
      : REAL_PDF_DOCUMENTS[0];
  const unit =
    plans.find((u) => (u.planNumber ?? u.unitNumber) === activeLessonUnitNumber) ?? plans[0];
  const activeNum = unit.planNumber ?? unit.unitNumber;

  return `<div class="km-page">
    <!-- Subject Switcher -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <div class="flex flex-wrap gap-2">
          <button type="button" data-lesson-subject="S22107" class="${
            activeLessonSubject === 'S22107' ? 'km-btn-primary' : 'km-btn-secondary'
          }">ส22107 เศรษฐศาสตร์ 2 (8 แผนฯ · 89 หน้า)</button>
          <button type="button" data-lesson-subject="S23105" class="${
            activeLessonSubject === 'S23105' ? 'km-btn-primary' : 'km-btn-secondary'
          }">ส23105 ศาสนาฯ 6 (10 แผนฯ · 6 หน่วย · 62 หน้า)</button>
        </div>
        <span class="font-mono text-xs font-semibold text-[#742B90] tabular-nums">รวม 2 รายวิชา · 18 แผนการสอน</span>
      </div>
    </section>

    <!-- Official Approval Memo Header -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <div>
          <div class="text-xs font-bold text-[#742B90]">บันทึกข้อความขออนุมัติใช้แผนการจัดการเรียนรู้ · ${escapeHtml(memo.docNumber)}</div>
          <h2 class="km-h2 mt-0.5">${escapeHtml(memo.subject)}</h2>
          <p class="mt-0.5 text-xs text-zinc-600">ลงวันที่ ${escapeHtml(memo.dateThai)} · อ้างอิง ${escapeHtml(memo.orderReference)}</p>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <button type="button" id="toggle-lesson-pdf" class="km-btn-secondary">
            ${iconSvg('file-text', 'h-3.5 w-3.5')}
            <span>${showLessonPdfPreview ? `ซ่อนไฟล์ PDF ${pdfDoc.pageCount} หน้า` : `เปิดอ่าน PDF ต้นฉบับ (${pdfDoc.pageCount} หน้า)`}</span>
          </button>
          <a href="${escapeHtml(safeUrl(pdfDoc.url))}" target="_blank" rel="noopener noreferrer" class="km-btn-primary">
            <span>เปิด PDF ฉบับเต็ม</span>
            ${iconSvg('external-link', 'h-3.5 w-3.5')}
          </a>
        </div>
      </div>

      <div class="km-card-body">
        <div class="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div class="km-subcard">
            <div class="km-meta-label">ครูผู้เสนอขออนุมัติ</div>
            <div class="km-meta-value">${escapeHtml(memo.teacherName)}</div>
          </div>
          <div class="km-subcard">
            <div class="km-meta-label">หัวหน้ากลุ่มสาระฯ</div>
            <div class="km-meta-value">${escapeHtml(memo.departmentHeadName)}</div>
            <div class="mt-0.5 text-[11px] text-emerald-700">${escapeHtml(memo.departmentHeadOpinion)}</div>
          </div>
          <div class="km-subcard">
            <div class="km-meta-label">รองผู้อำนวยการฯ ฝ่ายวิชาการ</div>
            <div class="km-meta-value">${escapeHtml(memo.deputyDirectorName)}</div>
            <div class="mt-0.5 text-[11px] text-amber-700">รอลงนามพิจารณาอนุมัติ (ตามเอกสารต้นฉบับ)</div>
          </div>
          <div class="km-subcard">
            <div class="km-meta-label">ผู้อำนวยการโรงเรียนนครสวรรค์</div>
            <div class="km-meta-value">${escapeHtml(memo.directorName)}</div>
            <div class="mt-0.5 text-[11px] text-amber-700">รอลงนามพิจารณาอนุมัติ (ตามเอกสารต้นฉบับ)</div>
          </div>
        </div>

        ${showLessonPdfPreview ? renderPdfEmbedBox(pdfDoc.url, pdfDoc.title) : ''}
      </div>
    </section>

    <!-- Unit / Plan Interactive Selector -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h2 class="km-h2">${
          activeLessonSubject === 'S23105'
            ? 'เลือกดูรายละเอียดแผนการจัดการเรียนรู้ (ครบทั้ง 10 แผน · 6 หน่วย · ส23105 ศาสนาฯ 6)'
            : 'เลือกดูรายละเอียดแผนการจัดการเรียนรู้ (ครบทั้ง 8 หน่วย · ส22107 เศรษฐศาสตร์ 2)'
        }</h2>
        <span class="font-mono text-xs font-semibold text-[#742B90] tabular-nums">กำลังแสดง แผนฯ ที่ ${activeNum} / ${plans.length}</span>
      </div>

      <div class="km-card-body space-y-5">
        <div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          ${plans
            .map((u) => {
              const pNum = u.planNumber ?? u.unitNumber;
              const isActive = pNum === activeNum;
              return `<button type="button" data-lesson-unit="${pNum}" class="flex flex-col rounded-xl border p-3 text-left transition cursor-pointer ${
                isActive
                  ? 'border-[#742B90] bg-[#742B90] text-white shadow-xs'
                  : 'border-[#D5B9E1] bg-[#FAF6FB] text-[#2A0F35] hover:border-[#814297] hover:bg-[#F4ECF7]'
              }">
              <span class="flex w-full items-center justify-between gap-2 text-[11px] font-mono ${isActive ? 'text-[#FDE68A]' : 'text-[#742B90]'}">
                <span>แผนฯ ${pNum}${activeLessonSubject === 'S23105' ? ` (น.${u.unitNumber})` : ''} · ${escapeHtml(u.indicatorCode)}</span>
                <span class="tabular-nums">${u.hoursCover} ชม.</span>
              </span>
              <span class="mt-1 block line-clamp-1 text-xs font-bold">${escapeHtml(u.title)}</span>
            </button>`;
            })
            .join('')}
        </div>

        <!-- Active Unit Detail Card -->
        <div class="km-subcard space-y-5 !p-5">
          <div class="flex flex-col justify-between gap-3 border-b border-[#D5B9E1] pb-4 lg:flex-row lg:items-start">
            <div>
              <div class="text-xs font-mono font-bold text-[#742B90]">${
                unit.unitTitle ? escapeHtml(unit.unitTitle) : `หน่วยการเรียนรู้ที่ ${unit.unitNumber}`
              } · ${escapeHtml(unit.weeksLabel)} · น้ำหนัก ${unit.weightScore} คะแนน</div>
              <h3 class="km-h2 mt-1 text-base sm:text-lg">${escapeHtml(unit.title)} (${escapeHtml(unit.learningAreaTitle)})</h3>
              <p class="mt-1 text-xs text-zinc-700"><span class="font-bold text-[#431853]">ตัวชี้วัด ${escapeHtml(unit.indicatorCode)}:</span> ${escapeHtml(unit.indicatorText)}</p>
            </div>
            <div class="rounded-lg border border-[#D5B9E1] bg-white px-3.5 py-2 text-xs text-right shrink-0">
              <div class="km-meta-label">เวลาจัดการเรียนรู้</div>
              <div class="font-bold text-[#742B90]">${escapeHtml(unit.hoursDetail)}</div>
            </div>
          </div>

          <div class="rounded-xl border border-[#D5B9E1] bg-white p-4">
            <div class="km-h3">สาระสำคัญ / ความคิดรวบยอด</div>
            <p class="km-prose mt-1.5">${escapeHtml(unit.coreConcept)}</p>
          </div>

          <!-- K / P / A Objectives -->
          <div class="grid gap-4 md:grid-cols-3">
            <div class="rounded-xl border border-[#D5B9E1] bg-white p-4">
              <div class="km-h3 text-[#742B90]">ด้านความรู้ (K: Knowledge)</div>
              <ul class="mt-2 list-disc space-y-1.5 pl-4 text-xs text-[#1F2937]">
                ${unit.objectivesK.map((o) => `<li>${escapeHtml(o)}</li>`).join('')}
              </ul>
            </div>
            <div class="rounded-xl border border-[#D5B9E1] bg-white p-4">
              <div class="km-h3">ด้านทักษะ/กระบวนการ (P: Process)</div>
              <ul class="mt-2 list-disc space-y-1.5 pl-4 text-xs text-[#1F2937]">
                ${unit.objectivesP.map((o) => `<li>${escapeHtml(o)}</li>`).join('')}
              </ul>
            </div>
            <div class="rounded-xl border border-[#D5B9E1] bg-white p-4">
              <div class="km-h3 text-emerald-800">ด้านเจตคติ (A: Attitude)</div>
              <ul class="mt-2 list-disc space-y-1.5 pl-4 text-xs text-[#1F2937]">
                ${unit.objectivesA.map((o) => `<li>${escapeHtml(o)}</li>`).join('')}
              </ul>
            </div>
          </div>

          <!-- Teaching Models & Steps -->
          <div class="grid gap-4 lg:grid-cols-12">
            <div class="rounded-xl border border-[#D5B9E1] bg-white p-4 lg:col-span-7 space-y-3">
              <div class="km-h3">กระบวนการจัดการเรียนรู้เชิงรุก (${escapeHtml(unit.teachingModels.join(' / '))})</div>
              <div class="space-y-2.5">
                ${unit.learningSteps
                  .map(
                    (st) => `<div class="km-subcard text-xs">
                      <div class="font-bold text-[#742B90]">${escapeHtml(st.stage)}</div>
                      <p class="km-prose mt-1 text-xs">${escapeHtml(st.detail)}</p>
                    </div>`
                  )
                  .join('')}
              </div>
            </div>

            <div class="rounded-xl border border-[#D5B9E1] bg-white p-4 lg:col-span-5 space-y-3 text-xs">
              <div>
                <div class="km-h3">คำถามชวนคิดประจำหน่วย</div>
                <ul class="mt-1.5 list-disc space-y-1 pl-4 text-zinc-700">
                  ${unit.guidingQuestions.map((q) => `<li>${escapeHtml(q)}</li>`).join('')}
                </ul>
              </div>
              <div class="border-t border-[#E7D8EF] pt-3">
                <div class="km-h3">ใบงาน / สื่อประกอบ &amp; ชิ้นงานที่เกิดกับผู้เรียน</div>
                <ul class="mt-1.5 list-disc space-y-1 pl-4 text-zinc-700">
                  ${unit.worksheetsAndMedia.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}
                </ul>
                <div class="mt-2 rounded bg-[#FAF6FB] px-3 py-2 font-semibold text-[#742B90]">
                  ชิ้นงานหลัก: ${escapeHtml(unit.learningProduct)}
                </div>
              </div>
              <div class="border-t border-[#E7D8EF] pt-3 text-[11px] text-zinc-600">
                <span class="font-bold text-[#431853]">บูรณาการ: </span>${escapeHtml(unit.integrations.join(' · '))}
              </div>
            </div>
          </div>

          <!-- 4-Level Scoring Rubric -->
          <div class="km-card">
            <div class="km-card-head-soft">
              <span class="km-h3">${escapeHtml(unit.rubricTitle)}</span>
            </div>
            <div class="km-table-wrap rounded-none border-0">
              <table class="km-table">
                <caption class="sr-only">${escapeHtml(unit.rubricTitle)}</caption>
                <thead>
                  <tr>
                    <th scope="col" class="w-36">ระดับคุณภาพ</th>
                    <th scope="col">เกณฑ์การให้คะแนน</th>
                  </tr>
                </thead>
                <tbody>
                  ${unit.rubricLevels
                    .map(
                      (rl) => `<tr>
                        <td class="font-bold text-[#742B90] whitespace-nowrap">${escapeHtml(rl.level)}</td>
                        <td class="text-[#1F2937]">${escapeHtml(rl.criteria)}</td>
                      </tr>`
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>`;
}

function renderSupervisionView() {
  const ev =
    activeSupervisionSubject === 'S23105' ? SUPERVISION_EVALUATION_S23105 : SUPERVISION_EVALUATION;
  const threeCount = ev.criteria.filter((c) => c.score === 3).length;
  const twoCount = ev.criteria.filter((c) => c.score === 2).length;

  return `<div class="km-page">
    <!-- Subject Switcher -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <div class="flex flex-wrap gap-2">
          <button type="button" data-sup-subject="S22107" class="${
            activeSupervisionSubject === 'S22107' ? 'km-btn-primary' : 'km-btn-secondary'
          }">ส22107 เศรษฐศาสตร์ 2 (29 / 30 คะแนน)</button>
          <button type="button" data-sup-subject="S23105" class="${
            activeSupervisionSubject === 'S23105' ? 'km-btn-primary' : 'km-btn-secondary'
          }">ส23105 ศาสนาฯ 6 (29 / 30 คะแนน)</button>
        </div>
        <span class="text-xs font-semibold text-emerald-700">ประเมินโดย ${escapeHtml(ev.evaluatorName)} · 22 ต.ค. 2569</span>
      </div>
    </section>

    <!-- Hero Scorecard -->
    <section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div class="km-card km-card-body">
        <div class="km-meta-label">คะแนนรวมผลการตรวจแผนฯ</div>
        <div class="mt-1 font-mono text-2xl font-bold text-[#742B90] tabular-nums">${ev.totalScore} / ${ev.maxTotalScore} คะแนน</div>
        <div class="mt-1 text-xs text-zinc-600">รายวิชา ${escapeHtml(ev.subjectCode)} ${escapeHtml(ev.subjectName)}${ev.gradeNote ? ` · ${escapeHtml(ev.gradeNote)}` : ''}</div>
      </div>
      <div class="km-card km-card-body">
        <div class="km-meta-label">คะแนนเฉลี่ย · ระดับคุณภาพ</div>
        <div class="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">${ev.averageScore.toFixed(2)} · ${escapeHtml(ev.qualityLevel)}</div>
        <div class="mt-1 text-xs text-zinc-600">ช่วงระดับดีมาก (2.50 – 3.00)</div>
      </div>
      <div class="km-card km-card-body">
        <div class="km-meta-label">ผู้ตรวจประเมินแผนการสอน</div>
        <div class="km-meta-value font-bold text-[#2A0F35]">${escapeHtml(ev.evaluatorName)}</div>
        <div class="mt-1 text-xs text-zinc-600">${escapeHtml(ev.evaluatorRole)}</div>
      </div>
      <div class="km-card km-card-body">
        <div class="km-meta-label">วันที่ตรวจและกำหนดเวลาส่ง</div>
        <div class="km-meta-value font-bold text-[#2A0F35]">${escapeHtml(ev.evaluatedDateThai)}</div>
        <div class="mt-1 text-xs font-semibold text-emerald-700">ส่งแผนฯ: ${escapeHtml(ev.submissionTimeliness)}</div>
      </div>
    </section>

    ${
      ev.sourceNote
        ? `<section class="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">${escapeHtml(ev.sourceNote)}</section>`
        : ''
    }

    <!-- 10-Criteria Evaluation Table -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h2 class="km-h2">แบบประเมินแผนการจัดการเรียนรู้ (10 รายการ · เต็มข้อละ 3 คะแนน)</h2>
        <span class="font-mono text-xs font-bold text-[#742B90] tabular-nums">ได้ 3/3 จำนวน ${threeCount} ข้อ · ได้ 2/3 จำนวน ${twoCount} ข้อ</span>
      </div>
      <div class="km-table-wrap rounded-none border-0">
        <table class="km-table">
          <caption class="sr-only">แบบประเมินแผนการจัดการเรียนรู้ ${escapeHtml(ev.subjectCode)}</caption>
          <thead>
            <tr>
              <th scope="col" class="w-16 text-center">ข้อที่</th>
              <th scope="col">รายการประเมินตามเกณฑ์โรงเรียนนครสวรรค์</th>
              <th scope="col" class="w-40">ระดับคะแนน</th>
              <th scope="col" class="w-24 text-right">คะแนนที่ได้</th>
            </tr>
          </thead>
          <tbody>
            ${ev.criteria
              .map((c) => {
                const pct = Math.round((c.score / c.maxScore) * 100);
                return `<tr>
                  <td class="text-center font-mono font-bold text-[#742B90] tabular-nums">${c.no}</td>
                  <td>
                    <div class="font-semibold text-[#2A0F35]">${escapeHtml(c.criterion)}</div>
                    ${c.note ? `<div class="mt-0.5 text-[11px] font-medium text-amber-800">${escapeHtml(c.note)}</div>` : ''}
                  </td>
                  <td>
                    <div class="h-2 w-full overflow-hidden rounded bg-[#E7D8EF]">
                      <div class="h-full ${c.score === 3 ? 'bg-[#742B90]' : 'bg-amber-500'}" style="width:${pct}%"></div>
                    </div>
                  </td>
                  <td class="text-right font-mono font-bold tabular-nums ${
                    c.score === 3 ? 'text-emerald-700' : 'text-amber-700'
                  }">${c.score} / ${c.maxScore}</td>
                </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    </section>

    <!-- Quality Scale Reference + Approval Reference -->
    <div class="grid gap-4 md:grid-cols-3">
      ${ev.qualityScale
        .map((qs) => {
          const active = qs.label === ev.qualityLevel;
          return `<div class="${
            active ? 'km-subcard border-[#742B90] ring-1 ring-[#742B90]/25' : 'km-card km-card-body'
          } text-center">
            <div class="text-xs font-bold ${active ? 'text-[#742B90]' : 'text-zinc-700'}">ระดับ${escapeHtml(qs.label)}</div>
            <div class="mt-1 font-mono text-sm font-bold text-[#2A0F35] tabular-nums">${escapeHtml(qs.range)}</div>
            ${active ? '<div class="mt-1 text-[11px] font-semibold text-emerald-700">ระดับที่ประเมินได้</div>' : ''}
          </div>`;
        })
        .join('')}
    </div>
  </div>`;
}

function renderCurriculumFrameworkView(state) {
  const fw = NSSC_CURRICULUM_FRAMEWORKS;
  return `<div class="km-page">
    <!-- 2-Column Matrix: Core Curriculum 2551 vs World-Class Standard -->
    <div class="grid gap-5 lg:grid-cols-2">
      <section class="km-card">
        <div class="km-card-head-soft">
          <h2 class="km-h2">หลักการและจุดหมายหลักสูตรแกนกลางการศึกษาขั้นพื้นฐาน พ.ศ. 2551</h2>
        </div>
        <div class="km-card-body space-y-4">
          <div>
            <div class="km-h3 text-[#742B90]">หลักการสำคัญ (6 ประการ)</div>
            <ol class="mt-2 list-decimal space-y-1.5 pl-5 km-prose text-xs">
              ${fw.corePrinciples2551.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}
            </ol>
          </div>
          <div class="border-t border-[#E7D8EF] pt-3">
            <div class="km-h3 text-[#742B90]">จุดหมายของหลักสูตร (5 ประการ)</div>
            <ol class="mt-2 list-decimal space-y-1.5 pl-5 km-prose text-xs">
              ${fw.coreGoals2551.map((g) => `<li>${escapeHtml(g)}</li>`).join('')}
            </ol>
          </div>
        </div>
      </section>

      <section class="km-card">
        <div class="km-card-head-soft">
          <h2 class="km-h2">มาตรฐานสากล (World-Class Standard) และทักษะศตวรรษที่ 21</h2>
        </div>
        <div class="km-card-body space-y-4">
          <div class="km-subcard">
            <div class="km-h3 text-[#742B90]">คุณลักษณะผู้เรียนโรงเรียนมาตรฐานสากล (5 ประการ)</div>
            <ol class="mt-2 grid gap-1.5 text-xs font-semibold text-[#2A0F35] sm:grid-cols-2">
              ${fw.worldClassQualities5.map((q, idx) => `<li>${idx + 1}. ${escapeHtml(q)}</li>`).join('')}
            </ol>
          </div>
          <div class="rounded-xl border border-[#E7D8EF] bg-white p-4">
            <div class="km-h3 text-[#742B90]">คุณลักษณะผู้เรียนในศตวรรษที่ 21 (10 ประการตามเอกสารแผนฯ)</div>
            <div class="mt-2 grid gap-2 text-xs text-[#1F2937] sm:grid-cols-2">
              ${fw.century21Characteristics10
                .map((c) => `<div class="rounded border border-[#E7D8EF] bg-[#FAF6FB]/60 px-3 py-1.5 font-medium">${escapeHtml(c)}</div>`)
                .join('')}
            </div>
          </div>
          <div class="rounded-xl border border-[#D5B9E1] bg-[#F4ECF7]/75 p-4 text-xs text-[#431853]">
            <span class="font-bold">วิสัยทัศน์สถานศึกษา: </span>${escapeHtml(OFFICIAL_APPROVAL_MEMO.schoolVision)}
          </div>
        </div>
      </section>
    </div>

    <!-- Actual Taught Subjects Summary -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h2 class="km-h2">รายวิชาตามโครงสร้างหลักสูตรที่รับผิดชอบ (ภาคเรียนที่ 2/2569)</h2>
      </div>
      <div class="km-table-wrap rounded-none border-0">
        <table class="km-table">
          <caption class="sr-only">รายวิชาตามโครงสร้างหลักสูตรที่รับผิดชอบ</caption>
          <thead>
            <tr>
              <th scope="col">รหัสวิชา</th>
              <th scope="col">ชื่อรายวิชา</th>
              <th scope="col">ระดับชั้น</th>
              <th scope="col" class="text-right">หน่วยกิต</th>
              <th scope="col" class="text-right">ชม./สัปดาห์</th>
              <th scope="col">รายละเอียดภาคเรียน</th>
            </tr>
          </thead>
          <tbody>
            ${state.profile.taughtSubjects
              .map(
                (sub) => `<tr>
                  <td class="font-mono font-bold text-[#742B90]">${escapeHtml(sub.code)}</td>
                  <td class="font-semibold text-[#2A0F35]">${escapeHtml(sub.name)}</td>
                  <td>${escapeHtml(sub.gradeLevel)}</td>
                  <td class="text-right font-mono tabular-nums">${sub.credits.toFixed(1)}</td>
                  <td class="text-right font-mono font-bold tabular-nums">${sub.hoursPerWeek}</td>
                  <td class="text-zinc-600">${escapeHtml(sub.semester)}</td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </section>
  </div>`;
}

function renderStudentWorksView() {
  const filtered =
    activeAssignmentFilter === 'all'
      ? ALL_SYLLABUS_ASSIGNMENTS
      : ALL_SYLLABUS_ASSIGNMENTS.filter((a) => a.subjectCode === activeAssignmentFilter);

  return `<div class="km-page">
    <!-- Filter Strip + Missing Work Policy -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <div class="flex flex-wrap gap-2">
          <button type="button" data-assign-filter="all" class="${
            activeAssignmentFilter === 'all' ? 'km-btn-primary' : 'km-btn-secondary'
          }">ทั้งหมด (ส22107 + ส23105)</button>
          <button type="button" data-assign-filter="ส22107" class="${
            activeAssignmentFilter === 'ส22107' ? 'km-btn-primary' : 'km-btn-secondary'
          }">ส22107 เศรษฐศาสตร์ 2 (4 รายการ)</button>
          <button type="button" data-assign-filter="ส23105" class="${
            activeAssignmentFilter === 'ส23105' ? 'km-btn-primary' : 'km-btn-secondary'
          }">ส23105 ศาสนาฯ 6 (3 ชิ้นงาน)</button>
        </div>
        <span class="text-xs font-semibold text-zinc-600 tabular-nums">แสดง ${filtered.length} หัวข้อภาระงาน</span>
      </div>

      <div class="km-card-body grid gap-3 md:grid-cols-2">
        <div class="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <div class="font-bold">ข้อกำหนด ส22107 (ม.2):</div>
          <p class="mt-0.5">${escapeHtml(SYLLABUS_S22107.missingWorkRule)}</p>
        </div>
        <div class="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <div class="font-bold">ข้อกำหนด ส23105 (ม.3):</div>
          <p class="mt-0.5">${escapeHtml(SYLLABUS_S23105.missingWorkRule)}</p>
        </div>
      </div>
    </section>

    <!-- Assignments Table from Official Course Syllabi -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h2 class="km-h2">5.2 ตารางกำหนดภาระงานนักเรียน (หัวข้อ 5.2 ในโครงการสอนจริง)</h2>
      </div>
      <div class="km-table-wrap rounded-none border-0">
        <table class="km-table">
          <caption class="sr-only">ตารางกำหนดภาระงานนักเรียน ส22107 และ ส23105</caption>
          <thead>
            <tr>
              <th scope="col" class="whitespace-nowrap">รายวิชา</th>
              <th scope="col" class="text-center">ที่</th>
              <th scope="col">ชื่องาน / ชิ้นงาน</th>
              <th scope="col" class="whitespace-nowrap">ตัวชี้วัด</th>
              <th scope="col" class="text-center whitespace-nowrap">ประเภท</th>
              <th scope="col" class="whitespace-nowrap">กำหนดส่ง</th>
            </tr>
          </thead>
          <tbody>
            ${filtered
              .map(
                (a) => `<tr>
                  <td class="font-mono font-bold text-[#742B90] whitespace-nowrap">${escapeHtml(a.subjectCode)}</td>
                  <td class="text-center font-mono tabular-nums">${a.no}</td>
                  <td>
                    <div class="font-bold text-[#2A0F35]">${escapeHtml(a.title)}</div>
                    <ul class="mt-1 list-disc space-y-0.5 pl-4 text-[11px] text-zinc-600">
                      ${a.subItems.map((si) => `<li>${escapeHtml(si)}</li>`).join('')}
                    </ul>
                  </td>
                  <td class="font-mono text-[#431853]">${escapeHtml(a.indicators)}</td>
                  <td class="text-center font-bold ${
                    a.workType === 'กลุ่ม' ? 'text-[#742B90]' : 'text-[#1F2937]'
                  }">${escapeHtml(a.workType)}</td>
                  <td class="font-medium text-zinc-700 whitespace-nowrap">${escapeHtml(a.dueDate)}</td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </section>

    <!-- Linked Products per Unit -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h2 class="km-h2">ชิ้นงานและผลผลิตที่เชื่อมโยงกับแผนการจัดการเรียนรู้ ส22107 (หน่วยที่ 1–8)</h2>
      </div>
      <div class="km-card-body grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        ${LESSON_PLANS_S22107.map(
          (u) => `<div class="km-subcard text-xs">
            <div class="font-mono font-bold text-[#742B90]">แผนฯ ${u.unitNumber} · ${escapeHtml(u.indicatorCode)}</div>
            <div class="mt-1 font-bold text-[#2A0F35]">${escapeHtml(u.title)}</div>
            <p class="mt-1 text-zinc-700">${escapeHtml(u.learningProduct)}</p>
          </div>`
        ).join('')}
      </div>
    </section>

    <!-- Linked Products per Plan S23105 -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h2 class="km-h2">ชิ้นงานและผลผลิตที่เชื่อมโยงกับแผนการจัดการเรียนรู้ ส23105 (แผนฯ 1–10 · หน่วย 1–6)</h2>
      </div>
      <div class="km-card-body grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        ${LESSON_PLANS_S23105.map(
          (p) => `<div class="km-subcard text-xs">
            <div class="font-mono font-bold text-[#742B90]">แผนฯ ${p.planNumber} (หน่วย ${p.unitNumber}) · ${escapeHtml(p.indicatorCode)}</div>
            <div class="mt-1 font-bold text-[#2A0F35]">${escapeHtml(p.title)}</div>
            <p class="mt-1 text-zinc-700">${escapeHtml(p.learningProduct)}</p>
          </div>`
        ).join('')}
      </div>
    </section>
  </div>`;
}

function renderMediaAndModelsView() {
  return `<div class="km-page">
    <!-- App-Based Presentation Highlight -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h2 class="km-h2">การใช้เทคโนโลยีและแอปพลิเคชันเพื่อการเรียนรู้ (ส22107 &amp; ส23105)</h2>
      </div>
      <div class="km-card-body">
        <p class="km-prose">
          รายวิชา ส22107 กำหนดเครื่องมือวัดและประเมินผล “แบบประเมินการใช้แอปพลิเคชันเพื่อการเรียนรู้และนำเสนอผลงาน” คู่กับใบงานชุด 1.1–5.4 และแบบทดสอบออนไลน์
          ส่วนรายวิชา ส23105 ใช้กระบวนการเรียนรู้แบบรวมพลัง Co-5STEPs ผสานเทคนิค Jigsaw 7 กลุ่มผู้เชี่ยวชาญ, บทบาทสมมติศาสนพิธี, สไลด์นำเสนอ, ใบงานอริยสัจ 4 และแผ่นพับศาสนาอื่นๆ
        </p>
      </div>
    </section>

    <!-- Unit-by-Unit Active Learning Models & Worksheets Index (S22107) -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h2 class="km-h2">ดัชนีรูปแบบการสอน สื่อ นวัตกรรม และใบงาน (1.1 – 5.4) · ส22107 แผนฯ 1–8</h2>
      </div>
      <div class="km-table-wrap rounded-none border-0">
        <table class="km-table">
          <caption class="sr-only">ดัชนีรูปแบบการสอน สื่อ นวัตกรรม และใบงาน ส22107</caption>
          <thead>
            <tr>
              <th scope="col" class="whitespace-nowrap">แผนฯ</th>
              <th scope="col">หน่วยการเรียนรู้</th>
              <th scope="col">รูปแบบ / เทคนิคการสอน</th>
              <th scope="col">ใบงาน &amp; สื่อประกอบจริงในแผนฯ</th>
              <th scope="col">แหล่งเรียนรู้ที่อ้างอิง</th>
            </tr>
          </thead>
          <tbody>
            ${LESSON_PLANS_S22107.map(
              (u) => `<tr>
                <td class="font-mono font-bold text-[#742B90] whitespace-nowrap">หน่วย ${u.unitNumber}</td>
                <td class="font-bold text-[#2A0F35]">${escapeHtml(u.title)}</td>
                <td class="font-medium text-[#431853]">${escapeHtml(u.teachingModels.join(' + '))}</td>
                <td>
                  <ul class="list-disc space-y-0.5 pl-4">
                    ${u.worksheetsAndMedia.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}
                  </ul>
                </td>
                <td class="text-zinc-600">${escapeHtml(u.sources.join(' / '))}</td>
              </tr>`
            ).join('')}
          </tbody>
        </table>
      </div>
    </section>

    <!-- Unit-by-Unit Active Learning Models & Worksheets Index (S23105) -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h2 class="km-h2">ดัชนีรูปแบบการสอน สื่อ นวัตกรรม และใบงาน · ส23105 ศาสนาฯ 6 (แผนฯ 1–10 · 6 หน่วย)</h2>
      </div>
      <div class="km-table-wrap rounded-none border-0">
        <table class="km-table">
          <caption class="sr-only">ดัชนีรูปแบบการสอน สื่อ นวัตกรรม และใบงาน ส23105</caption>
          <thead>
            <tr>
              <th scope="col" class="whitespace-nowrap">แผนฯ / หน่วย</th>
              <th scope="col">เรื่อง / แผนการจัดการเรียนรู้</th>
              <th scope="col">รูปแบบ / เทคนิคการสอน</th>
              <th scope="col">ใบงาน &amp; สื่อประกอบจริงในแผนฯ</th>
              <th scope="col">แหล่งเรียนรู้ที่อ้างอิง</th>
            </tr>
          </thead>
          <tbody>
            ${LESSON_PLANS_S23105.map(
              (u) => `<tr>
                <td class="font-mono font-bold text-[#742B90] whitespace-nowrap">แผนฯ ${u.planNumber} (หน่วย ${u.unitNumber})</td>
                <td class="font-bold text-[#2A0F35]">${escapeHtml(u.title)}</td>
                <td class="font-medium text-[#431853]">${escapeHtml(u.teachingModels.join(' + '))}</td>
                <td>
                  <ul class="list-disc space-y-0.5 pl-4">
                    ${u.worksheetsAndMedia.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}
                  </ul>
                </td>
                <td class="text-zinc-600">${escapeHtml(u.sources.join(' / '))}</td>
              </tr>`
            ).join('')}
          </tbody>
        </table>
      </div>
    </section>
  </div>`;
}

function renderCharacterView() {
  const fw = NSSC_CURRICULUM_FRAMEWORKS;
  return `<div class="km-page">
    <!-- 9 Desirable Traits Grid -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h2 class="km-h2">คุณลักษณะอันพึงประสงค์ 9 ประการ (ตามแผนการจัดการเรียนรู้โรงเรียนนครสวรรค์)</h2>
        <span class="font-mono text-xs font-bold text-[#742B90]">8 ข้อมาตรฐาน + 1 ข้อเอกลักษณ์สถานศึกษา</span>
      </div>
      <div class="km-card-body grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        ${fw.desirableTraits9
          .map(
            (trait, idx) => `<div class="km-subcard text-xs ${
              idx === 8 ? 'border-[#742B90] !bg-[#F4ECF7]' : ''
            }">
              <span class="font-mono font-bold text-[#742B90] tabular-nums">ข้อ ${idx + 1}</span>
              <div class="mt-1 font-bold text-[#2A0F35]">${escapeHtml(trait)}</div>
            </div>`
          )
          .join('')}
      </div>
    </section>

    <!-- 10-Point Desirable Trait Rubric -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h2 class="km-h2">เกณฑ์การประเมินคุณลักษณะอันพึงประสงค์ / จิตพิสัย (เต็ม ${fw.desirableTraitRubric10.totalScore} คะแนน)</h2>
        <span class="text-xs font-bold text-emerald-700">เกณฑ์ผ่าน: ${escapeHtml(fw.desirableTraitRubric10.passRange)}</span>
      </div>
      <div class="border-b border-[#E7D8EF] bg-white px-5 py-2.5 text-xs text-[#431853]">
        <span class="font-bold">เกณฑ์การตัดสิน (รวม 10 คะแนน):</span>
        <span class="ml-1.5 font-mono">8–10 ดีมาก · 6–7 ดี · 4–5 พอใช้ · 2–3 ปรับปรุง · ผ่านเกณฑ์: 6–10 คะแนน</span>
      </div>
      <div class="km-card-body grid gap-5 lg:grid-cols-2">
        ${fw.desirableTraitRubric10.indicators
          .map(
            (ind) => `<div class="km-card">
              <div class="km-card-head text-xs">
                <span class="km-h2-white text-xs">ด้านที่ประเมิน: ${escapeHtml(ind.name)}</span>
                <span class="font-mono text-xs font-bold text-[#FDE68A] tabular-nums">เต็ม ${ind.maxScore} คะแนน · เกณฑ์ 4 ระดับ</span>
              </div>
              <div class="km-table-wrap rounded-none border-0">
                <table class="km-table">
                  <caption class="sr-only">เกณฑ์การประเมินด้าน${escapeHtml(ind.name)}</caption>
                  <thead>
                    <tr class="sr-only">
                      <th scope="col">ระดับคะแนน</th>
                      <th scope="col">เกณฑ์การประเมิน</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${ind.criteria
                      .map(
                        (c) => `<tr>
                          <th scope="row" class="w-24 text-center font-mono font-bold text-[#742B90] tabular-nums whitespace-nowrap">ระดับ ${c.score}</th>
                          <td>${escapeHtml(c.desc)}</td>
                        </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            </div>`
          )
          .join('')}
      </div>
    </section>

    <!-- 5 Core Competencies Integrated with Character -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h2 class="km-h2">สมรรถนะสำคัญของผู้เรียน 5 ประการ (ตามหลักสูตรแกนกลาง 2551 ในแผนฯ ส22107 และ ส23105)</h2>
      </div>
      <div class="km-card-body grid gap-3 md:grid-cols-2">
        ${fw.coreCompetencies5
          .map(
            (comp, idx) => `<div class="km-subcard text-xs">
              <div class="km-h3 text-[#742B90]">${idx + 1}. ${escapeHtml(comp.name)}</div>
              <p class="km-prose mt-1 text-xs">${escapeHtml(comp.detail)}</p>
            </div>`
          )
          .join('')}
      </div>
    </section>
  </div>`;
}

function renderCompetencyAndActivitiesView(state) {
  const activitySlots = state.schedule.filter(
    (s) => s.isActivity || s.subjectCode === 'ส20232'
  );
  return `<div class="km-page">
    <!-- Live Schedule-Linked Activities -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h2 class="km-h2">คาบกิจกรรมพัฒนาผู้เรียน รายวิชาเพิ่มเติม และโฮมรูม (จากตารางสอน 2/2569)</h2>
        <button type="button" data-nav="home-schedule" class="km-btn-secondary">ดูตารางสอนเต็ม →</button>
      </div>
      <div class="km-card-body grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        ${activitySlots
          .map(
            (sl) => `<div class="km-subcard text-xs">
              <div class="flex items-center justify-between font-mono font-bold text-[#742B90]">
                <span>วัน${escapeHtml(sl.day)} · คาบ ${sl.period}</span>
                <span class="tabular-nums">${escapeHtml(sl.timeRange)}</span>
              </div>
              <div class="mt-1.5 text-sm font-bold text-[#2A0F35]">${escapeHtml(sl.subjectCode)} · ${escapeHtml(sl.subjectName)}</div>
              <div class="mt-0.5 text-zinc-600">${escapeHtml(sl.classroom)}${sl.room ? ` · ห้อง ${escapeHtml(sl.room)}` : ''}</div>
            </div>`
          )
          .join('')}
      </div>
    </section>

    <!-- 5 Core Competencies -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h2 class="km-h2">สมรรถนะสำคัญของผู้เรียน 5 ประการ ที่บูรณาการในแผนฯ ส22107 และ ส23105</h2>
      </div>
      <div class="km-card-body grid gap-3 md:grid-cols-2">
        ${NSSC_CURRICULUM_FRAMEWORKS.coreCompetencies5
          .map(
            (comp, idx) => `<div class="km-subcard text-xs">
              <div class="km-h3 text-[#742B90]">${idx + 1}. ${escapeHtml(comp.name)}</div>
              <p class="km-prose mt-1 text-xs">${escapeHtml(comp.detail)}</p>
            </div>`
          )
          .join('')}
      </div>
    </section>
  </div>`;
}

function renderPlcView(state) {
  const plcSlots = state.schedule.filter((s) => s.subjectCode.includes('PLC'));
  return `<div class="km-page">
    <section class="grid gap-5 lg:grid-cols-12">
      <div class="km-card lg:col-span-5">
        <div class="km-card-head-soft">
          <h2 class="km-h2">คาบปฏิบัติการ PLC ประจำสัปดาห์</h2>
        </div>
        <div class="km-card-body space-y-3">
          ${
            plcSlots.length > 0
              ? plcSlots
                  .map(
                    (sl) => `<div class="km-subcard text-xs">
                      <div class="font-mono font-bold text-[#742B90]">ทุกวัน${escapeHtml(sl.day)} · คาบที่ ${sl.period} (${escapeHtml(sl.timeRange)})</div>
                      <div class="mt-1 text-sm font-bold text-[#2A0F35]">${escapeHtml(sl.subjectName)}</div>
                      <div class="mt-0.5 text-zinc-600">${escapeHtml(sl.classroom)}</div>
                    </div>`
                  )
                  .join('')
              : '<div class="text-xs text-zinc-500">ทุกวันศุกร์ คาบที่ 5 (12:15–13:10)</div>'
          }
          <div class="rounded-xl border border-[#E7D8EF] bg-white p-4 text-xs">
            <div class="km-h3">คณะครูผู้ร่วมสอนและนิเทศในกลุ่มสาระฯ</div>
            <ul class="mt-2 space-y-1 text-zinc-700">
              <li>• หัวหน้ากลุ่มสาระฯ / ผู้ตรวจแผน: <span class="font-semibold text-[#2A0F35]">${escapeHtml(SUPERVISION_EVALUATION.evaluatorName)}</span></li>
              ${SYLLABUS_S23105.teachers
                .map((t) => `<li>• ทีมผู้สอน ส23105: <span class="font-semibold text-[#2A0F35]">${escapeHtml(t)}</span></li>`)
                .join('')}
            </ul>
          </div>
        </div>
      </div>

      <div class="km-card lg:col-span-7">
        <div class="km-card-head-soft">
          <h2 class="km-h2">กรอบแลกเปลี่ยนเรียนรู้เชิงวิชาชีพ (PLC) อ้างอิงข้อมูลจริง</h2>
        </div>
        <div class="km-card-body grid gap-3 sm:grid-cols-2 text-xs">
          <div class="km-subcard">
            <div class="km-h3 text-[#742B90]">1. Plan (ร่วมวางแผน)</div>
            <p class="km-prose mt-1 text-xs">ร่วมจัดทำโครงการสอน ส23105 ทั้ง 3 ครูผู้สอน และจัดทำแผนฯ ส22107 ครบ 8 หน่วย</p>
          </div>
          <div class="km-subcard">
            <div class="km-h3 text-[#742B90]">2. Do (นำสู่ชั้นเรียน)</div>
            <p class="km-prose mt-1 text-xs">จัดการเรียนรู้เชิงรุกด้วยรูปแบบ 5 STEPs, 5E, Roundrobin, CIPPA Jigsaw และ 4 MAT</p>
          </div>
          <div class="km-subcard">
            <div class="km-h3 text-[#742B90]">3. Check (ตรวจสอบผล)</div>
            <p class="km-prose mt-1 text-xs">หัวหน้ากลุ่มสาระฯ ตรวจประเมินแผนฯ ได้ 29 / 30 (ดีมาก) เมื่อ 22 ต.ค. 2569</p>
          </div>
          <div class="km-subcard">
            <div class="km-h3 text-[#742B90]">4. Act (เติมเต็มหลักฐาน)</div>
            <p class="km-prose mt-1 text-xs">เพิ่มหลักฐานประกอบแผนฯ ข้อ 10 ให้ครบทั้ง 8 หน่วย (จากระดับ 2 สู่ระดับ 3) และติดตามส่งงานนักเรียน</p>
          </div>
        </div>
      </div>
    </section>
  </div>`;
}

function renderResearchCarView(topic) {
  return `<div class="km-page">
    <section class="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
      <div class="font-bold">หมายเหตุข้อมูลจริง (ความโปร่งใสของหลักฐาน):</div>
      <p class="mt-1 leading-relaxed">
        เอกสารต้นฉบับ 4 ฉบับ (แผนฯ ส22107 89 น., โครงการสอน ส22107, โครงการสอน ส23105 และแผนฯ ส23105 62 น.) ยังไม่ได้แนบรายงานวิจัยในชั้นเรียนฉบับสมบูรณ์
        ระบบจึงแสดงกรอบข้อมูลพื้นฐานของชั้นเรียนจริงและโครงสร้าง K:P:A จากโครงการสอนโดยไม่จำลองสถิติสมมติ
        ท่านสามารถกด “แก้ไขข้อมูล” เพื่อแนบไฟล์ PDF รายงาน CAR หรือผลคะแนนก่อน-หลังเรียนจริงได้ทันที
      </p>
    </section>

    <div class="grid gap-4 md:grid-cols-3 text-xs">
      <div class="km-card km-card-body">
        <div class="km-meta-label">กลุ่มเป้าหมายวิจัย</div>
        <div class="km-meta-value font-bold text-[#2A0F35]">นักเรียน ม.2/1 – ม.2/12 (ส22107) และ ม.3/6 – ม.3/10 (ส23105)</div>
      </div>
      <div class="km-card km-card-body">
        <div class="km-meta-label">นวัตกรรมและกระบวนการที่ใช้ทดลอง</div>
        <div class="km-meta-value font-bold text-[#742B90]">5 STEPs · 5E · Roundrobin · CIPPA Jigsaw · 4 MAT 8 ขั้น · Co-5STEPs + Jigsaw 7 กลุ่ม</div>
      </div>
      <div class="km-card km-card-body">
        <div class="km-meta-label">เครื่องมือวัดผลฐานจากโครงการสอน</div>
        <div class="km-meta-value font-bold text-[#2A0F35]">70 : 30 (K:P:A = 60:20:20) · ใบงาน 1.1–5.4, อริยสัจ 4, แผ่นพับ &amp; แบบทดสอบ</div>
      </div>
    </div>

    <section class="km-card">
      <div class="km-card-head-soft">
        <h2 class="km-h2">จุดพัฒนาที่ค้นพบจากหลักฐานจริง (${escapeHtml(topic.menuTitle)})</h2>
      </div>
      <div class="km-card-body">
        <ul class="list-disc space-y-1.5 pl-5 km-prose">
          <li>ติดตามการส่งภาระงานนักเรียน ส22107 (4 รายการ) และ ส23105 (3 ชิ้นงาน) เพื่อป้องกันผลการเรียน “ร” ตามประกาศโครงการสอน</li>
          <li>ยกระดับความครบถ้วนของหลักฐานประกอบแผน (สื่อ ใบกิจกรรม เครื่องมือวัดผล) ในเกณฑ์ข้อ 10 จาก 2/3 เป็น 3/3 คะแนน</li>
          <li>เตรียมผลเปรียบเทียบคะแนนก่อนสอบกลางภาค–ปลายภาค (20/20/20/10/30) หลังสิ้นสุดภาคเรียนที่ 2/2569</li>
        </ul>
      </div>
    </section>
  </div>`;
}

function renderPaView(state) {
  const totalWlHours = state.workload.reduce((s, w) => s + w.hoursPerWeek, 0);
  return `<div class="km-page">
    <section class="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
      <div class="font-bold">ขอบเขตข้อมูลตามเอกสารจริง:</div>
      <p class="mt-1 leading-relaxed">
        หน้านี้เชื่อมโยงข้อมูลภาระงานสอนจริงตามตารางสอน (${state.schedule.length} รายการ · ${totalWlHours} ชม./สัปดาห์)
        และผลตรวจแผนฯ จริง (${SUPERVISION_EVALUATION.totalScore}/${SUPERVISION_EVALUATION.maxTotalScore})
        เข้ากับกรอบมาตรฐานตำแหน่งครู (ว9/2564) · สามารถกด “แก้ไขข้อมูล” เพื่ออัปโหลดไฟล์ วPA 1/ส และ วPA 2/ส ได้
      </p>
    </section>

    <div class="grid gap-4 md:grid-cols-3">
      <section class="km-card km-card-body space-y-2">
        <div class="font-mono text-xs font-bold text-[#742B90]">ส่วนที่ 1 · ภาระงานตาม ก.ค.ศ.</div>
        <h2 class="km-h2">ชั่วโมงสอนและงานสนับสนุน (${totalWlHours} ชม./สัปดาห์)</h2>
        <ul class="space-y-1 text-xs text-zinc-700">
          ${state.workload
            .map((w) => `<li>• ${escapeHtml(w.taskTitle)}: <strong class="tabular-nums">${w.hoursPerWeek} ชม.</strong></li>`)
            .join('')}
        </ul>
      </section>

      <section class="km-card km-card-body space-y-2">
        <div class="font-mono text-xs font-bold text-[#742B90]">ส่วนที่ 2 · งานตามมาตรฐานตำแหน่ง</div>
        <h2 class="km-h2">การปฏิบัติงานตามกรอบ วPA (ว9/2564)</h2>
        <p class="km-prose text-xs">
          ผ่านการอนุมัติโครงการสอน ส22107 / ส23105 และผลตรวจแผนการจัดการเรียนรู้ ${SUPERVISION_EVALUATION.totalScore}/${SUPERVISION_EVALUATION.maxTotalScore} (เฉลี่ย ${SUPERVISION_EVALUATION.averageScore.toFixed(2)} · ระดับ${escapeHtml(SUPERVISION_EVALUATION.qualityLevel)})
        </p>
      </section>

      <section class="km-card km-card-body space-y-2">
        <div class="font-mono text-xs font-bold text-[#742B90]">ส่วนที่ 3 · ประเด็นท้าทาย (กรอบเชื่อมโยง)</div>
        <h2 class="km-h2">การเรียนรู้เชิงรุก 5E · CIPPA · 4 MAT</h2>
        <p class="km-prose text-xs">
          เชื่อมการใช้แอปพลิเคชันเพื่อการเรียนรู้และนำเสนอผลงาน + ใบงาน 1.1–5.4 ในรายวิชา ส22107 ม.2 และ ส23105 ม.3
        </p>
      </section>
    </div>
  </div>`;
}

function renderPdfArchiveTsarView() {
  const activePdf =
    REAL_PDF_DOCUMENTS.find((d) => d.id === activeArchivePdfId) ?? REAL_PDF_DOCUMENTS[0];
  const totalPages = REAL_PDF_DOCUMENTS.reduce((s, d) => s + d.pageCount, 0);

  return `<div class="km-page">
    <!-- Interactive 4-Document Archive Switcher -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <div>
          <h2 class="km-h2">คลังเอกสาร PDF ต้นฉบับจริง (ครบทั้ง ${REAL_PDF_DOCUMENTS.length} ฉบับ · รวม ${totalPages} หน้า)</h2>
          <p class="text-xs text-zinc-600">เลือกเอกสารเพื่อเปิดอ่านตัวอย่างฉบับเต็มภายในหน้านี้ หรือเปิด/ดาวน์โหลดไฟล์ต้นฉบับ</p>
        </div>
        <span class="font-mono text-xs font-bold text-[#742B90] tabular-nums">${REAL_PDF_DOCUMENTS.length} ไฟล์ · ${totalPages} หน้า</span>
      </div>

      <div class="km-card-body space-y-4">
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          ${REAL_PDF_DOCUMENTS.map((doc) => {
            const isActive = doc.id === activePdf.id;
            return `<button type="button" data-archive-pdf="${escapeHtml(doc.id)}" class="flex flex-col justify-between rounded-xl border p-4 text-left transition cursor-pointer ${
              isActive
                ? 'border-[#742B90] bg-[#742B90] text-white shadow-xs'
                : 'border-[#D5B9E1] bg-[#FAF6FB] text-[#2A0F35] hover:border-[#814297] hover:bg-[#F4ECF7]'
            }">
              <span class="block w-full">
                <span class="flex items-center justify-between gap-2 text-[11px] font-mono ${isActive ? 'text-[#FDE68A]' : 'text-[#742B90]'}">
                  <span>${escapeHtml(doc.subjectCode)}</span>
                  <span class="tabular-nums">${doc.pageCount} หน้า</span>
                </span>
                <span class="mt-1.5 block text-sm font-bold leading-snug">${escapeHtml(doc.shortTitle)}</span>
                <span class="mt-1 block text-[11px] leading-relaxed ${isActive ? 'text-white/90' : 'text-zinc-600'}">${escapeHtml(doc.summary)}</span>
              </span>
              <span class="mt-3 block text-[11px] font-bold ${isActive ? 'text-[#FDE68A]' : 'text-[#742B90]'}">
                ${isActive ? 'กำลังแสดงเอกสารนี้' : 'คลิกเพื่อเปิดอ่าน →'}
              </span>
            </button>`;
          }).join('')}
        </div>

        ${renderPdfEmbedBox(activePdf.url, activePdf.title)}
      </div>
    </section>

    <!-- T-SAR Document Readiness Summary -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h2 class="km-h2">สรุปรายงานความพร้อมเอกสาร T-SAR ภาคเรียนที่ 2/2569 (อ้างอิงเฉพาะข้อมูลที่มีอยู่จริง)</h2>
      </div>
      <div class="km-card-body grid gap-3 sm:grid-cols-3 text-xs">
        <div class="km-subcard">
          <div class="km-h3 text-[#742B90]">1. หลักสูตร &amp; แผนการสอน</div>
          <p class="km-prose mt-1 text-xs">มีโครงการสอนและแผนฯ ส22107 ครบ 8 หน่วย กับ ส23105 ครบ 6 หน่วย 10 แผนฯ ผ่านการตรวจ 29/30 ทั้ง 2 วิชา</p>
        </div>
        <div class="km-subcard">
          <div class="km-h3 text-[#742B90]">2. ตารางสอน &amp; ภาระงาน</div>
          <p class="km-prose mt-1 text-xs">ปฏิบัติการสอน 17 คาบหลัก (ส22107: 12 คาบ, ส23105: 5 คาบ) + ส20232 (1) + กิจกรรม/PLC/โฮมรูม (4)</p>
        </div>
        <div class="km-subcard">
          <div class="km-h3 text-[#742B90]">3. เอกสารประกอบรอบสิ้นภาค</div>
          <p class="km-prose mt-1 text-xs">รออัปโหลดรายงานวิจัย CAR ฉบับสมบูรณ์, ผลสัมฤทธิ์ปลายภาค และแบบ วPA 2/ส หลังปิดภาคเรียน 2/2569</p>
        </div>
      </div>
    </section>
  </div>`;
}

function renderAssessmentAndRubricView() {
  const s = activeAssessSubject === 'S23105' ? SYLLABUS_S23105 : SYLLABUS_S22107;
  const plans = activeAssessSubject === 'S23105' ? LESSON_PLANS_S23105 : LESSON_PLANS_S22107;
  const rubric10 = NSSC_CURRICULUM_FRAMEWORKS.desirableTraitRubric10;

  return `<div class="km-page">
    <!-- Subject Switcher -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <div class="flex flex-wrap gap-2">
          <button type="button" data-assess-subject="S22107" class="${
            activeAssessSubject === 'S22107' ? 'km-btn-primary' : 'km-btn-secondary'
          }">ส22107 เศรษฐศาสตร์ 2 (ม.2 · 8 Rubric)</button>
          <button type="button" data-assess-subject="S23105" class="${
            activeAssessSubject === 'S23105' ? 'km-btn-primary' : 'km-btn-secondary'
          }">ส23105 ศาสนาฯ 6 (ม.3 · 10 แผน · เกณฑ์รายหน่วย)</button>
        </div>
        <span class="font-mono text-xs font-bold text-[#742B90] tabular-nums">อัตราส่วน ${escapeHtml(s.ratioMidtermToFinal)} · K:P:A ${escapeHtml(s.ratioKpa)}</span>
      </div>

      <div class="km-card-body space-y-4">
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <div class="km-subcard">
            <div class="km-meta-label">สัดส่วนคะแนนตลอดภาค</div>
            <div class="mt-1 font-mono text-lg font-bold text-[#742B90] tabular-nums">${escapeHtml(s.ratioMidtermToFinal)}</div>
            <div class="mt-0.5 text-[11px] text-zinc-600">ระหว่างภาค : ปลายภาค</div>
          </div>
          <div class="km-subcard">
            <div class="km-meta-label">สัดส่วนด้าน K : P : A</div>
            <div class="mt-1 font-mono text-lg font-bold text-[#742B90] tabular-nums">${escapeHtml(s.ratioKpa)}</div>
            <div class="mt-0.5 text-[11px] text-zinc-600">ความรู้ : ทักษะ : คุณลักษณะ</div>
          </div>
          <div class="km-subcard sm:col-span-2">
            <div class="km-meta-label">โครงสร้างคะแนน 100 คะแนน (${escapeHtml(s.subjectCode)})</div>
            <div class="mt-1.5 flex flex-wrap gap-2">
              ${s.scoreBreakdown
                .map(
                  (item) => `<span class="rounded border border-[#D5B9E1] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#2A0F35] tabular-nums">${escapeHtml(item.label)}: <strong class="text-[#742B90]">${item.score}</strong></span>`
                )
                .join('')}
            </div>
          </div>
        </div>

        <div class="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <span class="font-bold">เกณฑ์ป้องกันผลการเรียน “ร”: </span>${escapeHtml(s.missingWorkRule)}
        </div>
      </div>
    </section>

    <!-- Table 5.1 Assessment Plan -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h2 class="km-h2">ตาราง 5.1 โครงสร้างการวัดและประเมินผลการเรียนรู้ (${escapeHtml(s.subjectCode)})</h2>
        <span class="font-mono text-xs font-bold text-[#742B90] tabular-nums">รวม 100 คะแนน</span>
      </div>
      <div class="km-table-wrap rounded-none border-0">
        <table class="km-table">
          <caption class="sr-only">โครงสร้างการวัดและประเมินผลการเรียนรู้ ${escapeHtml(s.subjectCode)}</caption>
          <thead>
            <tr>
              <th scope="col">ระยะเวลา / การประเมิน</th>
              <th scope="col" class="text-right">คะแนน</th>
              <th scope="col">วิธีการวัดผล</th>
              <th scope="col">เครื่องมือวัดและประเมิน</th>
              <th scope="col">ตัวชี้วัด / เวลาที่ใช้</th>
            </tr>
          </thead>
          <tbody>
            ${s.assessmentRows
              .map(
                (ar) => `<tr>
                  <td class="font-bold text-[#2A0F35] whitespace-nowrap">${escapeHtml(ar.phase)}</td>
                  <td class="text-right font-mono font-bold text-[#742B90] tabular-nums">${ar.score}</td>
                  <td class="font-semibold text-[#1F2937]">${escapeHtml(ar.method)}</td>
                  <td class="text-zinc-700">${escapeHtml(ar.tools)}</td>
                  <td>
                    <div class="font-mono text-[11px]">${escapeHtml(ar.indicators)}</div>
                    <div class="text-[11px] text-zinc-500 tabular-nums">${escapeHtml(ar.durationOrFrequency)}</div>
                  </td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </section>

    ${
      Array.isArray(s.unitAssessmentRows) && s.unitAssessmentRows.length > 0
        ? `<section class="km-card">
            <div class="km-card-head-soft">
              <h2 class="km-h2">ตารางการวัดและประเมินผลรายหน่วย (หน้า 18 เล่มแผนฯ ${escapeHtml(s.subjectCode)})</h2>
            </div>
            <div class="km-table-wrap rounded-none border-0">
              <table class="km-table">
                <caption class="sr-only">ตารางการวัดและประเมินผลรายหน่วย ${escapeHtml(s.subjectCode)}</caption>
                <thead>
                  <tr>
                    <th scope="col" class="whitespace-nowrap">หน่วย / รายการ</th>
                    <th scope="col">ชื่อหน่วยการเรียนรู้</th>
                    <th scope="col" class="text-right whitespace-nowrap">เวลา (ชม.)</th>
                    <th scope="col" class="text-right whitespace-nowrap">คะแนน</th>
                    <th scope="col">ชิ้นงานและเครื่องมือวัดผล</th>
                  </tr>
                </thead>
                <tbody>
                  ${s.unitAssessmentRows
                    .map(
                      (ur) => `<tr>
                        <td class="font-mono font-bold text-[#742B90] whitespace-nowrap">${escapeHtml(ur.unitLabel)}</td>
                        <td class="font-bold text-[#2A0F35]">${escapeHtml(ur.unitTitle)}</td>
                        <td class="text-right font-mono tabular-nums">${ur.hours}</td>
                        <td class="text-right font-mono font-bold text-[#742B90] tabular-nums">${ur.score}</td>
                        <td>
                          <ul class="list-disc space-y-0.5 pl-4">
                            ${(ur.tasks ?? []).map((tk) => `<li>${escapeHtml(tk)}</li>`).join('')}
                          </ul>
                        </td>
                      </tr>`
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          </section>`
        : ''
    }

    <!-- 10-Point Desirable Trait & Affective Rubric -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h2 class="km-h2">เกณฑ์ Rubric คุณลักษณะอันพึงประสงค์ / จิตพิสัย (เต็ม ${rubric10.totalScore} คะแนน)</h2>
        <span class="text-xs font-bold text-emerald-700">เกณฑ์ผ่าน: ${escapeHtml(rubric10.passRange)}</span>
      </div>
      <div class="km-card-body grid gap-4 lg:grid-cols-2">
        ${rubric10.indicators
          .map(
            (ind) => `<div class="km-card">
              <div class="km-card-head text-xs">
                <span class="km-h2-white text-xs">${escapeHtml(ind.name)}</span>
                <span class="font-mono text-xs font-bold text-[#FDE68A] tabular-nums">เต็ม ${ind.maxScore} คะแนน</span>
              </div>
              <div class="km-table-wrap rounded-none border-0">
                <table class="km-table">
                  <caption class="sr-only">เกณฑ์ Rubric ${escapeHtml(ind.name)}</caption>
                  <thead>
                    <tr>
                      <th scope="col" class="w-24 text-center">ระดับ</th>
                      <th scope="col">เกณฑ์การให้คะแนน</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${ind.criteria
                      .map(
                        (c) => `<tr>
                          <th scope="row" class="text-center font-mono font-bold text-[#742B90] tabular-nums">ระดับ ${c.score}</th>
                          <td>${escapeHtml(c.desc)}</td>
                        </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            </div>`
          )
          .join('')}
      </div>
    </section>

    <!-- All Per-Unit / Per-Plan 4-Level Scoring Rubrics -->
    <section class="km-card">
      <div class="km-card-head-soft">
        <h2 class="km-h2">คลังเกณฑ์ Rubric ประเมินชิ้นงานรายแผนฯ (${escapeHtml(s.subjectCode)} · ครบทั้ง ${plans.length} แผน)</h2>
      </div>
      <div class="km-card-body grid gap-4 lg:grid-cols-2">
        ${plans
          .map((u) => {
            const pNum = u.planNumber ?? u.unitNumber;
            return `<div class="km-card">
              <div class="km-card-head-soft">
                <div class="min-w-0">
                  <div class="font-mono text-[11px] font-bold text-[#742B90]">แผนฯ ${pNum} · ${escapeHtml(u.indicatorCode)} · น้ำหนัก ${u.weightScore} คะแนน</div>
                  <h3 class="km-h3 truncate">${escapeHtml(u.rubricTitle)}</h3>
                </div>
              </div>
              <div class="km-table-wrap rounded-none border-0">
                <table class="km-table">
                  <caption class="sr-only">${escapeHtml(u.rubricTitle)}</caption>
                  <thead>
                    <tr>
                      <th scope="col" class="w-32">ระดับคุณภาพ</th>
                      <th scope="col">เกณฑ์การให้คะแนน</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${u.rubricLevels
                      .map(
                        (rl) => `<tr>
                          <th scope="row" class="font-bold text-[#742B90] whitespace-nowrap">${escapeHtml(rl.level)}</th>
                          <td>${escapeHtml(rl.criteria)}</td>
                        </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            </div>`;
          })
          .join('')}
      </div>
    </section>
  </div>`;
}

function renderLessonPlanHubView() {
  const subTabs = [
    { id: 'syllabus', label: 'โครงการสอนและข้อมูลรายวิชา', badge: '2 รายวิชา · คำอธิบาย/ตัวชี้วัด/กำหนดการสอน' },
    { id: 'plans', label: 'แผนการจัดการเรียนรู้', badge: '18 แผนฯ · ส22107 (8) + ส23105 (10)' },
    { id: 'assessment', label: 'การวัดและประเมินผลการเรียนรู้', badge: '70:30 · K:P:A · Rubric ครบทุกหน่วย' },
  ];

  const bodyHtml =
    activeLessonSubMenu === 'syllabus'
      ? renderSyllabusView()
      : activeLessonSubMenu === 'assessment'
        ? renderAssessmentAndRubricView()
        : renderLessonPlanView();

  return `<div class="km-page">
    <div class="grid gap-1.5 rounded-xl border border-[#D5B9E1] bg-[#FAF6FB] p-1.5 sm:grid-cols-3" role="tablist" aria-label="เมนูย่อยในหมวดแผนการจัดการเรียนรู้">
      ${subTabs
        .map((tab) => {
          const isActive = activeLessonSubMenu === tab.id;
          return `<button type="button" role="tab" aria-selected="${isActive}" data-lesson-submenu="${tab.id}" class="flex flex-col rounded-lg px-3.5 py-2 text-left transition cursor-pointer ${
            isActive
              ? 'bg-[#742B90] text-white shadow-xs'
              : 'bg-transparent text-[#2A0F35] hover:bg-white'
          }">
            <span class="text-xs font-bold leading-snug">${escapeHtml(tab.label)}</span>
            <span class="mt-0.5 text-[11px] ${isActive ? 'text-[#FDE68A]' : 'text-[#6B4A7A]'}">${escapeHtml(tab.badge)}</span>
          </button>`;
        })
        .join('')}
    </div>

    ${bodyHtml}
  </div>`;
}

function renderStudentCareView(state) {
  const homeroomSlots = state.schedule.filter(
    (s) => s.subjectCode.includes('โฮมรูม') || s.subjectName.includes('โฮมรูม') || s.period === 0
  );
  const supportWorkloads = state.workload.filter(
    (w) => !w.taskTitle.includes('การสอน')
  );
  const s22AssignCount = ALL_SYLLABUS_ASSIGNMENTS.filter((a) => a.subjectCode === 'ส22107').length;
  const s23AssignCount = ALL_SYLLABUS_ASSIGNMENTS.filter((a) => a.subjectCode === 'ส23105').length;

  return `<div class="km-page">
    <section class="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
      <div class="font-bold">ความโปร่งใสของหลักฐานระบบดูแลช่วยเหลือนักเรียน:</div>
      <p class="mt-1 leading-relaxed">
        หน้านี้แสดงข้อมูลจริงจากตารางสอน ภาระงาน และกติกาป้องกันผลการเรียน “ร” ที่มีอยู่ในโครงการสอนภาคเรียนที่ 2/2569 โดยไม่สร้างข้อมูลนักเรียนหรือสถิติสมมติ
        เมื่อรวบรวมแบบคัดกรอง SDQ บันทึกการเยี่ยมบ้าน หรือบันทึกการดูแลช่วยเหลือนักเรียนรายกรณีเรียบร้อยแล้ว สามารถกด “แก้ไขข้อมูล (edit)” เพื่อแนบไฟล์และบันทึกผลจริงได้ทันที
      </p>
    </section>

    <div class="grid gap-4 md:grid-cols-3 text-xs">
      <div class="km-card km-card-body">
        <div class="km-meta-label">คาบโฮมรูมและพบนักเรียนที่ปรึกษา</div>
        <div class="mt-1 font-mono text-lg font-bold text-[#742B90]">
          ${
            homeroomSlots.length > 0
              ? homeroomSlots.map((sl) => `วัน${escapeHtml(sl.day)} คาบ ${sl.period} (${escapeHtml(sl.timeRange)})`).join(' · ')
              : 'วันพฤหัสบดี คาบ 0 (07:45–08:30)'
          }
        </div>
        <div class="mt-1 text-zinc-600">กิจกรรมคัดกรอง ดูแลความประพฤติ และสื่อสารกับผู้เรียนประจำสัปดาห์</div>
      </div>

      <div class="km-card km-card-body">
        <div class="km-meta-label">กลุ่มนักเรียนที่ดูแลและสอน</div>
        <div class="mt-1 text-sm font-bold text-[#2A0F35]">ม.2/1 – ม.2/12 (ส22107) และ ม.3/6 – ม.3/10 (ส23105)</div>
        <div class="mt-1 text-zinc-600">ติดตามความก้าวหน้ารายบุคคลและการส่งภาระงานครบตามกำหนด</div>
      </div>

      <div class="km-card km-card-body">
        <div class="km-meta-label">จุดติดตามภาระงานเพื่อป้องกัน “ร”</div>
        <div class="mt-1 font-mono text-lg font-bold text-[#742B90] tabular-nums">ส22107 (${s22AssignCount} ชุด) · ส23105 (${s23AssignCount} ชิ้น)</div>
        <div class="mt-1 text-zinc-600">ใช้ระบบแจ้งเตือนการส่งงานตามหัวข้อ 5.2 ของโครงการสอนทั้ง 2 รายวิชา</div>
      </div>
    </div>

    <div class="grid gap-5 lg:grid-cols-2">
      <section class="km-card">
        <div class="km-card-head-soft">
          <h2 class="km-h2">มาตรการติดตามช่วยเหลือการเรียนและป้องกันผลการเรียน “ร”</h2>
        </div>
        <div class="km-card-body space-y-3 text-xs">
          <div class="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-900">
            <div class="font-bold">รายวิชา ส22107 เศรษฐศาสตร์ 2 (ม.2):</div>
            <p class="mt-0.5">${escapeHtml(SYLLABUS_S22107.missingWorkRule)}</p>
          </div>
          <div class="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-900">
            <div class="font-bold">รายวิชา ส23105 ศาสนาฯ 6 (ม.3):</div>
            <p class="mt-0.5">${escapeHtml(SYLLABUS_S23105.missingWorkRule)}</p>
          </div>
        </div>
      </section>

      <section class="km-card">
        <div class="km-card-head-soft">
          <h2 class="km-h2">บทบาทสนับสนุนและพัฒนาผู้เรียนตามภาระงานครู</h2>
          <button type="button" data-nav="home-schedule" class="km-btn-secondary">ดูตารางสอน →</button>
        </div>
        <div class="km-card-body space-y-2.5 text-xs">
          ${supportWorkloads
            .map(
              (w) => `<div class="km-subcard flex items-start justify-between gap-3">
                <div>
                  <div class="font-bold text-[#2A0F35]">${escapeHtml(w.taskTitle)}</div>
                  <p class="mt-0.5 text-zinc-600">${escapeHtml(w.detail)}</p>
                </div>
                <span class="shrink-0 rounded bg-white px-2 py-0.5 font-mono font-bold text-[#742B90] tabular-nums">${w.hoursPerWeek} ชม.</span>
              </div>`
            )
            .join('')}
        </div>
      </section>
    </div>
  </div>`;
}

export function renderRealTopicSpecialView(topic, state) {
  switch (topic.id) {
    case 'syllabus-s22107-s23105':
    case 'd1-lesson-plan':
      return renderLessonPlanHubView();
    case 'd1-supervision':
      return renderSupervisionView();
    case 'd4-curriculum':
      return renderCurriculumFrameworkView(state);
    case 'd2-student-works':
      return renderStudentWorksView();
    case 'd1-media':
      return renderMediaAndModelsView();
    case 'd2-character':
      return renderCharacterView();
    case 'd4-care':
      return renderStudentCareView(state);
    case 'd2-competency':
      return renderCompetencyAndActivitiesView(state);
    case 'd3-plc':
      return renderPlcView(state);
    case 'd1-research':
      return renderResearchCarView(topic);
    case 'd3-pa':
      return renderPaView(state);
    case 'd3-tsar':
      return renderPdfArchiveTsarView();
    default:
      return null;
  }
}

export function bindRealTopicSpecialView(container, rerender, actions) {
  container.querySelectorAll('[data-lesson-submenu]').forEach((btn) => {
    btn.onclick = () => {
      const sub = btn.dataset.lessonSubmenu;
      if (sub === 'syllabus' || sub === 'plans' || sub === 'assessment') {
        setActiveLessonSubMenu(sub);
        if (actions?.openTopic) {
          actions.openTopic('d1-lesson-plan', false);
        } else {
          rerender();
        }
      }
    };
  });

  container.querySelectorAll('[data-assess-subject]').forEach((btn) => {
    btn.onclick = () => {
      const sub = btn.dataset.assessSubject;
      if (sub === 'S22107' || sub === 'S23105') {
        activeAssessSubject = sub;
        rerender();
      }
    };
  });

  container.querySelectorAll('[data-syllabus-tab]').forEach((btn) => {
    btn.onclick = () => {
      const next = btn.dataset.syllabusTab;
      if (next === 'S22107' || next === 'S23105') {
        activeSyllabusTab = next;
        rerender();
      }
    };
  });

  const toggleSylPdf = container.querySelector('#toggle-syllabus-pdf');
  if (toggleSylPdf) {
    toggleSylPdf.onclick = () => {
      showSyllabusPdfPreview = !showSyllabusPdfPreview;
      rerender();
    };
  }

  container.querySelectorAll('[data-lesson-subject]').forEach((btn) => {
    btn.onclick = () => {
      const sub = btn.dataset.lessonSubject;
      if (sub === 'S22107' || sub === 'S23105') {
        activeLessonSubject = sub;
        activeLessonUnitNumber = 1;
        rerender();
      }
    };
  });

  container.querySelectorAll('[data-sup-subject]').forEach((btn) => {
    btn.onclick = () => {
      const sub = btn.dataset.supSubject;
      if (sub === 'S22107' || sub === 'S23105') {
        activeSupervisionSubject = sub;
        rerender();
      }
    };
  });

  const toggleLessonPdf = container.querySelector('#toggle-lesson-pdf');
  if (toggleLessonPdf) {
    toggleLessonPdf.onclick = () => {
      showLessonPdfPreview = !showLessonPdfPreview;
      rerender();
    };
  }

  container.querySelectorAll('[data-lesson-unit]').forEach((btn) => {
    btn.onclick = () => {
      const num = Number(btn.dataset.lessonUnit);
      const maxUnits =
        activeLessonSubject === 'S23105' ? LESSON_PLANS_S23105.length : LESSON_PLANS_S22107.length;
      if (num >= 1 && num <= maxUnits) {
        activeLessonUnitNumber = num;
        rerender();
      }
    };
  });

  container.querySelectorAll('[data-assign-filter]').forEach((btn) => {
    btn.onclick = () => {
      const f = btn.dataset.assignFilter;
      if (f === 'all' || f === 'ส22107' || f === 'ส23105') {
        activeAssignmentFilter = f;
        rerender();
      }
    };
  });

  container.querySelectorAll('[data-archive-pdf]').forEach((btn) => {
    btn.onclick = () => {
      const pid = btn.dataset.archivePdf;
      if (pid) {
        activeArchivePdfId = pid;
        rerender();
      }
    };
  });
}
