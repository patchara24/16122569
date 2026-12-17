export function buildPureHtmlTopicRuntimeJs() {
  return `
    var activeLessonSubMenu = 'plans';
    var activeAssessSubject = 'S22107';
    var activeSyllabusTab = 'S22107';
    var activeLessonSubject = 'S22107';
    var activeSupervisionSubject = 'S22107';
    var showSyllabusPdfPreview = false;
    var activeLessonUnitNumber = 1;
    var showLessonPdfPreview = false;
    var activeAssignmentFilter = 'all';
    var activeArchivePdfId = '';
    var standaloneFolderIdx = 0;
    var topicFolderIdxMap = {};

    function formatCategoryIndicatorsLabel(categoryId, label) {
      var trimmed = String(label || '').trim();
      if (trimmed) return trimmed;
      if (categoryId === 'cat-curriculum') return '5 หมวด · แผนฯ 18 · วัดผล';
      if (categoryId === 'cat-learners') return '3 หมวด · ดูแล · กิจกรรม · หลักสูตร';
      if (categoryId === 'cat-professional') return '4 หมวด · นิเทศ · PLC · PA · T-SAR';
      if (categoryId === 'workload-12') return '12 เมนูย่อย';
      return 'หมวดหมู่เพิ่มเติม';
    }

    function generateMenuIdFromTitle(menuTitle, existingIds) {
      var normalized = String(menuTitle || '').trim().toLowerCase()
        .replace(/[^\\u0E00-\\u0E7Fa-z0-9\\s_-]+/g, '')
        .replace(/[\\s_]+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '');
      var base = normalized || 'menu';
      var taken = {};
      (existingIds || []).forEach(function (id) {
        var clean = String(id || '').trim();
        if (clean) taken[clean] = true;
      });
      if (!taken[base]) return base;
      var counter = 2;
      while (taken[base + '-' + counter]) {
        counter += 1;
      }
      return base + '-' + counter;
    }

    function normalizeCanvaUrls(rawUrl) {
      var trimmed = String(rawUrl || '').trim();
      if (!trimmed) {
        return { valid: false, viewUrl: '', embedUrl: '', error: 'กรุณาระบุลิงก์งานออกแบบ Canva' };
      }
      var parsed;
      try {
        var candidate = /^https?:\\/\\//i.test(trimmed) ? trimmed : ('https://' + trimmed);
        parsed = new URL(candidate);
      } catch (e) {
        return { valid: false, viewUrl: '', embedUrl: '', error: 'รูปแบบลิงก์ Canva ไม่ถูกต้อง' };
      }
      var host = String(parsed.hostname || '').toLowerCase();
      var isCanva = host === 'canva.com' || host.slice(-10) === '.canva.com' || host === 'canva.site' || host.slice(-11) === '.canva.site';
      if (!isCanva) {
        return { valid: false, viewUrl: '', embedUrl: '', error: 'กรุณาใช้ลิงก์จาก canva.com หรือ canva.site เท่านั้น' };
      }
      var m = parsed.pathname.match(/^\\/design\\/([^/]+)(?:\\/([^/]+))?/);
      if (m) {
        var designId = m[1];
        var seg = m[2];
        var token = (seg && seg !== 'edit' && seg !== 'view' && seg !== 'watch') ? ('/' + seg) : '';
        var base = 'https://www.canva.com/design/' + designId + token + '/view';
        return { valid: true, viewUrl: base, embedUrl: base + '?embed' };
      }
      var viewUrl = parsed.toString();
      return { valid: true, viewUrl: viewUrl, embedUrl: viewUrl };
    }

    function renderPdfEmbedBox(pdfUrl, title) {
      var href = safeUrl(pdfUrl);
      if (!href) return '';
      return '<div class="km-card mt-4">' +
        '<div class="km-card-head-soft text-xs">' +
          '<span class="km-h3">เอกสารต้นฉบับ: ' + esc(title) + '</span>' +
          '<div class="flex items-center gap-3">' +
            '<a href="' + esc(href) + '" target="_blank" rel="noopener noreferrer" class="km-btn-primary">' +
              '<span>เปิดเต็มหน้าจอ</span>' +
              svgIcon('external-link', 'h-3.5 w-3.5') +
            '</a>' +
            '<a href="' + esc(href) + '" download class="km-btn-secondary">' +
              svgIcon('download', 'h-3.5 w-3.5') +
              '<span>ดาวน์โหลด PDF</span>' +
            '</a>' +
          '</div>' +
        '</div>' +
        '<iframe src="' + esc(href) + '" title="' + esc(title) + '" class="h-[520px] w-full border-0 bg-zinc-100"></iframe>' +
      '</div>';
    }

    function renderSyllabusView() {
      var s = activeSyllabusTab === 'S22107' ? CURR.syllabusS22107 : CURR.syllabusS23105;
      if (!s) return '';
      var totalHours = (s.scheduleRows || []).reduce(function (sum, r) { return sum + (Number(r.hours) || 0); }, 0);
      var totalWeight = (s.scheduleRows || []).reduce(function (sum, r) { return sum + (Number(r.weightScore) || 0); }, 0);

      return '<div class="km-page">' +
        '<section class="km-card">' +
          '<div class="km-card-head-soft">' +
            '<div class="flex flex-wrap gap-2">' +
              '<button type="button" data-syllabus-tab="S22107" class="' +
                (activeSyllabusTab === 'S22107' ? 'km-btn-primary' : 'km-btn-secondary') +
              '">ส22107 เศรษฐศาสตร์ 2 (ม.2 · 8 ตัวชี้วัด)</button>' +
              '<button type="button" data-syllabus-tab="S23105" class="' +
                (activeSyllabusTab === 'S23105' ? 'km-btn-primary' : 'km-btn-secondary') +
              '">ส23105 ศาสนา ศีลธรรม จริยธรรม 6 (ม.3 · 10 ตัวชี้วัด)</button>' +
            '</div>' +
            '<div class="flex flex-wrap items-center gap-2">' +
              '<button type="button" id="toggle-syllabus-pdf" class="km-btn-secondary">' +
                svgIcon('file-text', 'h-3.5 w-3.5') +
                '<span>' + (showSyllabusPdfPreview ? 'ซ่อนเอกสาร PDF ต้นฉบับ' : 'เปิดอ่าน PDF โครงการสอน') + '</span>' +
              '</button>' +
              '<a href="' + esc(safeUrl(s.pdfUrl)) + '" target="_blank" rel="noopener noreferrer" class="km-btn-secondary">' +
                '<span>ไฟล์ PDF ฉบับเต็ม</span>' +
                svgIcon('external-link', 'h-3.5 w-3.5') +
              '</a>' +
            '</div>' +
          '</div>' +

          '<div class="km-card-body">' +
            '<dl class="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">' +
              '<div class="km-subcard">' +
                '<dt class="km-meta-label">รหัสวิชา / รายวิชา</dt>' +
                '<dd class="km-meta-value">' + esc(s.subjectCode) + ' ' + esc(s.subjectName) + '</dd>' +
              '</div>' +
              '<div class="km-subcard">' +
                '<dt class="km-meta-label">หน่วยกิต / เวลาเรียน</dt>' +
                '<dd class="km-meta-value tabular-nums">' + Number(s.credits).toFixed(1) + ' หน่วยกิต · ' + s.hoursPerWeek + ' ชม./สัปดาห์ (' + s.totalHours + ' ชม.)</dd>' +
              '</div>' +
              '<div class="km-subcard">' +
                '<dt class="km-meta-label">ระดับชั้น / ภาคเรียน</dt>' +
                '<dd class="km-meta-value">' + esc(s.gradeLevel) + '</dd>' +
              '</div>' +
              '<div class="km-subcard">' +
                '<dt class="km-meta-label">ครูผู้สอนในโครงการสอน</dt>' +
                '<dd class="km-meta-value text-[#431853]">' + esc((s.teachers || []).join(', ')) + '</dd>' +
              '</div>' +
            '</dl>' +
            (showSyllabusPdfPreview ? renderPdfEmbedBox(s.pdfUrl, 'โครงการสอน ' + s.subjectCode + ' ' + s.subjectName) : '') +
          '</div>' +
        '</section>' +

        '<div class="grid gap-5 lg:grid-cols-12">' +
          '<section class="km-card lg:col-span-5">' +
            '<div class="km-card-head-soft"><h2 class="km-h2">คำอธิบายรายวิชา (' + esc(s.subjectCode) + ')</h2></div>' +
            '<div class="km-card-body km-prose space-y-2.5">' +
              (s.courseDescription || []).map(function (para) { return '<p>' + esc(para) + '</p>'; }).join('') +
            '</div>' +
          '</section>' +

          '<section class="km-card lg:col-span-7">' +
            '<div class="km-card-head-soft">' +
              '<h2 class="km-h2">มาตรฐานการเรียนรู้และตัวชี้วัด</h2>' +
              '<span class="font-mono text-xs font-bold text-[#742B90] tabular-nums">รวม ' + (s.indicators || []).length + ' ตัวชี้วัด</span>' +
            '</div>' +
            '<div class="km-card-body">' +
              '<ol class="divide-y divide-[#E7D8EF] text-sm">' +
                (s.indicators || []).map(function (ind, i) {
                  return '<li class="flex gap-3 py-2.5">' +
                    '<span class="w-6 shrink-0 font-mono font-bold text-[#742B90] tabular-nums">' + (i + 1) + '.</span>' +
                    '<div><span class="font-mono font-bold text-[#431853]">' + esc(ind.code) + '</span>' +
                    '<span class="ml-1.5 text-[#1F2937]">' + esc(ind.description) + '</span></div>' +
                  '</li>';
                }).join('') +
              '</ol>' +
            '</div>' +
          '</section>' +
        '</div>' +

        '<section class="km-card">' +
          '<div class="km-card-head-soft">' +
            '<h2 class="km-h2">กำหนดการสอนและกิจกรรมตลอดภาคเรียน (' + esc(s.semester) + ')</h2>' +
            '<span class="font-mono text-xs font-bold text-[#742B90] tabular-nums">รวม ' + totalHours + ' ชั่วโมง · ' + totalWeight + ' คะแนน</span>' +
          '</div>' +
          '<div class="km-table-wrap rounded-none border-0">' +
            '<table class="km-table">' +
              '<caption class="sr-only">กำหนดการสอนและกิจกรรมตลอดภาคเรียน ' + esc(s.subjectCode) + ' ' + esc(s.semester) + '</caption>' +
              '<thead>' +
                '<tr>' +
                  '<th scope="col" class="whitespace-nowrap">สัปดาห์ / หน่วย</th>' +
                  '<th scope="col">หน่วยการเรียนรู้ / รายการ</th>' +
                  '<th scope="col" class="whitespace-nowrap">ตัวชี้วัด</th>' +
                  '<th scope="col">สาระสำคัญ / ความคิดรวบยอด</th>' +
                  '<th scope="col" class="text-right whitespace-nowrap">เวลา (ชม.)</th>' +
                  '<th scope="col" class="text-right whitespace-nowrap">คะแนน</th>' +
                '</tr>' +
              '</thead>' +
              '<tbody>' +
                (s.scheduleRows || []).map(function (row) {
                  return '<tr class="' + (row.isExam ? '!bg-[#FAF6FB] font-semibold' : '') + '">' +
                    '<td class="font-mono text-[#431853] whitespace-nowrap tabular-nums">' + esc(row.weeksOrOrder) + '</td>' +
                    '<td class="font-bold text-[#2A0F35]">' + esc(row.unitTitle) + '</td>' +
                    '<td class="font-mono text-[#742B90] whitespace-nowrap">' + esc(row.indicators) + '</td>' +
                    '<td class="text-[#1F2937]">' + esc(row.coreConcept) + '</td>' +
                    '<td class="text-right font-mono tabular-nums">' + row.hours + '</td>' +
                    '<td class="text-right font-mono font-bold text-[#742B90] tabular-nums">' + row.weightScore + '</td>' +
                  '</tr>';
                }).join('') +
              '</tbody>' +
            '</table>' +
          '</div>' +
        '</section>' +

        '<div class="grid gap-5 lg:grid-cols-12">' +
          '<section class="km-card lg:col-span-5 flex flex-col">' +
            '<div class="km-card-head-soft"><h2 class="km-h2">โครงสร้างอัตราส่วนคะแนน</h2></div>' +
            '<div class="km-card-body space-y-4">' +
              '<div class="grid grid-cols-2 gap-3 text-center">' +
                '<div class="km-subcard"><div class="km-meta-label">ระหว่างภาค : ปลายภาค</div><div class="mt-1 font-mono text-lg font-bold text-[#742B90] tabular-nums">' + esc(s.ratioMidtermToFinal) + '</div></div>' +
                '<div class="km-subcard"><div class="km-meta-label">อัตราส่วน K : P : A</div><div class="mt-1 font-mono text-lg font-bold text-[#742B90] tabular-nums">' + esc(s.ratioKpa) + '</div></div>' +
              '</div>' +
              '<div class="space-y-2 text-xs">' +
                (s.scoreBreakdown || []).map(function (item) {
                  return '<div class="flex items-center justify-between border-b border-[#E7D8EF]/70 py-1.5">' +
                    '<span class="text-[#1F2937]">' + esc(item.label) + '</span>' +
                    '<span class="font-mono font-bold text-[#431853] tabular-nums">' + item.score + ' คะแนน</span>' +
                  '</div>';
                }).join('') +
                '<div class="flex items-center justify-between pt-1 font-bold text-[#742B90]"><span>รวมคะแนนทั้งสิ้น</span><span class="font-mono tabular-nums">100 คะแนน</span></div>' +
              '</div>' +
              '<div class="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"><span class="font-bold">เกณฑ์ภาระงาน: </span>' + esc(s.missingWorkRule) + '</div>' +
            '</div>' +
          '</section>' +

          '<section class="km-card lg:col-span-7 flex flex-col justify-between">' +
            '<div>' +
              '<div class="km-card-head-soft"><h2 class="km-h2">5.1 แผนการวัดและประเมินผล</h2></div>' +
              '<div class="km-table-wrap rounded-none border-0">' +
                '<table class="km-table">' +
                  '<caption class="sr-only">แผนการวัดและประเมินผลรายวิชา ' + esc(s.subjectCode) + '</caption>' +
                  '<thead><tr><th scope="col">การประเมิน</th><th scope="col" class="text-right">คะแนน</th><th scope="col">วิธีวัด / เครื่องมือ</th><th scope="col">ตัวชี้วัด / เวลา</th></tr></thead>' +
                  '<tbody>' +
                    (s.assessmentRows || []).map(function (ar) {
                      return '<tr>' +
                        '<td class="font-bold text-[#2A0F35] whitespace-nowrap">' + esc(ar.phase) + '</td>' +
                        '<td class="text-right font-mono font-bold text-[#742B90] tabular-nums">' + ar.score + '</td>' +
                        '<td><div class="font-semibold text-[#1F2937]">' + esc(ar.method) + '</div><div class="text-[11px] text-zinc-500">' + esc(ar.tools) + '</div></td>' +
                        '<td><div class="font-mono text-[11px]">' + esc(ar.indicators) + '</div><div class="text-[11px] text-zinc-500 tabular-nums">' + esc(ar.durationOrFrequency) + '</div></td>' +
                      '</tr>';
                    }).join('') +
                  '</tbody>' +
                '</table>' +
              '</div>' +
            '</div>' +
            '<div class="grid gap-3 border-t border-[#E7D8EF] bg-[#FAF6FB] px-5 py-3 text-[11px] text-zinc-700 sm:grid-cols-3">' +
              '<div><span class="km-meta-label">หัวหน้ากลุ่มสาระฯ:</span><div class="font-bold text-[#2A0F35]">' + esc(s.departmentHead) + ' <span class="font-medium text-emerald-700">(ลงนามแล้ว)</span></div></div>' +
              '<div><span class="km-meta-label">รองผู้อำนวยการฝ่ายวิชาการ:</span><div class="font-bold text-[#2A0F35]">' + esc(s.deputyDirector) + ' <span class="font-normal text-amber-700">(รอลงนามพิจารณาอนุมัติ)</span></div></div>' +
              '<div><span class="km-meta-label">ผู้อำนวยการโรงเรียน:</span><div class="font-bold text-[#2A0F35]">' + esc(s.director) + ' <span class="font-normal text-amber-700">(รอลงนามพิจารณาอนุมัติ)</span></div></div>' +
            '</div>' +
          '</section>' +
        '</div>' +
        ((Array.isArray(s.unitAssessmentRows) && s.unitAssessmentRows.length > 0)
          ? '<section class="km-card">' +
              '<div class="km-card-head-soft">' +
                '<h2 class="km-h2">แผนการวัดและประเมินผลรายหน่วย (หน้า 18 เล่มแผนฯ ' + esc(s.subjectCode) + ')</h2>' +
                (s.planPdfUrl
                  ? '<a href="' + esc(safeUrl(s.planPdfUrl)) + '" target="_blank" rel="noopener noreferrer" class="km-btn-secondary"><span>เปิดอ่านเล่มแผนฯ ' + esc(s.subjectCode) + ' (62 หน้า)</span>' + svgIcon('external-link', 'h-3.5 w-3.5') + '</a>'
                  : '') +
              '</div>' +
              '<div class="km-table-wrap rounded-none border-0">' +
                '<table class="km-table">' +
                  '<caption class="sr-only">แผนการวัดและประเมินผลรายหน่วย ' + esc(s.subjectCode) + '</caption>' +
                  '<thead><tr><th scope="col" class="whitespace-nowrap">หน่วย / รายการ</th><th scope="col">ชื่อหน่วยการเรียนรู้</th><th scope="col" class="text-right whitespace-nowrap">เวลา (ชม.)</th><th scope="col" class="text-right whitespace-nowrap">คะแนน</th><th scope="col">ชิ้นงาน / ภาระงานและเครื่องมือวัดผล</th></tr></thead>' +
                  '<tbody>' +
                    s.unitAssessmentRows.map(function (ur) {
                      return '<tr>' +
                        '<td class="font-mono font-bold text-[#742B90] whitespace-nowrap">' + esc(ur.unitLabel) + '</td>' +
                        '<td class="font-bold text-[#2A0F35]">' + esc(ur.unitTitle) + '</td>' +
                        '<td class="text-right font-mono tabular-nums">' + ur.hours + '</td>' +
                        '<td class="text-right font-mono font-bold text-[#742B90] tabular-nums">' + ur.score + '</td>' +
                        '<td class="text-[#1F2937]"><ul class="list-disc space-y-0.5 pl-4">' +
                          (ur.tasks || []).map(function (tk) { return '<li>' + esc(tk) + '</li>'; }).join('') +
                        '</ul></td>' +
                      '</tr>';
                    }).join('') +
                  '</tbody>' +
                '</table>' +
              '</div>' +
            '</section>'
          : '') +
      '</div>';
    }

    function renderLessonPlanView() {
      var units = activeLessonSubject === 'S23105' ? (CURR.lessonPlansS23105 || []) : (CURR.lessonPlansS22107 || []);
      var memo = activeLessonSubject === 'S23105' ? (CURR.officialMemoS23105 || {}) : (CURR.officialMemo || {});
      var docs = CURR.pdfDocuments || [];
      var pdfDoc = activeLessonSubject === 'S23105' ? (docs[3] || docs[0] || {}) : (docs[0] || {});
      var unit = units.find(function (u) {
        var np = u.planNumber != null ? u.planNumber : u.unitNumber;
        return np === activeLessonUnitNumber;
      }) || units[0];
      if (!unit) return '';
      var activeNum = unit.planNumber != null ? unit.planNumber : unit.unitNumber;
      var pageCount = pdfDoc.pageCount || (activeLessonSubject === 'S23105' ? 62 : 89);

      return '<div class="km-page">' +
        '<section class="km-card">' +
          '<div class="km-card-head-soft">' +
            '<div class="flex flex-wrap gap-2">' +
              '<button type="button" data-lesson-subject="S22107" class="' +
                (activeLessonSubject === 'S22107' ? 'km-btn-primary' : 'km-btn-secondary') +
              '">ส22107 เศรษฐศาสตร์ 2 (8 แผนฯ · 89 หน้า)</button>' +
              '<button type="button" data-lesson-subject="S23105" class="' +
                (activeLessonSubject === 'S23105' ? 'km-btn-primary' : 'km-btn-secondary') +
              '">ส23105 ศาสนาฯ 6 (10 แผนฯ · 6 หน่วย · 62 หน้า)</button>' +
            '</div>' +
            '<span class="font-mono text-xs font-semibold text-[#742B90] tabular-nums">รวม 2 รายวิชา · 18 แผนการสอน</span>' +
          '</div>' +
        '</section>' +

        '<section class="km-card">' +
          '<div class="km-card-head-soft flex-col lg:flex-row lg:items-center">' +
            '<div class="min-w-0">' +
              '<div class="text-xs font-bold text-[#742B90]">บันทึกข้อความขออนุมัติใช้แผนการจัดการเรียนรู้ · ' + esc(memo.docNumber) + '</div>' +
              '<h2 class="km-h2 mt-0.5">' + esc(memo.subject) + '</h2>' +
              '<p class="mt-0.5 text-xs text-zinc-600">ลงวันที่ ' + esc(memo.dateThai) + ' · อ้างอิง ' + esc(memo.orderReference) + '</p>' +
            '</div>' +
            '<div class="flex flex-wrap items-center gap-2 shrink-0">' +
              '<button type="button" id="toggle-lesson-pdf" class="km-btn-secondary">' +
                svgIcon('file-text', 'h-3.5 w-3.5') +
                '<span>' + (showLessonPdfPreview ? ('ซ่อนไฟล์ PDF ' + pageCount + ' หน้า') : ('เปิดอ่าน PDF ต้นฉบับ (' + pageCount + ' หน้า)')) + '</span>' +
              '</button>' +
              '<a href="' + esc(safeUrl(pdfDoc.url)) + '" target="_blank" rel="noopener noreferrer" class="km-btn-primary">' +
                '<span>เปิด PDF ฉบับเต็ม</span>' +
                svgIcon('external-link', 'h-3.5 w-3.5') +
              '</a>' +
            '</div>' +
          '</div>' +

          '<div class="km-card-body">' +
            '<div class="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">' +
              '<div class="km-subcard"><div class="km-meta-label">ครูผู้เสนอขออนุมัติ</div><div class="km-meta-value">' + esc(memo.teacherName) + '</div></div>' +
              '<div class="km-subcard"><div class="km-meta-label">หัวหน้ากลุ่มสาระฯ</div><div class="km-meta-value">' + esc(memo.departmentHeadName) + '</div><div class="mt-0.5 text-[11px] text-emerald-700">' + esc(memo.departmentHeadOpinion) + '</div></div>' +
              '<div class="km-subcard"><div class="km-meta-label">รองผู้อำนวยการฯ ฝ่ายวิชาการ</div><div class="km-meta-value">' + esc(memo.deputyDirectorName) + '</div><div class="mt-0.5 text-[11px] text-amber-700">รอลงนามพิจารณาอนุมัติ (ตามเอกสารต้นฉบับ)</div></div>' +
              '<div class="km-subcard"><div class="km-meta-label">ผู้อำนวยการโรงเรียนนครสวรรค์</div><div class="km-meta-value">' + esc(memo.directorName) + '</div><div class="mt-0.5 text-[11px] text-amber-700">รอลงนามพิจารณาอนุมัติ (ตามเอกสารต้นฉบับ)</div></div>' +
            '</div>' +
            (showLessonPdfPreview ? renderPdfEmbedBox(pdfDoc.url, pdfDoc.title) : '') +
          '</div>' +
        '</section>' +

        '<section class="km-card">' +
          '<div class="km-card-head-soft">' +
            '<h2 class="km-h2">' +
              (activeLessonSubject === 'S23105'
                ? 'เลือกดูรายละเอียดแผนการจัดการเรียนรู้ (ครบทั้ง 10 แผน · 6 หน่วย · ส23105 ศาสนาฯ 6)'
                : 'เลือกดูรายละเอียดแผนการจัดการเรียนรู้ (ครบทั้ง 8 หน่วย · ส22107 เศรษฐศาสตร์ 2)') +
            '</h2>' +
            '<span class="font-mono text-xs font-semibold text-[#742B90] tabular-nums">กำลังแสดง แผนฯ ที่ ' + activeNum + ' / ' + units.length + '</span>' +
          '</div>' +

          '<div class="km-card-body space-y-5">' +
            '<div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">' +
              units.map(function (u) {
                var pNum = u.planNumber != null ? u.planNumber : u.unitNumber;
                var isActive = pNum === activeNum;
                return '<button type="button" data-lesson-unit="' + pNum + '" class="flex flex-col rounded-lg border p-3 text-left transition ' +
                  (isActive ? 'border-[#742B90] bg-[#742B90] text-white' : 'border-[#D5B9E1] bg-[#FAF6FB] text-[#2A0F35] hover:border-[#814297] hover:bg-[#F4ECF7]') + '">' +
                  '<span class="flex w-full items-center justify-between gap-2 text-[11px] font-mono ' + (isActive ? 'text-[#FDE68A]' : 'text-[#742B90]') + '">' +
                    '<span>แผนฯ ' + pNum + (activeLessonSubject === 'S23105' ? (' (น.' + u.unitNumber + ')') : '') + ' · ' + esc(u.indicatorCode) + '</span>' +
                    '<span class="tabular-nums">' + u.hoursCover + ' ชม.</span>' +
                  '</span>' +
                  '<span class="mt-1 line-clamp-1 block text-xs font-bold">' + esc(u.title) + '</span>' +
                '</button>';
              }).join('') +
            '</div>' +

            '<div class="km-subcard p-5 space-y-5">' +
              '<div class="flex flex-col justify-between gap-3 border-b border-[#D5B9E1] pb-4 lg:flex-row lg:items-start">' +
                '<div>' +
                  '<div class="text-xs font-mono font-bold text-[#742B90]">' + (unit.unitTitle ? esc(unit.unitTitle) : ('หน่วยการเรียนรู้ที่ ' + unit.unitNumber)) + ' · ' + esc(unit.weeksLabel) + ' · น้ำหนัก ' + unit.weightScore + ' คะแนน</div>' +
                  '<h3 class="mt-1 font-display text-lg font-bold text-[#2A0F35]">' + esc(unit.title) + ' (' + esc(unit.learningAreaTitle) + ')</h3>' +
                  '<p class="mt-1 text-xs text-zinc-700"><span class="font-bold text-[#431853]">ตัวชี้วัด ' + esc(unit.indicatorCode) + ':</span> ' + esc(unit.indicatorText) + '</p>' +
                '</div>' +
                '<div class="km-subcard bg-white px-3.5 py-2 text-xs text-right shrink-0">' +
                  '<div class="km-meta-label">เวลาจัดการเรียนรู้</div>' +
                  '<div class="font-bold text-[#742B90]">' + esc(unit.hoursDetail) + '</div>' +
                '</div>' +
              '</div>' +

              '<div class="km-subcard bg-white p-4">' +
                '<div class="km-h3">สาระสำคัญ / ความคิดรวบยอด</div>' +
                '<p class="km-prose mt-1.5">' + esc(unit.coreConcept) + '</p>' +
              '</div>' +

              '<div class="grid gap-4 md:grid-cols-3">' +
                '<div class="km-subcard bg-white p-4"><div class="text-xs font-bold text-[#742B90]">ด้านความรู้ (K: Knowledge)</div><ul class="mt-2 list-disc space-y-1.5 pl-4 text-xs text-[#1F2937]">' + (unit.objectivesK || []).map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul></div>' +
                '<div class="km-subcard bg-white p-4"><div class="text-xs font-bold text-[#431853]">ด้านทักษะ/กระบวนการ (P: Process)</div><ul class="mt-2 list-disc space-y-1.5 pl-4 text-xs text-[#1F2937]">' + (unit.objectivesP || []).map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul></div>' +
                '<div class="km-subcard bg-white p-4"><div class="text-xs font-bold text-emerald-800">ด้านเจตคติ (A: Attitude)</div><ul class="mt-2 list-disc space-y-1.5 pl-4 text-xs text-[#1F2937]">' + (unit.objectivesA || []).map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul></div>' +
              '</div>' +

              '<div class="grid gap-4 lg:grid-cols-12">' +
                '<div class="km-subcard bg-white p-4 lg:col-span-7 space-y-3">' +
                  '<div class="km-h3">กระบวนการจัดการเรียนรู้เชิงรุก (' + esc((unit.teachingModels || []).join(' / ')) + ')</div>' +
                  '<div class="space-y-2.5">' +
                    (unit.learningSteps || []).map(function (st) {
                      return '<div class="km-subcard text-xs">' +
                        '<div class="font-bold text-[#742B90]">' + esc(st.stage) + '</div>' +
                        '<p class="km-prose mt-1 text-xs">' + esc(st.detail) + '</p>' +
                      '</div>';
                    }).join('') +
                  '</div>' +
                '</div>' +
                '<div class="km-subcard bg-white p-4 lg:col-span-5 space-y-3 text-xs">' +
                  '<div><div class="km-h3">คำถามชวนคิดประจำหน่วย</div><ul class="mt-1.5 list-disc space-y-1 pl-4 text-zinc-700">' + (unit.guidingQuestions || []).map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ul></div>' +
                  '<div class="border-t border-[#E7D8EF] pt-3"><div class="km-h3">ใบงาน / สื่อประกอบ &amp; ชิ้นงานที่เกิดกับผู้เรียน</div><ul class="mt-1.5 list-disc space-y-1 pl-4 text-zinc-700">' + (unit.worksheetsAndMedia || []).map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul><div class="mt-2 rounded bg-[#FAF6FB] px-3 py-2 font-semibold text-[#742B90]">ชิ้นงานหลัก: ' + esc(unit.learningProduct) + '</div></div>' +
                  '<div class="border-t border-[#E7D8EF] pt-3 text-[11px] text-zinc-600"><span class="font-bold text-[#431853]">บูรณาการ: </span>' + esc((unit.integrations || []).join(' · ')) + '</div>' +
                '</div>' +
              '</div>' +

              '<div class="km-card">' +
                '<div class="km-card-head-soft text-xs font-bold text-[#431853]">' + esc(unit.rubricTitle) + '</div>' +
                '<div class="km-table-wrap rounded-none border-0">' +
                  '<table class="km-table">' +
                    '<caption class="sr-only">' + esc(unit.rubricTitle) + '</caption>' +
                    '<thead><tr><th scope="col" class="w-36">ระดับคุณภาพ</th><th scope="col">เกณฑ์การให้คะแนน</th></tr></thead>' +
                    '<tbody>' +
                      (unit.rubricLevels || []).map(function (rl) {
                        return '<tr><td class="font-bold text-[#742B90] whitespace-nowrap">' + esc(rl.level) + '</td><td class="text-[#1F2937]">' + esc(rl.criteria) + '</td></tr>';
                      }).join('') +
                    '</tbody>' +
                  '</table>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</section>' +
      '</div>';
    }

    function renderSupervisionView() {
      var ev = activeSupervisionSubject === 'S23105' ? (CURR.supervisionS23105 || CURR.supervision) : CURR.supervision;
      if (!ev) return '';
      var criteriaList = ev.criteria || [];
      var threeCount = criteriaList.filter(function (c) { return c.score === 3; }).length;
      var twoCount = criteriaList.filter(function (c) { return c.score === 2; }).length;
      return '<div class="km-page">' +
        '<section class="km-card">' +
          '<div class="km-card-head-soft">' +
            '<div class="flex flex-wrap gap-2">' +
              '<button type="button" data-sup-subject="S22107" class="' +
                (activeSupervisionSubject === 'S22107' ? 'km-btn-primary' : 'km-btn-secondary') +
              '">ส22107 เศรษฐศาสตร์ 2 (29 / 30 คะแนน)</button>' +
              '<button type="button" data-sup-subject="S23105" class="' +
                (activeSupervisionSubject === 'S23105' ? 'km-btn-primary' : 'km-btn-secondary') +
              '">ส23105 ศาสนาฯ 6 (29 / 30 คะแนน)</button>' +
            '</div>' +
            '<span class="text-xs font-semibold text-emerald-700">ประเมินโดย ' + esc(ev.evaluatorName) + ' · 22 ต.ค. 2569</span>' +
          '</div>' +
        '</section>' +

        '<section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">' +
          '<div class="km-card km-card-body"><div class="km-meta-label">คะแนนรวมผลการตรวจแผนฯ</div><div class="mt-1 font-mono text-2xl font-bold text-[#742B90] tabular-nums">' + ev.totalScore + ' / ' + ev.maxTotalScore + ' คะแนน</div><div class="mt-1 text-xs text-zinc-600">รายวิชา ' + esc(ev.subjectCode) + ' ' + esc(ev.subjectName) + (ev.gradeNote ? (' · ' + esc(ev.gradeNote)) : '') + '</div></div>' +
          '<div class="km-card km-card-body"><div class="km-meta-label">คะแนนเฉลี่ย · ระดับคุณภาพ</div><div class="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">' + Number(ev.averageScore).toFixed(2) + ' · ' + esc(ev.qualityLevel) + '</div><div class="mt-1 text-xs text-zinc-600">ช่วงระดับดีมาก (2.50 – 3.00)</div></div>' +
          '<div class="km-card km-card-body"><div class="km-meta-label">ผู้ตรวจประเมินแผนการสอน</div><div class="km-meta-value mt-1">' + esc(ev.evaluatorName) + '</div><div class="mt-1 text-xs text-zinc-600">' + esc(ev.evaluatorRole) + '</div></div>' +
          '<div class="km-card km-card-body"><div class="km-meta-label">วันที่ตรวจและกำหนดเวลาส่ง</div><div class="km-meta-value mt-1">' + esc(ev.evaluatedDateThai) + '</div><div class="mt-1 text-xs font-semibold text-emerald-700">ส่งแผนฯ: ' + esc(ev.submissionTimeliness) + '</div></div>' +
        '</section>' +

        (ev.sourceNote ? '<section class="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">' + esc(ev.sourceNote) + '</section>' : '') +

        '<section class="km-card">' +
          '<div class="km-card-head-soft">' +
            '<h2 class="km-h2">แบบประเมินแผนการจัดการเรียนรู้ (10 รายการ · เต็มข้อละ 3 คะแนน)</h2>' +
            '<span class="font-mono text-xs font-bold text-[#742B90] tabular-nums">ได้ 3/3 จำนวน ' + threeCount + ' ข้อ · ได้ 2/3 จำนวน ' + twoCount + ' ข้อ</span>' +
          '</div>' +
          '<div class="km-table-wrap rounded-none border-0">' +
            '<table class="km-table">' +
              '<caption class="sr-only">แบบประเมินแผนการจัดการเรียนรู้รายวิชา ' + esc(ev.subjectCode) + '</caption>' +
              '<thead><tr><th scope="col" class="w-16 text-center">ข้อที่</th><th scope="col">รายการประเมินตามเกณฑ์โรงเรียนนครสวรรค์</th><th scope="col" class="w-40">ระดับคะแนน</th><th scope="col" class="w-24 text-right">คะแนนที่ได้</th></tr></thead>' +
              '<tbody>' +
                criteriaList.map(function (c) {
                  var pct = Math.round((c.score / c.maxScore) * 100);
                  return '<tr>' +
                    '<td class="text-center font-mono font-bold text-[#742B90] tabular-nums">' + c.no + '</td>' +
                    '<td><div class="font-semibold text-[#2A0F35]">' + esc(c.criterion) + '</div>' + (c.note ? '<div class="mt-0.5 text-[11px] font-medium text-amber-800">' + esc(c.note) + '</div>' : '') + '</td>' +
                    '<td><div class="h-2 w-full overflow-hidden rounded bg-[#E7D8EF]"><div class="h-full ' + (c.score === 3 ? 'bg-[#742B90]' : 'bg-amber-500') + '" style="width:' + pct + '%"></div></div></td>' +
                    '<td class="text-right font-mono font-bold tabular-nums ' + (c.score === 3 ? 'text-emerald-700' : 'text-amber-700') + '">' + c.score + ' / ' + c.maxScore + '</td>' +
                  '</tr>';
                }).join('') +
              '</tbody>' +
            '</table>' +
          '</div>' +
        '</section>' +

        '<div class="grid gap-4 md:grid-cols-3">' +
          (ev.qualityScale || []).map(function (qs) {
            var active = qs.label === ev.qualityLevel;
            return '<div class="km-card km-card-body text-center ' + (active ? '!border-[#742B90] !bg-[#FAF6FB]' : '') + '">' +
              '<div class="text-xs font-bold ' + (active ? 'text-[#742B90]' : 'text-zinc-700') + '">ระดับ' + esc(qs.label) + '</div>' +
              '<div class="mt-1 font-mono text-sm font-bold text-[#2A0F35] tabular-nums">' + esc(qs.range) + '</div>' +
              (active ? '<div class="mt-1 text-[11px] font-semibold text-emerald-700">ระดับที่ประเมินได้</div>' : '') +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>';
    }

    function renderCurriculumFrameworkView() {
      var fw = CURR.frameworks;
      var memo = CURR.officialMemo || {};
      var subs = (state.profile && state.profile.taughtSubjects) || [];
      if (!fw) return '';
      return '<div class="km-page">' +
        '<div class="grid gap-5 lg:grid-cols-2">' +
          '<section class="km-card">' +
            '<div class="km-card-head-soft"><h2 class="km-h2">หลักการและจุดหมายหลักสูตรแกนกลางการศึกษาขั้นพื้นฐาน พ.ศ. 2551</h2></div>' +
            '<div class="km-card-body space-y-4">' +
              '<div><div class="text-xs font-bold text-[#742B90]">หลักการสำคัญ (6 ประการ)</div><ol class="km-prose mt-2 list-decimal space-y-1.5 pl-5 text-xs">' + (fw.corePrinciples2551 || []).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol></div>' +
              '<div class="border-t border-[#E7D8EF] pt-3"><div class="text-xs font-bold text-[#742B90]">จุดหมายของหลักสูตร (5 ประการ)</div><ol class="km-prose mt-2 list-decimal space-y-1.5 pl-5 text-xs">' + (fw.coreGoals2551 || []).map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ol></div>' +
            '</div>' +
          '</section>' +

          '<section class="km-card">' +
            '<div class="km-card-head-soft"><h2 class="km-h2">มาตรฐานสากล (World-Class Standard) และทักษะศตวรรษที่ 21</h2></div>' +
            '<div class="km-card-body space-y-4">' +
              '<div class="km-subcard p-4"><div class="text-xs font-bold text-[#742B90]">คุณลักษณะผู้เรียนโรงเรียนมาตรฐานสากล (5 ประการ)</div><ol class="mt-2 grid gap-1.5 text-xs font-semibold text-[#2A0F35] sm:grid-cols-2">' + (fw.worldClassQualities5 || []).map(function (q, idx) { return '<li>' + (idx + 1) + '. ' + esc(q) + '</li>'; }).join('') + '</ol></div>' +
              '<div class="km-subcard bg-white p-4"><div class="text-xs font-bold text-[#742B90]">คุณลักษณะผู้เรียนในศตวรรษที่ 21 (10 ประการตามเอกสารแผนฯ)</div><div class="mt-2 grid gap-2 text-xs text-[#1F2937] sm:grid-cols-2">' + (fw.century21Characteristics10 || []).map(function (c) { return '<div class="rounded border border-[#E7D8EF] bg-[#FAF6FB]/60 px-3 py-1.5 font-medium">' + esc(c) + '</div>'; }).join('') + '</div></div>' +
              '<div class="km-subcard bg-[#F4ECF7]/75 p-4 text-xs text-[#431853]"><span class="font-bold">วิสัยทัศน์สถานศึกษา: </span>' + esc(memo.schoolVision) + '</div>' +
            '</div>' +
          '</section>' +
        '</div>' +

        '<section class="km-card">' +
          '<div class="km-card-head-soft"><h2 class="km-h2">รายวิชาตามโครงสร้างหลักสูตรที่รับผิดชอบ (ภาคเรียนที่ 2/2569)</h2></div>' +
          '<div class="km-table-wrap rounded-none border-0">' +
            '<table class="km-table">' +
              '<caption class="sr-only">รายวิชาตามโครงสร้างหลักสูตรที่รับผิดชอบ</caption>' +
              '<thead><tr><th scope="col">รหัสวิชา</th><th scope="col">ชื่อรายวิชา</th><th scope="col">ระดับชั้น</th><th scope="col" class="text-right">หน่วยกิต</th><th scope="col" class="text-right">ชม./สัปดาห์</th><th scope="col">รายละเอียดภาคเรียน</th></tr></thead>' +
              '<tbody>' +
                subs.map(function (sub) {
                  return '<tr>' +
                    '<td class="font-mono font-bold text-[#742B90]">' + esc(sub.code) + '</td>' +
                    '<td class="font-semibold text-[#2A0F35]">' + esc(sub.name) + '</td>' +
                    '<td class="text-[#1F2937]">' + esc(sub.gradeLevel) + '</td>' +
                    '<td class="text-right font-mono tabular-nums">' + Number(sub.credits || 0).toFixed(1) + '</td>' +
                    '<td class="text-right font-mono font-bold tabular-nums">' + sub.hoursPerWeek + '</td>' +
                    '<td class="text-zinc-600">' + esc(sub.semester) + '</td>' +
                  '</tr>';
                }).join('') +
              '</tbody>' +
            '</table>' +
          '</div>' +
        '</section>' +
      '</div>';
    }

    function renderStudentWorksView() {
      var allAssign = CURR.allAssignments || [];
      var filtered = activeAssignmentFilter === 'all' ? allAssign : allAssign.filter(function (a) { return a.subjectCode === activeAssignmentFilter; });
      var s22 = CURR.syllabusS22107 || {};
      var s23 = CURR.syllabusS23105 || {};
      var units = CURR.lessonPlansS22107 || [];

      return '<div class="km-page">' +
        '<section class="km-card">' +
          '<div class="km-card-head-soft">' +
            '<div class="flex flex-wrap gap-2">' +
              '<button type="button" data-assign-filter="all" class="' + (activeAssignmentFilter === 'all' ? 'km-btn-primary' : 'km-btn-secondary') + '">ทั้งหมด (ส22107 + ส23105)</button>' +
              '<button type="button" data-assign-filter="ส22107" class="' + (activeAssignmentFilter === 'ส22107' ? 'km-btn-primary' : 'km-btn-secondary') + '">ส22107 เศรษฐศาสตร์ 2 (4 รายการ)</button>' +
              '<button type="button" data-assign-filter="ส23105" class="' + (activeAssignmentFilter === 'ส23105' ? 'km-btn-primary' : 'km-btn-secondary') + '">ส23105 ศาสนาฯ 6 (3 ชิ้นงาน)</button>' +
            '</div>' +
            '<span class="text-xs font-semibold text-zinc-600 tabular-nums">แสดง ' + filtered.length + ' หัวข้อภาระงาน</span>' +
          '</div>' +
          '<div class="km-card-body grid gap-3 md:grid-cols-2">' +
            '<div class="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900"><div class="font-bold">ข้อกำหนด ส22107 (ม.2):</div><p class="mt-0.5">' + esc(s22.missingWorkRule) + '</p></div>' +
            '<div class="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900"><div class="font-bold">ข้อกำหนด ส23105 (ม.3):</div><p class="mt-0.5">' + esc(s23.missingWorkRule) + '</p></div>' +
          '</div>' +
        '</section>' +

        '<section class="km-card">' +
          '<div class="km-card-head-soft"><h2 class="km-h2">5.2 ตารางกำหนดภาระงานนักเรียน (หัวข้อ 5.2 ในโครงการสอนจริง)</h2></div>' +
          '<div class="km-table-wrap rounded-none border-0">' +
            '<table class="km-table">' +
              '<caption class="sr-only">ตารางกำหนดภาระงานนักเรียน</caption>' +
              '<thead><tr><th scope="col" class="whitespace-nowrap">รายวิชา</th><th scope="col" class="text-center">ที่</th><th scope="col">ชื่องาน / ชิ้นงาน</th><th scope="col" class="whitespace-nowrap">ตัวชี้วัด</th><th scope="col" class="text-center whitespace-nowrap">ประเภท</th><th scope="col" class="whitespace-nowrap">กำหนดส่ง</th></tr></thead>' +
              '<tbody>' +
                filtered.map(function (a) {
                  return '<tr>' +
                    '<td class="font-mono font-bold text-[#742B90] whitespace-nowrap">' + esc(a.subjectCode) + '</td>' +
                    '<td class="text-center font-mono tabular-nums">' + a.no + '</td>' +
                    '<td><div class="font-bold text-[#2A0F35]">' + esc(a.title) + '</div><ul class="mt-1 list-disc space-y-0.5 pl-4 text-[11px] text-zinc-600">' + (a.subItems || []).map(function (si) { return '<li>' + esc(si) + '</li>'; }).join('') + '</ul></td>' +
                    '<td class="font-mono text-[#431853]">' + esc(a.indicators) + '</td>' +
                    '<td class="text-center font-bold ' + (a.workType === 'กลุ่ม' ? 'text-[#742B90]' : 'text-[#1F2937]') + '">' + esc(a.workType) + '</td>' +
                    '<td class="font-medium text-zinc-700 whitespace-nowrap">' + esc(a.dueDate) + '</td>' +
                  '</tr>';
                }).join('') +
              '</tbody>' +
            '</table>' +
          '</div>' +
        '</section>' +

        '<section class="km-card">' +
          '<div class="km-card-head-soft"><h2 class="km-h2">ชิ้นงานและผลผลิตที่เชื่อมโยงกับแผนการจัดการเรียนรู้ ส22107 (หน่วยที่ 1–8)</h2></div>' +
          '<div class="km-card-body grid gap-3 sm:grid-cols-2 lg:grid-cols-4">' +
            units.map(function (u) {
              return '<div class="km-subcard text-xs">' +
                '<div class="font-mono font-bold text-[#742B90]">แผนฯ ' + u.unitNumber + ' · ' + esc(u.indicatorCode) + '</div>' +
                '<div class="mt-1 font-bold text-[#2A0F35]">' + esc(u.title) + '</div>' +
                '<p class="mt-1 text-zinc-700">' + esc(u.learningProduct) + '</p>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</section>' +

        '<section class="km-card">' +
          '<div class="km-card-head-soft"><h2 class="km-h2">ชิ้นงานและผลผลิตที่เชื่อมโยงกับแผนการจัดการเรียนรู้ ส23105 (แผนฯ 1–10 · หน่วย 1–6)</h2></div>' +
          '<div class="km-card-body grid gap-3 sm:grid-cols-2 lg:grid-cols-4">' +
            (CURR.lessonPlansS23105 || []).map(function (p) {
              return '<div class="km-subcard text-xs">' +
                '<div class="font-mono font-bold text-[#742B90]">แผนฯ ' + p.planNumber + ' (หน่วย ' + p.unitNumber + ') · ' + esc(p.indicatorCode) + '</div>' +
                '<div class="mt-1 font-bold text-[#2A0F35]">' + esc(p.title) + '</div>' +
                '<p class="mt-1 text-zinc-700">' + esc(p.learningProduct) + '</p>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</section>' +
      '</div>';
    }

    function renderMediaAndModelsView() {
      var units = CURR.lessonPlansS22107 || [];
      var plans23 = CURR.lessonPlansS23105 || [];
      return '<div class="km-page">' +
        '<section class="km-card">' +
          '<div class="km-card-head-soft"><h2 class="km-h2">การใช้เทคโนโลยีและแอปพลิเคชันเพื่อการเรียนรู้ (ส22107 &amp; ส23105)</h2></div>' +
          '<div class="km-card-body"><p class="km-prose">รายวิชา ส22107 กำหนดเครื่องมือวัดและประเมินผล “แบบประเมินการใช้แอปพลิเคชันเพื่อการเรียนรู้และนำเสนอผลงาน” คู่กับใบงานชุด 1.1–5.4 และแบบทดสอบออนไลน์ ส่วนรายวิชา ส23105 ใช้กระบวนการเรียนรู้แบบรวมพลัง Co-5STEPs ผสานเทคนิค Jigsaw 7 กลุ่มผู้เชี่ยวชาญ, บทบาทสมมติศาสนพิธี, สไลด์นำเสนอ, ใบงานอริยสัจ 4 และแผ่นพับศาสนาอื่นๆ</p></div>' +
        '</section>' +
        '<section class="km-card">' +
          '<div class="km-card-head-soft"><h2 class="km-h2">ดัชนีรูปแบบการสอน สื่อ นวัตกรรม และใบงาน (1.1 – 5.4) · ส22107 แผนฯ 1–8</h2></div>' +
          '<div class="km-table-wrap rounded-none border-0">' +
            '<table class="km-table">' +
              '<caption class="sr-only">ดัชนีรูปแบบการสอน สื่อ นวัตกรรม และใบงาน ส22107</caption>' +
              '<thead><tr><th scope="col" class="whitespace-nowrap">แผนฯ</th><th scope="col">หน่วยการเรียนรู้</th><th scope="col">รูปแบบ / เทคนิคการสอน</th><th scope="col">ใบงาน &amp; สื่อประกอบจริงในแผนฯ</th><th scope="col">แหล่งเรียนรู้ที่อ้างอิง</th></tr></thead>' +
              '<tbody>' +
                units.map(function (u) {
                  return '<tr>' +
                    '<td class="font-mono font-bold text-[#742B90] whitespace-nowrap">หน่วย ' + u.unitNumber + '</td>' +
                    '<td class="font-bold text-[#2A0F35]">' + esc(u.title) + '</td>' +
                    '<td class="font-medium text-[#431853]">' + esc((u.teachingModels || []).join(' + ')) + '</td>' +
                    '<td class="text-[#1F2937]"><ul class="list-disc space-y-0.5 pl-4">' + (u.worksheetsAndMedia || []).map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul></td>' +
                    '<td class="text-zinc-600">' + esc((u.sources || []).join(' / ')) + '</td>' +
                  '</tr>';
                }).join('') +
              '</tbody>' +
            '</table>' +
          '</div>' +
        '</section>' +

        '<section class="km-card">' +
          '<div class="km-card-head-soft"><h2 class="km-h2">ดัชนีรูปแบบการสอน สื่อ นวัตกรรม และใบงาน · ส23105 ศาสนาฯ 6 (แผนฯ 1–10 · 6 หน่วย)</h2></div>' +
          '<div class="km-table-wrap rounded-none border-0">' +
            '<table class="km-table">' +
              '<caption class="sr-only">ดัชนีรูปแบบการสอน สื่อ นวัตกรรม และใบงาน ส23105</caption>' +
              '<thead><tr><th scope="col" class="whitespace-nowrap">แผนฯ / หน่วย</th><th scope="col">เรื่อง / แผนการจัดการเรียนรู้</th><th scope="col">รูปแบบ / เทคนิคการสอน</th><th scope="col">ใบงาน &amp; สื่อประกอบจริงในแผนฯ</th><th scope="col">แหล่งเรียนรู้ที่อ้างอิง</th></tr></thead>' +
              '<tbody>' +
                plans23.map(function (u) {
                  return '<tr>' +
                    '<td class="font-mono font-bold text-[#742B90] whitespace-nowrap">แผนฯ ' + u.planNumber + ' (หน่วย ' + u.unitNumber + ')</td>' +
                    '<td class="font-bold text-[#2A0F35]">' + esc(u.title) + '</td>' +
                    '<td class="font-medium text-[#431853]">' + esc((u.teachingModels || []).join(' + ')) + '</td>' +
                    '<td class="text-[#1F2937]"><ul class="list-disc space-y-0.5 pl-4">' + (u.worksheetsAndMedia || []).map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul></td>' +
                    '<td class="text-zinc-600">' + esc((u.sources || []).join(' / ')) + '</td>' +
                  '</tr>';
                }).join('') +
              '</tbody>' +
            '</table>' +
          '</div>' +
        '</section>' +
      '</div>';
    }

    function renderCharacterView() {
      var fw = CURR.frameworks;
      if (!fw) return '';
      var rubric = fw.desirableTraitRubric10 || { totalScore: 10, passRange: '', indicators: [] };
      return '<div class="km-page">' +
        '<section class="km-card">' +
          '<div class="km-card-head-soft">' +
            '<h2 class="km-h2">คุณลักษณะอันพึงประสงค์ 9 ประการ (ตามแผนการจัดการเรียนรู้โรงเรียนนครสวรรค์)</h2>' +
            '<span class="font-mono text-xs font-bold text-[#742B90]">8 ข้อมาตรฐาน + 1 ข้อเอกลักษณ์สถานศึกษา</span>' +
          '</div>' +
          '<div class="km-card-body grid gap-3 sm:grid-cols-2 lg:grid-cols-3">' +
            (fw.desirableTraits9 || []).map(function (trait, idx) {
              return '<div class="km-subcard text-xs ' + (idx === 8 ? '!border-[#742B90] !bg-[#F4ECF7]' : '') + '">' +
                '<span class="font-mono font-bold text-[#742B90] tabular-nums">ข้อ ' + (idx + 1) + '</span>' +
                '<div class="mt-1 font-bold text-[#2A0F35]">' + esc(trait) + '</div>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</section>' +

        '<section class="km-card">' +
          '<div class="km-card-head-soft">' +
            '<h2 class="km-h2">เกณฑ์การประเมินคุณลักษณะอันพึงประสงค์ / จิตพิสัย (เต็ม ' + rubric.totalScore + ' คะแนน)</h2>' +
            '<span class="text-xs font-bold text-emerald-700">เกณฑ์ผ่าน: ' + esc(rubric.passRange) + '</span>' +
          '</div>' +
          '<div class="border-b border-[#E7D8EF] bg-white px-5 py-2.5 text-xs text-[#431853]">' +
            '<span class="font-bold">เกณฑ์การตัดสิน (รวม 10 คะแนน):</span>' +
            '<span class="ml-1.5 font-mono">8–10 ดีมาก · 6–7 ดี · 4–5 พอใช้ · 2–3 ปรับปรุง · ผ่านเกณฑ์: 6–10 คะแนน</span>' +
          '</div>' +
          '<div class="km-card-body grid gap-5 lg:grid-cols-2">' +
            (rubric.indicators || []).map(function (ind) {
              return '<div class="km-card">' +
                '<div class="km-card-head py-2.5 text-xs font-bold">' +
                  '<span>ด้านที่ประเมิน: ' + esc(ind.name) + '</span>' +
                  '<span class="font-mono tabular-nums">เต็ม ' + ind.maxScore + ' คะแนน · เกณฑ์ 4 ระดับ</span>' +
                '</div>' +
                '<div class="km-table-wrap rounded-none border-0">' +
                  '<table class="km-table">' +
                    '<caption class="sr-only">เกณฑ์ประเมินด้าน ' + esc(ind.name) + '</caption>' +
                    '<thead class="sr-only"><tr><th scope="col">ระดับคะแนน</th><th scope="col">เกณฑ์การประเมิน</th></tr></thead>' +
                    '<tbody>' +
                    (ind.criteria || []).map(function (c) {
                      return '<tr><th scope="row" class="w-24 text-center font-mono font-bold text-[#742B90] tabular-nums whitespace-nowrap">ระดับ ' + c.score + '</th><td class="text-[#1F2937]">' + esc(c.desc) + '</td></tr>';
                    }).join('') +
                  '</tbody></table>' +
                '</div>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</section>' +

        '<section class="km-card">' +
          '<div class="km-card-head-soft"><h2 class="km-h2">สมรรถนะสำคัญของผู้เรียน 5 ประการ (ตามหลักสูตรแกนกลาง 2551 ในแผนฯ ส22107 และ ส23105)</h2></div>' +
          '<div class="km-card-body grid gap-3 md:grid-cols-2">' +
            (fw.coreCompetencies5 || []).map(function (comp, idx) {
              return '<div class="km-subcard p-4 text-xs"><div class="font-bold text-[#742B90]">' + (idx + 1) + '. ' + esc(comp.name) + '</div><p class="km-prose mt-1 text-xs">' + esc(comp.detail) + '</p></div>';
            }).join('') +
          '</div>' +
        '</section>' +
      '</div>';
    }

    function renderCompetencyAndActivitiesView() {
      var activitySlots = (state.schedule || []).filter(function (s) { return s.isActivity || s.subjectCode === 'ส20232'; });
      var fw = CURR.frameworks || {};
      return '<div class="km-page">' +
        '<section class="km-card">' +
          '<div class="km-card-head-soft">' +
            '<h2 class="km-h2">คาบกิจกรรมพัฒนาผู้เรียน รายวิชาเพิ่มเติม และโฮมรูม (จากตารางสอน 2/2569)</h2>' +
            '<button type="button" data-nav="home-schedule" class="km-btn-secondary">ดูตารางสอนเต็ม →</button>' +
          '</div>' +
          '<div class="km-card-body grid gap-3 sm:grid-cols-2 lg:grid-cols-3">' +
            activitySlots.map(function (sl) {
              return '<div class="km-subcard text-xs">' +
                '<div class="flex items-center justify-between font-mono font-bold text-[#742B90]"><span>วัน' + esc(sl.day) + ' · คาบ ' + sl.period + '</span><span class="tabular-nums">' + esc(sl.timeRange) + '</span></div>' +
                '<div class="mt-1.5 text-sm font-bold text-[#2A0F35]">' + esc(sl.subjectCode) + ' · ' + esc(sl.subjectName) + '</div>' +
                '<div class="mt-0.5 text-zinc-600">' + esc(sl.classroom) + (sl.room ? ' · ห้อง ' + esc(sl.room) : '') + '</div>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</section>' +

        '<section class="km-card">' +
          '<div class="km-card-head-soft"><h2 class="km-h2">สมรรถนะสำคัญของผู้เรียน 5 ประการ ที่บูรณาการในแผนฯ ส22107 และ ส23105</h2></div>' +
          '<div class="km-card-body grid gap-3 md:grid-cols-2">' +
            (fw.coreCompetencies5 || []).map(function (comp, idx) {
              return '<div class="km-subcard p-4 text-xs"><div class="font-bold text-[#742B90]">' + (idx + 1) + '. ' + esc(comp.name) + '</div><p class="km-prose mt-1 text-xs">' + esc(comp.detail) + '</p></div>';
            }).join('') +
          '</div>' +
        '</section>' +
      '</div>';
    }

    function renderPlcView() {
      var plcSlots = (state.schedule || []).filter(function (s) { return String(s.subjectCode || '').indexOf('PLC') >= 0; });
      var sup = CURR.supervision || {};
      var s23 = CURR.syllabusS23105 || {};
      return '<div class="km-page">' +
        '<section class="grid gap-5 lg:grid-cols-12">' +
          '<div class="km-card lg:col-span-5">' +
            '<div class="km-card-head-soft"><h2 class="km-h2">คาบปฏิบัติการ PLC ประจำสัปดาห์</h2></div>' +
            '<div class="km-card-body space-y-3">' +
              (plcSlots.length > 0
                ? plcSlots.map(function (sl) {
                    return '<div class="km-subcard p-4 text-xs">' +
                      '<div class="font-mono font-bold text-[#742B90]">ทุกวัน' + esc(sl.day) + ' · คาบที่ ' + sl.period + ' (' + esc(sl.timeRange) + ')</div>' +
                      '<div class="mt-1 text-sm font-bold text-[#2A0F35]">' + esc(sl.subjectName) + '</div>' +
                      '<div class="mt-0.5 text-zinc-600">' + esc(sl.classroom) + '</div>' +
                    '</div>';
                  }).join('')
                : '<div class="text-xs text-zinc-500">ทุกวันศุกร์ คาบที่ 5 (12:15–13:10)</div>') +
              '<div class="km-subcard bg-white p-4 text-xs">' +
                '<div class="km-h3">คณะครูผู้ร่วมสอนและนิเทศในกลุ่มสาระฯ</div>' +
                '<ul class="mt-2 space-y-1 text-[#1F2937]">' +
                  '<li>• หัวหน้ากลุ่มสาระฯ / ผู้ตรวจแผน: <span class="font-semibold text-[#2A0F35]">' + esc(sup.evaluatorName) + '</span></li>' +
                  (s23.teachers || []).map(function (t) { return '<li>• ทีมผู้สอน ส23105: <span class="font-semibold text-[#2A0F35]">' + esc(t) + '</span></li>'; }).join('') +
                '</ul>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="km-card lg:col-span-7">' +
            '<div class="km-card-head-soft"><h2 class="km-h2">กรอบแลกเปลี่ยนเรียนรู้เชิงวิชาชีพ (PLC) อ้างอิงข้อมูลจริง</h2></div>' +
            '<div class="km-card-body grid gap-3 sm:grid-cols-2 text-xs">' +
              '<div class="km-subcard p-3.5"><div class="font-bold text-[#742B90]">1. Plan (ร่วมวางแผน)</div><p class="km-prose mt-1 text-xs">ร่วมจัดทำโครงการสอน ส23105 ทั้ง 3 ครูผู้สอน และจัดทำแผนฯ ส22107 ครบ 8 หน่วย</p></div>' +
              '<div class="km-subcard p-3.5"><div class="font-bold text-[#742B90]">2. Do (นำสู่ชั้นเรียน)</div><p class="km-prose mt-1 text-xs">จัดการเรียนรู้เชิงรุกด้วยรูปแบบ 5 STEPs, 5E, Roundrobin, CIPPA Jigsaw และ 4 MAT</p></div>' +
              '<div class="km-subcard p-3.5"><div class="font-bold text-[#742B90]">3. Check (ตรวจสอบผล)</div><p class="km-prose mt-1 text-xs">หัวหน้ากลุ่มสาระฯ ตรวจประเมินแผนฯ ได้ 29 / 30 (ดีมาก) เมื่อ 22 ต.ค. 2569</p></div>' +
              '<div class="km-subcard p-3.5"><div class="font-bold text-[#742B90]">4. Act (เติมเต็มหลักฐาน)</div><p class="km-prose mt-1 text-xs">เพิ่มหลักฐานประกอบแผนฯ ข้อ 10 ให้ครบทั้ง 8 หน่วย (จากระดับ 2 สู่ระดับ 3) และติดตามส่งงานนักเรียน</p></div>' +
            '</div>' +
          '</div>' +
        '</section>' +
      '</div>';
    }

    function renderResearchCarView(topic) {
      return '<div class="km-page">' +
        '<section class="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">' +
          '<div class="font-bold">หมายเหตุข้อมูลจริง (ความโปร่งใสของหลักฐาน):</div>' +
          '<p class="mt-1 leading-relaxed">เอกสารต้นฉบับ 4 ฉบับ (แผนฯ ส22107 89 น., โครงการสอน ส22107, โครงการสอน ส23105 และแผนฯ ส23105 62 น.) ยังไม่ได้แนบรายงานวิจัยในชั้นเรียนฉบับสมบูรณ์ ระบบจึงแสดงกรอบข้อมูลพื้นฐานของชั้นเรียนจริงและโครงสร้าง K:P:A จากโครงการสอนโดยไม่จำลองสถิติสมมติ ท่านสามารถกด “แก้ไขข้อมูล” เพื่อแนบไฟล์ PDF รายงาน CAR หรือผลคะแนนก่อน-หลังเรียนจริงได้ทันที</p>' +
        '</section>' +
        '<div class="grid gap-4 md:grid-cols-3 text-xs">' +
          '<div class="km-card km-card-body"><div class="km-meta-label">กลุ่มเป้าหมายวิจัย</div><div class="km-meta-value mt-1">นักเรียน ม.2/1 – ม.2/12 (ส22107) และ ม.3/6 – ม.3/10 (ส23105)</div></div>' +
          '<div class="km-card km-card-body"><div class="km-meta-label">นวัตกรรมและกระบวนการที่ใช้ทดลอง</div><div class="km-meta-value mt-1 text-[#742B90]">5 STEPs · 5E · Roundrobin · CIPPA Jigsaw · 4 MAT 8 ขั้น · Co-5STEPs + Jigsaw 7 กลุ่ม</div></div>' +
          '<div class="km-card km-card-body"><div class="km-meta-label">เครื่องมือวัดผลฐานจากโครงการสอน</div><div class="km-meta-value mt-1">70 : 30 (K:P:A = 60:20:20) · ใบงาน 1.1–5.4, อริยสัจ 4, แผ่นพับ &amp; แบบทดสอบ</div></div>' +
        '</div>' +
        '<section class="km-card">' +
          '<div class="km-card-head-soft"><h2 class="km-h2">จุดพัฒนาที่ค้นพบจากหลักฐานจริง (' + esc(topic.menuTitle) + ')</h2></div>' +
          '<div class="km-card-body">' +
            '<ul class="km-prose list-disc space-y-1.5 pl-5 text-xs">' +
              '<li>ติดตามการส่งภาระงานนักเรียน ส22107 (4 รายการ) และ ส23105 (3 ชิ้นงาน) เพื่อป้องกันผลการเรียน “ร” ตามประกาศโครงการสอน</li>' +
              '<li>ยกระดับความครบถ้วนของหลักฐานประกอบแผน (สื่อ ใบกิจกรรม เครื่องมือวัดผล) ในเกณฑ์ข้อ 10 จาก 2/3 เป็น 3/3 คะแนน</li>' +
              '<li>เตรียมผลเปรียบเทียบคะแนนก่อนสอบกลางภาค–ปลายภาค (20/20/20/10/30) หลังสิ้นสุดภาคเรียนที่ 2/2569</li>' +
            '</ul>' +
          '</div>' +
        '</section>' +
      '</div>';
    }

    function renderPaView() {
      var wl = state.workload || [];
      var sch = state.schedule || [];
      var sup = CURR.supervision || {};
      var totalWlHours = wl.reduce(function (s, w) { return s + (Number(w.hoursPerWeek) || 0); }, 0);
      return '<div class="km-page">' +
        '<section class="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">' +
          '<div class="font-bold">ขอบเขตข้อมูลตามเอกสารจริง:</div>' +
          '<p class="mt-1">หน้านี้เชื่อมโยงข้อมูลภาระงานสอนจริงตามตารางสอน (' + sch.length + ' รายการ · ' + totalWlHours + ' ชม./สัปดาห์) และผลตรวจแผนฯ จริง (' + sup.totalScore + '/' + sup.maxTotalScore + ') เข้ากับกรอบมาตรฐานตำแหน่งครู (ว9/2564) · สามารถกด “แก้ไขข้อมูล” เพื่ออัปโหลดไฟล์ วPA 1/ส และ วPA 2/ส ได้</p>' +
        '</section>' +
        '<div class="grid gap-4 md:grid-cols-3">' +
          '<div class="km-card km-card-body space-y-2"><div class="km-meta-label font-mono text-[#742B90]">ส่วนที่ 1 · ภาระงานตาม ก.ค.ศ.</div><h2 class="km-h2">ชั่วโมงสอนและงานสนับสนุน (' + totalWlHours + ' ชม./สัปดาห์)</h2><ul class="space-y-1 text-xs text-[#1F2937]">' + wl.map(function (w) { return '<li>• ' + esc(w.taskTitle) + ': <strong class="tabular-nums">' + w.hoursPerWeek + ' ชม.</strong></li>'; }).join('') + '</ul></div>' +
          '<div class="km-card km-card-body space-y-2"><div class="km-meta-label font-mono text-[#742B90]">ส่วนที่ 2 · งานตามมาตรฐานตำแหน่ง</div><h2 class="km-h2">การปฏิบัติงานตามกรอบ วPA (ว9/2564)</h2><p class="km-prose text-xs">ผ่านการอนุมัติโครงการสอน ส22107 / ส23105 และผลตรวจแผนการจัดการเรียนรู้ ' + sup.totalScore + '/' + sup.maxTotalScore + ' (เฉลี่ย ' + Number(sup.averageScore || 0).toFixed(2) + ' · ระดับ' + esc(sup.qualityLevel) + ')</p></div>' +
          '<div class="km-card km-card-body space-y-2"><div class="km-meta-label font-mono text-[#742B90]">ส่วนที่ 3 · ประเด็นท้าทาย (กรอบเชื่อมโยง)</div><h2 class="km-h2">การเรียนรู้เชิงรุก 5E · CIPPA · 4 MAT</h2><p class="km-prose text-xs">เชื่อมการใช้แอปพลิเคชันเพื่อการเรียนรู้และนำเสนอผลงาน + ใบงาน 1.1–5.4 ในรายวิชา ส22107 ม.2 และ ส23105 ม.3</p></div>' +
        '</div>' +
      '</div>';
    }

    function renderPdfArchiveTsarView() {
      var pdfDocs = CURR.pdfDocuments || [];
      if (!activeArchivePdfId && pdfDocs[0]) activeArchivePdfId = pdfDocs[0].id;
      var activePdf = pdfDocs.find(function (d) { return d.id === activeArchivePdfId; }) || pdfDocs[0];
      if (!activePdf) return '';
      var totalPages = pdfDocs.reduce(function (s, d) { return s + (Number(d.pageCount) || 0); }, 0);

      return '<div class="km-page">' +
        '<section class="km-card">' +
          '<div class="km-card-head-soft">' +
            '<div><h2 class="km-h2">คลังเอกสาร PDF ต้นฉบับจริง (ครบทั้ง ' + pdfDocs.length + ' ฉบับ · รวม ' + totalPages + ' หน้า)</h2><p class="text-xs text-zinc-600">เลือกเอกสารเพื่อเปิดอ่านตัวอย่างฉบับเต็มภายในหน้านี้ หรือเปิด/ดาวน์โหลดไฟล์ต้นฉบับ</p></div>' +
            '<span class="font-mono text-xs font-bold text-[#742B90] tabular-nums">' + pdfDocs.length + ' ไฟล์ · ' + totalPages + ' หน้า</span>' +
          '</div>' +
          '<div class="km-card-body space-y-4">' +
            '<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">' +
              pdfDocs.map(function (doc) {
                var isActive = doc.id === activePdf.id;
                return '<button type="button" data-archive-pdf="' + esc(doc.id) + '" class="flex flex-col justify-between rounded-xl border p-4 text-left transition ' +
                  (isActive ? 'border-[#742B90] bg-[#742B90] text-white' : 'border-[#D5B9E1] bg-[#FAF6FB] text-[#2A0F35] hover:border-[#814297] hover:bg-[#F4ECF7]') + '">' +
                  '<span class="block">' +
                    '<span class="flex items-center justify-between gap-2 text-[11px] font-mono ' + (isActive ? 'text-[#FDE68A]' : 'text-[#742B90]') + '"><span>' + esc(doc.subjectCode) + '</span><span class="tabular-nums">' + doc.pageCount + ' หน้า</span></span>' +
                    '<span class="mt-1.5 block text-sm font-bold leading-snug">' + esc(doc.shortTitle) + '</span>' +
                    '<span class="mt-1 block text-[11px] leading-relaxed ' + (isActive ? 'text-white/90' : 'text-zinc-600') + '">' + esc(doc.summary) + '</span>' +
                  '</span>' +
                  '<span class="mt-3 block text-[11px] font-bold ' + (isActive ? 'text-[#FDE68A]' : 'text-[#742B90]') + '">' + (isActive ? 'กำลังแสดงเอกสารนี้' : 'คลิกเพื่อเปิดอ่าน →') + '</span>' +
                '</button>';
              }).join('') +
            '</div>' +
            renderPdfEmbedBox(activePdf.url, activePdf.title) +
          '</div>' +
        '</section>' +

        '<section class="km-card">' +
          '<div class="km-card-head-soft"><h2 class="km-h2">สรุปรายงานความพร้อมเอกสาร T-SAR ภาคเรียนที่ 2/2569 (อ้างอิงเฉพาะข้อมูลที่มีอยู่จริง)</h2></div>' +
          '<div class="km-card-body grid gap-3 sm:grid-cols-3 text-xs">' +
            '<div class="km-subcard p-3.5"><div class="font-bold text-[#742B90]">1. หลักสูตร &amp; แผนการสอน</div><p class="km-prose mt-1 text-xs">มีโครงการสอนและแผนฯ ส22107 ครบ 8 หน่วย กับ ส23105 ครบ 6 หน่วย 10 แผนฯ ผ่านการตรวจ 29/30 ทั้ง 2 วิชา</p></div>' +
            '<div class="km-subcard p-3.5"><div class="font-bold text-[#742B90]">2. ตารางสอน &amp; ภาระงาน</div><p class="km-prose mt-1 text-xs">ปฏิบัติการสอน 17 คาบหลัก (ส22107: 12 คาบ, ส23105: 5 คาบ) + ส20232 (1) + กิจกรรม/PLC/โฮมรูม (4)</p></div>' +
            '<div class="km-subcard p-3.5"><div class="font-bold text-[#742B90]">3. เอกสารประกอบรอบสิ้นภาค</div><p class="km-prose mt-1 text-xs">รออัปโหลดรายงานวิจัย CAR ฉบับสมบูรณ์, ผลสัมฤทธิ์ปลายภาค และแบบ วPA 2/ส หลังปิดภาคเรียน 2/2569</p></div>' +
          '</div>' +
        '</section>' +
      '</div>';
    }

    function renderAssessmentAndRubricView() {
      var s = activeAssessSubject === 'S23105' ? (CURR.syllabusS23105 || {}) : (CURR.syllabusS22107 || {});
      var plans = activeAssessSubject === 'S23105' ? (CURR.lessonPlansS23105 || []) : (CURR.lessonPlansS22107 || []);
      var fw = CURR.frameworks || {};
      var rubric10 = fw.desirableTraitRubric10 || { totalScore: 10, passRange: '', indicators: [] };

      return '<div class="km-page">' +
        '<section class="km-card">' +
          '<div class="km-card-head-soft">' +
            '<div class="flex flex-wrap gap-2">' +
              '<button type="button" data-assess-subject="S22107" class="' + (activeAssessSubject === 'S22107' ? 'km-btn-primary' : 'km-btn-secondary') + '">ส22107 เศรษฐศาสตร์ 2 (ม.2 · 8 Rubric)</button>' +
              '<button type="button" data-assess-subject="S23105" class="' + (activeAssessSubject === 'S23105' ? 'km-btn-primary' : 'km-btn-secondary') + '">ส23105 ศาสนาฯ 6 (ม.3 · 10 แผน · เกณฑ์รายหน่วย)</button>' +
            '</div>' +
            '<span class="font-mono text-xs font-bold text-[#742B90] tabular-nums">อัตราส่วน ' + esc(s.ratioMidtermToFinal) + ' · K:P:A ' + esc(s.ratioKpa) + '</span>' +
          '</div>' +
          '<div class="km-card-body space-y-4">' +
            '<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">' +
              '<div class="km-subcard"><div class="km-meta-label">สัดส่วนคะแนนตลอดภาค</div><div class="mt-1 font-mono text-lg font-bold text-[#742B90] tabular-nums">' + esc(s.ratioMidtermToFinal) + '</div><div class="mt-0.5 text-[11px] text-zinc-600">ระหว่างภาค : ปลายภาค</div></div>' +
              '<div class="km-subcard"><div class="km-meta-label">สัดส่วนด้าน K : P : A</div><div class="mt-1 font-mono text-lg font-bold text-[#742B90] tabular-nums">' + esc(s.ratioKpa) + '</div><div class="mt-0.5 text-[11px] text-zinc-600">ความรู้ : ทักษะ : คุณลักษณะ</div></div>' +
              '<div class="km-subcard sm:col-span-2">' +
                '<div class="km-meta-label">โครงสร้างคะแนน 100 คะแนน (' + esc(s.subjectCode) + ')</div>' +
                '<div class="mt-1.5 flex flex-wrap gap-2">' +
                  (s.scoreBreakdown || []).map(function (item) {
                    return '<span class="rounded border border-[#D5B9E1] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#2A0F35] tabular-nums">' + esc(item.label) + ': <strong class="text-[#742B90]">' + item.score + '</strong></span>';
                  }).join('') +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"><span class="font-bold">เกณฑ์ป้องกันผลการเรียน “ร”: </span>' + esc(s.missingWorkRule) + '</div>' +
          '</div>' +
        '</section>' +

        '<section class="km-card">' +
          '<div class="km-card-head-soft">' +
            '<h2 class="km-h2">ตาราง 5.1 โครงสร้างการวัดและประเมินผลการเรียนรู้ (' + esc(s.subjectCode) + ')</h2>' +
            '<span class="font-mono text-xs font-bold text-[#742B90] tabular-nums">รวม 100 คะแนน</span>' +
          '</div>' +
          '<div class="km-table-wrap rounded-none border-0">' +
            '<table class="km-table">' +
              '<caption class="sr-only">โครงสร้างการวัดและประเมินผลการเรียนรู้ ' + esc(s.subjectCode) + '</caption>' +
              '<thead><tr><th scope="col">ระยะเวลา / การประเมิน</th><th scope="col" class="text-right">คะแนน</th><th scope="col">วิธีการวัดผล</th><th scope="col">เครื่องมือวัดและประเมิน</th><th scope="col">ตัวชี้วัด / เวลาที่ใช้</th></tr></thead>' +
              '<tbody>' +
                (s.assessmentRows || []).map(function (ar) {
                  return '<tr>' +
                    '<td class="font-bold text-[#2A0F35] whitespace-nowrap">' + esc(ar.phase) + '</td>' +
                    '<td class="text-right font-mono font-bold text-[#742B90] tabular-nums">' + ar.score + '</td>' +
                    '<td class="font-semibold text-[#1F2937]">' + esc(ar.method) + '</td>' +
                    '<td class="text-zinc-700">' + esc(ar.tools) + '</td>' +
                    '<td><div class="font-mono text-[11px]">' + esc(ar.indicators) + '</div><div class="text-[11px] text-zinc-500 tabular-nums">' + esc(ar.durationOrFrequency) + '</div></td>' +
                  '</tr>';
                }).join('') +
              '</tbody>' +
            '</table>' +
          '</div>' +
        '</section>' +

        ((Array.isArray(s.unitAssessmentRows) && s.unitAssessmentRows.length > 0)
          ? '<section class="km-card">' +
              '<div class="km-card-head-soft"><h2 class="km-h2">ตารางการวัดและประเมินผลรายหน่วย (หน้า 18 เล่มแผนฯ ' + esc(s.subjectCode) + ')</h2></div>' +
              '<div class="km-table-wrap rounded-none border-0">' +
                '<table class="km-table">' +
                  '<caption class="sr-only">ตารางการวัดและประเมินผลรายหน่วย ' + esc(s.subjectCode) + '</caption>' +
                  '<thead><tr><th scope="col" class="whitespace-nowrap">หน่วย / รายการ</th><th scope="col">ชื่อหน่วยการเรียนรู้</th><th scope="col" class="text-right whitespace-nowrap">เวลา (ชม.)</th><th scope="col" class="text-right whitespace-nowrap">คะแนน</th><th scope="col">ชิ้นงานและเครื่องมือวัดผล</th></tr></thead>' +
                  '<tbody>' +
                    s.unitAssessmentRows.map(function (ur) {
                      return '<tr>' +
                        '<td class="font-mono font-bold text-[#742B90] whitespace-nowrap">' + esc(ur.unitLabel) + '</td>' +
                        '<td class="font-bold text-[#2A0F35]">' + esc(ur.unitTitle) + '</td>' +
                        '<td class="text-right font-mono tabular-nums">' + ur.hours + '</td>' +
                        '<td class="text-right font-mono font-bold text-[#742B90] tabular-nums">' + ur.score + '</td>' +
                        '<td><ul class="list-disc space-y-0.5 pl-4">' + (ur.tasks || []).map(function (tk) { return '<li>' + esc(tk) + '</li>'; }).join('') + '</ul></td>' +
                      '</tr>';
                    }).join('') +
                  '</tbody>' +
                '</table>' +
              '</div>' +
            '</section>'
          : '') +

        '<section class="km-card">' +
          '<div class="km-card-head-soft">' +
            '<h2 class="km-h2">เกณฑ์ Rubric คุณลักษณะอันพึงประสงค์ / จิตพิสัย (เต็ม ' + rubric10.totalScore + ' คะแนน)</h2>' +
            '<span class="text-xs font-bold text-emerald-700">เกณฑ์ผ่าน: ' + esc(rubric10.passRange) + '</span>' +
          '</div>' +
          '<div class="km-card-body grid gap-4 lg:grid-cols-2">' +
            (rubric10.indicators || []).map(function (ind) {
              return '<div class="km-card">' +
                '<div class="km-card-head py-2.5 text-xs font-bold"><span>' + esc(ind.name) + '</span><span class="font-mono tabular-nums">เต็ม ' + ind.maxScore + ' คะแนน</span></div>' +
                '<div class="km-table-wrap rounded-none border-0">' +
                  '<table class="km-table">' +
                    '<caption class="sr-only">เกณฑ์ Rubric ' + esc(ind.name) + '</caption>' +
                    '<thead><tr><th scope="col" class="w-24 text-center">ระดับ</th><th scope="col">เกณฑ์การให้คะแนน</th></tr></thead>' +
                    '<tbody>' +
                      (ind.criteria || []).map(function (c) {
                        return '<tr><th scope="row" class="text-center font-mono font-bold text-[#742B90] tabular-nums">ระดับ ' + c.score + '</th><td>' + esc(c.desc) + '</td></tr>';
                      }).join('') +
                    '</tbody>' +
                  '</table>' +
                '</div>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</section>' +

        '<section class="km-card">' +
          '<div class="km-card-head-soft"><h2 class="km-h2">คลังเกณฑ์ Rubric ประเมินชิ้นงานรายแผนฯ (' + esc(s.subjectCode) + ' · ครบทั้ง ' + plans.length + ' แผน)</h2></div>' +
          '<div class="km-card-body grid gap-4 lg:grid-cols-2">' +
            plans.map(function (u) {
              var pNum = u.planNumber != null ? u.planNumber : u.unitNumber;
              return '<div class="km-card">' +
                '<div class="km-card-head-soft"><div class="min-w-0"><div class="font-mono text-[11px] font-bold text-[#742B90]">แผนฯ ' + pNum + ' · ' + esc(u.indicatorCode) + ' · น้ำหนัก ' + u.weightScore + ' คะแนน</div><h3 class="km-h3 truncate">' + esc(u.rubricTitle) + '</h3></div></div>' +
                '<div class="km-table-wrap rounded-none border-0">' +
                  '<table class="km-table">' +
                    '<caption class="sr-only">' + esc(u.rubricTitle) + '</caption>' +
                    '<thead><tr><th scope="col" class="w-32">ระดับคุณภาพ</th><th scope="col">เกณฑ์การให้คะแนน</th></tr></thead>' +
                    '<tbody>' +
                      (u.rubricLevels || []).map(function (rl) {
                        return '<tr><th scope="row" class="font-bold text-[#742B90] whitespace-nowrap">' + esc(rl.level) + '</th><td>' + esc(rl.criteria) + '</td></tr>';
                      }).join('') +
                    '</tbody>' +
                  '</table>' +
                '</div>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</section>' +
      '</div>';
    }

    function renderLessonPlanHubView() {
      var subTabs = [
        { id: 'syllabus', label: 'โครงการสอนและข้อมูลรายวิชา', badge: '2 รายวิชา · คำอธิบาย/ตัวชี้วัด/กำหนดการสอน' },
        { id: 'plans', label: 'แผนการจัดการเรียนรู้', badge: '18 แผนฯ · ส22107 (8) + ส23105 (10)' },
        { id: 'assessment', label: 'การวัดและประเมินผลการเรียนรู้', badge: '70:30 · K:P:A · Rubric ครบทุกหน่วย' }
      ];
      var bodyHtml = activeLessonSubMenu === 'syllabus'
        ? renderSyllabusView()
        : (activeLessonSubMenu === 'assessment' ? renderAssessmentAndRubricView() : renderLessonPlanView());

      return '<div class="km-page">' +
        '<div class="grid gap-1.5 rounded-xl border border-[#D5B9E1] bg-[#FAF6FB] p-1.5 sm:grid-cols-3" role="tablist" aria-label="เมนูย่อยในหมวดแผนการจัดการเรียนรู้">' +
          subTabs.map(function (tab) {
            var isAct = activeLessonSubMenu === tab.id;
            return '<button type="button" role="tab" aria-selected="' + (isAct ? 'true' : 'false') + '" data-lesson-submenu="' + tab.id + '" class="flex flex-col rounded-lg px-3.5 py-2 text-left transition cursor-pointer ' +
              (isAct ? 'bg-[#742B90] text-white shadow-xs' : 'bg-transparent text-[#2A0F35] hover:bg-white') + '">' +
              '<span class="text-xs font-bold leading-snug">' + esc(tab.label) + '</span>' +
              '<span class="mt-0.5 text-[11px] ' + (isAct ? 'text-[#FDE68A]' : 'text-[#6B4A7A]') + '">' + esc(tab.badge) + '</span>' +
            '</button>';
          }).join('') +
        '</div>' +
        bodyHtml +
      '</div>';
    }

    function renderStudentCareView() {
      var sch = state.schedule || [];
      var wl = state.workload || [];
      var homeroomSlots = sch.filter(function (s) {
        return String(s.subjectCode || '').indexOf('โฮมรูม') >= 0 || String(s.subjectName || '').indexOf('โฮมรูม') >= 0 || Number(s.period) === 0;
      });
      var supportWl = wl.filter(function (w) { return String(w.taskTitle || '').indexOf('การสอน') < 0; });
      var s22 = CURR.syllabusS22107 || {};
      var s23 = CURR.syllabusS23105 || {};
      var allAssign = CURR.allAssignments || [];
      var s22Count = allAssign.filter(function (a) { return a.subjectCode === 'ส22107'; }).length;
      var s23Count = allAssign.filter(function (a) { return a.subjectCode === 'ส23105'; }).length;

      return '<div class="km-page">' +
        '<section class="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">' +
          '<div class="font-bold">ความโปร่งใสของหลักฐานระบบดูแลช่วยเหลือนักเรียน:</div>' +
          '<p class="mt-1 leading-relaxed">หน้านี้แสดงข้อมูลจริงจากตารางสอน ภาระงาน และกติกาป้องกันผลการเรียน “ร” ที่มีอยู่ในโครงการสอนภาคเรียนที่ 2/2569 โดยไม่สร้างข้อมูลนักเรียนหรือสถิติสมมติ เมื่อรวบรวมแบบคัดกรอง SDQ บันทึกการเยี่ยมบ้าน หรือบันทึกการดูแลช่วยเหลือนักเรียนรายกรณีเรียบร้อยแล้ว สามารถกด “แก้ไขข้อมูล (edit)” เพื่อแนบไฟล์และบันทึกผลจริงได้ทันที</p>' +
        '</section>' +

        '<div class="grid gap-4 md:grid-cols-3 text-xs">' +
          '<div class="km-card km-card-body">' +
            '<div class="km-meta-label">คาบโฮมรูมและพบนักเรียนที่ปรึกษา</div>' +
            '<div class="mt-1 font-mono text-lg font-bold text-[#742B90]">' +
              (homeroomSlots.length > 0
                ? homeroomSlots.map(function (sl) { return 'วัน' + esc(sl.day) + ' คาบ ' + sl.period + ' (' + esc(sl.timeRange) + ')'; }).join(' · ')
                : 'วันพฤหัสบดี คาบ 0 (07:45–08:30)') +
            '</div>' +
            '<div class="mt-1 text-zinc-600">กิจกรรมคัดกรอง ดูแลความประพฤติ และสื่อสารกับผู้เรียนประจำสัปดาห์</div>' +
          '</div>' +
          '<div class="km-card km-card-body"><div class="km-meta-label">กลุ่มนักเรียนที่ดูแลและสอน</div><div class="mt-1 text-sm font-bold text-[#2A0F35]">ม.2/1 – ม.2/12 (ส22107) และ ม.3/6 – ม.3/10 (ส23105)</div><div class="mt-1 text-zinc-600">ติดตามความก้าวหน้ารายบุคคลและการส่งภาระงานครบตามกำหนด</div></div>' +
          '<div class="km-card km-card-body"><div class="km-meta-label">จุดติดตามภาระงานเพื่อป้องกัน “ร”</div><div class="mt-1 font-mono text-lg font-bold text-[#742B90] tabular-nums">ส22107 (' + s22Count + ' ชุด) · ส23105 (' + s23Count + ' ชิ้น)</div><div class="mt-1 text-zinc-600">ใช้ระบบแจ้งเตือนการส่งงานตามหัวข้อ 5.2 ของโครงการสอนทั้ง 2 รายวิชา</div></div>' +
        '</div>' +

        '<div class="grid gap-5 lg:grid-cols-2">' +
          '<section class="km-card">' +
            '<div class="km-card-head-soft"><h2 class="km-h2">มาตรการติดตามช่วยเหลือการเรียนและป้องกันผลการเรียน “ร”</h2></div>' +
            '<div class="km-card-body space-y-3 text-xs">' +
              '<div class="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-900"><div class="font-bold">รายวิชา ส22107 เศรษฐศาสตร์ 2 (ม.2):</div><p class="mt-0.5">' + esc(s22.missingWorkRule) + '</p></div>' +
              '<div class="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-900"><div class="font-bold">รายวิชา ส23105 ศาสนาฯ 6 (ม.3):</div><p class="mt-0.5">' + esc(s23.missingWorkRule) + '</p></div>' +
            '</div>' +
          '</section>' +
          '<section class="km-card">' +
            '<div class="km-card-head-soft"><h2 class="km-h2">บทบาทสนับสนุนและพัฒนาผู้เรียนตามภาระงานครู</h2><button type="button" data-nav="home-schedule" class="km-btn-secondary">ดูตารางสอน →</button></div>' +
            '<div class="km-card-body space-y-2.5 text-xs">' +
              supportWl.map(function (w) {
                return '<div class="km-subcard flex items-start justify-between gap-3"><div><div class="font-bold text-[#2A0F35]">' + esc(w.taskTitle) + '</div><p class="mt-0.5 text-zinc-600">' + esc(w.detail) + '</p></div><span class="shrink-0 rounded bg-white px-2 py-0.5 font-mono font-bold text-[#742B90] tabular-nums">' + w.hoursPerWeek + ' ชม.</span></div>';
              }).join('') +
            '</div>' +
          '</section>' +
        '</div>' +
      '</div>';
    }

    function renderRealTopicSpecialView(topic) {
      switch (topic.id) {
        case 'syllabus-s22107-s23105':
        case 'd1-lesson-plan': return renderLessonPlanHubView();
        case 'd1-supervision': return renderSupervisionView();
        case 'd4-curriculum': return renderCurriculumFrameworkView();
        case 'd2-student-works': return renderStudentWorksView();
        case 'd1-media': return renderMediaAndModelsView();
        case 'd2-character': return renderCharacterView();
        case 'd4-care': return renderStudentCareView();
        case 'd2-competency': return renderCompetencyAndActivitiesView();
        case 'd3-plc': return renderPlcView();
        case 'd1-research': return renderResearchCarView(topic);
        case 'd3-pa': return renderPaView();
        case 'd3-tsar': return renderPdfArchiveTsarView();
        default: return null;
      }
    }

    function bindRealTopicSpecialView(container, rerender) {
      container.querySelectorAll('[data-lesson-submenu]').forEach(function (btn) {
        btn.onclick = function () {
          var sub = btn.getAttribute('data-lesson-submenu');
          if (sub === 'syllabus' || sub === 'plans' || sub === 'assessment') {
            activeLessonSubMenu = sub;
            if (typeof openTopic === 'function') {
              openTopic('d1-lesson-plan', false);
            } else {
              rerender();
            }
          }
        };
      });
      container.querySelectorAll('[data-assess-subject]').forEach(function (btn) {
        btn.onclick = function () {
          var sub = btn.getAttribute('data-assess-subject');
          if (sub === 'S22107' || sub === 'S23105') {
            activeAssessSubject = sub;
            rerender();
          }
        };
      });
      container.querySelectorAll('[data-syllabus-tab]').forEach(function (btn) {
        btn.onclick = function () {
          var next = btn.getAttribute('data-syllabus-tab');
          if (next === 'S22107' || next === 'S23105') {
            activeSyllabusTab = next;
            rerender();
          }
        };
      });
      var toggleSylPdf = container.querySelector('#toggle-syllabus-pdf');
      if (toggleSylPdf) {
        toggleSylPdf.onclick = function () {
          showSyllabusPdfPreview = !showSyllabusPdfPreview;
          rerender();
        };
      }
      container.querySelectorAll('[data-lesson-subject]').forEach(function (btn) {
        btn.onclick = function () {
          var sub = btn.getAttribute('data-lesson-subject');
          if (sub === 'S22107' || sub === 'S23105') {
            activeLessonSubject = sub;
            activeLessonUnitNumber = 1;
            rerender();
          }
        };
      });
      container.querySelectorAll('[data-sup-subject]').forEach(function (btn) {
        btn.onclick = function () {
          var sub = btn.getAttribute('data-sup-subject');
          if (sub === 'S22107' || sub === 'S23105') {
            activeSupervisionSubject = sub;
            rerender();
          }
        };
      });
      var toggleLessonPdf = container.querySelector('#toggle-lesson-pdf');
      if (toggleLessonPdf) {
        toggleLessonPdf.onclick = function () {
          showLessonPdfPreview = !showLessonPdfPreview;
          rerender();
        };
      }
      container.querySelectorAll('[data-lesson-unit]').forEach(function (btn) {
        btn.onclick = function () {
          var num = Number(btn.getAttribute('data-lesson-unit'));
          var maxU = activeLessonSubject === 'S23105' ? (CURR.lessonPlansS23105 || []).length : (CURR.lessonPlansS22107 || []).length;
          if (num >= 1 && num <= maxU) {
            activeLessonUnitNumber = num;
            rerender();
          }
        };
      });
      container.querySelectorAll('[data-assign-filter]').forEach(function (btn) {
        btn.onclick = function () {
          var f = btn.getAttribute('data-assign-filter');
          if (f === 'all' || f === 'ส22107' || f === 'ส23105') {
            activeAssignmentFilter = f;
            rerender();
          }
        };
      });
      container.querySelectorAll('[data-archive-pdf]').forEach(function (btn) {
        btn.onclick = function () {
          var pid = btn.getAttribute('data-archive-pdf');
          if (pid) {
            activeArchivePdfId = pid;
            rerender();
          }
        };
      });
    }

    var DRIVE_REGISTRY_CACHE_KEY = 'km_drive_registry_cache_v1';
    var DRIVE_REGISTRY_TTL_MS = 60000;
    var sharedDriveRegistryState = null;
    var sharedDriveRegistryCallbacks = [];
    var sharedDriveRegistryLoading = false;

    function getActiveAppsScriptApiUrl() {
      var savedApiUrl = '';
      try {
        var rawSavedApi = window.localStorage && window.localStorage.getItem('km_apps_script_api_url');
        if (rawSavedApi && rawSavedApi.indexOf('https://script.google.com/') === 0) {
          savedApiUrl = rawSavedApi;
        }
      } catch (e) {}
      return initialApiUrl || savedApiUrl || (DRIVE_FOLDERS_CFG && DRIVE_FOLDERS_CFG.apiUrl) || '';
    }

    function normalizeMatchText(str) {
      return String(str || '')
        .toLowerCase()
        .trim()
        .replace(/^\\s*\\d+\\s*[.):\\-]+\\s*/, '')
        .replace(/[()[\\]{}·•\\/\\\\,_:\\-&–—]+/g, ' ')
        .replace(/\\s+/g, ' ')
        .trim();
    }

    function buildCharTrigrams(compactStr) {
      var s = String(compactStr || '');
      if (!s) return [];
      if (s.length <= 3) return [s];
      var grams = [];
      var seen = {};
      for (var i = 0; i <= s.length - 3; i += 1) {
        var g = s.slice(i, i + 3);
        if (!seen[g]) {
          seen[g] = true;
          grams.push(g);
        }
      }
      return grams;
    }

    function scoreCategoryNameSimilarity(queryText, candidateText) {
      var qNorm = normalizeMatchText(queryText);
      var cNorm = normalizeMatchText(candidateText);
      if (!qNorm || !cNorm) return 0;
      var qCompact = qNorm.replace(/\\s+/g, '');
      var cCompact = cNorm.replace(/\\s+/g, '');
      if (!qCompact || !cCompact) return 0;
      if (qCompact === cCompact) return 1.0;

      var qTokens = qNorm.split(' ').filter(function (x) { return Boolean(x); });
      var cTokens = cNorm.split(' ').filter(function (x) { return Boolean(x); });
      var qTokenSet = {};
      qTokens.forEach(function (t) { qTokenSet[t] = true; });
      var cTokenSet = {};
      cTokens.forEach(function (t) { cTokenSet[t] = true; });

      var sigCTokens = cTokens.filter(function (t) { return t.length >= 2 && !/^\\d+$/.test(t); });
      var sigQTokens = qTokens.filter(function (t) { return t.length >= 2 && !/^\\d+$/.test(t); });
      var tokenExactScore = 0;
      if (sigCTokens.length > 0 && sigQTokens.length > 0) {
        var matchedC = sigCTokens.filter(function (t) { return Boolean(qTokenSet[t]); });
        var matchedQ = sigQTokens.filter(function (t) { return Boolean(cTokenSet[t]); });
        if (matchedC.length === sigCTokens.length && sigCTokens.length <= 2) {
          tokenExactScore = 0.88;
        } else if (matchedQ.length === sigQTokens.length && sigQTokens.length <= 2) {
          tokenExactScore = 0.88;
        }
      }

      var qGrams = buildCharTrigrams(qCompact);
      var cGrams = buildCharTrigrams(cCompact);
      var cGramSet = {};
      cGrams.forEach(function (g) { cGramSet[g] = true; });
      var shared = 0;
      qGrams.forEach(function (g) { if (cGramSet[g]) shared += 1; });

      var minLen = Math.min(qGrams.length, cGrams.length);
      var containment = minLen > 0 ? shared / minLen : 0;
      var dice = (qGrams.length + cGrams.length) > 0 ? (2 * shared) / (qGrams.length + cGrams.length) : 0;

      var substringScore = 0;
      if (Math.min(qCompact.length, cCompact.length) >= 4) {
        if (qCompact.indexOf(cCompact) >= 0 || cCompact.indexOf(qCompact) >= 0) {
          substringScore = 0.84 + 0.15 * dice;
        }
      }

      var gramScore = 0.65 * containment + 0.35 * dice;
      return Math.min(1.0, Math.max(tokenExactScore, substringScore, gramScore));
    }

    function findBestSyncedCategory(items, opts) {
      var list = Array.isArray(items) ? items : [];
      if (list.length === 0) return null;
      var options = opts || {};
      var menuTitle = options.menuTitle || '';
      var folderTitle = options.folderTitle || '';
      var folderId = options.folderId || '';
      var fallbackIndex = typeof options.fallbackIndex === 'number' ? options.fallbackIndex : -1;

      if (menuTitle) {
        var bestItem = null;
        var bestScore = 0;
        for (var i = 0; i < list.length; i += 1) {
          var item = list[i];
          var catScore = scoreCategoryNameSimilarity(menuTitle, (item && item.categoryName) || '');
          var fldScore = scoreCategoryNameSimilarity(menuTitle, (item && item.folderName) || '');
          var score = Math.max(catScore, fldScore * 0.95);
          if (score > bestScore) {
            bestScore = score;
            bestItem = item;
          }
        }
        if (bestItem && bestScore >= 0.48) return bestItem;
      }

      if (folderId) {
        for (var j = 0; j < list.length; j += 1) {
          if (list[j] && list[j].folderUrl && list[j].folderUrl.indexOf(folderId) >= 0) {
            return list[j];
          }
        }
      }

      if (folderTitle) {
        var bestFldItem = null;
        var bestFldScore = 0;
        for (var k = 0; k < list.length; k += 1) {
          var fItem = list[k];
          var fcScore = scoreCategoryNameSimilarity(folderTitle, (fItem && fItem.categoryName) || '');
          var ffScore = scoreCategoryNameSimilarity(folderTitle, (fItem && fItem.folderName) || '');
          var fScore = Math.max(fcScore, ffScore * 0.95);
          if (fScore > bestFldScore) {
            bestFldScore = fScore;
            bestFldItem = fItem;
          }
        }
        if (bestFldItem && bestFldScore >= 0.45) return bestFldItem;
      }

      if (fallbackIndex >= 0 && list[fallbackIndex]) {
        return list[fallbackIndex];
      }
      return null;
    }

    function normalizeSyncedDocCategories(rawList) {
      if (!Array.isArray(rawList)) return [];
      return rawList.map(function (cat) {
        var c = cat || {};
        var folderUrl = safeUrl(c.folderUrl || '') || '#';
        var files = Array.isArray(c.files) ? c.files : [];
        return {
          categoryName: String(c.categoryName || c.title || '-'),
          folderName: String(c.folderName || c.categoryName || '-'),
          folderUrl: folderUrl,
          fileCount: Number(c.fileCount !== undefined ? c.fileCount : files.length),
          status: String(c.status || 'ปกติ'),
          files: files.map(function (file) {
            var f = file || {};
            return {
              name: String(f.name || 'เอกสารไม่ระบุชื่อ'),
              mimeType: String(f.mimeType || f.type || 'FILE'),
              size: String(f.size || '-'),
              lastUpdated: String(f.lastUpdated || f.createdDate || '-'),
              url: safeUrl(f.url || folderUrl) || folderUrl || '#'
            };
          })
        };
      });
    }

    function extractDriveId(raw) {
      var str = String(raw || '').trim();
      if (!str) return '';
      if (/^[a-zA-Z0-9_-]{10,120}$/.test(str)) return str;
      var pathMatch =
        str.match(/\\/folders\\/([a-zA-Z0-9_-]{10,120})/) ||
        str.match(/\\/file\\/d\\/([a-zA-Z0-9_-]{10,120})/) ||
        str.match(/\\/d\\/([a-zA-Z0-9_-]{10,120})/);
      if (pathMatch) return pathMatch[1];
      var queryMatch = str.match(/[?&]id=([a-zA-Z0-9_-]{10,120})/);
      if (queryMatch) return queryMatch[1];
      return '';
    }

    function isImageEntry(item) {
      if (!item || typeof item !== 'object') return false;
      var mime = String(item.mimeType || item.type || '').toLowerCase();
      var name = String(item.name || item.title || '').toLowerCase();
      if (mime.indexOf('image/') === 0 || mime.indexOf('image') >= 0 || mime.indexOf('รูปภาพ') >= 0) return true;
      if (/\\.(jpe?g|png|gif|webp|bmp|heic|svg)$/i.test(name)) return true;
      if (item.thumbUrl || item.thumbnailUrl) return true;
      return false;
    }

    function normalizeSinglePhotoItem(img, folderUrl, subfolderName) {
      var subLabel = String(subfolderName || '');
      if (typeof img === 'string') {
        var clean = img.trim();
        if (!clean) return null;
        var id = extractDriveId(clean);
        var tUrl = id
          ? ('https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w800')
          : (safeUrl(clean) || folderUrl || '#');
        var fUrl = id
          ? ('https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w2000')
          : tUrl;
        var fbUrl = id ? ('https://lh3.googleusercontent.com/d/' + encodeURIComponent(id) + '=w800') : '';
        var dUrl = id
          ? ('https://drive.google.com/file/d/' + encodeURIComponent(id) + '/view')
          : (safeUrl(clean) || folderUrl || '#');
        return {
          id: id,
          name: subLabel || 'ภาพหลักฐาน',
          subfolderName: subLabel,
          thumbUrl: tUrl,
          fullUrl: fUrl,
          fallbackUrl: fbUrl,
          driveUrl: dUrl
        };
      }
      if (!img || typeof img !== 'object') return null;
      var itemId = extractDriveId(
        img.id || img.fileId || img.thumbUrl || img.thumbnailUrl || img.fullUrl || img.driveUrl || img.url || ''
      );
      var resolvedThumb =
        img.thumbUrl ||
        img.thumbnailUrl ||
        (itemId ? ('https://drive.google.com/thumbnail?id=' + encodeURIComponent(itemId) + '&sz=w800') : '') ||
        img.fullUrl ||
        img.url ||
        folderUrl;
      var resolvedFull =
        img.fullUrl ||
        img.url ||
        (itemId ? ('https://drive.google.com/thumbnail?id=' + encodeURIComponent(itemId) + '&sz=w2000') : '') ||
        img.thumbUrl ||
        img.thumbnailUrl ||
        folderUrl;
      var resolvedDrive =
        img.driveUrl ||
        img.url ||
        (itemId ? ('https://drive.google.com/file/d/' + encodeURIComponent(itemId) + '/view') : '') ||
        img.fullUrl ||
        folderUrl;
      var resolvedFb =
        img.fallbackUrl ||
        (itemId ? ('https://lh3.googleusercontent.com/d/' + encodeURIComponent(itemId) + '=w800') : '');
      return {
        id: itemId,
        name: String(img.name || img.title || 'ภาพหลักฐาน'),
        subfolderName: String(img.subfolderName || subLabel || ''),
        thumbUrl: safeUrl(resolvedThumb) || folderUrl || '#',
        fullUrl: safeUrl(resolvedFull) || folderUrl || '#',
        fallbackUrl: resolvedFb ? (safeUrl(resolvedFb) || '') : '',
        driveUrl: safeUrl(resolvedDrive) || folderUrl || '#'
      };
    }

    function collectNestedFolderPhotos(folder, folderUrl, depth, parentSub) {
      var d = typeof depth === 'number' ? depth : 0;
      var pSub = String(parentSub || '');
      if (!folder || typeof folder !== 'object' || d > 2) return [];
      var collected = [];
      var directLists = [folder.photos, folder.images, folder.items, folder.media];
      for (var li = 0; li < directLists.length; li += 1) {
        var list = directLists[li];
        if (Array.isArray(list)) {
          for (var i = 0; i < list.length; i += 1) {
            var nItem = normalizeSinglePhotoItem(list[i], folderUrl, pSub);
            if (nItem) collected.push(nItem);
          }
        }
      }
      if (Array.isArray(folder.files)) {
        for (var fi = 0; fi < folder.files.length; fi += 1) {
          if (isImageEntry(folder.files[fi])) {
            var fItem = normalizeSinglePhotoItem(folder.files[fi], folderUrl, pSub);
            if (fItem) collected.push(fItem);
          }
        }
      }
      var subLists = [folder.subfolders, folder.albums, folder.folders];
      for (var si = 0; si < subLists.length; si += 1) {
        var subList = subLists[si];
        if (Array.isArray(subList)) {
          for (var sj = 0; sj < subList.length; sj += 1) {
            var sub = subList[sj];
            if (sub && typeof sub === 'object') {
              var subName = String(sub.name || sub.folderName || sub.title || pSub || '').trim();
              var subUrl = safeUrl(sub.url || sub.folderUrl || folderUrl) || folderUrl || '#';
              var nested = collectNestedFolderPhotos(sub, subUrl, d + 1, subName);
              for (var nk = 0; nk < nested.length; nk += 1) {
                collected.push(nested[nk]);
              }
            }
          }
        }
      }
      if (collected.length === 0) {
        var coverCandidate = folder.coverId || folder.coverUrl || folder.cover || folder.thumbnailUrl;
        if (coverCandidate) {
          var cItem = normalizeSinglePhotoItem(coverCandidate, folderUrl, pSub);
          if (cItem) collected.push(cItem);
        }
      }
      return collected;
    }

    function dedupePhotosList(photos) {
      var seen = {};
      var out = [];
      for (var i = 0; i < photos.length; i += 1) {
        var p = photos[i];
        if (!p) continue;
        var key = p.id || p.thumbUrl || p.fullUrl || p.name;
        if (!key || seen[key]) continue;
        seen[key] = true;
        out.push(p);
      }
      return out;
    }

    function normalizeSubfolderEntry(sub, parentFolderUrl) {
      if (!sub || typeof sub !== 'object') return null;
      var rawUrl = String(sub.url || sub.folderUrl || sub.link || '').trim();
      var subId = extractDriveId(sub.id || sub.folderId || rawUrl) || String(sub.id || sub.folderId || '').trim();
      var subName = String(sub.name || sub.folderName || sub.title || 'อัลบั้มกิจกรรม').trim();
      if (!subName) return null;
      var subUrl = safeUrl(rawUrl || (subId ? ('https://drive.google.com/drive/folders/' + encodeURIComponent(subId)) : parentFolderUrl)) || parentFolderUrl || '#';
      var collected = [];
      var rawLists = [sub.photos, sub.images, sub.items, sub.media];
      for (var li = 0; li < rawLists.length; li += 1) {
        var list = rawLists[li];
        if (Array.isArray(list)) {
          for (var i = 0; i < list.length; i += 1) {
            var nItem = normalizeSinglePhotoItem(list[i], subUrl, subName);
            if (nItem) collected.push(nItem);
          }
        }
      }
      if (Array.isArray(sub.files)) {
        for (var fi = 0; fi < sub.files.length; fi += 1) {
          if (isImageEntry(sub.files[fi])) {
            var fItem = normalizeSinglePhotoItem(sub.files[fi], subUrl, subName);
            if (fItem) collected.push(fItem);
          }
        }
      }
      var photos = dedupePhotosList(collected);
      var images = photos.map(function (p) { return p.id || p.thumbUrl || p.fullUrl; }).filter(Boolean);
      var coverCand = String(sub.cover || sub.coverId || sub.coverUrl || '').trim();
      var cover = (coverCand && images.indexOf(coverCand) >= 0)
        ? coverCand
        : (images.length > 0 ? images[Math.floor(Math.random() * images.length)] : '');
      var rawCount = Number(sub.photoCount !== undefined ? sub.photoCount : (sub.count !== undefined ? sub.count : photos.length));
      var finalCount = Math.max(isNaN(rawCount) ? 0 : rawCount, photos.length);
      return {
        id: subId || ('sub-' + subName),
        name: subName,
        url: subUrl,
        photos: photos,
        images: images,
        photoCount: finalCount,
        count: finalCount,
        cover: cover
      };
    }

    function normalizeSyncedPhotoFolders(rawList, docCategories) {
      if (!Array.isArray(rawList)) return [];
      var normalizedDocs = Array.isArray(docCategories) ? docCategories : [];
      var cfgFolders = (DRIVE_FOLDERS_CFG && DRIVE_FOLDERS_CFG.folders) || [];
      var seedSubMap = (SEED_BUNDLE && SEED_BUNDLE.folderSubalbums) || {};

      return rawList.map(function (folder) {
        var f = folder || {};
        var folderUrl = safeUrl(f.folderUrl || '') || '#';
        var folderId = extractDriveId(f.folderId || folderUrl);
        var matchedCfg = null;
        if (folderId) {
          for (var ci = 0; ci < cfgFolders.length; ci += 1) {
            if (cfgFolders[ci].imgFolderId === folderId || cfgFolders[ci].docFolderId === folderId) {
              matchedCfg = cfgFolders[ci];
              break;
            }
          }
        }
        var categoryName = String(f.categoryName || f.title || (matchedCfg && matchedCfg.title) || '-');
        var folderName = String(
          (f.folderName && f.folderName !== '-' ? f.folderName : '') ||
          f.name ||
          categoryName ||
          '-'
        );

        var directCollected = [];
        var directLists = [f.directPhotos, f.photos, f.images, f.items, f.media];
        for (var dli = 0; dli < directLists.length; dli += 1) {
          var dList = directLists[dli];
          if (Array.isArray(dList)) {
            for (var di2 = 0; di2 < dList.length; di2 += 1) {
              var dItem = normalizeSinglePhotoItem(dList[di2], folderUrl, '');
              if (dItem) directCollected.push(dItem);
            }
          }
        }
        if (Array.isArray(f.files)) {
          for (var dfi = 0; dfi < f.files.length; dfi += 1) {
            if (isImageEntry(f.files[dfi])) {
              var dfItem = normalizeSinglePhotoItem(f.files[dfi], folderUrl, '');
              if (dfItem) directCollected.push(dfItem);
            }
          }
        }
        var directPhotos = dedupePhotosList(directCollected);

        var subfolders = [];
        var seenSubIds = {};
        var rawSubSources = [f.subfolders, f.albums, f.folders];
        for (var si = 0; si < rawSubSources.length; si += 1) {
          var subArr = rawSubSources[si];
          if (!Array.isArray(subArr)) continue;
          for (var sj = 0; sj < subArr.length; sj += 1) {
            var normSub = normalizeSubfolderEntry(subArr[sj], folderUrl);
            if (!normSub) continue;
            var skey = normSub.id || normSub.name;
            if (seenSubIds[skey]) continue;
            seenSubIds[skey] = true;
            subfolders.push(normSub);
          }
        }
        if (subfolders.length === 0 && folderId && Array.isArray(seedSubMap[folderId])) {
          for (var ssi = 0; ssi < seedSubMap[folderId].length; ssi += 1) {
            var seedNormSub = normalizeSubfolderEntry(seedSubMap[folderId][ssi], folderUrl);
            if (!seedNormSub) continue;
            var ssKey = seedNormSub.id || seedNormSub.name;
            if (seenSubIds[ssKey]) continue;
            seenSubIds[ssKey] = true;
            subfolders.push(seedNormSub);
          }
        }

        var combinedRaw = directPhotos.slice();
        for (var ki = 0; ki < subfolders.length; ki += 1) {
          var sp = subfolders[ki].photos || [];
          for (var kj = 0; kj < sp.length; kj += 1) {
            combinedRaw.push(sp[kj]);
          }
        }
        var photos = dedupePhotosList(combinedRaw);

        if (photos.length === 0 && normalizedDocs.length > 0) {
          var matchedDoc = findBestSyncedCategory(normalizedDocs, {
            menuTitle: categoryName,
            folderTitle: folderName,
            folderId: folderId
          });
          if (matchedDoc && Array.isArray(matchedDoc.files)) {
            var docImgs = [];
            for (var di = 0; di < matchedDoc.files.length; di += 1) {
              if (isImageEntry(matchedDoc.files[di])) {
                var nDocImg = normalizeSinglePhotoItem(matchedDoc.files[di], matchedDoc.folderUrl || folderUrl, matchedDoc.folderName || '');
                if (nDocImg) docImgs.push(nDocImg);
              }
            }
            photos = dedupePhotosList(docImgs);
          }
        }

        var rawCount = Number(f.photoCount !== undefined ? f.photoCount : photos.length);
        return {
          categoryName: categoryName,
          folderName: folderName,
          folderUrl: folderUrl,
          folderId: folderId,
          photoCount: Math.max(isNaN(rawCount) ? 0 : rawCount, photos.length),
          status: String(f.status || 'ปกติ'),
          directPhotos: directPhotos,
          subfolders: subfolders,
          photos: photos
        };
      });
    }

    function pickFolderCoverPhoto(folder, preferredIndex) {
      var photos = (folder && Array.isArray(folder.photos)) ? folder.photos : [];
      if (photos.length === 0) return null;
      var safeIdx = (typeof preferredIndex === 'number' && preferredIndex >= 0 && preferredIndex < photos.length)
        ? preferredIndex
        : 0;
      var coverPhoto = photos[safeIdx] || photos[0];
      var rawUrls = [coverPhoto.thumbUrl, coverPhoto.fullUrl, coverPhoto.fallbackUrl];
      var candidateUrls = [];
      var seen = {};
      for (var i = 0; i < rawUrls.length; i += 1) {
        var u = String(rawUrls[i] || '').trim();
        if (u && u !== '#' && !seen[u]) {
          seen[u] = true;
          candidateUrls.push(u);
        }
      }
      return {
        coverPhoto: coverPhoto,
        coverIndex: safeIdx,
        candidateUrls: candidateUrls
      };
    }

    function loadCachedDriveRegistry() {
      if (sharedDriveRegistryState) return sharedDriveRegistryState;
      try {
        if (!window.localStorage) return null;
        var raw = window.localStorage.getItem(DRIVE_REGISTRY_CACHE_KEY);
        if (!raw) return null;
        var parsed = JSON.parse(raw);
        if (parsed && (Array.isArray(parsed.docCategories) || Array.isArray(parsed.photoFolders))) {
          var docs = normalizeSyncedDocCategories(parsed.docCategories || []);
          sharedDriveRegistryState = {
            docCategories: docs,
            photoFolders: normalizeSyncedPhotoFolders(parsed.photoFolders || [], docs),
            lastSync: String(parsed.lastSync || ''),
            syncedAt: Number(parsed.syncedAt || 0)
          };
          return sharedDriveRegistryState;
        }
      } catch (e) {}
      return null;
    }

    function saveCachedDriveRegistry(payload) {
      var p = payload || {};
      var docs = normalizeSyncedDocCategories(p.docCategories || []);
      var normalized = {
        docCategories: docs,
        photoFolders: normalizeSyncedPhotoFolders(p.photoFolders || [], docs),
        lastSync: String(p.lastSync || ''),
        syncedAt: Number(p.syncedAt || Date.now())
      };
      sharedDriveRegistryState = normalized;
      try {
        if (window.localStorage) {
          window.localStorage.setItem(DRIVE_REGISTRY_CACHE_KEY, JSON.stringify(normalized));
        }
      } catch (e) {}
      try {
        if (typeof window.dispatchEvent === 'function' && typeof window.CustomEvent === 'function') {
          window.dispatchEvent(new window.CustomEvent('km-drive-registry-updated', { detail: normalized }));
        }
      } catch (e) {}
      return normalized;
    }

    function syncDriveRegistryData(forceSync, onSuccess, onError) {
      var cached = loadCachedDriveRegistry();
      if (!forceSync && cached && (Date.now() - cached.syncedAt) < DRIVE_REGISTRY_TTL_MS) {
        if (onSuccess) onSuccess(cached);
        return;
      }

      sharedDriveRegistryCallbacks.push({ onSuccess: onSuccess, onError: onError });
      if (sharedDriveRegistryLoading && !forceSync) return;
      sharedDriveRegistryLoading = true;

      function flushCallbacks(err, result) {
        sharedDriveRegistryLoading = false;
        var list = sharedDriveRegistryCallbacks.slice();
        sharedDriveRegistryCallbacks = [];
        list.forEach(function (cb) {
          if (err) {
            if (cb.onError) cb.onError(err);
          } else {
            if (cb.onSuccess) cb.onSuccess(result);
          }
        });
      }

      var nowTime = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      var gasRun = window.google && window.google.script && window.google.script.run;

      if (gasRun && typeof gasRun.getDocumentsData === 'function' && typeof gasRun.getPhotosData === 'function') {
        var doneCount = 0;
        var gasDocs = null;
        var gasPhotos = null;
        var gasErr = '';
        var gasLastSync = nowTime;
        var checkGasDone = function () {
          doneCount += 1;
          if (doneCount < 2) return;
          if (!gasDocs && !gasPhotos) {
            flushCallbacks(new Error(gasErr || 'ไม่สามารถซิงค์ข้อมูลจาก Google Drive ได้ในขณะนี้'), null);
          } else {
            var saved = saveCachedDriveRegistry({
              docCategories: gasDocs || [],
              photoFolders: gasPhotos || [],
              lastSync: gasLastSync,
              syncedAt: Date.now()
            });
            flushCallbacks(null, saved);
          }
        };
        gasRun.withSuccessHandler(function (res) {
          if (res && res.success && Array.isArray(res.items)) {
            gasDocs = res.items;
            if (res.lastSync) gasLastSync = res.lastSync;
          } else if (res && res.error) {
            gasErr = res.error;
          }
          checkGasDone();
        }).withFailureHandler(function (err) {
          if (err && err.message) gasErr = err.message;
          checkGasDone();
        }).getDocumentsData();

        gasRun.withSuccessHandler(function (res) {
          if (res && res.success && Array.isArray(res.items)) {
            gasPhotos = res.items;
          } else if (res && res.error && !gasErr) {
            gasErr = res.error;
          }
          checkGasDone();
        }).withFailureHandler(function (err) {
          if (err && err.message && !gasErr) gasErr = err.message;
          checkGasDone();
        }).getPhotosData();
        return;
      }

      var activeApiUrl = getActiveAppsScriptApiUrl();
      if (!activeApiUrl) {
        flushCallbacks(new Error('ยังไม่ได้ตั้งค่าลิงก์ซิงค์ Google Drive'), null);
        return;
      }

      var sep = activeApiUrl.indexOf('?') >= 0 ? '&' : '?';
      fetch(activeApiUrl + sep + '_t=' + Date.now(), { method: 'GET', redirect: 'follow', cache: 'no-store' })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP Error: ' + r.status);
          return r.json();
        })
        .then(function (res) {
          if (!res || res.success === false || res.error) {
            throw new Error(res ? res.error : 'ไม่สามารถอ่านข้อมูล JSON จาก API ได้');
          }
          var saved = saveCachedDriveRegistry({
            docCategories: Array.isArray(res.docCategories) ? res.docCategories : [],
            photoFolders: Array.isArray(res.photoFolders) ? res.photoFolders : [],
            lastSync: res.lastSync || nowTime,
            syncedAt: Date.now()
          });
          flushCallbacks(null, saved);
        })
        .catch(function (err) {
          flushCallbacks(err || new Error('ไม่สามารถดึงข้อมูลได้'), null);
        });
    }

    function renderDriveDocsImagesInnerHtml(initialFolder, selectedIndex, selectId, embedded) {
      var folders = (DRIVE_FOLDERS_CFG && DRIVE_FOLDERS_CFG.folders) || [];
      var headerTitle = (initialFolder && initialFolder.title) || 'คลังเอกสารและภาพหลักฐาน';
      var headerSelectorHtml = embedded ? '' :
        '<header class="km-hero">' +
          '<div class="km-hero-head">' +
            '<div class="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">' +
              '<div class="flex min-w-0 flex-1 items-start gap-3.5">' +
                '<span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-[#FDE68A] ring-1 ring-white/25 shadow-sm">' + svgIcon('folder-open', 'h-6 w-6') + '</span>' +
                '<div class="min-w-0 flex-1">' +
                  '<div class="km-hero-eyebrow">GOOGLE DRIVE · EVIDENCE REGISTRY</div>' +
                  '<h1 data-ddi-heading class="km-hero-title">' + esc(headerTitle) + '</h1>' +
                  '<p class="km-hero-sub">แสดงรายการเอกสารและภาพหลักฐานของโฟลเดอร์ที่เลือก</p>' +
                '</div>' +
              '</div>' +
              '<div class="flex flex-wrap items-center gap-2 shrink-0">' +
                '<label for="' + esc(selectId) + '" class="text-xs font-semibold text-[#FDE68A]">เลือกโฟลเดอร์:</label>' +
                '<select id="' + esc(selectId) + '" data-ddi-select class="km-input !mt-0 !w-auto !py-1.5 !text-xs font-semibold cursor-pointer">' +
                  folders.map(function (item, idx) {
                    return '<option value="' + idx + '" ' + (idx === selectedIndex ? 'selected' : '') + '>' + esc(item.title) + '</option>';
                  }).join('') +
                '</select>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</header>';

      var innerContent = headerSelectorHtml +
        '<div data-ddi-status class="km-card km-card-body py-10 text-center text-sm font-medium text-[#6B4A7A]">กำลังซิงค์ข้อมูลจากระบบทะเบียนเอกสารและคลังภาพหลักฐาน...</div>' +

        '<div data-ddi-content-wrapper class="' + (embedded ? 'space-y-5' : 'km-page') + ' hidden">' +
          '<section class="km-card">' +
            '<div class="km-card-head">' +
              '<div class="min-w-0">' +
                '<h2 data-ddi-docs-title class="km-h2-white">📄 รายการเอกสาร (ใช้การซิงค์ข้อมูล)</h2>' +
                '<p data-ddi-docs-meta class="mt-0.5 text-[11px] text-[#F3E8FF] truncate">เชื่อมต่อข้อมูลจากระบบทะเบียนเอกสารและคลังภาพหลักฐาน (Config1)</p>' +
              '</div>' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                '<button type="button" data-ddi-widget-sync class="km-btn-hero-ghost">' +
                  '<span data-ddi-widget-sync-icon class="inline-flex text-[#FDE68A]">' + svgIcon('refresh-cw', 'h-3.5 w-3.5') + '</span>' +
                  '<span>ซิงค์ข้อมูล</span>' +
                '</button>' +
                '<a data-ddi-open-doc-drive href="#" target="_blank" rel="noopener noreferrer" class="km-btn-hero-gold"><span>เปิดโฟลเดอร์เอกสารใน Drive ↗</span></a>' +
              '</div>' +
            '</div>' +
            '<div class="km-card-body bg-[#FAF6FB]/60">' +
              '<div data-ddi-docs-empty class="hidden km-subcard bg-[#F4ECF7]/75 py-8 text-center text-sm font-medium text-[#431853]">ไม่พบรายการเอกสารในหมวดหมู่นี้</div>' +
              '<div data-ddi-docs-panel class="hidden"><div data-ddi-docs-tbody class="space-y-2"></div></div>' +
            '</div>' +
          '</section>' +

          '<section class="km-card">' +
            '<div class="km-card-head">' +
              '<div class="flex items-center gap-2 min-w-0">' + svgIcon('camera', 'h-4 w-4 shrink-0 text-[#FDE68A]') +
                '<div class="min-w-0">' +
                  '<h2 data-ddi-images-title class="km-h2-white">🖼️ ภาพหลักฐาน (ใช้การซิงค์ข้อมูล)</h2>' +
                  '<p data-ddi-images-meta class="mt-0.5 text-[11px] text-[#F3E8FF] truncate">เชื่อมต่อข้อมูลจากระบบทะเบียนเอกสารและคลังภาพหลักฐาน (Config2)</p>' +
                '</div>' +
              '</div>' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                '<button type="button" data-ddi-randomize-cover class="km-btn-hero-ghost">' + svgIcon('sparkles', 'h-3.5 w-3.5 text-[#FDE68A]') + '<span>สุ่มหน้าปก</span></button>' +
                '<button type="button" data-ddi-images-sync class="km-btn-hero-ghost"><span data-ddi-images-sync-icon class="inline-flex text-[#FDE68A]">' + svgIcon('refresh-cw', 'h-3.5 w-3.5') + '</span><span>ซิงค์ Drive</span></button>' +
                '<button type="button" data-ddi-open-all-photos class="hidden km-btn-hero-ghost">' + svgIcon('images', 'h-3.5 w-3.5 text-[#FDE68A]') + '<span data-ddi-open-all-label>ดูรูปทั้งหมด</span></button>' +
                '<a data-ddi-open-img-drive href="#" target="_blank" rel="noopener noreferrer" class="km-btn-hero-gold"><span>เปิดโฟลเดอร์รูปภาพใน Drive ↗</span></a>' +
              '</div>' +
            '</div>' +
            '<div class="km-card-body bg-[#FAF6FB]/60">' +
              '<div data-ddi-images-empty class="hidden km-subcard bg-[#F4ECF7]/75 py-8 text-center text-sm font-medium text-[#431853]">ไม่พบรูปภาพในหมวดหมู่นี้</div>' +
              '<div data-ddi-images-panel class="hidden"></div>' +
            '</div>' +
          '</section>' +
        '</div>';

      var galleryModalHtml = '<div data-ddi-widget-gallery-modal class="fixed inset-0 z-40 hidden bg-[#2A0F35]/75 backdrop-blur-xs items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="ddi-w-modal-title">' +
        '<div class="bg-white rounded-2xl border border-[#B98CCA] max-w-5xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">' +
          '<div class="px-5 py-4 border-b border-[#E7D8EF] flex items-center justify-between gap-3 bg-[#FAF6FB]">' +
            '<div class="min-w-0">' +
              '<h2 id="ddi-w-modal-title" data-ddi-widget-modal-title class="font-display text-base sm:text-lg font-bold text-[#431853] truncate">คลังภาพหลักฐาน</h2>' +
              '<p data-ddi-widget-modal-subtitle class="text-xs text-[#6B4A7A] mt-0.5">จำนวนภาพทั้งหมด 0 รูป</p>' +
            '</div>' +
            '<div class="flex items-center gap-2 shrink-0">' +
              '<a data-ddi-widget-modal-drive href="#" target="_blank" rel="noopener noreferrer" class="km-btn-hero-gold">' + svgIcon('external-link', 'w-3.5 h-3.5') + '<span>เปิดใน Drive</span></a>' +
              '<button type="button" data-ddi-widget-modal-close class="p-2 text-[#6B4A7A] hover:text-[#431853] hover:bg-[#E7D8EF] rounded-lg transition cursor-pointer" aria-label="ปิดหน้าต่าง">' + svgIcon('x', 'w-5 h-5') + '</button>' +
            '</div>' +
          '</div>' +
          '<div data-ddi-widget-modal-photos class="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 bg-[#FAF6FB]/60 flex-1"></div>' +
        '</div>' +
      '</div>';

      var lightboxHtml = '<div data-ddi-lightbox-modal class="hidden fixed inset-0 z-50 bg-black/90 flex-col justify-between p-4 select-none" role="dialog" aria-modal="true" aria-label="แสดงภาพขนาดเต็ม">' +
        '<div class="flex items-center justify-between px-2 py-2 text-white">' +
          '<div class="min-w-0 pr-4">' +
            '<p data-ddi-lightbox-title class="text-sm font-semibold truncate"></p>' +
            '<p data-ddi-lightbox-counter class="text-xs text-[#FDE68A] tabular-nums"></p>' +
          '</div>' +
          '<div class="flex items-center gap-2 shrink-0">' +
            '<a data-ddi-lightbox-link href="#" target="_blank" rel="noopener noreferrer" class="px-3.5 py-1.5 rounded-lg bg-[#1a73e8] text-xs font-semibold hover:bg-[#1557b0]">เปิดต้นฉบับ ↗</a>' +
            '<button type="button" data-ddi-lightbox-close class="px-3.5 py-1.5 rounded-lg bg-white/20 text-xs font-semibold hover:bg-white/30 cursor-pointer">ปิด (ESC)</button>' +
          '</div>' +
        '</div>' +
        '<div class="relative flex-1 flex items-center justify-center overflow-hidden">' +
          '<button type="button" data-ddi-lightbox-prev class="hidden absolute left-2 sm:left-4 p-3 rounded-full bg-white/15 hover:bg-[#742B90] text-white transition z-10 cursor-pointer" aria-label="ภาพก่อนหน้า">' + svgIcon('chevron-left', 'w-6 h-6') + '</button>' +
          '<img data-ddi-lightbox-img src="" alt="ภาพขยาย" referrerpolicy="no-referrer" class="max-w-[90vw] max-h-[78vh] rounded-xl shadow-2xl object-contain" />' +
          '<button type="button" data-ddi-lightbox-next class="hidden absolute right-2 sm:right-4 p-3 rounded-full bg-white/15 hover:bg-[#742B90] text-white transition z-10 cursor-pointer" aria-label="ภาพถัดไป">' + svgIcon('chevron-right', 'w-6 h-6') + '</button>' +
        '</div>' +
        '<div class="text-center py-2 text-xs text-white/70">ใช้ปุ่มลูกศรซ้าย/ขวา เพื่อเลื่อนดูภาพ หรือกด ESC เพื่อปิด</div>' +
      '</div>';

      if (embedded) return innerContent + galleryModalHtml + lightboxHtml;
      return '<div class="km-page max-w-5xl mx-auto">' + innerContent + '</div>' + galleryModalHtml + lightboxHtml;
    }

    function mountDriveDocsImagesWidget(host, initialIndex, onSelectChange, options) {
      var opts = options || {};
      var folders = (DRIVE_FOLDERS_CFG && DRIVE_FOLDERS_CFG.folders) || [];
      var hasMappedFolder = typeof initialIndex === 'number' && initialIndex >= 0 && Boolean(folders[initialIndex]);
      var selectedIndex = hasMappedFolder ? initialIndex : 0;
      var loadGeneration = 0;
      var initialFolder = hasMappedFolder ? folders[selectedIndex] : null;
      var topicMenuTitle = String(opts.menuTitle || (initialFolder && initialFolder.title) || '').trim();

      host.innerHTML = renderDriveDocsImagesInnerHtml(
        initialFolder || { title: topicMenuTitle || 'คลังเอกสารและภาพหลักฐาน' },
        selectedIndex,
        opts.selectId,
        opts.embedded
      );

      var selectEl = host.querySelector('[data-ddi-select]');
      var headingEl = host.querySelector('[data-ddi-heading]');
      var openDocDriveBtn = host.querySelector('[data-ddi-open-doc-drive]');
      var openImgDriveBtn = host.querySelector('[data-ddi-open-img-drive]');
      var statusBox = host.querySelector('[data-ddi-status]');
      var contentWrapper = host.querySelector('[data-ddi-content-wrapper]');

      var docsTitle = host.querySelector('[data-ddi-docs-title]');
      var docsMeta = host.querySelector('[data-ddi-docs-meta]');
      var docsEmpty = host.querySelector('[data-ddi-docs-empty]');
      var docsPanel = host.querySelector('[data-ddi-docs-panel]');
      var docsTbody = host.querySelector('[data-ddi-docs-tbody]');

      var imagesTitle = host.querySelector('[data-ddi-images-title]');
      var imagesMeta = host.querySelector('[data-ddi-images-meta]');
      var imagesEmpty = host.querySelector('[data-ddi-images-empty]');
      var imagesPanel = host.querySelector('[data-ddi-images-panel]');
      var randomizeCoverBtn = host.querySelector('[data-ddi-randomize-cover]');
      var openAllPhotosBtn = host.querySelector('[data-ddi-open-all-photos]');
      var openAllLabel = host.querySelector('[data-ddi-open-all-label]');
      var widgetSyncBtn = host.querySelector('[data-ddi-widget-sync]');
      var widgetSyncIcon = host.querySelector('[data-ddi-widget-sync-icon]');
      var imagesSyncBtn = host.querySelector('[data-ddi-images-sync]');
      var imagesSyncIcon = host.querySelector('[data-ddi-images-sync-icon]');

      var galleryModal = host.querySelector('[data-ddi-widget-gallery-modal]');
      var galleryTitle = host.querySelector('[data-ddi-widget-modal-title]');
      var gallerySubtitle = host.querySelector('[data-ddi-widget-modal-subtitle]');
      var galleryDriveLink = host.querySelector('[data-ddi-widget-modal-drive]');
      var galleryCloseBtn = host.querySelector('[data-ddi-widget-modal-close]');
      var galleryPhotosGrid = host.querySelector('[data-ddi-widget-modal-photos]');

      var lightboxModal = host.querySelector('[data-ddi-lightbox-modal]');
      var lightboxImg = host.querySelector('[data-ddi-lightbox-img]');
      var lightboxTitle = host.querySelector('[data-ddi-lightbox-title]');
      var lightboxCounter = host.querySelector('[data-ddi-lightbox-counter]');
      var lightboxLink = host.querySelector('[data-ddi-lightbox-link]');
      var lightboxCloseBtn = host.querySelector('[data-ddi-lightbox-close]');
      var lightboxPrevBtn = host.querySelector('[data-ddi-lightbox-prev]');
      var lightboxNextBtn = host.querySelector('[data-ddi-lightbox-next]');

      var currentImages = [];
      var currentSubalbums = [];
      var currentModalPhotos = [];
      var currentLightboxPhotos = [];
      var currentCoverIndex = 0;
      var currentLightboxIndex = 0;
      var currentFolderTitle = topicMenuTitle || (initialFolder && initialFolder.title) || '';
      var currentImgDriveUrl = '#';
      var subalbumCoverIndices = {};

      function updateLightboxSlide() {
        var activeList = currentLightboxPhotos.length > 0 ? currentLightboxPhotos : currentImages;
        if (!lightboxModal || !lightboxImg || !lightboxTitle || !lightboxLink || activeList.length === 0) return;
        var item = activeList[currentLightboxIndex] || activeList[0];
        if (!item) return;
        var rawLb = [item.fullSrc, item.imgSrc, item.fallbackUrl];
        var lbCandidates = [];
        var lbSeen = {};
        for (var li = 0; li < rawLb.length; li += 1) {
          var lu = safeUrl(rawLb[li] || '');
          if (lu && lu !== '#' && !lbSeen[lu]) {
            lbSeen[lu] = true;
            lbCandidates.push(lu);
          }
        }
        var lbStep = 0;
        lightboxImg.style.opacity = '0.5';
        lightboxImg.onload = function () { lightboxImg.style.opacity = '1'; };
        lightboxImg.onerror = function () {
          lbStep += 1;
          if (lbStep < lbCandidates.length) {
            lightboxImg.src = lbCandidates[lbStep];
            return;
          }
          lightboxImg.style.opacity = '1';
        };
        lightboxImg.src = lbCandidates[0] || '#';
        lightboxTitle.textContent = item.name;
        if (lightboxCounter) lightboxCounter.textContent = 'ภาพที่ ' + (currentLightboxIndex + 1) + ' จาก ' + activeList.length;
        lightboxLink.href = safeUrl(item.linkUrl) || '#';
        if (lightboxPrevBtn) lightboxPrevBtn.classList.toggle('hidden', activeList.length <= 1);
        if (lightboxNextBtn) lightboxNextBtn.classList.toggle('hidden', activeList.length <= 1);
      }

      function openLightboxAt(idx, customPhotos) {
        currentLightboxPhotos = (Array.isArray(customPhotos) && customPhotos.length > 0) ? customPhotos : currentImages;
        if (!lightboxModal || currentLightboxPhotos.length === 0) return;
        var numIdx = Number(idx);
        var parsedIdx = (!isNaN(numIdx) && isFinite(numIdx)) ? numIdx : 0;
        currentLightboxIndex = Math.max(0, Math.min(parsedIdx, currentLightboxPhotos.length - 1));
        updateLightboxSlide();
        lightboxModal.classList.remove('hidden');
        lightboxModal.classList.add('flex');
      }

      function navigateLightbox(step) {
        var activeList = currentLightboxPhotos.length > 0 ? currentLightboxPhotos : currentImages;
        if (activeList.length <= 1) return;
        currentLightboxIndex = (currentLightboxIndex + step + activeList.length) % activeList.length;
        updateLightboxSlide();
      }

      function closeLightbox() {
        if (!lightboxModal) return;
        lightboxModal.classList.add('hidden');
        lightboxModal.classList.remove('flex');
      }

      function openGalleryModal(customAlbum) {
        var albumPhotos = (customAlbum && Array.isArray(customAlbum.photos)) ? customAlbum.photos : currentImages;
        if (!galleryModal || albumPhotos.length === 0) return;
        currentModalPhotos = albumPhotos;
        if (galleryTitle) galleryTitle.textContent = customAlbum ? customAlbum.name : (currentFolderTitle || 'คลังภาพหลักฐาน');
        if (gallerySubtitle) {
          gallerySubtitle.textContent = customAlbum
            ? ('อัลบั้ม: ' + customAlbum.name + ' • จำนวน ' + albumPhotos.length + ' รูป (คลิกที่ภาพเพื่อขยายเต็มจอ)')
            : ('จำนวนภาพที่ซิงค์ทั้งหมด ' + albumPhotos.length + ' รูป (คลิกที่ภาพเพื่อขยายเต็มจอ)');
        }
        if (galleryDriveLink) galleryDriveLink.href = safeUrl((customAlbum && customAlbum.url) || currentImgDriveUrl) || '#';
        if (galleryPhotosGrid) {
          galleryPhotosGrid.innerHTML = albumPhotos.map(function (photo, idx) {
            return '<button type="button" data-ddi-img-idx="' + idx + '" aria-label="ขยายภาพ ' + esc(photo.name) + '" class="group relative aspect-square bg-white rounded-xl overflow-hidden border border-[#D5B9E1] shadow-2xs cursor-zoom-in text-left">' +
              '<img src="' + esc(photo.imgSrc) + '" alt="' + esc(photo.name) + '" referrerpolicy="no-referrer" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />' +
              '<span class="block absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 text-white text-[11px] truncate opacity-90 group-hover:opacity-100">' + esc(photo.name) + '</span>' +
            '</button>';
          }).join('');
        }
        galleryModal.classList.remove('hidden');
        galleryModal.classList.add('flex');
      }

      function closeGalleryModal() {
        if (!galleryModal) return;
        galleryModal.classList.add('hidden');
        galleryModal.classList.remove('flex');
      }

      if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
      if (lightboxPrevBtn) lightboxPrevBtn.addEventListener('click', function () { navigateLightbox(-1); });
      if (lightboxNextBtn) lightboxNextBtn.addEventListener('click', function () { navigateLightbox(1); });
      if (lightboxModal) {
        lightboxModal.addEventListener('click', function (e) {
          if (e.target === lightboxModal) closeLightbox();
        });
      }
      if (galleryCloseBtn) galleryCloseBtn.addEventListener('click', closeGalleryModal);
      if (galleryModal) {
        galleryModal.addEventListener('click', function (e) {
          if (e.target === galleryModal) closeGalleryModal();
        });
      }
      if (galleryPhotosGrid) {
        galleryPhotosGrid.addEventListener('click', function (e) {
          var btn = e.target && e.target.closest ? e.target.closest('[data-ddi-img-idx]') : null;
          if (!btn) return;
          openLightboxAt(Number(btn.getAttribute('data-ddi-img-idx')), currentModalPhotos.length > 0 ? currentModalPhotos : currentImages);
        });
      }
      if (openAllPhotosBtn) {
        openAllPhotosBtn.addEventListener('click', function () { openGalleryModal(null); });
      }

      function renderDocs(files, driveUrl, metaLabel) {
        if (docsTitle) docsTitle.textContent = '📄 รายการเอกสาร (' + files.length + ' รายการ)';
        if (docsMeta && metaLabel) docsMeta.textContent = metaLabel;
        if (!docsPanel || !docsEmpty || !docsTbody) return;
        if (files.length === 0) {
          docsPanel.classList.add('hidden');
          docsEmpty.classList.remove('hidden');
          return;
        }
        docsEmpty.classList.add('hidden');
        docsTbody.innerHTML = files.map(function (file, i) {
          var href = safeUrl(file.url || driveUrl) || driveUrl;
          return '<div class="group flex flex-col gap-2.5 rounded-xl border border-[#D5B9E1] bg-[#E7D8EF]/75 p-3 text-[#2A0F35] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] transition-all hover:border-[#B98CCA] hover:bg-[#F4ECF7] sm:flex-row sm:items-center sm:justify-between">' +
            '<div class="flex min-w-0 flex-1 items-center gap-3">' +
              '<span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#B98CCA]/70 bg-gradient-to-br from-white to-[#F4ECF7] font-mono text-xs font-bold text-[#742B90] shadow-xs tabular-nums">' + (i + 1) + '</span>' +
              '<div class="min-w-0 flex-1">' +
                '<div class="truncate text-sm font-bold text-[#2A0F35]" title="' + esc(file.name) + '">' + esc(file.name) + '</div>' +
                '<div class="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">' +
                  '<span class="rounded-md border border-[#D5B9E1] bg-white/95 px-2 py-0.5 font-bold text-[#431853]">' + esc(file.type || 'FILE') + '</span>' +
                  '<span class="rounded-md bg-[#9A5DAE] px-2 py-0.5 font-bold text-white tabular-nums">' + esc(file.createdDate || '-') + '</span>' +
                  '<span class="rounded-md bg-[#FBBF24]/90 px-2 py-0.5 font-bold text-[#2A0F35]">' + esc(file.status || 'บันทึกแล้ว') + '</span>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<a href="' + esc(href) + '" target="_blank" rel="noopener noreferrer" class="inline-flex shrink-0 items-center justify-center gap-1 rounded-lg bg-[#814297] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#742B90]"><span>เปิดไฟล์ ↗</span></a>' +
          '</div>';
        }).join('');
        docsPanel.classList.remove('hidden');
      }

      function renderSelectedCoverCard() {
        if (!imagesPanel || currentImages.length === 0) return;
        var cover = currentImages[currentCoverIndex] || currentImages[0];
        if (!cover) return;

        var previewThumbs = currentImages.slice(0, 6);
        var thumbStripHtml = currentImages.length > 1
          ? '<div class="flex-1 space-y-2.5">' +
              '<div class="flex items-center justify-between gap-2 text-xs font-bold text-[#431853]">' +
                '<span>ภาพหลักฐานที่ซิงค์ในหมวดหมู่นี้ (' + currentImages.length + ' รูป)</span>' +
                '<button type="button" data-ddi-trigger-gallery class="inline-flex items-center gap-1 text-[#742B90] hover:underline cursor-pointer"><span>ดูทั้งหมด (' + currentImages.length + ') →</span></button>' +
              '</div>' +
              '<div class="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 gap-2">' +
                previewThumbs.map(function (img, idx) {
                  return '<button type="button" data-ddi-img-idx="' + idx + '" aria-label="ขยายภาพ ' + esc(img.name) + '" class="group/thumb relative aspect-[4/3] overflow-hidden rounded-lg border ' + (idx === currentCoverIndex ? 'border-[#742B90] ring-2 ring-[#742B90]/30' : 'border-[#D5B9E1]') + ' bg-[#2A0F35] cursor-pointer text-left" title="' + esc(img.name) + '">' +
                    '<img src="' + esc(img.imgSrc) + '" alt="' + esc(img.name) + '" loading="lazy" referrerpolicy="no-referrer" class="h-full w-full object-cover transition duration-200 group-hover/thumb:scale-105" />' +
                    '<span class="block absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-1.5 py-1 text-[10px] text-white truncate">' + esc(img.name) + '</span>' +
                  '</button>';
                }).join('') +
              '</div>' +
            '</div>'
          : '';

        imagesPanel.innerHTML = '<div class="flex flex-col lg:flex-row gap-4 items-start">' +
          '<article class="group w-full sm:w-1/2 lg:w-[30%] shrink-0 overflow-hidden rounded-xl border border-[#D5B9E1] bg-[#E7D8EF]/75 text-[#2A0F35] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] transition-all hover:border-[#B98CCA] hover:bg-[#F4ECF7]">' +
            '<figure class="m-0">' +
              '<button type="button" data-ddi-img-idx="' + currentCoverIndex + '" aria-label="ขยายภาพหน้าปก ' + esc(cover.name) + '" class="relative block h-36 sm:h-44 w-full overflow-hidden bg-[#2A0F35] cursor-pointer text-left">' +
                '<img src="' + esc(cover.imgSrc) + '" alt="' + esc(cover.name) + '" loading="lazy" referrerpolicy="no-referrer" data-ddi-cover-img="true" class="h-full w-full object-cover transition duration-300 group-hover:scale-105" />' +
                '<span class="hidden h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#5B2072] via-[#742B90] to-[#4338CA] p-3 text-center text-white">' +
                  svgIcon('image', 'mb-1.5 h-6 w-6 text-[#FDE68A]') +
                  '<span class="line-clamp-2 text-[11px] font-bold">' + esc(cover.name) + '</span>' +
                '</span>' +
                '<span class="absolute top-2 right-2 inline-flex items-center gap-1 rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-bold text-[#FDE68A] shadow backdrop-blur-xs tabular-nums">' + svgIcon('camera', 'h-3 w-3') + '<span>สุ่ม 1/' + currentImages.length + ' รูป</span></span>' +
              '</button>' +
              '<figcaption class="space-y-2 border-t border-[#D5B9E1] bg-[#E7D8EF]/85 p-2.5">' +
                '<div class="flex min-w-0 items-center gap-2">' +
                  '<span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#B98CCA]/70 bg-gradient-to-br from-white to-[#F4ECF7] text-[#742B90] shadow-xs">' + svgIcon('image', 'h-3.5 w-3.5') + '</span>' +
                  '<div class="min-w-0 flex-1">' +
                    '<div class="truncate text-xs font-bold text-[#2A0F35]" title="' + esc(cover.name) + '">' + esc(cover.name) + '</div>' +
                    '<div class="truncate text-[10px] font-semibold text-[#431853]/85" title="' + esc(currentFolderTitle) + '">' + esc(currentFolderTitle) + ' · ' + currentImages.length + ' รูป</div>' +
                  '</div>' +
                '</div>' +
                '<div class="flex items-center gap-1.5">' +
                  '<button type="button" data-ddi-img-idx="' + currentCoverIndex + '" class="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[#B98CCA] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#431853] shadow-xs transition hover:bg-[#FAF6FB] cursor-pointer">' + svgIcon('maximize-2', 'h-3 w-3 text-[#742B90]') + '<span>ขยายภาพ</span></button>' +
                  '<a href="' + esc(cover.linkUrl) + '" target="_blank" rel="noopener noreferrer" class="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#814297] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-[#742B90]"><span>เปิดไฟล์ ↗</span></a>' +
                '</div>' +
              '</figcaption>' +
            '</figure>' +
          '</article>' +
          thumbStripHtml +
        '</div>';

        var imgEl = imagesPanel.querySelector('[data-ddi-cover-img]');
        if (imgEl) {
          var rawCandidates = [cover.imgSrc, cover.fullSrc, cover.fallbackUrl];
          var candidates = [];
          var seenUrls = {};
          for (var ci = 0; ci < rawCandidates.length; ci += 1) {
            var cand = String(rawCandidates[ci] || '').trim();
            if (cand && cand !== '#' && !seenUrls[cand]) {
              seenUrls[cand] = true;
              candidates.push(cand);
            }
          }
          var urlIdx = 0;
          var triedPhotoCount = 1;
          imgEl.addEventListener('error', function () {
            urlIdx += 1;
            if (urlIdx < candidates.length) {
              imgEl.src = candidates[urlIdx];
              return;
            }
            if (triedPhotoCount < currentImages.length) {
              triedPhotoCount += 1;
              currentCoverIndex = (currentCoverIndex + 1) % currentImages.length;
              renderSelectedCoverCard();
              return;
            }
            imgEl.style.display = 'none';
            var fallback = imgEl.nextElementSibling;
            if (fallback) {
              fallback.classList.remove('hidden');
              fallback.classList.add('flex');
            }
          });
        }
        imagesPanel.classList.remove('hidden');
      }

      function renderSubfolderAlbumsGrid() {
        if (!imagesPanel || currentSubalbums.length === 0) return;
        imagesPanel.innerHTML = '<div class="space-y-3">' +
          '<div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D5B9E1] bg-white px-3.5 py-2 text-xs text-[#431853]">' +
            '<span class="font-bold">พบโฟลเดอร์ย่อย (อัลบั้ม) ทั้งหมด ' + currentSubalbums.length + ' อัลบั้ม</span>' +
            '<span class="text-[11px] text-[#6B4A7A]">แสดงชื่ออัลบั้มพร้อมสุ่มภาพหน้าปกภายในแต่ละอัลบั้ม</span>' +
          '</div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">' +
            currentSubalbums.map(function (sub, sIdx) {
              var subPhotos = sub.photos || [];
              var coverIdx = Math.max(0, Math.min(subalbumCoverIndices[sIdx] || 0, Math.max(0, subPhotos.length - 1)));
              var cover = subPhotos[coverIdx] || null;
              var subHref = safeUrl(sub.url || currentImgDriveUrl) || '#';
              return '<article class="group overflow-hidden rounded-xl border border-[#D5B9E1] bg-white shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] flex flex-col justify-between transition hover:border-[#B98CCA] hover:shadow-[0_4px_16px_-2px_rgba(116,43,144,0.12)]">' +
                '<figure class="m-0 flex-1 flex flex-col justify-between">' +
                  '<div class="relative aspect-[16/10] bg-[#2A0F35] overflow-hidden">' +
                    (cover
                      ? '<button type="button" data-ddi-sub-lb="' + sIdx + ':' + coverIdx + '" aria-label="ขยายภาพหน้าปกอัลบั้ม ' + esc(sub.name) + '" class="block h-full w-full cursor-zoom-in text-left">' +
                          '<img data-ddi-sub-img="' + sIdx + '" src="' + esc(cover.imgSrc) + '" alt="' + esc(sub.name) + '" loading="lazy" referrerpolicy="no-referrer" class="h-full w-full object-cover transition duration-300 group-hover:scale-105" />' +
                          '<span class="hidden h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#5B2072] via-[#742B90] to-[#431853] p-3 text-center text-white">' +
                            '<span class="mb-1.5 flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-[#FDE68A]">' + svgIcon('folder-open', 'h-4 w-4') + '</span>' +
                            '<span class="line-clamp-2 text-xs font-bold text-white">📁 ' + esc(sub.name) + '</span>' +
                            '<span class="mt-0.5 text-[10px] text-[#FDE68A] truncate max-w-full">' + esc(cover.name) + '</span>' +
                          '</span>' +
                        '</button>' +
                        '<span class="absolute top-2 right-2 inline-flex items-center gap-1 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-bold text-[#FDE68A] shadow backdrop-blur-xs pointer-events-none tabular-nums">' + svgIcon('camera', 'h-3 w-3') + '<span>' + (sub.photoCount || subPhotos.length) + ' รูป</span></span>' +
                        '<div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-2.5 py-2 text-white pointer-events-none"><div class="truncate text-xs font-bold text-[#FDE68A]">📁 ' + esc(sub.name) + '</div></div>'
                      : '<div class="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#5B2072] via-[#742B90] to-[#431853] p-4 text-center text-white">' +
                          '<span class="mb-1.5 flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-[#FDE68A]">' + svgIcon('folder-open', 'h-4 w-4') + '</span>' +
                          '<div class="line-clamp-2 text-xs font-bold text-white">📁 ' + esc(sub.name) + '</div>' +
                          '<div class="mt-1 text-[11px] text-[#F3E8FF]/85">ยังไม่มีรูปภาพในอัลบั้มนี้</div>' +
                        '</div>') +
                  '</div>' +
                  '<figcaption class="p-3 bg-[#E7D8EF]/45 border-t border-[#D5B9E1] space-y-2.5">' +
                    '<div class="flex items-start justify-between gap-2">' +
                      '<div class="min-w-0">' +
                        '<h3 class="text-xs font-bold text-[#2A0F35] line-clamp-1" title="' + esc(sub.name) + '">📁 ' + esc(sub.name) + '</h3>' +
                        '<p class="text-[11px] text-[#6B4A7A] mt-0.5 tabular-nums">' + (subPhotos.length > 0 ? ('สุ่มหน้าปก 1/' + subPhotos.length + ' รูป') : 'รอซิงค์ไฟล์ภาพ') + '</p>' +
                      '</div>' +
                      (subHref !== '#' ? '<a href="' + esc(subHref) + '" target="_blank" rel="noopener noreferrer" class="shrink-0 rounded-md bg-white px-2 py-1 text-[10px] font-bold text-[#742B90] border border-[#D5B9E1] hover:bg-[#FAF6FB]">Drive ↗</a>' : '') +
                    '</div>' +
                    '<div class="grid grid-cols-2 gap-1.5">' +
                      '<button type="button" data-ddi-sub-shuffle="' + sIdx + '" ' + (subPhotos.length <= 1 ? 'disabled' : '') + ' class="inline-flex items-center justify-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ' + (subPhotos.length > 1 ? 'border-[#B98CCA] bg-white text-[#431853] hover:bg-[#FAF6FB] cursor-pointer shadow-2xs' : 'border-[#E7D8EF] bg-[#F4ECF7]/60 text-[#6B4A7A]/50 cursor-not-allowed') + '"><span>🔀 สุ่มหน้าปก</span></button>' +
                      (subPhotos.length > 0
                        ? '<button type="button" data-ddi-sub-gallery="' + sIdx + '" class="inline-flex items-center justify-center gap-1 rounded-lg bg-[#814297] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-2xs transition hover:bg-[#742B90] cursor-pointer"><span>🖼️ ดูรูป (' + (sub.photoCount || subPhotos.length) + ')</span></button>'
                        : (subHref !== '#'
                            ? '<a href="' + esc(subHref) + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-1 rounded-lg bg-[#814297] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-2xs transition hover:bg-[#742B90]"><span>เปิดโฟลเดอร์ ↗</span></a>'
                            : '<button type="button" disabled class="inline-flex items-center justify-center rounded-lg bg-[#E7D8EF] px-2.5 py-1.5 text-[11px] font-bold text-[#6B4A7A]/60 cursor-not-allowed">0 รูป</button>')) +
                    '</div>' +
                  '</figcaption>' +
                '</figure>' +
              '</article>';
            }).join('') +
          '</div>' +
        '</div>';

        imagesPanel.querySelectorAll('[data-ddi-sub-img]').forEach(function (imgEl) {
          var sIdx = Number(imgEl.getAttribute('data-ddi-sub-img'));
          var sub = currentSubalbums[sIdx];
          var subPhotos = (sub && sub.photos) || [];
          var coverIdx = subalbumCoverIndices[sIdx] || 0;
          var getCands = function (p) {
            var raw = p ? [p.imgSrc, p.fullSrc, p.fallbackUrl] : [];
            var out = [];
            var seen = {};
            for (var i = 0; i < raw.length; i += 1) {
              var u = String(raw[i] || '').trim();
              if (u && u !== '#' && !seen[u]) { seen[u] = true; out.push(u); }
            }
            return out;
          };
          var candidates = getCands(subPhotos[coverIdx]);
          var urlStep = 0;
          var triedCount = 1;
          imgEl.addEventListener('error', function () {
            urlStep += 1;
            if (urlStep < candidates.length) {
              imgEl.src = candidates[urlStep];
              return;
            }
            if (triedCount < subPhotos.length) {
              triedCount += 1;
              coverIdx = (coverIdx + 1) % subPhotos.length;
              subalbumCoverIndices[sIdx] = coverIdx;
              candidates = getCands(subPhotos[coverIdx]);
              urlStep = 0;
              if (candidates.length > 0) {
                var btn = imgEl.closest ? imgEl.closest('[data-ddi-sub-lb]') : null;
                if (btn) btn.setAttribute('data-ddi-sub-lb', sIdx + ':' + coverIdx);
                imgEl.src = candidates[0];
                return;
              }
            }
            imgEl.style.display = 'none';
            var fb = imgEl.nextElementSibling;
            if (fb) { fb.classList.remove('hidden'); fb.classList.add('flex'); }
          });
        });
        imagesPanel.classList.remove('hidden');
      }

      function mapRawPhotosList(list, driveUrl) {
        return (Array.isArray(list) ? list : []).map(function (img) {
          return {
            imgSrc: safeUrl(img.thumbUrl || img.thumbnailUrl || img.fullUrl || img.url) || driveUrl,
            fullSrc: safeUrl(img.fullUrl || img.url || img.thumbUrl || img.thumbnailUrl) || driveUrl,
            fallbackUrl: img.fallbackUrl ? (safeUrl(img.fallbackUrl) || '') : '',
            name: img.name || 'ภาพหลักฐาน',
            linkUrl: safeUrl(img.driveUrl || img.url || driveUrl) || driveUrl
          };
        });
      }

      function renderImages(images, driveUrl, metaLabel, subfolders) {
        currentImgDriveUrl = driveUrl;
        var rawSubs = Array.isArray(subfolders) ? subfolders : [];
        currentSubalbums = rawSubs.map(function (sub, sIdx) {
          var subUrl = safeUrl(sub.url || driveUrl) || driveUrl;
          var mappedSubPhotos = mapRawPhotosList(sub.photos || [], subUrl);
          if (mappedSubPhotos.length > 0 && (subalbumCoverIndices[sIdx] === undefined || subalbumCoverIndices[sIdx] >= mappedSubPhotos.length)) {
            subalbumCoverIndices[sIdx] = Math.floor(Math.random() * mappedSubPhotos.length);
          }
          return {
            id: sub.id || ('sub-' + sIdx),
            name: String(sub.name || 'อัลบั้มกิจกรรม'),
            url: subUrl,
            photoCount: Number(sub.photoCount !== undefined ? sub.photoCount : mappedSubPhotos.length),
            photos: mappedSubPhotos
          };
        });

        if (imagesTitle) {
          imagesTitle.textContent = currentSubalbums.length > 0
            ? ('🖼️ ภาพหลักฐาน (' + currentSubalbums.length + ' อัลบั้ม · ' + images.length + ' รูป)')
            : ('🖼️ ภาพหลักฐาน (' + images.length + ' รูป)');
        }
        if (imagesMeta && metaLabel) imagesMeta.textContent = metaLabel;
        if (openAllPhotosBtn) {
          openAllPhotosBtn.classList.toggle('hidden', images.length === 0);
          if (openAllLabel) openAllLabel.textContent = 'ดูรูปทั้งหมด (' + images.length + ')';
        }
        if (randomizeCoverBtn) {
          randomizeCoverBtn.classList.toggle('hidden', images.length === 0 && currentSubalbums.length === 0);
        }
        if (!imagesPanel || !imagesEmpty) return;

        currentImages = mapRawPhotosList(images, driveUrl);
        currentCoverIndex = currentImages.length > 0 ? Math.floor(Math.random() * currentImages.length) : 0;

        if (currentSubalbums.length > 0) {
          imagesEmpty.classList.add('hidden');
          renderSubfolderAlbumsGrid();
          return;
        }

        if (currentImages.length === 0) {
          imagesPanel.classList.add('hidden');
          imagesEmpty.innerHTML = '<div class="mx-auto max-w-md space-y-2 px-4">' +
            '<div class="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#742B90] text-[#FDE68A] shadow-xs">' + svgIcon('folder-open', 'h-5 w-5') + '</div>' +
            '<p class="text-sm font-bold text-[#2A0F35]">📁 ' + esc(currentFolderTitle || 'โฟลเดอร์ภาพหลักฐาน') + '</p>' +
            '<p class="text-xs text-[#6B4A7A]">ไม่พบรูปภาพในโฟลเดอร์นี้</p>' +
            (driveUrl && driveUrl !== '#'
              ? '<a href="' + esc(safeUrl(driveUrl) || '#') + '" target="_blank" rel="noopener noreferrer" class="mt-1 inline-flex items-center gap-1 rounded-lg bg-[#814297] px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#742B90]"><span>เปิดโฟลเดอร์ใน Drive ↗</span></a>'
              : '') +
          '</div>';
          imagesEmpty.classList.remove('hidden');
          return;
        }
        imagesEmpty.classList.add('hidden');
        renderSelectedCoverCard();
      }

      if (randomizeCoverBtn) {
        randomizeCoverBtn.addEventListener('click', function () {
          if (currentSubalbums.length > 0) {
            currentSubalbums.forEach(function (sub, sIdx) {
              var len = sub.photos.length;
              if (len <= 1) return;
              var curr = subalbumCoverIndices[sIdx] || 0;
              var next = curr;
              while (next === curr) { next = Math.floor(Math.random() * len); }
              subalbumCoverIndices[sIdx] = next;
            });
            renderSubfolderAlbumsGrid();
            return;
          }
          if (currentImages.length <= 1) {
            if (currentImages.length === 1) renderSelectedCoverCard();
            return;
          }
          var nextIdx = currentCoverIndex;
          while (nextIdx === currentCoverIndex) {
            nextIdx = Math.floor(Math.random() * currentImages.length);
          }
          currentCoverIndex = nextIdx;
          renderSelectedCoverCard();
        });
      }

      if (imagesPanel) {
        imagesPanel.addEventListener('click', function (e) {
          var subShuffleBtn = e.target && e.target.closest ? e.target.closest('[data-ddi-sub-shuffle]') : null;
          if (subShuffleBtn) {
            var sIdx = Number(subShuffleBtn.getAttribute('data-ddi-sub-shuffle'));
            var sub = currentSubalbums[sIdx];
            if (!sub || sub.photos.length <= 1) return;
            var curr = subalbumCoverIndices[sIdx] || 0;
            var next = curr;
            while (next === curr) { next = Math.floor(Math.random() * sub.photos.length); }
            subalbumCoverIndices[sIdx] = next;
            renderSubfolderAlbumsGrid();
            return;
          }
          var subGalleryBtn = e.target && e.target.closest ? e.target.closest('[data-ddi-sub-gallery]') : null;
          if (subGalleryBtn) {
            var gIdx = Number(subGalleryBtn.getAttribute('data-ddi-sub-gallery'));
            if (currentSubalbums[gIdx]) openGalleryModal(currentSubalbums[gIdx]);
            return;
          }
          var subLbBtn = e.target && e.target.closest ? e.target.closest('[data-ddi-sub-lb]') : null;
          if (subLbBtn) {
            var parts = String(subLbBtn.getAttribute('data-ddi-sub-lb')).split(':');
            var album = currentSubalbums[Number(parts[0])];
            if (album && album.photos.length > 0) openLightboxAt(Number(parts[1]), album.photos);
            return;
          }
          var galleryBtn = e.target && e.target.closest ? e.target.closest('[data-ddi-trigger-gallery]') : null;
          if (galleryBtn) {
            openGalleryModal(null);
            return;
          }
          var btn = e.target && e.target.closest ? e.target.closest('[data-ddi-img-idx]') : null;
          if (!btn) return;
          openLightboxAt(Number(btn.getAttribute('data-ddi-img-idx')), currentImages);
        });
      }

      function getCurrentFolderContext() {
        var folder = hasMappedFolder ? folders[selectedIndex] : null;
        var activeMenuTitle = opts.embedded ? topicMenuTitle : ((folder && folder.title) || topicMenuTitle);
        var docDriveUrl = (folder && folder.docFolderId)
          ? ('https://drive.google.com/drive/folders/' + encodeURIComponent(folder.docFolderId))
          : '#';
        var imgDriveUrl = (folder && folder.imgFolderId)
          ? ('https://drive.google.com/drive/folders/' + encodeURIComponent(folder.imgFolderId))
          : '#';
        return {
          folder: folder,
          activeMenuTitle: activeMenuTitle,
          docDriveUrl: docDriveUrl,
          imgDriveUrl: imgDriveUrl,
          fallbackIdx: hasMappedFolder ? selectedIndex : -1
        };
      }

      function applyRegistryPayload(data) {
        if (!host.isConnected) return;
        var ctx = getCurrentFolderContext();
        var docCats = Array.isArray(data && data.docCategories) ? data.docCategories : [];
        var photoFolds = Array.isArray(data && data.photoFolders) ? data.photoFolders : [];
        var lastSyncText = (data && data.lastSync) ? ('ซิงค์ล่าสุด: ' + data.lastSync) : 'ซิงค์ข้อมูลจากระบบทะเบียนฯ';

        var docCat = findBestSyncedCategory(docCats, {
          menuTitle: ctx.activeMenuTitle,
          folderTitle: (ctx.folder && ctx.folder.title) || '',
          folderId: (ctx.folder && ctx.folder.docFolderId) || '',
          fallbackIndex: ctx.fallbackIdx
        });
        var photoFolder = findBestSyncedCategory(photoFolds, {
          menuTitle: ctx.activeMenuTitle,
          folderTitle: (ctx.folder && ctx.folder.title) || '',
          folderId: (ctx.folder && ctx.folder.imgFolderId) || '',
          fallbackIndex: ctx.fallbackIdx
        });

        var resolvedDocDriveUrl = (docCat && safeUrl(docCat.folderUrl)) || ctx.docDriveUrl;
        var resolvedImgDriveUrl = (photoFolder && safeUrl(photoFolder.folderUrl)) || ctx.imgDriveUrl;

        currentFolderTitle = (photoFolder && photoFolder.categoryName) || (docCat && docCat.categoryName) || ctx.activeMenuTitle || 'คลังเอกสาร';
        if (headingEl) headingEl.textContent = (ctx.folder && ctx.folder.title) || ctx.activeMenuTitle;
        if (openDocDriveBtn) {
          openDocDriveBtn.href = resolvedDocDriveUrl;
          openDocDriveBtn.classList.toggle('hidden', resolvedDocDriveUrl === '#');
        }
        if (openImgDriveBtn) {
          openImgDriveBtn.href = resolvedImgDriveUrl;
          openImgDriveBtn.classList.toggle('hidden', resolvedImgDriveUrl === '#');
        }

        var mappedDocs = ((docCat && docCat.files) || []).map(function (f) {
          return {
            name: f.name || 'เอกสารไม่ระบุชื่อ',
            type: f.mimeType || f.type || 'FILE',
            createdDate: f.lastUpdated || f.createdDate || '-',
            status: f.size || 'บันทึกแล้ว',
            url: f.url || resolvedDocDriveUrl
          };
        });
        var mappedImgs = ((photoFolder && photoFolder.photos) || []).map(function (img) {
          return {
            name: img.name || 'ภาพหลักฐาน',
            thumbUrl: img.thumbUrl || img.thumbnailUrl || img.fullUrl || img.url,
            fullUrl: img.fullUrl || img.url || img.thumbUrl || img.thumbnailUrl,
            fallbackUrl: img.fallbackUrl || '',
            driveUrl: img.driveUrl || img.fullUrl || img.url || resolvedImgDriveUrl
          };
        });

        var docMetaLabel = docCat
          ? ('หมวดหมู่ที่ซิงค์: ' + docCat.categoryName + ' • ' + lastSyncText)
          : ('ไม่พบหมวดหมู่ข้อมูลที่ตรงกับ "' + ctx.activeMenuTitle + '" • ' + lastSyncText);
        var imgMetaLabel = photoFolder
          ? ('หมวดหมู่ที่ซิงค์: ' + photoFolder.categoryName + ' • ' + lastSyncText)
          : ('ไม่พบคลังภาพที่ตรงกับ "' + ctx.activeMenuTitle + '" • ' + lastSyncText);

        renderDocs(mappedDocs, resolvedDocDriveUrl, docMetaLabel);
        renderImages(mappedImgs, resolvedImgDriveUrl, imgMetaLabel, (photoFolder && photoFolder.subfolders) || []);
        if (statusBox) statusBox.classList.add('hidden');
        if (contentWrapper) contentWrapper.classList.remove('hidden');
      }

      function onRegistryUpdated(e) {
        if (!host.isConnected) {
          window.removeEventListener('km-drive-registry-updated', onRegistryUpdated);
          return;
        }
        if (e && e.detail) applyRegistryPayload(e.detail);
      }
      window.addEventListener('km-drive-registry-updated', onRegistryUpdated);

      function onDdiKeyDown(e) {
        if (!host.isConnected) {
          document.removeEventListener('keydown', onDdiKeyDown);
          window.removeEventListener('km-drive-registry-updated', onRegistryUpdated);
          return;
        }
        if (lightboxModal && !lightboxModal.classList.contains('hidden')) {
          if (e.key === 'Escape') closeLightbox();
          if (e.key === 'ArrowLeft') navigateLightbox(-1);
          if (e.key === 'ArrowRight') navigateLightbox(1);
        } else if (galleryModal && !galleryModal.classList.contains('hidden')) {
          if (e.key === 'Escape') closeGalleryModal();
        }
      }
      document.addEventListener('keydown', onDdiKeyDown);

      function finishWidgetSyncUi() {
        if (host.isConnected) {
          if (widgetSyncBtn) widgetSyncBtn.disabled = false;
          if (imagesSyncBtn) imagesSyncBtn.disabled = false;
        }
        if (widgetSyncIcon) widgetSyncIcon.classList.remove('animate-spin');
        if (imagesSyncIcon) imagesSyncIcon.classList.remove('animate-spin');
      }

      function loadSelectedFolder(forceSync) {
        var ctx = getCurrentFolderContext();
        var currentGen = ++loadGeneration;
        currentFolderTitle = ctx.activeMenuTitle;

        if (headingEl) headingEl.textContent = (ctx.folder && ctx.folder.title) || ctx.activeMenuTitle;
        if (openDocDriveBtn) openDocDriveBtn.href = ctx.docDriveUrl;
        if (openImgDriveBtn) openImgDriveBtn.href = ctx.imgDriveUrl;

        var cached = loadCachedDriveRegistry();
        if (cached && !forceSync) {
          applyRegistryPayload(cached);
        } else if (!cached) {
          if (contentWrapper) contentWrapper.classList.add('hidden');
          if (statusBox) {
            statusBox.classList.remove('hidden');
            statusBox.textContent = 'กำลังซิงค์รายการเอกสารและภาพหลักฐานสำหรับ "' + ctx.activeMenuTitle + '"...';
          }
        }

        if (widgetSyncBtn) widgetSyncBtn.disabled = true;
        if (imagesSyncBtn) imagesSyncBtn.disabled = true;
        if (widgetSyncIcon) widgetSyncIcon.classList.add('animate-spin');
        if (imagesSyncIcon) imagesSyncIcon.classList.add('animate-spin');

        syncDriveRegistryData(Boolean(forceSync), function (data) {
          finishWidgetSyncUi();
          if (currentGen !== loadGeneration || !host.isConnected) return;
          applyRegistryPayload(data);
        }, function () {
          finishWidgetSyncUi();
          if (currentGen !== loadGeneration || !host.isConnected) return;
          if (cached) {
            applyRegistryPayload(cached);
          } else {
            renderDocs([], ctx.docDriveUrl, 'ซิงค์ข้อมูลไม่สำเร็จสำหรับ "' + ctx.activeMenuTitle + '"');
            renderImages([], ctx.imgDriveUrl, 'ซิงค์ภาพไม่สำเร็จสำหรับ "' + ctx.activeMenuTitle + '"', []);
            if (statusBox) statusBox.classList.add('hidden');
            if (contentWrapper) contentWrapper.classList.remove('hidden');
          }
        });
      }

      if (widgetSyncBtn) {
        widgetSyncBtn.addEventListener('click', function () {
          loadSelectedFolder(true);
        });
      }
      if (imagesSyncBtn) {
        imagesSyncBtn.addEventListener('click', function () {
          loadSelectedFolder(true);
        });
      }

      if (selectEl) {
        selectEl.addEventListener('change', function () {
          var nextIdx = Number(selectEl.value);
          if (!isNaN(nextIdx) && nextIdx >= 0 && nextIdx < folders.length) {
            selectedIndex = nextIdx;
            onSelectChange(nextIdx);
            loadSelectedFolder(false);
          }
        });
      }
      loadSelectedFolder(false);
    }

    function mountDriveDocsImagesView(host) {
      var folders = (DRIVE_FOLDERS_CFG && DRIVE_FOLDERS_CFG.folders) || [];
      var apiUrl = initialApiUrl || (DRIVE_FOLDERS_CFG && DRIVE_FOLDERS_CFG.apiUrl) || '';
      var activeTab = initialDriveTab === 'part2' ? 'part2' : 'part1';
      var pendingFolderParam = String(initialFolderParam || '').trim();
      var allDocCategories = [];
      var flattenedDocs = [];
      var allPhotoFolders = [];
      var syncErrorNotice = '';
      var currentRandomIndices = {};
      var autoSyncTimer = null;
      var isSyncing = false;
      var lightboxPhotos = [];
      var lightboxCurrentIndex = 0;

      host.innerHTML = '<div class="km-page max-w-5xl mx-auto">' +
        '<header class="km-hero">' +
          '<div class="km-hero-head">' +
            '<div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">' +
              '<div class="flex items-start gap-3.5 min-w-0 flex-1">' +
                '<span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-[#FDE68A] ring-1 ring-white/25 shadow-sm">' + svgIcon('folder-sync', 'h-6 w-6') + '</span>' +
                '<div class="min-w-0 flex-1">' +
                  '<div class="km-hero-eyebrow">GOOGLE DRIVE · REAL-TIME SYNC</div>' +
                  '<h1 class="km-hero-title">ระบบทะเบียนเอกสารและคลังภาพหลักฐาน</h1>' +
                  '<p class="km-hero-sub flex flex-wrap items-center gap-1.5">' +
                    '<span class="inline-flex items-center gap-1 font-semibold text-[#A7F3D0]"><span class="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>Real-time Sync</span>' +
                    '<span aria-hidden="true">•</span>' +
                    '<span data-ddi-last-sync>รอการเชื่อมต่อฐานข้อมูล...</span>' +
                  '</p>' +
                '</div>' +
              '</div>' +
              '<div class="flex flex-wrap items-center gap-2 shrink-0">' +
                '<label class="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 cursor-pointer select-none">' +
                  '<span class="relative inline-flex items-center">' +
                    '<input type="checkbox" data-ddi-auto-sync aria-label="เปิดหรือปิดการอัปเดตอัตโนมัติทุก 60 วินาที" class="sr-only peer" checked />' +
                    '<span class="w-9 h-5 bg-white/30 rounded-full peer peer-checked:bg-[#FBBF24] transition-colors after:content-[\\\'\\\'] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full"></span>' +
                  '</span>' +
                  '<span class="text-xs font-semibold text-white">อัปเดตอัตโนมัติ (60 วิ)</span>' +
                '</label>' +
                '<button type="button" data-ddi-manual-sync class="km-btn-hero-gold">' +
                  '<span data-ddi-sync-icon class="inline-flex">' + svgIcon('refresh-cw', 'h-3.5 w-3.5') + '</span>' +
                  '<span>ซิงค์ทันที</span>' +
                '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="km-hero-foot flex flex-wrap gap-2">' +
            '<button type="button" data-ddi-tab="part1" class="km-btn-primary">' +
              svgIcon('file-spreadsheet', 'h-4 w-4') + '<span>ส่วนที่ 1: ทะเบียนรายการไฟล์เอกสาร (Config1)</span>' +
            '</button>' +
            '<button type="button" data-ddi-tab="part2" class="km-btn-secondary">' +
              svgIcon('images', 'h-4 w-4') + '<span>ส่วนที่ 2: คลังภาพหลักฐานตามโฟลเดอร์ (Config2)</span>' +
            '</button>' +
          '</div>' +
        '</header>' +

        '<section data-ddi-panel="part1" class="km-card">' +
          '<div class="km-card-head">' +
            '<div>' +
              '<h2 class="km-h2-white">📄 ส่วนที่ 1: ทะเบียนรายการไฟล์เอกสาร (Config1)</h2>' +
              '<p class="text-[11px] text-[#F3E8FF]">ซิงค์รายชื่อไฟล์จริงจากโฟลเดอร์ Google Drive อัตโนมัติ</p>' +
            '</div>' +
            '<div class="ml-auto flex flex-wrap items-center gap-2">' +
              '<span class="rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-bold text-[#FDE68A]">Google Drive Documents</span>' +
              '<button type="button" data-ddi-manual-sync class="km-btn-hero-ghost">' +
                '<span data-ddi-sync-icon class="inline-flex text-[#FDE68A]">' + svgIcon('refresh-cw', 'h-3.5 w-3.5') + '</span>' +
                '<span>ซิงค์ทันที</span>' +
              '</button>' +
            '</div>' +
          '</div>' +
          '<div class="km-card-body space-y-4">' +
            '<div class="km-subcard flex flex-col sm:flex-row gap-2.5 justify-between items-center">' +
              '<div class="relative w-full sm:w-80">' +
                '<span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#814297]">' + svgIcon('search', 'h-4 w-4') + '</span>' +
                '<input type="text" data-ddi-doc-search aria-label="ค้นหาชื่อไฟล์เอกสาร" placeholder="ค้นหาชื่อไฟล์เอกสาร..." class="km-input !mt-0 !pl-9 !text-xs sm:!text-sm" />' +
              '</div>' +
              '<div class="flex items-center gap-2 w-full sm:w-auto">' +
                '<select data-ddi-doc-cat aria-label="กรองตามหมวดหมู่เอกสาร" class="km-input !mt-0 w-full sm:!w-64 !text-xs sm:!text-sm font-semibold cursor-pointer"><option value="ALL">แสดงทุกหมวดหมู่</option></select>' +
                '<span data-ddi-doc-total class="whitespace-nowrap rounded-lg border border-[#D5B9E1] bg-white px-3 py-2 text-xs font-bold text-[#431853] tabular-nums">0 รายการ</span>' +
              '</div>' +
            '</div>' +
            '<div class="km-table-wrap">' +
              '<table class="km-table">' +
                '<caption class="sr-only">ทะเบียนรายการไฟล์เอกสารจาก Google Drive</caption>' +
                '<thead><tr>' +
                  '<th scope="col" class="w-14 text-center">ลำดับ</th>' +
                  '<th scope="col" class="w-1/4">หมวดหมู่ข้อมูล (Config1)</th>' +
                  '<th scope="col">ชื่อไฟล์เอกสาร</th>' +
                  '<th scope="col" class="w-36">ประเภท / ขนาด</th>' +
                  '<th scope="col" class="w-40">วันที่แก้ไขล่าสุด</th>' +
                  '<th scope="col" class="w-32 text-center">เปิดดูเอกสาร</th>' +
                '</tr></thead>' +
                '<tbody data-ddi-doc-tbody><tr><td colspan="6" class="py-12 text-center text-sm font-medium text-[#6B4A7A]">กำลังดึงข้อมูลไฟล์เอกสารจริงจาก Google Drive...</td></tr></tbody>' +
              '</table>' +
            '</div>' +
          '</div>' +
        '</section>' +

        '<section data-ddi-panel="part2" class="hidden km-card">' +
          '<div class="km-card-head">' +
            '<div>' +
              '<h2 class="km-h2-white">🖼️ ส่วนที่ 2: คลังภาพหลักฐานตามโฟลเดอร์ (Config2)</h2>' +
              '<p class="text-[11px] text-[#F3E8FF]">แสดงอัลบั้มและภาพหลักฐานจริงจาก Google Drive</p>' +
            '</div>' +
            '<div class="ml-auto flex flex-wrap items-center gap-2">' +
              '<span data-ddi-photo-count class="rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-bold text-[#FDE68A] tabular-nums">0 หมวดหมู่</span>' +
            '</div>' +
          '</div>' +
          '<div class="km-card-body space-y-4">' +
            '<div class="km-subcard flex flex-col lg:flex-row gap-2.5 justify-between items-stretch lg:items-center">' +
              '<div class="flex flex-col sm:flex-row gap-2.5 flex-1">' +
                '<div class="relative flex-1 sm:max-w-xs">' +
                  '<span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#814297]">' + svgIcon('search', 'h-4 w-4') + '</span>' +
                  '<input type="text" data-ddi-photo-search aria-label="ค้นหาชื่อหมวดหมู่หรืออัลบั้มภาพ" placeholder="ค้นหาชื่อหมวดหมู่หรืออัลบั้มภาพ..." class="km-input !mt-0 !pl-9 !text-xs sm:!text-sm" />' +
                '</div>' +
                '<select data-ddi-photo-cat aria-label="กรองตามหมวดหมู่ภาพหลักฐาน" class="km-input !mt-0 w-full sm:!w-64 !text-xs sm:!text-sm font-semibold cursor-pointer"><option value="ALL">แสดงทุกหมวดหมู่</option></select>' +
              '</div>' +
              '<div class="flex flex-wrap items-center justify-between sm:justify-end gap-2 shrink-0">' +
                '<button type="button" data-ddi-part2-randomize class="km-btn-secondary">' + svgIcon('sparkles', 'h-3.5 w-3.5 text-[#742B90]') + '<span>สุ่มหน้าปก</span></button>' +
                '<button type="button" data-ddi-manual-sync class="km-btn-primary"><span data-ddi-sync-icon class="inline-flex text-[#FDE68A]">' + svgIcon('refresh-cw', 'h-3.5 w-3.5') + '</span><span>ซิงค์ Drive</span></button>' +
              '</div>' +
            '</div>' +
            '<div data-ddi-photo-grid class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">' +
              '<div class="col-span-full py-12 text-center text-sm font-medium text-[#6B4A7A] km-subcard">กำลังดึงข้อมูลรูปภาพจริงจากโฟลเดอร์ Google Drive...</div>' +
            '</div>' +
          '</div>' +
        '</section>' +
      '</div>' +

      '<div data-ddi-gallery-modal class="fixed inset-0 z-40 hidden bg-[#2A0F35]/75 backdrop-blur-xs items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="ddi-v2-modal-title">' +
        '<div class="bg-white rounded-2xl border border-[#B98CCA] max-w-5xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">' +
          '<div class="px-5 py-4 border-b border-[#E7D8EF] flex items-center justify-between gap-3 bg-[#FAF6FB]">' +
            '<div class="min-w-0">' +
              '<h2 id="ddi-v2-modal-title" data-ddi-modal-title class="font-display text-base sm:text-lg font-bold text-[#431853] truncate">ชื่อโฟลเดอร์</h2>' +
              '<p data-ddi-modal-subtitle class="text-xs text-[#6B4A7A] mt-0.5">จำนวนภาพทั้งหมด 0 รูป</p>' +
            '</div>' +
            '<div class="flex items-center gap-2 shrink-0">' +
              '<a data-ddi-modal-drive href="#" target="_blank" rel="noopener noreferrer" class="km-btn-hero-gold">' + svgIcon('external-link', 'w-3.5 h-3.5') + '<span>เปิดใน Drive</span></a>' +
              '<button type="button" data-ddi-modal-close class="p-2 text-[#6B4A7A] hover:text-[#431853] hover:bg-[#E7D8EF] rounded-lg transition cursor-pointer" aria-label="ปิดหน้าต่าง">' + svgIcon('x', 'w-5 h-5') + '</button>' +
            '</div>' +
          '</div>' +
          '<div data-ddi-modal-photos class="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 bg-[#FAF6FB]/60 flex-1"></div>' +
        '</div>' +
      '</div>' +

      '<div data-ddi-v2-lightbox class="fixed inset-0 z-50 hidden bg-black/95 flex-col justify-between select-none" role="dialog" aria-modal="true" aria-label="แสดงภาพขนาดเต็ม">' +
        '<div class="flex items-center justify-between px-5 py-4 text-white bg-gradient-to-b from-black/70 to-transparent z-10">' +
          '<div class="min-w-0 pr-4"><p data-ddi-lb-title class="text-sm font-semibold truncate">ชื่อรูปภาพ</p><p data-ddi-lb-counter class="text-xs text-[#FDE68A] tabular-nums">1 / 1</p></div>' +
          '<div class="flex items-center gap-2.5 shrink-0">' +
            '<a data-ddi-lb-drive href="#" target="_blank" rel="noopener noreferrer" aria-label="เปิดไฟล์ต้นฉบับใน Google Drive" class="p-2 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition" title="เปิดไฟล์ต้นฉบับใน Google Drive">' + svgIcon('external-link', 'w-5 h-5') + '</a>' +
            '<button type="button" data-ddi-lb-close aria-label="ปิดเต็มจอ" class="p-2 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition cursor-pointer" title="ปิดเต็มจอ (Esc)">' + svgIcon('x', 'w-6 h-6') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="relative flex-1 flex items-center justify-center p-4 overflow-hidden">' +
          '<button type="button" data-ddi-lb-prev class="absolute left-4 p-3 rounded-full bg-white/15 hover:bg-[#742B90] text-white transition backdrop-blur-xs z-10 cursor-pointer" aria-label="ภาพก่อนหน้า">' + svgIcon('chevron-left', 'w-7 h-7') + '</button>' +
          '<img data-ddi-lb-img src="" alt="Preview" referrerpolicy="no-referrer" class="max-h-[80vh] max-w-[90vw] object-contain rounded-xl shadow-2xl transition-opacity duration-200" />' +
          '<button type="button" data-ddi-lb-next class="absolute right-4 p-3 rounded-full bg-white/15 hover:bg-[#742B90] text-white transition backdrop-blur-xs z-10 cursor-pointer" aria-label="ภาพถัดไป">' + svgIcon('chevron-right', 'w-7 h-7') + '</button>' +
        '</div>' +
        '<div class="text-center py-3 px-4 text-xs text-white/70 bg-gradient-to-t from-black/70 to-transparent">ใช้ปุ่มลูกศรซ้าย/ขวา บนคีย์บอร์ดเพื่อเลื่อนดูภาพ หรือกด ESC เพื่อออก</div>' +
      '</div>';

      var lastSyncEl = host.querySelector('[data-ddi-last-sync]');
      var autoSyncToggle = host.querySelector('[data-ddi-auto-sync]');
      var manualSyncBtns = host.querySelectorAll('[data-ddi-manual-sync]');
      var syncIconEls = host.querySelectorAll('[data-ddi-sync-icon]');
      var tabBtns = host.querySelectorAll('[data-ddi-tab]');
      var panelPart1 = host.querySelector('[data-ddi-panel="part1"]');
      var panelPart2 = host.querySelector('[data-ddi-panel="part2"]');

      var docSearchInput = host.querySelector('[data-ddi-doc-search]');
      var docCatSelect = host.querySelector('[data-ddi-doc-cat]');
      var docTotalBadge = host.querySelector('[data-ddi-doc-total]');
      var docTbody = host.querySelector('[data-ddi-doc-tbody]');

      var photoSearchInput = host.querySelector('[data-ddi-photo-search]');
      var photoCatSelect = host.querySelector('[data-ddi-photo-cat]');
      var photoCountBadge = host.querySelector('[data-ddi-photo-count]');
      var photoRandomizeAllBtn = host.querySelector('[data-ddi-part2-randomize]');
      var photoGrid = host.querySelector('[data-ddi-photo-grid]');

      var galleryModal = host.querySelector('[data-ddi-gallery-modal]');
      var modalTitle = host.querySelector('[data-ddi-modal-title]');
      var modalSubtitle = host.querySelector('[data-ddi-modal-subtitle]');
      var modalDriveLink = host.querySelector('[data-ddi-modal-drive]');
      var modalCloseBtn = host.querySelector('[data-ddi-modal-close]');
      var modalPhotosGrid = host.querySelector('[data-ddi-modal-photos]');

      var lightboxModal = host.querySelector('[data-ddi-v2-lightbox]');
      var lbTitle = host.querySelector('[data-ddi-lb-title]');
      var lbCounter = host.querySelector('[data-ddi-lb-counter]');
      var lbDriveLink = host.querySelector('[data-ddi-lb-drive]');
      var lbCloseBtn = host.querySelector('[data-ddi-lb-close]');
      var lbPrevBtn = host.querySelector('[data-ddi-lb-prev]');
      var lbNextBtn = host.querySelector('[data-ddi-lb-next]');
      var lbImg = host.querySelector('[data-ddi-lb-img]');

      function switchTab(tabName) {
        activeTab = tabName === 'part2' ? 'part2' : 'part1';
        tabBtns.forEach(function (btn) {
          var isSelected = btn.getAttribute('data-ddi-tab') === activeTab;
          btn.className = isSelected ? 'km-btn-primary' : 'km-btn-secondary';
        });
        if (activeTab === 'part1') {
          if (panelPart1) panelPart1.classList.remove('hidden');
          if (panelPart2) panelPart2.classList.add('hidden');
        } else {
          if (panelPart2) panelPart2.classList.remove('hidden');
          if (panelPart1) panelPart1.classList.add('hidden');
        }
      }

      tabBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          switchTab(btn.getAttribute('data-ddi-tab'));
        });
      });

      function populateCategoryDropdown() {
        if (docCatSelect) {
          var currentVal = docCatSelect.value || 'ALL';
          docCatSelect.innerHTML = '<option value="ALL">แสดงทุกหมวดหมู่ข้อมูล (' + allDocCategories.length + ' หมวด)</option>';
          allDocCategories.forEach(function (cat, idx) {
            var opt = document.createElement('option');
            opt.value = String(idx);
            opt.textContent = cat.categoryName + ' (' + cat.fileCount + ' ไฟล์)';
            docCatSelect.appendChild(opt);
          });
          if (currentVal !== 'ALL' && allDocCategories[Number(currentVal)]) {
            docCatSelect.value = currentVal;
          }
        }
        if (photoCatSelect) {
          var currentPhotoVal = photoCatSelect.value || 'ALL';
          photoCatSelect.innerHTML = '<option value="ALL">แสดงทุกหมวดหมู่ (' + allPhotoFolders.length + ' หมวด)</option>';
          allPhotoFolders.forEach(function (folder, idx) {
            var subCount = Array.isArray(folder.subfolders) ? folder.subfolders.length : 0;
            var opt = document.createElement('option');
            opt.value = String(idx);
            opt.textContent = subCount > 0
              ? (folder.categoryName + ' (' + subCount + ' อัลบั้ม · ' + folder.photoCount + ' รูป)')
              : (folder.categoryName + ' (' + folder.photoCount + ' รูป)');
            photoCatSelect.appendChild(opt);
          });
          if (currentPhotoVal !== 'ALL' && allPhotoFolders[Number(currentPhotoVal)]) {
            photoCatSelect.value = currentPhotoVal;
          }
        }
      }

      function prepareFlattenedDocs() {
        flattenedDocs = [];
        allDocCategories.forEach(function (cat, catIdx) {
          if (cat.files && cat.files.length > 0) {
            cat.files.forEach(function (file) {
              flattenedDocs.push({
                catIdx: catIdx,
                categoryName: cat.categoryName,
                folderName: cat.folderName,
                folderUrl: cat.folderUrl,
                fileName: file.name,
                mimeType: file.mimeType || 'FILE',
                size: file.size || '-',
                lastUpdated: file.lastUpdated || '-',
                fileUrl: safeUrl(file.url || cat.folderUrl) || cat.folderUrl || '#'
              });
            });
          }
        });
      }

      function renderDocumentsTable(rows) {
        if (!docTbody) return;
        if (rows.length === 0) {
          var emptyMsg = flattenedDocs.length === 0
            ? (syncErrorNotice || 'ยังไม่มีไฟล์เอกสารในโฟลเดอร์ที่ซิงค์')
            : 'ไม่พบรายการไฟล์เอกสารที่ตรงกับเงื่อนไขการค้นหา';
          docTbody.innerHTML = '<tr><td colspan="6" class="py-10 text-center text-sm font-medium text-[#6B4A7A]">' + esc(emptyMsg) + '</td></tr>';
          return;
        }
        docTbody.innerHTML = rows.map(function (row, index) {
          return '<tr class="hover:bg-[#FAF6FB] transition-colors">' +
            '<td class="py-3.5 px-3.5 text-center font-mono text-xs font-bold text-[#742B90] tabular-nums">' + (index + 1) + '</td>' +
            '<td class="py-3.5 px-3.5"><div class="font-bold text-[#2A0F35]">' + esc(row.categoryName) + '</div><div class="text-xs text-[#6B4A7A] truncate max-w-[200px]" title="' + esc(row.folderName) + '">โฟลเดอร์: ' + esc(row.folderName) + '</div></td>' +
            '<td class="py-3.5 px-3.5"><a href="' + esc(row.fileUrl) + '" target="_blank" rel="noopener noreferrer" class="font-semibold text-[#742B90] hover:text-[#431853] hover:underline flex items-center gap-2"><span class="shrink-0 text-[#814297]">' + svgIcon('file-check-2', 'w-4 h-4') + '</span><span class="line-clamp-2">' + esc(row.fileName) + '</span></a></td>' +
            '<td class="py-3.5 px-3.5"><span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F4ECF7] text-[#431853] border border-[#D5B9E1]">' + esc(row.mimeType) + '</span><div class="text-[11px] text-[#6B4A7A] mt-0.5">' + esc(row.size) + '</div></td>' +
            '<td class="py-3.5 px-3.5 text-[#431853] text-xs whitespace-nowrap tabular-nums">' + esc(row.lastUpdated) + '</td>' +
            '<td class="py-3.5 px-3.5 text-center"><a href="' + esc(row.fileUrl) + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 rounded-lg bg-[#814297] hover:bg-[#742B90] text-white text-xs font-bold px-3 py-1.5 transition shadow-xs"><span>เปิดเอกสาร</span>' + svgIcon('external-link', 'w-3 h-3') + '</a></td>' +
          '</tr>';
        }).join('');
      }

      function filterDocumentsTable() {
        var keyword = String((docSearchInput && docSearchInput.value) || '').toLowerCase().trim();
        var catFilter = (docCatSelect && docCatSelect.value) || 'ALL';
        var filtered = flattenedDocs.filter(function (item) {
          var matchCat = catFilter === 'ALL' || String(item.catIdx) === catFilter;
          var matchKey = !keyword ||
            item.fileName.toLowerCase().indexOf(keyword) >= 0 ||
            item.categoryName.toLowerCase().indexOf(keyword) >= 0 ||
            item.mimeType.toLowerCase().indexOf(keyword) >= 0;
          return matchCat && matchKey;
        });
        if (docTotalBadge) docTotalBadge.textContent = filtered.length + ' รายการ';
        renderDocumentsTable(filtered);
      }

      function resolvePhotoTarget(keyStr) {
        var parts = String(keyStr || '').split(':');
        var catIdx = Number(parts[0]);
        var cat = allPhotoFolders[catIdx];
        if (!cat) return null;
        if (parts.length > 1) {
          var subIdx = Number(parts[1]);
          var sub = cat.subfolders && cat.subfolders[subIdx];
          if (!sub) return null;
          return {
            key: catIdx + ':' + subIdx,
            categoryName: cat.categoryName,
            folderName: sub.name,
            folderUrl: sub.url || cat.folderUrl,
            photos: Array.isArray(sub.photos) ? sub.photos : [],
            photoCount: Number(sub.photoCount !== undefined ? sub.photoCount : (sub.photos ? sub.photos.length : 0)),
            status: 'ปกติ'
          };
        }
        return {
          key: String(catIdx),
          categoryName: cat.categoryName,
          folderName: (cat.folderName && cat.folderName !== '-') ? cat.folderName : cat.categoryName,
          folderUrl: cat.folderUrl,
          photos: Array.isArray(cat.photos) ? cat.photos : [],
          photoCount: Number(cat.photoCount !== undefined ? cat.photoCount : (cat.photos ? cat.photos.length : 0)),
          status: cat.status || 'ปกติ'
        };
      }

      var cardCoverStates = {};

      function renderSinglePhotoCard(cardKey, headerTitle, subtitleLabel, folderData, isAlbumCard) {
        var photos = Array.isArray(folderData.photos) ? folderData.photos : [];
        var hasPhotos = photos.length > 0;
        var randIdx = hasPhotos ? Math.max(0, Math.min(currentRandomIndices[cardKey] || 0, photos.length - 1)) : 0;
        var coverPick = hasPhotos ? pickFolderCoverPhoto(folderData, randIdx) : null;
        var activePhoto = coverPick ? coverPick.coverPhoto : null;
        var displayFolderName = folderData.folderName || headerTitle || 'โฟลเดอร์หลักฐาน';
        var safeFolderHref = safeUrl(folderData.folderUrl) || '#';
        var photoCount = Number(folderData.photoCount !== undefined ? folderData.photoCount : photos.length);
        var emptyLabel = (folderData.status === 'ปกติ' || !folderData.status) ? 'ยังไม่มีไฟล์รูปภาพในโฟลเดอร์นี้' : folderData.status;

        var headingTag = isAlbumCard ? 'h3' : 'h2';
        return '<article class="overflow-hidden rounded-2xl border border-[#D5B9E1] bg-white shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] flex flex-col justify-between transition hover:border-[#B98CCA] hover:shadow-[0_4px_20px_-2px_rgba(116,43,144,0.12)]">' +
          '<div class="' + (isAlbumCard ? 'bg-gradient-to-r from-[#5B2072] to-[#8D4AA2]' : 'bg-gradient-to-r from-[#742B90] via-[#8D4AA2] to-[#A56AB7]') + ' px-4 py-3 text-white flex items-start justify-between gap-2">' +
            '<div class="min-w-0">' +
              '<' + headingTag + ' class="font-display font-bold text-white text-sm sm:text-base line-clamp-1" title="' + esc(headerTitle) + '">' + (isAlbumCard ? ('📁 ' + esc(headerTitle)) : esc(headerTitle)) + '</' + headingTag + '>' +
              '<p class="text-xs text-[#F3E8FF] truncate mt-0.5" title="' + esc(subtitleLabel) + '">' + (isAlbumCard ? ('หมวดหมู่: ' + esc(subtitleLabel)) : ('📁 ' + esc(subtitleLabel))) + '</p>' +
            '</div>' +
            '<span class="shrink-0 inline-flex items-center gap-1 bg-white/15 border border-white/25 text-[#FDE68A] text-[11px] font-bold px-2.5 py-0.5 rounded-full tabular-nums">📷 ' + photoCount + ' รูป</span>' +
          '</div>' +
          '<figure class="m-0 flex-1 flex flex-col justify-between">' +
            '<div class="relative aspect-[16/10] bg-[#2A0F35] flex items-center justify-center overflow-hidden group">' +
              (hasPhotos && coverPick && activePhoto
                ? '<button type="button" data-ddi-open-lb="' + cardKey + '|' + coverPick.coverIndex + '" aria-label="ขยายภาพ ' + esc(activePhoto.name) + '" class="group relative block h-full w-full cursor-zoom-in text-left border-0 bg-transparent p-0">' +
                    '<img data-ddi-card-img="' + cardKey + '" src="' + esc(safeUrl(coverPick.candidateUrls[0] || activePhoto.thumbUrl) || '#') + '" alt="' + esc(activePhoto.name) + '" referrerpolicy="no-referrer" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />' +
                    '<span class="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-bold text-[#FDE68A] shadow backdrop-blur-xs pointer-events-none tabular-nums">' + svgIcon('image', 'w-3 h-3') + '<span>หน้าปก 1/' + photos.length + ' รูป</span></span>' +
                    '<span class="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors pointer-events-none flex items-center justify-center"><span class="opacity-0 group-hover:opacity-100 bg-black/75 text-[#FDE68A] text-xs font-semibold px-3 py-1.5 rounded-full backdrop-blur-xs transition-opacity flex items-center gap-1.5">' + svgIcon('maximize-2', 'w-3.5 h-3.5') + '<span>คลิกเพื่อขยายเต็มจอ</span></span></span>' +
                    '<span data-ddi-card-caption="' + cardKey + '" class="block absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-3 py-2 text-white pointer-events-none"><span class="block text-[10px] font-bold text-[#FDE68A] truncate">📁 ' + esc(displayFolderName) + '</span><span class="block text-xs truncate">' + esc(activePhoto.name) + '</span></span>' +
                  '</button>' +
                  '<div data-ddi-card-fallback="' + cardKey + '" class="hidden h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#5B2072] via-[#742B90] to-[#431853] p-4 text-center text-white">' +
                    '<span class="mb-1.5 flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-[#FDE68A]">' + svgIcon('folder-open', 'h-5 w-5') + '</span>' +
                    '<span class="line-clamp-2 text-xs sm:text-sm font-bold text-white">📁 ' + esc(displayFolderName) + '</span>' +
                    '<span data-ddi-card-fb-name="' + cardKey + '" class="mt-1 line-clamp-1 text-[11px] text-[#FDE68A]">' + esc(activePhoto.name) + '</span>' +
                    (safeFolderHref !== '#' ? '<a href="' + esc(safeFolderHref) + '" target="_blank" rel="noopener noreferrer" class="mt-2 inline-flex items-center gap-1 rounded-lg bg-[#FBBF24] px-2.5 py-1 text-[11px] font-bold text-[#2A0F35] shadow-xs transition hover:bg-[#F59E0B]"><span>เปิดโฟลเดอร์ใน Drive ↗</span></a>' : '') +
                  '</div>'
                : '<div class="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#5B2072] via-[#742B90] to-[#431853] p-4 text-center text-white">' +
                    '<span class="mb-1.5 flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-[#FDE68A]">' + svgIcon('folder-open', 'h-5 w-5') + '</span>' +
                    '<p class="line-clamp-2 text-xs sm:text-sm font-bold text-white" title="' + esc(displayFolderName) + '">📁 ' + esc(displayFolderName) + '</p>' +
                    '<p class="mt-1 text-[11px] text-[#F3E8FF]/85">' + esc(emptyLabel) + '</p>' +
                    (safeFolderHref !== '#' ? '<a href="' + esc(safeFolderHref) + '" target="_blank" rel="noopener noreferrer" class="mt-2.5 inline-flex items-center gap-1 rounded-lg bg-[#FBBF24] px-3 py-1 text-[11px] font-bold text-[#2A0F35] shadow-xs transition hover:bg-[#F59E0B]"><span>เปิดโฟลเดอร์ใน Drive ↗</span></a>' : '') +
                  '</div>') +
            '</div>' +
            '<figcaption class="p-3 bg-[#FAF6FB] border-t border-[#E7D8EF] grid grid-cols-2 gap-2">' +
              '<button type="button" data-ddi-shuffle="' + cardKey + '" ' + (!hasPhotos || photos.length <= 1 ? 'disabled' : '') + ' class="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all ' + (hasPhotos && photos.length > 1 ? 'bg-white hover:bg-[#F4ECF7] text-[#431853] border-[#B98CCA] cursor-pointer shadow-2xs' : 'bg-[#F4ECF7]/60 text-[#6B4A7A]/50 border-[#E7D8EF] cursor-not-allowed') + '"><span>🔀 สุ่มหน้าปก</span></button>' +
              (hasPhotos
                ? '<button type="button" data-ddi-gallery="' + cardKey + '" class="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all bg-[#814297] hover:bg-[#742B90] text-white cursor-pointer shadow-2xs"><span>🖼️ ดูรูปทั้งหมด (' + photoCount + ')</span></button>'
                : (safeFolderHref !== '#'
                    ? '<a href="' + esc(safeFolderHref) + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all bg-[#814297] hover:bg-[#742B90] text-white shadow-2xs"><span>📁 เปิดโฟลเดอร์ ↗</span></a>'
                    : '<button type="button" disabled class="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all bg-[#E7D8EF] text-[#6B4A7A]/60 cursor-not-allowed"><span>🖼️ ดูรูปทั้งหมด (0)</span></button>')) +
            '</figcaption>' +
          '</figure>' +
        '</article>';
      }

      function renderPhotoCards(list, keyword) {
        if (!photoGrid) return;
        var kw = keyword || '';
        if (list.length === 0) {
          var emptyMsg = allPhotoFolders.length === 0
            ? (syncErrorNotice || 'ยังไม่มีโฟลเดอร์ภาพหลักฐานที่ซิงค์')
            : 'ไม่พบโฟลเดอร์รูปภาพที่ค้นหา';
          photoGrid.innerHTML = '<div class="col-span-full py-10 text-center text-sm font-medium text-[#6B4A7A] bg-[#FAF6FB] rounded-2xl border border-[#D5B9E1]">' + esc(emptyMsg) + '</div>';
          return;
        }
        photoGrid.innerHTML = list.map(function (folder) {
          var idx = folder.originalIdx;
          var subfolders = Array.isArray(folder.subfolders) ? folder.subfolders : [];
          var displayFolderName = (folder.folderName && folder.folderName !== '-') ? folder.folderName : (folder.categoryName || 'โฟลเดอร์หลักฐาน');
          var safeFolderHref = safeUrl(folder.folderUrl) || '#';

          if (subfolders.length > 0) {
            var catMatched = !kw || folder.categoryName.toLowerCase().indexOf(kw) >= 0 || folder.folderName.toLowerCase().indexOf(kw) >= 0;
            var visibleSubfolders = subfolders.map(function (sub, sIdx) {
              return Object.assign({}, sub, { subIdx: sIdx });
            }).filter(function (sub) {
              return catMatched || String(sub.name || '').toLowerCase().indexOf(kw) >= 0;
            });
            return '<div class="col-span-full overflow-hidden rounded-2xl border-[1.5px] border-[#B98CCA] bg-white shadow-[0_4px_20px_-2px_rgba(116,43,144,0.08)]">' +
              '<div class="bg-gradient-to-r from-[#742B90] via-[#8D4AA2] to-[#A56AB7] px-4 py-3 text-white flex flex-wrap items-center justify-between gap-2">' +
                '<div class="min-w-0">' +
                  '<h2 class="font-display font-bold text-white text-sm sm:text-base line-clamp-1">' + esc(folder.categoryName) + '</h2>' +
                  '<p class="text-xs text-[#F3E8FF] truncate mt-0.5">📁 โฟลเดอร์หลัก: ' + esc(displayFolderName) + ' • พบ ' + subfolders.length + ' อัลบั้มย่อย • 📷 ' + folder.photoCount + ' รูป</p>' +
                '</div>' +
                '<div class="flex flex-wrap items-center gap-2 shrink-0">' +
                  (folder.photos && folder.photos.length > 0 ? '<button type="button" data-ddi-gallery="' + idx + '" class="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/25 cursor-pointer"><span>🖼️ ดูรวมทั้งหมวด (' + folder.photoCount + ')</span></button>' : '') +
                  (safeFolderHref !== '#' ? '<a href="' + esc(safeFolderHref) + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 rounded-xl bg-[#FBBF24] px-3 py-1.5 text-xs font-bold text-[#2A0F35] shadow-xs transition hover:bg-[#F59E0B]"><span>เปิดโฟลเดอร์ใน Drive ↗</span></a>' : '') +
                '</div>' +
              '</div>' +
              '<div class="p-4 bg-[#FAF6FB]/60 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">' +
                visibleSubfolders.map(function (sub) {
                  return renderSinglePhotoCard(idx + ':' + sub.subIdx, sub.name, folder.categoryName, {
                    folderName: sub.name,
                    folderUrl: sub.url || folder.folderUrl,
                    photos: sub.photos || [],
                    photoCount: sub.photoCount !== undefined ? sub.photoCount : (sub.photos ? sub.photos.length : 0),
                    status: 'ปกติ'
                  }, true);
                }).join('') +
              '</div>' +
            '</div>';
          }
          return renderSinglePhotoCard(String(idx), folder.categoryName, displayFolderName, folder, false);
        }).join('');

        Object.keys(cardCoverStates).forEach(function (k) { delete cardCoverStates[k]; });
        photoGrid.querySelectorAll('[data-ddi-card-img]').forEach(function (imgEl) {
          var cardKey = String(imgEl.getAttribute('data-ddi-card-img') || '');
          var target = resolvePhotoTarget(cardKey);
          var initPhotoIdx = currentRandomIndices[cardKey] || 0;
          var initCoverPick = target ? pickFolderCoverPhoto(target, initPhotoIdx) : null;
          cardCoverStates[cardKey] = {
            target: target,
            currentPhotoIdx: initPhotoIdx,
            candidateUrls: initCoverPick ? initCoverPick.candidateUrls : [],
            urlStep: 0,
            triedPhotoCount: 1
          };

          imgEl.addEventListener('error', function () {
            var st = cardCoverStates[cardKey];
            if (!st) return;
            st.urlStep += 1;
            if (st.urlStep < st.candidateUrls.length) {
              imgEl.src = safeUrl(st.candidateUrls[st.urlStep]) || '#';
              return;
            }
            if (st.target && st.target.photos && st.triedPhotoCount < st.target.photos.length) {
              st.triedPhotoCount += 1;
              st.currentPhotoIdx = (st.currentPhotoIdx + 1) % st.target.photos.length;
              currentRandomIndices[cardKey] = st.currentPhotoIdx;
              var nextPick = pickFolderCoverPhoto(st.target, st.currentPhotoIdx);
              st.candidateUrls = nextPick ? nextPick.candidateUrls : [];
              st.urlStep = 0;
              if (nextPick && st.candidateUrls.length > 0) {
                var lbBtn = imgEl.closest ? imgEl.closest('[data-ddi-open-lb]') : null;
                if (lbBtn) {
                  lbBtn.setAttribute('data-ddi-open-lb', cardKey + '|' + st.currentPhotoIdx);
                  lbBtn.setAttribute('aria-label', 'ขยายภาพ ' + nextPick.coverPhoto.name);
                }
                imgEl.alt = nextPick.coverPhoto.name;
                var capEl = host.querySelector('[data-ddi-card-caption="' + cardKey + '"]');
                if (capEl) {
                  capEl.innerHTML = '<span class="block text-[10px] font-bold text-[#FDE68A] truncate">📁 ' + esc(st.target.folderName) + '</span><span class="block text-xs truncate">' + esc(nextPick.coverPhoto.name) + '</span>';
                }
                var fbNameEl = host.querySelector('[data-ddi-card-fb-name="' + cardKey + '"]');
                if (fbNameEl) fbNameEl.textContent = nextPick.coverPhoto.name;
                imgEl.src = safeUrl(st.candidateUrls[0]) || '#';
                return;
              }
            }
            imgEl.style.opacity = '1';
            var ownerBtn = imgEl.closest ? imgEl.closest('button') : null;
            if (ownerBtn) ownerBtn.style.display = 'none';
            var fb = host.querySelector('[data-ddi-card-fallback="' + cardKey + '"]');
            if (fb) { fb.classList.remove('hidden'); fb.classList.add('flex'); }
          });
        });
      }

      function filterPhotoFolders() {
        var keyword = String((photoSearchInput && photoSearchInput.value) || '').toLowerCase().trim();
        var catFilter = (photoCatSelect && photoCatSelect.value) || 'ALL';
        var filtered = allPhotoFolders.map(function (folder, originalIdx) {
          return Object.assign({}, folder, { originalIdx: originalIdx });
        }).filter(function (f) {
          if (catFilter !== 'ALL' && String(f.originalIdx) !== catFilter) return false;
          if (!keyword) return true;
          var matchMain = f.categoryName.toLowerCase().indexOf(keyword) >= 0 || f.folderName.toLowerCase().indexOf(keyword) >= 0;
          var matchSub = Array.isArray(f.subfolders) && f.subfolders.some(function (sub) {
            return String(sub.name || '').toLowerCase().indexOf(keyword) >= 0;
          });
          return matchMain || matchSub;
        });
        var totalSubalbums = filtered.reduce(function (sum, f) {
          return sum + (Array.isArray(f.subfolders) ? f.subfolders.length : 0);
        }, 0);
        if (photoCountBadge) {
          photoCountBadge.textContent = totalSubalbums > 0
            ? (filtered.length + ' หมวดหมู่ • ' + totalSubalbums + ' อัลบั้ม')
            : (filtered.length + ' โฟลเดอร์');
        }
        renderPhotoCards(filtered, keyword);
      }

      function shuffleFolderPhoto(keyStr) {
        var target = resolvePhotoTarget(keyStr);
        if (!target || !target.photos || target.photos.length <= 1) return;
        var currentIdx = currentRandomIndices[target.key] || 0;
        var nextIdx = currentIdx;
        while (nextIdx === currentIdx) {
          nextIdx = Math.floor(Math.random() * target.photos.length);
        }
        currentRandomIndices[target.key] = nextIdx;
        var coverPick = pickFolderCoverPhoto(target, nextIdx);
        var newPhoto = coverPick ? coverPick.coverPhoto : target.photos[nextIdx];
        var nextCandidates = coverPick ? coverPick.candidateUrls : [];
        cardCoverStates[target.key] = {
          target: target,
          currentPhotoIdx: nextIdx,
          candidateUrls: nextCandidates,
          urlStep: 0,
          triedPhotoCount: 1
        };
        var imgEl = host.querySelector('[data-ddi-card-img="' + target.key + '"]');
        var capEl = host.querySelector('[data-ddi-card-caption="' + target.key + '"]');
        var fbNameEl = host.querySelector('[data-ddi-card-fb-name="' + target.key + '"]');
        if (imgEl && newPhoto) {
          var ownerBtn = imgEl.closest ? imgEl.closest('button') : null;
          if (ownerBtn) {
            ownerBtn.style.display = '';
            ownerBtn.setAttribute('data-ddi-open-lb', target.key + '|' + nextIdx);
            ownerBtn.setAttribute('aria-label', 'ขยายภาพ ' + newPhoto.name);
          }
          var fb = host.querySelector('[data-ddi-card-fallback="' + target.key + '"]');
          if (fb) { fb.classList.add('hidden'); fb.classList.remove('flex'); }
          imgEl.style.opacity = '0.4';
          imgEl.onload = function () { imgEl.style.opacity = '1'; };
          imgEl.src = safeUrl(nextCandidates[0] || newPhoto.thumbUrl) || '#';
          imgEl.alt = newPhoto.name;
        }
        if (capEl && newPhoto) {
          capEl.innerHTML = '<span class="block text-[10px] font-bold text-[#FDE68A] truncate">📁 ' + esc(target.folderName) + '</span><span class="block text-xs truncate">' + esc(newPhoto.name) + '</span>';
        }
        if (fbNameEl && newPhoto) fbNameEl.textContent = newPhoto.name;
      }

      function randomizeAllPart2Covers() {
        allPhotoFolders.forEach(function (folder, idx) {
          var catKey = String(idx);
          if (folder.photos && folder.photos.length > 1) {
            var curr = currentRandomIndices[catKey] || 0;
            var next = curr;
            while (next === curr) { next = Math.floor(Math.random() * folder.photos.length); }
            currentRandomIndices[catKey] = next;
          }
          (folder.subfolders || []).forEach(function (sub, sIdx) {
            var subKey = idx + ':' + sIdx;
            if (sub.photos && sub.photos.length > 1) {
              var sc = currentRandomIndices[subKey] || 0;
              var sn = sc;
              while (sn === sc) { sn = Math.floor(Math.random() * sub.photos.length); }
              currentRandomIndices[subKey] = sn;
            }
          });
        });
        filterPhotoFolders();
      }

      function updateLightboxView() {
        if (!lightboxPhotos.length) return;
        var photo = lightboxPhotos[lightboxCurrentIndex];
        if (!photo) return;
        if (lbImg) {
          var rawLb = [photo.fullUrl, photo.thumbUrl, photo.fallbackUrl];
          var lbCandidates = [];
          var lbSeen = {};
          for (var li = 0; li < rawLb.length; li += 1) {
            var lu = safeUrl(rawLb[li] || '');
            if (lu && lu !== '#' && !lbSeen[lu]) {
              lbSeen[lu] = true;
              lbCandidates.push(lu);
            }
          }
          var lbStep = 0;
          lbImg.style.opacity = '0.5';
          lbImg.onload = function () { lbImg.style.opacity = '1'; };
          lbImg.onerror = function () {
            lbStep += 1;
            if (lbStep < lbCandidates.length) {
              lbImg.src = lbCandidates[lbStep];
              return;
            }
            lbImg.style.opacity = '1';
          };
          lbImg.src = lbCandidates[0] || '#';
        }
        if (lbTitle) lbTitle.textContent = photo.name;
        if (lbCounter) lbCounter.textContent = 'ภาพที่ ' + (lightboxCurrentIndex + 1) + ' จาก ' + lightboxPhotos.length;
        if (lbDriveLink) lbDriveLink.href = safeUrl(photo.driveUrl || photo.fullUrl) || '#';
        if (lbPrevBtn) lbPrevBtn.style.display = lightboxPhotos.length > 1 ? 'block' : 'none';
        if (lbNextBtn) lbNextBtn.style.display = lightboxPhotos.length > 1 ? 'block' : 'none';
      }

      function openLightboxFromFolder(keyStr, photoIdx) {
        var target = resolvePhotoTarget(keyStr);
        if (!target || !target.photos || target.photos.length === 0) return;
        lightboxPhotos = target.photos;
        var numIdx = Number(photoIdx);
        var parsedIdx = (!isNaN(numIdx) && isFinite(numIdx)) ? numIdx : 0;
        lightboxCurrentIndex = Math.max(0, Math.min(parsedIdx, target.photos.length - 1));
        updateLightboxView();
        if (lightboxModal) { lightboxModal.classList.remove('hidden'); lightboxModal.classList.add('flex'); }
      }

      function navigateLightbox(step) {
        if (lightboxPhotos.length <= 1) return;
        lightboxCurrentIndex = (lightboxCurrentIndex + step + lightboxPhotos.length) % lightboxPhotos.length;
        updateLightboxView();
      }

      function closeLightbox() {
        if (lightboxModal) { lightboxModal.classList.add('hidden'); lightboxModal.classList.remove('flex'); }
        if (lbImg) lbImg.src = '';
      }

      function openFolderGalleryModal(keyStr) {
        var target = resolvePhotoTarget(keyStr);
        if (!target || !target.photos || target.photos.length === 0) return;
        if (modalTitle) modalTitle.textContent = target.folderName || target.categoryName;
        if (modalSubtitle) modalSubtitle.textContent = target.categoryName + ' • โฟลเดอร์: ' + target.folderName + ' • จำนวนทั้งหมด ' + target.photoCount + ' รูป (คลิกที่ภาพเพื่อขยายเต็มจอ)';
        if (modalDriveLink) modalDriveLink.href = safeUrl(target.folderUrl) || '#';
        if (modalPhotosGrid) {
          modalPhotosGrid.innerHTML = target.photos.map(function (photo, pIdx) {
            return '<button type="button" data-ddi-open-lb="' + target.key + '|' + pIdx + '" aria-label="ขยายภาพ ' + esc(photo.name) + '" class="group relative aspect-square bg-white rounded-xl overflow-hidden border border-[#D5B9E1] shadow-2xs cursor-zoom-in text-left">' +
              '<img src="' + esc(photo.thumbUrl) + '" alt="' + esc(photo.name) + '" referrerpolicy="no-referrer" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />' +
              '<span class="block absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 text-white text-[11px] truncate opacity-90 group-hover:opacity-100">' + esc(photo.name) + '</span>' +
            '</button>';
          }).join('');
        }
        if (galleryModal) { galleryModal.classList.remove('hidden'); galleryModal.classList.add('flex'); }
      }

      function closeFolderModal() {
        if (galleryModal) { galleryModal.classList.add('hidden'); galleryModal.classList.remove('flex'); }
      }

      if (docSearchInput) docSearchInput.addEventListener('input', filterDocumentsTable);
      if (docCatSelect) docCatSelect.addEventListener('change', filterDocumentsTable);
      if (photoSearchInput) photoSearchInput.addEventListener('input', filterPhotoFolders);
      if (photoCatSelect) photoCatSelect.addEventListener('change', filterPhotoFolders);
      if (photoRandomizeAllBtn) photoRandomizeAllBtn.addEventListener('click', randomizeAllPart2Covers);

      if (photoGrid) {
        photoGrid.addEventListener('click', function (e) {
          var shuffleBtn = e.target && e.target.closest ? e.target.closest('[data-ddi-shuffle]') : null;
          if (shuffleBtn) {
            shuffleFolderPhoto(shuffleBtn.getAttribute('data-ddi-shuffle'));
            return;
          }
          var galleryBtn = e.target && e.target.closest ? e.target.closest('[data-ddi-gallery]') : null;
          if (galleryBtn) {
            openFolderGalleryModal(galleryBtn.getAttribute('data-ddi-gallery'));
            return;
          }
          var lbTarget = e.target && e.target.closest ? e.target.closest('[data-ddi-open-lb]') : null;
          if (lbTarget) {
            var parts = String(lbTarget.getAttribute('data-ddi-open-lb')).split('|');
            openLightboxFromFolder(parts[0], Number(parts[1]));
          }
        });
      }

      if (modalPhotosGrid) {
        modalPhotosGrid.addEventListener('click', function (e) {
          var lbTarget = e.target && e.target.closest ? e.target.closest('[data-ddi-open-lb]') : null;
          if (!lbTarget) return;
          var parts = String(lbTarget.getAttribute('data-ddi-open-lb')).split('|');
          openLightboxFromFolder(parts[0], Number(parts[1]));
        });
      }

      if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeFolderModal);
      if (galleryModal) {
        galleryModal.addEventListener('click', function (e) {
          if (e.target === galleryModal) closeFolderModal();
        });
      }
      if (lbCloseBtn) lbCloseBtn.addEventListener('click', closeLightbox);
      if (lbPrevBtn) lbPrevBtn.addEventListener('click', function () { navigateLightbox(-1); });
      if (lbNextBtn) lbNextBtn.addEventListener('click', function () { navigateLightbox(1); });
      if (lightboxModal) {
        lightboxModal.addEventListener('click', function (e) {
          if (e.target === lightboxModal) closeLightbox();
        });
      }

      function onV2RegistryUpdated(e) {
        if (!host.isConnected) {
          window.removeEventListener('km-drive-registry-updated', onV2RegistryUpdated);
          return;
        }
        if (e && e.detail) {
          applySyncedData(
            e.detail.docCategories || [],
            e.detail.photoFolders || [],
            'อัปเดตข้อมูลจริงล่าสุด: ' + (e.detail.lastSync || '-')
          );
        }
      }
      window.addEventListener('km-drive-registry-updated', onV2RegistryUpdated);

      function onV2KeyDown(e) {
        if (!host.isConnected) {
          document.removeEventListener('keydown', onV2KeyDown);
          window.removeEventListener('km-drive-registry-updated', onV2RegistryUpdated);
          if (autoSyncTimer !== null) { window.clearInterval(autoSyncTimer); autoSyncTimer = null; }
          return;
        }
        if (lightboxModal && !lightboxModal.classList.contains('hidden')) {
          if (e.key === 'Escape') closeLightbox();
          if (e.key === 'ArrowLeft') navigateLightbox(-1);
          if (e.key === 'ArrowRight') navigateLightbox(1);
        } else if (galleryModal && !galleryModal.classList.contains('hidden')) {
          if (e.key === 'Escape') closeFolderModal();
        }
      }
      document.addEventListener('keydown', onV2KeyDown);

      function applySyncedData(docCategories, photoFolders, syncLabel) {
        if (!host.isConnected) return;
        allDocCategories = docCategories;
        allPhotoFolders = photoFolders;
        allPhotoFolders.forEach(function (folder, idx) {
          var catKey = String(idx);
          if (folder.photos && folder.photos.length > 0) {
            if (currentRandomIndices[catKey] === undefined || currentRandomIndices[catKey] >= folder.photos.length) {
              currentRandomIndices[catKey] = Math.floor(Math.random() * folder.photos.length);
            }
          }
          (folder.subfolders || []).forEach(function (sub, sIdx) {
            var subKey = idx + ':' + sIdx;
            if (sub.photos && sub.photos.length > 0) {
              if (currentRandomIndices[subKey] === undefined || currentRandomIndices[subKey] >= sub.photos.length) {
                currentRandomIndices[subKey] = Math.floor(Math.random() * sub.photos.length);
              }
            }
          });
        });
        if (lastSyncEl) lastSyncEl.textContent = syncLabel;
        populateCategoryDropdown();

        if (pendingFolderParam && (allDocCategories.length > 0 || allPhotoFolders.length > 0)) {
          var pfIdx = /^\\d+$/.test(pendingFolderParam) ? Number(pendingFolderParam) : -1;
          var pfCfg = (pfIdx >= 0 && folders[pfIdx]) ? folders[pfIdx] : null;
          var targetDocId = (pfCfg && pfCfg.docFolderId) || (/^[a-zA-Z0-9_-]{10,120}$/.test(pendingFolderParam) ? pendingFolderParam : '');
          var targetImgId = (pfCfg && pfCfg.imgFolderId) || (/^[a-zA-Z0-9_-]{10,120}$/.test(pendingFolderParam) ? pendingFolderParam : '');

          if (docCatSelect && allDocCategories.length > 0) {
            var matchedDocIdx = targetDocId
              ? allDocCategories.findIndex(function (c) { return c.folderUrl && c.folderUrl.indexOf(targetDocId) >= 0; })
              : -1;
            if (matchedDocIdx < 0 && pfIdx >= 0 && allDocCategories[pfIdx]) {
              matchedDocIdx = pfIdx;
            }
            if (matchedDocIdx >= 0) {
              docCatSelect.value = String(matchedDocIdx);
            }
          }

          if (photoCatSelect && allPhotoFolders.length > 0) {
            var matchedPhotoIdx = targetImgId
              ? allPhotoFolders.findIndex(function (p) { return p.folderUrl && p.folderUrl.indexOf(targetImgId) >= 0; })
              : -1;
            if (matchedPhotoIdx < 0 && pfIdx >= 0 && allPhotoFolders[pfIdx]) {
              matchedPhotoIdx = pfIdx;
            }
            if (matchedPhotoIdx >= 0) {
              photoCatSelect.value = String(matchedPhotoIdx);
            }
          }

          pendingFolderParam = '';
        }

        prepareFlattenedDocs();
        filterDocumentsTable();
        filterPhotoFolders();
      }

      function finishSyncUi() {
        isSyncing = false;
        syncIconEls.forEach(function (el) { el.classList.remove('animate-spin'); });
        manualSyncBtns.forEach(function (btn) {
          btn.disabled = false;
          btn.classList.remove('opacity-75');
        });
      }

      function syncAllData() {
        if (isSyncing || !host.isConnected) return;
        isSyncing = true;
        syncErrorNotice = '';
        syncIconEls.forEach(function (el) { el.classList.add('animate-spin'); });
        manualSyncBtns.forEach(function (btn) {
          btn.disabled = true;
          btn.classList.add('opacity-75');
        });

        syncDriveRegistryData(true, function (synced) {
          if (!host.isConnected) {
            finishSyncUi();
            return;
          }
          applySyncedData(
            synced.docCategories,
            synced.photoFolders,
            'อัปเดตข้อมูลจริงล่าสุด: ' + (synced.lastSync || '-')
          );
          finishSyncUi();
        }, function (err) {
          var msg = (err && err.message) ? err.message : 'ไม่สามารถดึงข้อมูลได้';
          syncErrorNotice = 'ไม่สามารถดึงข้อมูลได้: ' + msg;
          if (allDocCategories.length === 0 && allPhotoFolders.length === 0) {
            applySyncedData([], [], 'เกิดข้อผิดพลาดในการซิงค์ข้อมูล');
          } else if (lastSyncEl) {
            lastSyncEl.textContent = 'ไม่สามารถซิงค์ล่าสุดได้ (แสดงข้อมูลจากแคช)';
          }
          finishSyncUi();
        });
      }

      function startAutoSync() {
        if (autoSyncTimer !== null) { window.clearInterval(autoSyncTimer); autoSyncTimer = null; }
        autoSyncTimer = window.setInterval(function () {
          if (!host.isConnected) {
            if (autoSyncTimer !== null) { window.clearInterval(autoSyncTimer); autoSyncTimer = null; }
            return;
          }
          if (autoSyncToggle && autoSyncToggle.checked && !isSyncing) {
            syncAllData();
          }
        }, 60000);
      }

      if (autoSyncToggle) {
        autoSyncToggle.addEventListener('change', function () {
          if (autoSyncToggle.checked) startAutoSync();
          else if (autoSyncTimer !== null) { window.clearInterval(autoSyncTimer); autoSyncTimer = null; }
        });
      }
      manualSyncBtns.forEach(function (btn) {
        btn.addEventListener('click', syncAllData);
      });

      if (initialDriveQuery) {
        if (docSearchInput) docSearchInput.value = initialDriveQuery;
        if (photoSearchInput) photoSearchInput.value = initialDriveQuery;
      }

      switchTab(activeTab);
      var cachedRegistry = loadCachedDriveRegistry();
      if (cachedRegistry) {
        applySyncedData(
          cachedRegistry.docCategories,
          cachedRegistry.photoFolders,
          'ข้อมูลจากแคชล่าสุด: ' + (cachedRegistry.lastSync || '-')
        );
      }
      syncAllData();
      startAutoSync();
    }

    function mountDriveDocsImagesSection(sectionHost, topicOrId) {
      var topicId = typeof topicOrId === 'string' ? topicOrId : ((topicOrId && (topicOrId.topicId || topicOrId.id)) || '');
      var menuTitle = typeof topicOrId === 'object' ? ((topicOrId && topicOrId.menuTitle) || '') : '';
      var map = (DRIVE_FOLDERS_CFG && DRIVE_FOLDERS_CFG.topicToFolderIndex) || {};
      var defIdx = typeof map[topicId] === 'number' ? map[topicId] : -1;
      var initIdx = typeof topicFolderIdxMap[topicId] === 'number' ? topicFolderIdxMap[topicId] : defIdx;
      mountDriveDocsImagesWidget(sectionHost, initIdx, function (nextIdx) {
        topicFolderIdxMap[topicId] = nextIdx;
      }, { embedded: true, topicId: topicId, menuTitle: menuTitle, selectId: 'ddi-folder-select-' + topicId });
    }

    function renderTopicDetailView(host, topic) {
      var topicIcon = getTopicIcon(topic.id, topic.menuTitle);
      var topicEmoji = getTopicEmoji(topic.id, topic.menuTitle);
      var specialHtml = renderRealTopicSpecialView(topic);

      var specById = {};
      if (typeof DASHBOARD_MODULE_SPECS !== 'undefined' && Array.isArray(DASHBOARD_MODULE_SPECS)) {
        DASHBOARD_MODULE_SPECS.forEach(function (sp) {
          specById[sp.topicId] = sp;
        });
      }
      var activeSpec = specById[topic.id];

      var evRows = topic.evidenceRows || [];
      var atts = topic.attachments || [];
      var sectionJumps = specialHtml
        ? [
            { id: 'topic-sec-main', label: 'เนื้อหาหลัก' },
            { id: 'topic-drive-docs-images-section', label: 'คลัง Drive & ภาพ' },
            { id: 'topic-sec-reflection', label: 'บันทึกสะท้อนผล' }
          ]
        : [
            { id: 'topic-sec-main', label: 'คำอธิบายและวัตถุประสงค์' },
            { id: 'topic-sec-evidence', label: 'ตารางหลักฐาน (' + evRows.length + ')' },
            { id: 'topic-sec-attachments', label: 'ภาพกิจกรรม (' + atts.length + ')' },
            { id: 'topic-drive-docs-images-section', label: 'คลัง Drive & ภาพ' },
            { id: 'topic-sec-outcomes', label: 'ผลลัพธ์นักเรียน' },
            { id: 'topic-sec-reflection', label: 'บันทึกสะท้อนผล' }
          ];

      var sectionJumpHtml = sectionJumps.map(function (sec, idx) {
        return (idx > 0 ? '<span aria-hidden="true" class="text-[#D5B9E1]">·</span>' : '') +
          '<button type="button" data-topic-jump="' + sec.id + '" class="inline-flex shrink-0 items-center text-[11px] font-medium text-[#431853] whitespace-nowrap transition cursor-pointer hover:text-[#742B90] hover:underline underline-offset-4">' +
            esc(sec.label) +
          '</button>';
      }).join('');

      var evidenceBodyHtml = evRows.length === 0
        ? '<div class="p-8 text-center text-sm text-[#6B4A7A]">ยังไม่มีรายการหลักฐานในหมวดนี้ คลิก “แก้ไขข้อมูล” เพื่อเพิ่มรายการหลักฐาน</div>'
        : '<div class="km-table-wrap border-0 rounded-none"><table class="km-table"><caption class="sr-only">รายการหลักฐานและเอกสารหมวด ' + esc(topic.menuTitle) + '</caption><thead><tr><th scope="col" class="w-14 text-center">ลำดับ</th><th scope="col">รายการหลักฐาน / เอกสาร</th><th scope="col">ประเภท</th><th scope="col">วันที่บันทึก</th><th scope="col">สถานะ</th><th scope="col" class="text-right">เชื่อมโยงเอกสาร</th></tr></thead><tbody>' +
          evRows.map(function (ev, index) {
            var href = safeUrl(ev.linkUrl);
            return '<tr>' +
              '<td class="text-center font-mono text-xs text-[#6B4A7A] tabular-nums">' + (index + 1) + '</td>' +
              '<td><div class="font-semibold text-black">' + esc(ev.title) + '</div>' + (ev.note ? '<div class="mt-0.5 text-xs text-zinc-500">' + esc(ev.note) + '</div>' : '') + '</td>' +
              '<td class="text-xs font-medium text-[#431853]">' + esc(ev.fileType) + '</td>' +
              '<td class="font-mono text-xs text-zinc-600 tabular-nums">' + esc(ev.recordedDate) + '</td>' +
              '<td class="text-xs font-semibold text-[#431853]">' + esc(ev.status) + '</td>' +
              '<td class="text-right">' + (href ? '<a href="' + esc(href) + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-xs font-semibold text-[#742B90] hover:underline"><span>เปิดไฟล์</span>' + svgIcon('external-link', 'h-3.5 w-3.5') + '</a>' : '<span class="text-xs text-zinc-400">—</span>') + '</td>' +
            '</tr>';
          }).join('') +
        '</tbody></table></div>';

      var attachmentsHtml = atts.length === 0
        ? '<div class="rounded-lg border border-dashed border-[#B98CCA]/70 bg-[#FAF6FB] p-6 text-center text-xs text-[#6B4A7A]">ยังไม่มีภาพหลักฐาน ไฟล์ PDF หรือลิงก์ Canva ในหมวดนี้</div>'
        : '<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">' + atts.map(function (att) {
            var imgUrl = safeUrl(att.url);
            var embedUrl = safeUrl(att.embedUrl || att.url);
            var prev = att.kind === 'image'
              ? '<div class="relative aspect-[4/3] bg-zinc-100"><img src="' + esc(imgUrl) + '" alt="' + esc(att.name) + '" referrerpolicy="no-referrer" class="h-full w-full object-cover" /><button type="button" data-lightbox-id="' + esc(att.id) + '" aria-label="ขยายภาพ ' + esc(att.name) + '" class="absolute bottom-2 right-2 rounded-lg bg-black/70 p-1.5 text-white hover:bg-black">' + svgIcon('maximize-2', 'h-3.5 w-3.5') + '</button></div>'
              : att.kind === 'canva'
                ? '<div class="relative aspect-[4/3] bg-gradient-to-br from-[#00C4CC]/10 to-[#742B90]/10"><iframe src="' + esc(embedUrl) + '" title="' + esc(att.name) + '" loading="lazy" allowfullscreen class="h-full w-full border-0"></iframe><div class="absolute bottom-2 right-2 flex items-center gap-1.5"><a href="' + esc(imgUrl) + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#742B90] shadow-sm hover:bg-white"><span>เปิดใน Canva</span>' + svgIcon('external-link', 'h-3 w-3') + '</a><button type="button" data-lightbox-id="' + esc(att.id) + '" aria-label="ขยายดู ' + esc(att.name) + '" class="rounded-lg bg-black/75 p-1.5 text-white hover:bg-black">' + svgIcon('maximize-2', 'h-3.5 w-3.5') + '</button></div></div>'
                : '<div class="flex aspect-[4/3] flex-col items-center justify-center bg-[#F4ECF7]/75 p-4 text-center">' + svgIcon('file-text', 'h-10 w-10 text-[#742B90]') + '<span class="mt-2 text-xs font-semibold text-[#431853]">' + esc(att.name) + '</span><a href="' + esc(imgUrl) + '" target="_blank" rel="noopener noreferrer" class="mt-2 text-xs font-semibold text-[#742B90] hover:underline">เปิดไฟล์ PDF</a></div>';
            return '<article class="overflow-hidden rounded-lg border border-[#D5B9E1] bg-white"><figure class="m-0">' + prev +
              '<figcaption class="flex items-start justify-between gap-2 p-3">' +
                '<div class="min-w-0"><div class="truncate text-xs font-bold text-[#2A0F35]">' + esc(att.name) + '</div><div class="mt-0.5 line-clamp-2 text-[11px] text-zinc-600">' + esc(att.caption || att.uploadedAt) + '</div></div>' +
                (isEmbedMode ? '' : ('<button type="button" data-del-att="' + esc(att.id) + '" aria-label="ลบภาพ ' + esc(att.name) + '" class="rounded p-1 text-zinc-400 hover:bg-red-50 hover:text-red-600 shrink-0">' + svgIcon('trash-2', 'h-3.5 w-3.5') + '</button>')) +
              '</figcaption>' +
            '</figure></article>';
          }).join('') + '</div>';

      var metrics = topic.studentMetrics || [];
      var metricsHtml = metrics.length > 0
        ? '<div class="grid gap-4 sm:grid-cols-3">' + metrics.map(function (m) {
            return '<div class="km-subcard bg-[#F4ECF7]/75 px-4 py-3"><div class="km-meta-label text-[#431853]">' + esc(m.label) + '</div><div class="mt-1 text-xl font-bold text-[#742B90] tabular-nums">' + esc(m.value) + '</div></div>';
          }).join('') + '</div>'
        : '';

      var bodyHtml = specialHtml
        ? '<div id="topic-sec-main" class="scroll-mt-20">' + specialHtml + '</div>' +
          '<div id="topic-drive-docs-images-section" class="space-y-5 scroll-mt-20"></div>' +
          '<section id="topic-sec-reflection" class="km-card scroll-mt-20">' +
            '<div class="km-card-head-soft">' +
              '<div class="flex min-w-0 items-center gap-2">' + svgIcon('sparkles', 'h-4 w-4 text-[#742B90]') + '<h2 class="km-h2">บันทึกสะท้อนผลและแนวทางต่อยอดของครู</h2></div>' +
              (isEmbedMode ? '' : '<button type="button" data-topic-edit="true" class="km-btn-secondary">แก้ไขบันทึก</button>') +
            '</div>' +
            '<div class="km-card-body grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">' +
              '<div class="km-subcard"><h3 class="km-h3 text-[#065f46]">จุดเด่นและผลลัพธ์เชิงประจักษ์</h3><p class="km-prose mt-2 text-xs whitespace-pre-line ' + (String(topic.reflection || '').trim() ? '' : 'text-zinc-400') + '">' + esc(String(topic.reflection || '').trim() || 'ยังไม่มีข้อมูลบันทึกจุดเด่นในส่วนนี้...') + '</p></div>' +
              '<div class="km-subcard"><h3 class="km-h3 text-[#92400e]">สิ่งที่ควรพัฒนาเพิ่มเติม</h3><p class="km-prose mt-2 text-xs whitespace-pre-line ' + (String(topic.improvementNotes || '').trim() ? '' : 'text-zinc-400') + '">' + esc(String(topic.improvementNotes || '').trim() || 'ยังไม่มีบันทึกประเด็นที่ควรพัฒนาเพิ่มเติม...') + '</p></div>' +
              '<div class="km-subcard"><h3 class="km-h3">แนวทางต่อยอดภาคเรียน 2/2569</h3><p class="km-prose mt-2 text-xs whitespace-pre-line ' + (String(topic.nextSteps || '').trim() ? '' : 'text-zinc-400') + '">' + esc(String(topic.nextSteps || '').trim() || 'ยังไม่มีบันทึกแนวทางพัฒนาต่อยอด...') + '</p></div>' +
            '</div>' +
          '</section>'
        : '<section id="topic-sec-main" class="km-card scroll-mt-20">' +
            '<div class="km-card-head">' +
              '<div class="flex min-w-0 items-center gap-2.5">' +
                '<span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 text-[#FDE68A] ring-1 ring-white/25">' + (topicEmoji ? '<span class="text-base leading-none" aria-hidden="true">' + topicEmoji + '</span>' : svgIcon(topicIcon, 'h-4 w-4')) + '</span>' +
                '<div class="min-w-0"><h2 class="km-h2-white">คำอธิบายและวัตถุประสงค์ · ' + esc(topic.menuTitle) + '</h2><div class="text-[11px] font-medium text-white/85">เกณฑ์ระบบ KM โรงเรียนนครสวรรค์ (' + esc(topic.indicatorCode) + ')</div></div>' +
              '</div>' +
              '<span class="rounded-md border border-white/30 bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-[#FDE68A] tabular-nums">' + (topic.objectives || []).length + ' วัตถุประสงค์</span>' +
            '</div>' +
            '<div class="km-card-body">' +
              '<p class="km-prose">' + esc(topic.description) + '</p>' +
              '<div class="km-subcard mt-5"><h3 class="km-h3 flex items-center gap-2">' + svgIcon('check', 'h-3.5 w-3.5 text-[#742B90]') + '<span>วัตถุประสงค์การดำเนินงาน (' + esc(topic.menuTitle) + ')</span></h3><ol class="km-prose mt-2.5 list-decimal space-y-2 pl-5">' + (topic.objectives || []).map(function (obj) { return '<li>' + esc(obj) + '</li>'; }).join('') + '</ol></div>' +
            '</div>' +
          '</section>' +

          '<section id="topic-sec-evidence" class="km-card scroll-mt-20">' +
            '<div class="km-card-head">' +
              '<div class="flex min-w-0 items-center gap-2.5"><span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 text-[#FDE68A] ring-1 ring-white/25">' + svgIcon('file-check-2', 'h-4 w-4') + '</span><div class="min-w-0"><h2 class="km-h2-white">รายการเอกสาร' + esc(topic.menuTitle) + '</h2><p class="text-[11px] font-medium text-white/85 tabular-nums">ทั้งหมด ' + evRows.length + ' รายการ · อัปเดตล่าสุด ' + esc(topic.updatedAt) + '</p></div></div>' +
              '<div class="flex items-center gap-2"><span class="rounded-md border border-white/30 bg-white/15 px-2 py-0.5 text-[11px] font-bold text-[#FDE68A] tabular-nums">' + evRows.length + '</span>' + (isEmbedMode ? '' : '<button type="button" data-topic-edit="true" class="km-btn-hero-ghost">+ เพิ่ม/แก้ไขหลักฐาน</button>') + '</div>' +
            '</div>' +
            '<div class="border-t border-[#D5B9E1] bg-white">' + evidenceBodyHtml + '</div>' +
          '</section>' +

          '<section id="topic-sec-attachments" class="km-card scroll-mt-20">' +
            '<div class="km-card-head">' +
              '<div class="flex min-w-0 items-center gap-2.5"><span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 text-[#FDE68A] ring-1 ring-white/25">' + svgIcon('camera', 'h-4 w-4') + '</span><div class="min-w-0"><h2 class="km-h2-white">ภาพกิจกรรมที่เกี่ยวข้องกับ' + esc(topic.menuTitle) + '</h2><p class="text-[11px] font-medium text-white/85">คลังภาพหลักฐาน ไฟล์ PDF และสื่อนำเสนอที่เกี่ยวข้องกับหัวข้อนี้</p></div></div>' +
              '<div class="flex items-center gap-2"><span class="rounded-md border border-white/30 bg-white/15 px-2 py-0.5 text-[11px] font-bold text-[#FDE68A] tabular-nums">' + atts.length + '</span>' + (isEmbedMode ? '' : '<button type="button" data-topic-edit="true" class="km-btn-hero-ghost">อัปโหลด / เชื่อมต่อ Canva</button>') + '</div>' +
            '</div>' +
            '<div class="km-card-body">' + attachmentsHtml + '</div>' +
          '</section>' +

          '<div id="topic-drive-docs-images-section" class="space-y-5 scroll-mt-20"></div>' +

          '<section id="topic-sec-outcomes" class="km-card scroll-mt-20">' +
            '<div class="km-card-head">' +
              '<div class="flex min-w-0 items-center gap-2.5"><span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 text-[#FDE68A] ring-1 ring-white/25">' + svgIcon('award', 'h-4 w-4') + '</span><div class="min-w-0"><h2 class="km-h2-white">ผลลัพธ์ที่เกิดกับนักเรียน</h2><div class="text-[11px] font-medium text-white/85">ตัวชี้วัดและผลสัมฤทธิ์ทางการเรียน</div></div></div>' +
              '<span class="rounded-md border border-white/30 bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-[#FDE68A] tabular-nums">' + metrics.length + ' ตัวชี้วัด</span>' +
            '</div>' +
            '<div class="km-card-body">' + metricsHtml + '<p class="km-prose ' + (metrics.length > 0 ? 'mt-4' : '') + '">' + esc(topic.studentOutcomes) + '</p></div>' +
          '</section>' +

          '<section id="topic-sec-reflection" class="km-card scroll-mt-20">' +
            '<div class="km-card-head">' +
              '<div class="flex min-w-0 items-center gap-2.5"><span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 text-[#FDE68A] ring-1 ring-white/25">' + svgIcon('sparkles', 'h-4 w-4') + '</span><div class="min-w-0"><h2 class="km-h2-white">บทเรียนและการพัฒนาต่อเนื่อง</h2><div class="text-[11px] font-medium text-white/85">การสะท้อนผลและแนวทางพัฒนาต่อยอด</div></div></div>' +
              (isEmbedMode ? '' : '<button type="button" data-topic-edit="true" class="km-btn-hero-ghost">แก้ไขข้อมูลส่วนนี้</button>') +
            '</div>' +
            '<div class="km-card-body grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">' +
              '<div class="km-subcard"><h3 class="km-h3 text-[#065f46]">จุดเด่นและความสำเร็จ</h3><p class="km-prose mt-2 whitespace-pre-line ' + (String(topic.reflection || '').trim() ? '' : 'text-zinc-400') + '">' + esc(String(topic.reflection || '').trim() || 'ระบุจุดเด่นและปัจจัยความสำเร็จของการดำเนินงานในหมวดนี้...') + '</p></div>' +
              '<div class="km-subcard"><h3 class="km-h3 text-[#92400e]">สิ่งที่ควรปรับปรุงพัฒนา</h3><p class="km-prose mt-2 whitespace-pre-line ' + (String(topic.improvementNotes || '').trim() ? '' : 'text-zinc-400') + '">' + esc(String(topic.improvementNotes || '').trim() || 'ระบุประเด็นปัญหา อุปสรรค หรือสิ่งที่ควรปรับปรุงพัฒนา...') + '</p></div>' +
              '<div class="km-subcard"><h3 class="km-h3">แนวทางพัฒนาต่อยอด</h3><p class="km-prose mt-2 whitespace-pre-line ' + (String(topic.nextSteps || '').trim() ? '' : 'text-zinc-400') + '">' + esc(String(topic.nextSteps || '').trim() || 'ระบุแนวทางพัฒนาต่อยอดหรือการขยายผลในภาคเรียนถัดไป...') + '</p></div>' +
            '</div>' +
          '</section>';

      var headerActionsHtml = isEmbedMode
        ? ''
        : ('<div class="flex flex-wrap items-center gap-2 shrink-0">' +
            '<button type="button" data-topic-edit="true" class="km-btn-primary">' +
              svgIcon('edit-3', 'h-3.5 w-3.5') +
              '<span>แก้ไขข้อมูล (edit)</span>' +
            '</button>' +
          '</div>');

      host.innerHTML = '<article class="km-page">' +
        '<header class="overflow-hidden rounded-2xl border border-[#D5B9E1] bg-white shadow-[0_2px_12px_-2px_rgba(116,43,144,0.06)]">' +
          '<div>' +
            '<div aria-hidden="true" class="h-1 w-full bg-gradient-to-r from-[#531D69] via-[#742B90] to-[#F59E0B]"></div>' +

            '<div class="flex flex-col justify-between gap-4 bg-white px-5 py-4 sm:px-6 sm:py-5 lg:flex-row lg:items-center">' +
              '<div class="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center">' +
                '<span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D5B9E1] bg-[#FAF6FB] text-[#742B90]">' +
                  (topicEmoji ? '<span class="text-xl leading-none" aria-hidden="true">' + topicEmoji + '</span>' : svgIcon(topicIcon, 'h-5 w-5')) +
                '</span>' +
                '<div class="min-w-0 flex-1">' +
                  '<div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-[#742B90]">' +
                    (activeSpec ? ('<span class="font-mono tabular-nums">หมวดที่ ' + activeSpec.order + '</span><span aria-hidden="true" class="text-[#D5B9E1]">·</span>') : '') +
                    '<span>' + esc(topic.domainTitle) + '</span>' +
                    '<span aria-hidden="true" class="text-[#D5B9E1]">·</span>' +
                    '<span class="tabular-nums">ปีการศึกษา ' + esc(topic.academicYear) + '</span>' +
                    '<span aria-hidden="true" class="text-[#D5B9E1]">·</span>' +
                    '<span class="' + (topic.status === 'ครบถ้วน' ? 'text-emerald-700' : 'text-amber-700') + '">' + esc(topic.status) + '</span>' +
                  '</div>' +
                  '<h1 class="mt-1 font-display text-xl font-bold tracking-tight text-[#2A0F35] sm:text-2xl">' + esc(topic.menuTitle) + '</h1>' +
                  (topic.indicatorCode ? ('<p class="mt-0.5 text-xs font-medium text-[#6B4A7A]">' + esc(topic.indicatorCode) + '</p>') : '') +
                '</div>' +
              '</div>' +
              headerActionsHtml +
            '</div>' +

            '<nav aria-label="สารบัญส่วนเนื้อหาในหน้านี้" class="flex flex-wrap items-center justify-between gap-2 border-t border-[#E7D8EF] bg-[#FAF6FB]/50 px-5 py-2 text-xs sm:px-6">' +
              '<div class="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">' +
                '<span class="font-semibold text-[#6B4A7A] whitespace-nowrap">สารบัญในหน้า:</span>' +
                sectionJumpHtml +
              '</div>' +
              '<span class="font-mono text-[11px] text-[#6B4A7A] tabular-nums whitespace-nowrap">หลักฐาน ' + evRows.length + ' รายการ · อัปเดต ' + esc(topic.updatedAt) + '</span>' +
            '</nav>' +
          '</div>' +
        '</header>' +
        bodyHtml +
      '</article>';

      bindRealTopicSpecialView(host, function () { renderTopicDetailView(host, topic); });

      host.querySelectorAll('[data-topic-jump]').forEach(function (btn) {
        btn.onclick = function () {
          var targetId = btn.getAttribute('data-topic-jump');
          var el = targetId ? document.getElementById(targetId) : null;
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        };
      });

      var driveSectionHost = host.querySelector('#topic-drive-docs-images-section');
      if (driveSectionHost) {
        mountDriveDocsImagesSection(driveSectionHost, { topicId: topic.id, menuTitle: topic.menuTitle });
      }

      host.querySelectorAll('[data-topic-edit]').forEach(function (btn) {
        btn.onclick = function () {
          editingTopic = true;
          renderTopicEditView(host, topic);
          window.scrollTo({ top: 0, behavior: 'auto' });
        };
      });

      host.querySelectorAll('[data-lightbox-id]').forEach(function (btn) {
        btn.onclick = function () {
          var lid = btn.getAttribute('data-lightbox-id');
          var att = (topic.attachments || []).find(function (a) { return a.id === lid; });
          if (att) openLightbox(att);
        };
      });

      host.querySelectorAll('[data-del-att]').forEach(function (btn) {
        btn.onclick = function () {
          var aid = btn.getAttribute('data-del-att');
          var att = (topic.attachments || []).find(function (a) { return a.id === aid; });
          if (!att) return;
          openConfirm({
            title: 'ยืนยันการลบไฟล์หลักฐาน',
            description: 'ต้องการลบไฟล์ "' + att.name + '" ออกจากหมวดนี้หรือไม่?',
            confirmLabel: 'ลบไฟล์',
            onConfirm: function () {
              topic.attachments = (topic.attachments || []).filter(function (a) { return a.id !== att.id; });
              topic.updatedAt = new Date().toISOString().slice(0, 10);
              persistLocal();
              renderAll();
              showToast('ลบไฟล์ "' + att.name + '" แล้ว');
            }
          });
        };
      });
    }

    function renderTopicEditView(host, topic) {
      var categories = state.categories || [];
      var existingTopicIds = (state.topics || []).map(function (t) { return t.id; });
      var draft = JSON.parse(JSON.stringify(topic));
      draft.objectives = draft.objectives || [];
      draft.evidenceRows = draft.evidenceRows || [];
      draft.attachments = draft.attachments || [];
      draft.workspaceLinks = draft.workspaceLinks || { driveFolderUrl: '', docsUrl: '', slidesUrl: '', canvaUrl: '' };
      draft.studentMetrics = draft.studentMetrics || [];

      var errors = {};
      var canvaLinkInput = '';
      var canvaTitleInput = '';
      var canvaError = '';

      function val(id) {
        var el = host.querySelector('#' + id);
        return el ? el.value : undefined;
      }

      function syncDomToDraft() {
        if (val('edit-menu-title') !== undefined) draft.menuTitle = val('edit-menu-title');
        if (val('edit-menu-id') !== undefined) draft.id = val('edit-menu-id');
        if (val('edit-category-id') !== undefined) {
          var domId = val('edit-category-id');
          var cat = categories.find(function (c) { return c.id === domId; });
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
      }

      function paintEditForm() {
        var objRowsHtml = draft.objectives.map(function (obj, idx) {
          return '<div class="flex items-center gap-2"><span class="w-6 text-center font-mono text-xs text-zinc-500 tabular-nums">' + (idx + 1) + '.</span><input type="text" aria-label="วัตถุประสงค์ข้อที่ ' + (idx + 1) + '" data-obj-idx="' + idx + '" value="' + esc(obj) + '" class="km-input !mt-0 flex-1" placeholder="ระบุวัตถุประสงค์..." /><button type="button" data-del-obj="' + idx + '" aria-label="ลบวัตถุประสงค์ข้อ ' + (idx + 1) + '" class="rounded-lg p-2 text-zinc-400 hover:bg-red-50 hover:text-red-600">' + svgIcon('trash-2', 'h-4 w-4') + '</button></div>';
        }).join('');

        var evTypes = ['PDF', 'รูปภาพ', 'Google Docs', 'Google Slides', 'Google Drive', 'Canva', 'เอกสาร'];
        var evidenceRowsHtml = draft.evidenceRows.map(function (ev, idx) {
          return '<div class="km-subcard grid gap-3 sm:grid-cols-12">' +
            '<div class="sm:col-span-4"><label for="edit-ev-title-' + idx + '" class="km-label">ชื่อรายการที่ ' + (idx + 1) + '</label><input id="edit-ev-title-' + idx + '" type="text" data-ev-id="' + esc(ev.id) + '" data-ev-field="title" value="' + esc(ev.title) + '" placeholder="ชื่อเอกสารหรือหลักฐาน..." class="km-input text-sm" /></div>' +
            '<div class="sm:col-span-2"><label for="edit-ev-type-' + idx + '" class="km-label">ประเภท</label><select id="edit-ev-type-' + idx + '" data-ev-id="' + esc(ev.id) + '" data-ev-field="fileType" class="km-input text-sm">' + evTypes.map(function (ft) { return '<option value="' + ft + '" ' + (ev.fileType === ft ? 'selected' : '') + '>' + ft + '</option>'; }).join('') + '</select></div>' +
            '<div class="sm:col-span-2"><label for="edit-ev-date-' + idx + '" class="km-label">วันที่บันทึก</label><input id="edit-ev-date-' + idx + '" type="date" data-ev-id="' + esc(ev.id) + '" data-ev-field="recordedDate" value="' + esc(ev.recordedDate) + '" class="km-input text-xs tabular-nums" /></div>' +
            '<div class="sm:col-span-3"><label for="edit-ev-url-' + idx + '" class="km-label">URL ลิงก์ Drive / Docs / Canva</label><input id="edit-ev-url-' + idx + '" type="url" data-ev-id="' + esc(ev.id) + '" data-ev-field="linkUrl" value="' + esc(ev.linkUrl) + '" placeholder="https://..." class="km-input text-xs" /></div>' +
            '<div class="flex items-end justify-end sm:col-span-1"><button type="button" data-del-ev="' + esc(ev.id) + '" aria-label="ลบหลักฐาน" class="rounded-lg p-2 text-zinc-500 hover:bg-red-50 hover:text-red-600">' + svgIcon('trash-2', 'h-4 w-4') + '</button></div>' +
          '</div>';
        }).join('');

        var attGridHtml = draft.attachments.length === 0 ? '' : '<div class="grid gap-4 sm:grid-cols-3">' + draft.attachments.map(function (att, idx) {
          var url = safeUrl(att.url);
          var body = att.kind === 'image'
            ? '<img src="' + esc(url) + '" alt="' + esc(att.name) + '" class="aspect-[4/3] w-full rounded object-cover bg-zinc-100" />'
            : att.kind === 'canva'
              ? '<div class="flex aspect-[4/3] flex-col items-center justify-center gap-1.5 rounded bg-gradient-to-br from-[#00C4CC]/15 to-[#742B90]/15 p-3 text-center">' + svgIcon('palette', 'h-7 w-7 text-[#742B90]') + '<span class="line-clamp-2 text-xs font-bold text-[#2A0F35]">' + esc(att.name) + '</span><a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" class="text-[11px] font-semibold text-[#742B90] hover:underline">เปิดตรวจสอบใน Canva</a></div>'
              : '<div class="flex aspect-[4/3] items-center justify-center rounded bg-[#F7F1FA] text-xs font-bold text-[#742B90]">PDF: ' + esc(att.name) + '</div>';
          return '<div class="rounded-lg border border-[#D5B9E1] bg-white p-3 space-y-2">' + body + '<input type="text" aria-label="คำบรรยายภาพ ' + esc(att.name) + '" data-att-caption-idx="' + idx + '" value="' + esc(att.caption) + '" placeholder="คำบรรยายภาพ..." class="km-input !mt-0 text-xs" /><div class="flex items-center justify-between text-[11px] text-zinc-500"><span class="truncate">' + esc(att.name) + '</span><button type="button" data-del-att-edit="' + esc(att.id) + '" class="font-semibold text-red-600 hover:underline shrink-0">ลบภาพ</button></div></div>';
        }).join('') + '</div>';

        var metricsHtml = draft.studentMetrics.map(function (m, idx) {
          return '<div class="km-subcard flex gap-2 p-3"><div class="flex-1 space-y-1.5"><input type="text" aria-label="ชื่อตัวชี้วัดที่ ' + (idx + 1) + '" data-metric-idx="' + idx + '" data-metric-field="label" placeholder="ชื่อตัวชี้วัด" value="' + esc(m.label) + '" class="km-input !mt-0 text-xs" /><input type="text" aria-label="ค่าผลลัพธ์ตัวชี้วัดที่ ' + (idx + 1) + '" data-metric-idx="' + idx + '" data-metric-field="value" placeholder="ค่าผลลัพธ์ (เช่น 29 / 30 คะแนน)" value="' + esc(m.value) + '" class="km-input !mt-0 text-xs font-bold text-[#742B90]" /></div><button type="button" data-del-metric="' + idx + '" aria-label="ลบสถิติ" class="self-start p-1 text-zinc-400 hover:text-red-600">' + svgIcon('trash-2', 'h-3.5 w-3.5') + '</button></div>';
        }).join('');

        host.innerHTML = '<form id="topic-edit-form" class="km-page">' +
          '<header class="km-hero">' +
            '<div class="km-hero-head">' +
              '<div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">' +
                '<div class="min-w-0 flex-1">' +
                  '<div class="km-hero-eyebrow">โหมดแก้ไขข้อมูล (บันทึกในเบราว์เซอร์) · ' + esc(draft.domainTitle) + '</div>' +
                  '<h1 class="km-hero-title">แก้ไขหมวด: ' + esc(draft.menuTitle || 'ระบุชื่อหัวข้อ') + '</h1>' +
                '</div>' +
                '<div class="flex items-center gap-2.5 shrink-0">' +
                  '<button type="button" data-edit-cancel="true" class="km-btn-hero-ghost">' + svgIcon('arrow-left', 'h-3.5 w-3.5') + '<span>ยกเลิก</span></button>' +
                  '<button type="submit" class="km-btn-hero-gold">' + svgIcon('save', 'h-3.5 w-3.5') + '<span>บันทึกข้อมูล</span></button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</header>' +

          '<section class="km-card">' +
            '<div class="km-card-head-soft"><h2 class="km-h2">1. ข้อมูลหน้าปกหัวข้อ และรหัสเมนู (menu_id)</h2></div>' +
            '<div class="km-card-body grid gap-4 sm:grid-cols-2 lg:grid-cols-4">' +
              '<div class="sm:col-span-2"><label for="edit-menu-title" class="km-label">ชื่อหัวข้อ / เมนู *</label><input id="edit-menu-title" type="text" value="' + esc(draft.menuTitle) + '" class="km-input" />' + (errors.menuTitle ? '<p class="mt-1 text-xs text-red-600">' + esc(errors.menuTitle) + '</p>' : '') + '</div>' +
              '<div class="sm:col-span-2"><label for="edit-menu-id" class="km-label">รหัสเมนู (menu_id) *</label><div class="mt-1 flex gap-2"><input id="edit-menu-id" type="text" value="' + esc(draft.id) + '" class="km-input !mt-0 flex-1 font-mono text-xs" /><button type="button" id="edit-gen-id-btn" class="km-btn-secondary">สร้าง ID จากชื่อเมนู</button></div>' + (errors.id ? '<p class="mt-1 text-xs text-red-600">' + esc(errors.id) + '</p>' : '') + '</div>' +
              '<div class="sm:col-span-2"><label for="edit-category-id" class="km-label">หมวดหมู่เมนู</label><select id="edit-category-id" class="km-input">' + categories.map(function (cat) { return '<option value="' + esc(cat.id) + '" ' + (draft.domainId === cat.id ? 'selected' : '') + '>' + esc(cat.title) + ' (' + esc(formatCategoryIndicatorsLabel(cat.id, cat.indicatorsLabel)) + ')</option>'; }).join('') + '</select></div>' +
              '<div><label for="edit-academic-year" class="km-label">ปีการศึกษา *</label><input id="edit-academic-year" type="text" value="' + esc(draft.academicYear) + '" class="km-input tabular-nums" />' + (errors.academicYear ? '<p class="mt-1 text-xs text-red-600">' + esc(errors.academicYear) + '</p>' : '') + '</div>' +
              '<div><label for="edit-fiscal-year" class="km-label">ปีงบประมาณ *</label><input id="edit-fiscal-year" type="text" value="' + esc(draft.fiscalYear) + '" class="km-input tabular-nums" />' + (errors.fiscalYear ? '<p class="mt-1 text-xs text-red-600">' + esc(errors.fiscalYear) + '</p>' : '') + '</div>' +
              '<div class="sm:col-span-2"><label for="edit-indicator-code" class="km-label">รหัสตัวชี้วัด</label><input id="edit-indicator-code" type="text" value="' + esc(draft.indicatorCode) + '" class="km-input" /></div>' +
              '<div class="sm:col-span-2"><label for="edit-status" class="km-label">สถานะความสมบูรณ์</label><select id="edit-status" class="km-input"><option value="ครบถ้วน" ' + (draft.status === 'ครบถ้วน' ? 'selected' : '') + '>ครบถ้วน</option><option value="กำลังดำเนินการ" ' + (draft.status === 'กำลังดำเนินการ' ? 'selected' : '') + '>กำลังดำเนินการ</option><option value="รอตรวจสอบ" ' + (draft.status === 'รอตรวจสอบ' ? 'selected' : '') + '>รอตรวจสอบ</option></select></div>' +
            '</div>' +
          '</section>' +

          '<section class="km-card">' +
            '<div class="km-card-head-soft"><h2 class="km-h2">2. คำอธิบายและวัตถุประสงค์</h2></div>' +
            '<div class="km-card-body space-y-4">' +
              '<div><label for="edit-description" class="km-label">คำอธิบายหัวข้อ *</label><textarea id="edit-description" rows="3" class="km-input">' + esc(draft.description) + '</textarea>' + (errors.description ? '<p class="mt-1 text-xs text-red-600">' + esc(errors.description) + '</p>' : '') + '</div>' +
              '<div class="space-y-2"><div class="flex items-center justify-between"><span class="km-label">รายการวัตถุประสงค์ *</span><button type="button" id="edit-add-obj" class="inline-flex items-center gap-1 text-xs font-semibold text-[#742B90] hover:underline">' + svgIcon('plus', 'h-3.5 w-3.5') + '<span>เพิ่มวัตถุประสงค์</span></button></div>' + objRowsHtml + (errors.objectives ? '<p class="text-xs text-red-600">' + esc(errors.objectives) + '</p>' : '') + '</div>' +
            '</div>' +
          '</section>' +

          '<section class="km-card">' +
            '<div class="km-card-head-soft"><h2 class="km-h2">3. ตารางสรุปรายการหลักฐาน</h2><button type="button" id="edit-add-ev" class="km-btn-primary">' + svgIcon('file-plus', 'h-3.5 w-3.5') + '<span>เพิ่มรายการหลักฐาน</span></button></div>' +
            '<div class="km-card-body space-y-3">' + evidenceRowsHtml + '</div>' +
          '</section>' +

          '<section class="km-card">' +
            '<div class="km-card-head-soft">' +
              '<h2 class="km-h2">4. ภาพหลักฐาน / PDF และลิงก์ Google Workspace &amp; Canva</h2>' +
              '<label for="edit-local-upload" class="km-btn-secondary cursor-pointer">' + svgIcon('image', 'h-4 w-4') + '<span>อัปโหลดรูปภาพ / PDF (ในเครื่อง)</span><input id="edit-local-upload" type="file" accept="image/*,.pdf" class="sr-only" /></label>' +
            '</div>' +
            '<div class="km-card-body space-y-5">' +
              '<div class="km-subcard space-y-2.5">' +
                '<div class="flex items-center gap-2 text-xs font-bold text-[#431853]">' + svgIcon('palette', 'h-4 w-4 text-[#00C4CC]') + '<span>เชื่อมต่องานออกแบบและภาพหลักฐานจาก Canva</span></div>' +
                '<div class="grid gap-2.5 sm:grid-cols-12">' +
                  '<input id="canva-link-input" type="url" aria-label="ลิงก์งานออกแบบ Canva" placeholder="วางลิงก์ Canva (เช่น https://www.canva.com/design/.../view)" value="' + esc(canvaLinkInput) + '" class="km-input !mt-0 text-xs sm:col-span-6" />' +
                  '<input id="canva-title-input" type="text" aria-label="ชื่อภาพหลักฐานหรือสื่อ Canva" placeholder="ชื่อภาพหลักฐาน / สื่อ Canva (ไม่บังคับ)" value="' + esc(canvaTitleInput) + '" class="km-input !mt-0 text-xs sm:col-span-4" />' +
                  '<button type="button" id="edit-add-canva" class="km-btn-primary sm:col-span-2">' + svgIcon('plus', 'h-3.5 w-3.5') + '<span>เพิ่มจาก Canva</span></button>' +
                '</div>' +
                (canvaError ? '<p class="text-xs text-red-600">' + esc(canvaError) + '</p>' : '') +
              '</div>' +
              attGridHtml +
              '<div class="grid gap-3 border-t border-[#E7D8EF] pt-4 sm:grid-cols-2">' +
                '<div><label for="edit-drive-url" class="km-label">ลิงก์โฟลเดอร์ Google Drive</label><input id="edit-drive-url" type="url" value="' + esc(draft.workspaceLinks.driveFolderUrl) + '" class="km-input text-xs" /></div>' +
                '<div><label for="edit-docs-url" class="km-label">ลิงก์ Google Docs</label><input id="edit-docs-url" type="url" value="' + esc(draft.workspaceLinks.docsUrl) + '" class="km-input text-xs" /></div>' +
                '<div><label for="edit-slides-url" class="km-label">ลิงก์ Google Slides</label><input id="edit-slides-url" type="url" value="' + esc(draft.workspaceLinks.slidesUrl) + '" class="km-input text-xs" /></div>' +
                '<div><label for="edit-canva-url" class="km-label">ลิงก์ Canva</label><input id="edit-canva-url" type="url" placeholder="https://www.canva.com/design/..." value="' + esc(draft.workspaceLinks.canvaUrl || '') + '" class="km-input text-xs" /></div>' +
              '</div>' +
            '</div>' +
          '</section>' +

          '<section class="km-card">' +
            '<div class="km-card-head-soft"><h2 class="km-h2">5. ผลลัพธ์ที่เกิดกับนักเรียน</h2><button type="button" id="edit-add-metric" class="km-btn-secondary">+ เพิ่มตัวเลขสถิติ</button></div>' +
            '<div class="km-card-body space-y-4">' +
              '<div class="grid gap-3 sm:grid-cols-3">' + metricsHtml + '</div>' +
              '<textarea id="edit-outcomes" aria-label="สรุปผลลัพธ์ที่เกิดกับนักเรียน" rows="3" placeholder="สรุปผลลัพธ์เชิงคุณภาพและเชิงปริมาณที่เกิดกับผู้เรียน..." class="km-input">' + esc(draft.studentOutcomes) + '</textarea>' +
            '</div>' +
          '</section>' +

          '<section class="km-card">' +
            '<div class="km-card-head-soft">' +
              '<div><span class="block text-xs font-bold text-[#742B90]">06. บทเรียนและการพัฒนาต่อเนื่อง</span><h2 class="km-h2 mt-0.5">การสะท้อนผลและแนวทางพัฒนาต่อยอด</h2></div>' +
            '</div>' +
            '<div class="km-card-body grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">' +
              '<div class="km-subcard"><h3 class="km-h3 text-[#065f46]">จุดเด่นและความสำเร็จ</h3><textarea id="edit-reflection" rows="4" aria-label="จุดเด่นและความสำเร็จ" class="km-input text-sm leading-relaxed">' + esc(draft.reflection) + '</textarea></div>' +
              '<div class="km-subcard"><h3 class="km-h3 text-[#92400e]">สิ่งที่ควรปรับปรุงพัฒนา</h3><textarea id="edit-improvement" rows="4" aria-label="สิ่งที่ควรปรับปรุงพัฒนา" class="km-input text-sm leading-relaxed">' + esc(draft.improvementNotes || '') + '</textarea></div>' +
              '<div class="km-subcard"><h3 class="km-h3">แนวทางพัฒนาต่อยอด</h3><textarea id="edit-next-steps" rows="4" aria-label="แนวทางพัฒนาต่อยอด" class="km-input text-sm leading-relaxed">' + esc(draft.nextSteps) + '</textarea></div>' +
            '</div>' +
          '</section>' +

          '<div class="flex items-center justify-end gap-3 border-t border-[#E7D8EF] pt-4">' +
            '<button type="button" data-edit-cancel="true" class="km-btn-secondary">ยกเลิก</button>' +
            '<button type="submit" class="km-btn-primary">' + svgIcon('save', 'h-4 w-4') + '<span>บันทึกการเปลี่ยนแปลง</span></button>' +
          '</div>' +
        '</form>';

        host.querySelectorAll('[data-obj-idx]').forEach(function (inp) {
          inp.oninput = function () { draft.objectives[Number(inp.getAttribute('data-obj-idx'))] = inp.value; };
        });
        host.querySelectorAll('[data-ev-id]').forEach(function (el) {
          var evId = el.getAttribute('data-ev-id');
          var field = el.getAttribute('data-ev-field');
          el.oninput = function () {
            var row = draft.evidenceRows.find(function (r) { return r.id === evId; });
            if (row && field) row[field] = el.value;
          };
        });
        host.querySelectorAll('[data-att-caption-idx]').forEach(function (inp) {
          inp.oninput = function () {
            var idx = Number(inp.getAttribute('data-att-caption-idx'));
            if (draft.attachments[idx]) draft.attachments[idx].caption = inp.value;
          };
        });
        host.querySelectorAll('[data-metric-idx]').forEach(function (inp) {
          inp.oninput = function () {
            var idx = Number(inp.getAttribute('data-metric-idx'));
            var field = inp.getAttribute('data-metric-field');
            if (draft.studentMetrics[idx] && field) draft.studentMetrics[idx][field] = inp.value;
          };
        });

        host.querySelectorAll('[data-edit-cancel]').forEach(function (btn) {
          btn.onclick = function () {
            editingTopic = false;
            renderTopicDetailView(host, topic);
            window.scrollTo({ top: 0, behavior: 'auto' });
          };
        });

        var genBtn = host.querySelector('#edit-gen-id-btn');
        if (genBtn) {
          genBtn.onclick = function () {
            syncDomToDraft();
            var otherIds = existingTopicIds.filter(function (id) { return id !== topic.id; });
            draft.id = generateMenuIdFromTitle(draft.menuTitle, otherIds);
            paintEditForm();
          };
        }

        var addObjBtn = host.querySelector('#edit-add-obj');
        if (addObjBtn) {
          addObjBtn.onclick = function () {
            syncDomToDraft();
            draft.objectives.push('');
            paintEditForm();
          };
        }
        host.querySelectorAll('[data-del-obj]').forEach(function (btn) {
          btn.onclick = function () {
            syncDomToDraft();
            var idx = Number(btn.getAttribute('data-del-obj'));
            draft.objectives = draft.objectives.filter(function (_, i) { return i !== idx; });
            paintEditForm();
          };
        });

        var addEvBtn = host.querySelector('#edit-add-ev');
        if (addEvBtn) {
          addEvBtn.onclick = function () {
            syncDomToDraft();
            draft.evidenceRows.push({
              id: 'ev-' + Date.now(),
              title: '',
              fileType: 'PDF',
              recordedDate: new Date().toISOString().slice(0, 10),
              linkUrl: '',
              status: 'ครบถ้วน',
              note: ''
            });
            paintEditForm();
          };
        }
        host.querySelectorAll('[data-del-ev]').forEach(function (btn) {
          btn.onclick = function () {
            syncDomToDraft();
            var evId = btn.getAttribute('data-del-ev');
            draft.evidenceRows = draft.evidenceRows.filter(function (r) { return r.id !== evId; });
            paintEditForm();
          };
        });

        var localUpload = host.querySelector('#edit-local-upload');
        if (localUpload) {
          localUpload.onchange = function () {
            var file = localUpload.files && localUpload.files[0];
            if (!file) return;
            syncDomToDraft();
            var isPdf = file.type === 'application/pdf' || file.name.toLowerCase().slice(-4) === '.pdf';
            var reader = new FileReader();
            reader.onload = function () {
              draft.attachments.push({
                id: 'att-' + Date.now(),
                name: file.name,
                kind: isPdf ? 'pdf' : 'image',
                url: String(reader.result || ''),
                uploadedAt: new Date().toISOString().slice(0, 10),
                caption: isPdf ? 'เอกสาร PDF หลักฐาน' : 'ภาพถ่ายหลักฐานประกอบการประเมิน'
              });
              paintEditForm();
            };
            reader.readAsDataURL(file);
          };
        }

        var addCanvaBtn = host.querySelector('#edit-add-canva');
        if (addCanvaBtn) {
          addCanvaBtn.onclick = function () {
            syncDomToDraft();
            var norm = normalizeCanvaUrls(canvaLinkInput);
            if (!norm.valid) {
              canvaError = norm.error || 'ลิงก์ Canva ไม่ถูกต้อง';
              paintEditForm();
              return;
            }
            canvaError = '';
            draft.attachments.push({
              id: 'att-canva-' + Date.now(),
              name: canvaTitleInput.trim() || 'งานออกแบบหลักฐานจาก Canva',
              kind: 'canva',
              url: norm.viewUrl,
              embedUrl: norm.embedUrl,
              uploadedAt: new Date().toISOString().slice(0, 10),
              caption: 'เชื่อมต่องานออกแบบและภาพหลักฐานจาก Canva'
            });
            if (!String(draft.workspaceLinks.canvaUrl || '').trim()) {
              draft.workspaceLinks.canvaUrl = norm.viewUrl;
            }
            canvaLinkInput = '';
            canvaTitleInput = '';
            paintEditForm();
          };
        }

        host.querySelectorAll('[data-del-att-edit]').forEach(function (btn) {
          btn.onclick = function () {
            syncDomToDraft();
            var aid = btn.getAttribute('data-del-att-edit');
            draft.attachments = draft.attachments.filter(function (a) { return a.id !== aid; });
            paintEditForm();
          };
        });

        var addMetricBtn = host.querySelector('#edit-add-metric');
        if (addMetricBtn) {
          addMetricBtn.onclick = function () {
            syncDomToDraft();
            draft.studentMetrics.push({ label: '', value: '' });
            paintEditForm();
          };
        }
        host.querySelectorAll('[data-del-metric]').forEach(function (btn) {
          btn.onclick = function () {
            syncDomToDraft();
            var idx = Number(btn.getAttribute('data-del-metric'));
            draft.studentMetrics = draft.studentMetrics.filter(function (_, i) { return i !== idx; });
            paintEditForm();
          };
        });

        var form = host.querySelector('#topic-edit-form');
        if (form) {
          form.onsubmit = function (e) {
            e.preventDefault();
            syncDomToDraft();
            var nextErrors = {};
            var trimmedId = String(draft.id || '').trim();
            var trimmedTitle = String(draft.menuTitle || '').trim();
            var trimmedAcYear = String(draft.academicYear || '').trim();
            var trimmedFisYear = String(draft.fiscalYear || '').trim();
            var trimmedDesc = String(draft.description || '').trim();
            if (!trimmedId) nextErrors.id = 'กรุณาระบุรหัสเมนู (menu_id)';
            if (!trimmedTitle) nextErrors.menuTitle = 'กรุณาระบุชื่อหัวข้อ / เมนู';
            if (!trimmedAcYear) nextErrors.academicYear = 'กรุณาระบุปีการศึกษา';
            if (!trimmedFisYear) nextErrors.fiscalYear = 'กรุณาระบุปีงบประมาณ';
            if (!trimmedDesc) nextErrors.description = 'กรุณากรอกคำอธิบายหัวข้อ';
            var cleanObj = draft.objectives.map(function (o) { return String(o || '').trim(); }).filter(Boolean);
            if (cleanObj.length === 0) nextErrors.objectives = 'กรุณาระบุวัตถุประสงค์อย่างน้อย 1 ข้อ';
            var otherIds = existingTopicIds.filter(function (id) { return id !== topic.id; });
            if (trimmedId && otherIds.indexOf(trimmedId) >= 0) nextErrors.id = 'รหัสเมนู (menu_id) นี้ถูกใช้งานในเมนูอื่นแล้ว';
            if (Object.keys(nextErrors).length > 0) {
              errors = nextErrors;
              paintEditForm();
              return;
            }
            errors = {};
            var selectedCat = categories.find(function (c) { return c.id === draft.domainId; });
            draft.id = trimmedId;
            draft.menuTitle = trimmedTitle;
            draft.academicYear = trimmedAcYear;
            draft.fiscalYear = trimmedFisYear;
            draft.indicatorCode = String(draft.indicatorCode || '').trim();
            draft.description = trimmedDesc;
            draft.studentOutcomes = String(draft.studentOutcomes || '').trim();
            draft.reflection = String(draft.reflection || '').trim();
            draft.improvementNotes = String(draft.improvementNotes || '').trim();
            draft.nextSteps = String(draft.nextSteps || '').trim();
            draft.objectives = cleanObj;
            draft.domainTitle = selectedCat ? selectedCat.title : draft.domainTitle;
            draft.indicatorCountLabel = selectedCat ? selectedCat.indicatorsLabel : draft.indicatorCountLabel;
            draft.updatedAt = new Date().toISOString().slice(0, 10);
            state.topics = (state.topics || []).map(function (t) { return t.id === topic.id ? draft : t; });
            if (activeTopicId === topic.id) activeTopicId = draft.id;
            editingTopic = false;
            persistLocal();
            renderAll();
            showToast('บันทึกข้อมูล "' + draft.menuTitle + '" เรียบร้อยแล้ว');
          };
        }
      }

      paintEditForm();
    }
`;
}
