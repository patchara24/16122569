export function buildPureHtmlViewsRuntimeJs() {
  return `
    var INTEGRATED_FRAMEWORK_PILLARS = [
      { id: 'ADDIE', code: 'ADDIE', titleTh: 'ออกแบบและพัฒนาการเรียนรู้', detail: 'วิเคราะห์บริบท ออกแบบโครงการสอน แผนฯ 18 แผน เกณฑ์วัดผล และสื่อ/ใบงาน', topics: ['d1-lesson-plan', 'd1-media'], headerBgClass: 'from-sky-500 to-blue-600', cardClass: 'border-sky-200 bg-sky-50/85 text-sky-950 hover:border-sky-400', accentHex: '#0284C7' },
      { id: 'IPOO', code: 'IPOO', titleTh: 'เชื่อมโยงผลงานสู่ผลลัพธ์ผู้เรียน', detail: 'ภาระงาน 7 ชิ้นงาน คุณลักษณะ 9 ประการ สมรรถนะ 5 ด้าน และระบบดูแลช่วยเหลือ', topics: ['d2-student-works', 'd2-character', 'd4-care', 'd2-competency'], headerBgClass: 'from-emerald-500 to-green-600', cardClass: 'border-emerald-200 bg-emerald-50/85 text-emerald-950 hover:border-emerald-400', accentHex: '#16A34A' },
      { id: 'CIPP', code: 'CIPP', titleTh: 'ประเมินคุณภาพและปรับปรุง', detail: 'กรอบหลักสูตรและมาตรฐานผู้เรียน นิเทศตรวจแผนฯ 29/30 และวิจัยชั้นเรียน', topics: ['d4-curriculum', 'd1-supervision', 'd1-research'], headerBgClass: 'from-amber-500 to-orange-500', cardClass: 'border-amber-200 bg-amber-50/85 text-amber-950 hover:border-amber-400', accentHex: '#D97706' },
      { id: 'PLC', code: 'PLC', titleTh: 'เรียนรู้ร่วมกันพัฒนางาน', detail: 'แลกเปลี่ยนเรียนรู้กลุ่มสาระฯ สังคมศึกษาฯ วันศุกร์ คาบ 5', topics: ['d3-plc', 'd1-supervision', 'd1-research'], headerBgClass: 'from-violet-600 to-purple-700', cardClass: 'border-violet-200 bg-violet-50/85 text-violet-950 hover:border-violet-400', accentHex: '#7C3AED' },
      { id: 'KPI/PA', code: 'KPI/PA', titleTh: 'กำหนดเป้าหมายและประเมินผล', detail: 'ข้อตกลงพัฒนางาน ว9/2564 รายงาน T-SAR และผลลัพธ์ผู้เรียน', topics: ['d3-pa', 'd3-tsar', 'd2-student-works'], headerBgClass: 'from-pink-500 to-rose-600', cardClass: 'border-pink-200 bg-pink-50/85 text-pink-950 hover:border-pink-400', accentHex: '#DB2777' }
    ];

    var PDCA_STAGES = [
      { code: 'P', nameEn: 'Plan', titleTh: 'วางแผน', subtitleTh: 'วิเคราะห์ ออกแบบ ปรับหลักสูตร', bullets: ['วิเคราะห์ผู้เรียน/บริบท', 'กำหนดเป้าหมาย (PA)', 'ออกแบบการเรียนรู้ (ADDIE)'], accentHex: '#0284C7', cardTone: 'border-sky-200 bg-sky-50/80 hover:border-sky-400', badgeTone: 'bg-sky-600 text-white' },
      { code: 'D', nameEn: 'Do', titleTh: 'ปฏิบัติ', subtitleTh: 'จัดการเรียนรู้ สื่อ ดูแลผู้เรียน', bullets: ['จัดการเรียนรู้', 'ใช้สื่อ/นวัตกรรม/ใบงาน', 'ดำเนินกิจกรรมพัฒนา (สมรรถนะ/คุณลักษณะ)', 'ดูแลช่วยเหลือนักเรียน'], accentHex: '#16A34A', cardTone: 'border-emerald-200 bg-emerald-50/80 hover:border-emerald-400', badgeTone: 'bg-emerald-600 text-white' },
      { code: 'C', nameEn: 'Check', titleTh: 'ตรวจสอบ', subtitleTh: 'ประเมิน นิเทศ กรอบหลักสูตร', bullets: ['ประเมินผลผู้เรียน', 'ติดตามผล (IPOO)', 'นิเทศการสอน', 'รวบรวมหลักฐาน', 'กรอบหลักสูตรและมาตรฐานผู้เรียน'], accentHex: '#D97706', cardTone: 'border-amber-200 bg-amber-50/80 hover:border-amber-400', badgeTone: 'bg-amber-500 text-white' },
      { code: 'A', nameEn: 'Act', titleTh: 'พัฒนา', subtitleTh: 'PLC PA T-SAR ขยายผล', bullets: ['สะท้อนผล (PLC)', 'ปรับปรุงการเรียนรู้', 'ประเมินและพัฒนางาน (PA)', 'สรุปและรายงาน (T-SAR)', 'ขยายผล/เผยแพร่'], accentHex: '#742B90', cardTone: 'border-purple-200 bg-purple-50/80 hover:border-[#742B90]', badgeTone: 'bg-[#742B90] text-white' }
    ];

    var OUTCOME_PILLARS = {
      teacher: {
        title: 'ผลการพัฒนาของครู',
        bullets: ['สมรรถนะการจัดการเรียนรู้สูงขึ้น', 'มีสื่อ/นวัตกรรมและงานวิจัย', 'พัฒนาวิชาชีพอย่างต่อเนื่อง (PLC)', 'บรรลุเป้าหมายตาม PA', 'มีรายงาน T-SAR และหลักฐานครบถ้วน']
      },
      student: {
        title: 'ผลลัพธ์ของนักเรียน',
        bullets: ['ผลสัมฤทธิ์ทางการเรียนดีขึ้น', 'มีสมรรถนะตามหลักสูตร', 'มีคุณลักษณะอันพึงประสงค์', 'ได้รับการดูแลช่วยเหลืออย่างทั่วถึง', 'มีผลงาน/รางวัล/การยอมรับ']
      }
    };

    var DASHBOARD_MODULE_SPECS = [
      { order: 1, topicId: 'd1-lesson-plan', title: 'แผนการจัดการเรียนรู้', subtitle: 'โครงการสอน · แผนฯ 18 แผน · การวัดประเมินผล & Rubric', icon: 'lesson-plan', pdca: ['P', 'D'], frameworks: ['ADDIE'], badgeHex: '#0284C7' },
      { order: 2, topicId: 'd1-research', title: 'วิจัยและพัฒนาการเรียนรู้ในชั้นเรียน', subtitle: 'กรอบวิจัยพัฒนาการเรียนรู้ในชั้นเรียน (CAR)', icon: 'classroom-research', pdca: ['C', 'A'], frameworks: ['CIPP', 'PLC'], badgeHex: '#D97706' },
      { order: 3, topicId: 'd1-media', title: 'สื่อ นวัตกรรม เทคโนโลยี และใบงาน', subtitle: 'ใบงาน 1.1–5.4, Co-5STEPs Jigsaw & แอปฯ', icon: 'teaching-media', pdca: ['D'], frameworks: ['ADDIE'], badgeHex: '#2563EB' },
      { order: 4, topicId: 'd2-student-works', title: 'ผลงานและชิ้นงานนักเรียน', subtitle: 'ภาระงาน 7 ชิ้นงาน / ผลผลิตการเรียนรู้', icon: 'student-works', pdca: ['D', 'C'], frameworks: ['IPOO', 'KPI/PA'], badgeHex: '#16A34A' },
      { order: 5, topicId: 'd2-character', title: 'คุณลักษณะอันพึงประสงค์และสมรรถนะผู้เรียน', subtitle: 'คุณลักษณะ 9 ประการ · สมรรถนะ 5 ด้าน · เกณฑ์ 10 คะแนน', icon: 'desirable-traits', pdca: ['D', 'C'], frameworks: ['IPOO'], badgeHex: '#10B981' },
      { order: 6, topicId: 'd4-care', title: 'ระบบดูแลช่วยเหลือนักเรียน', subtitle: 'โฮมรูมที่ปรึกษา พฤ. คาบ 0 · ติดตามส่งงานป้องกัน “ร”', icon: 'student-care', pdca: ['D', 'A'], frameworks: ['IPOO'], badgeHex: '#E11D48' },
      { order: 7, topicId: 'd2-competency', title: 'กิจกรรมพัฒนาผู้เรียนและสมรรถนะ', subtitle: 'โฮมรูม · ชุมนุม · ลูกเสือ ม.2 · ส20232 · สมรรถนะ 5 ด้าน', icon: 'student-competency', pdca: ['P', 'D'], frameworks: ['IPOO'], badgeHex: '#EA580C' },
      { order: 8, topicId: 'd4-curriculum', title: 'กรอบหลักสูตรและมาตรฐานผู้เรียน', subtitle: 'หลักสูตร 2551 · มาตรฐานสากล 5 ประการ · ศตวรรษที่ 21', icon: 'curriculum-report', pdca: ['P', 'C'], frameworks: ['CIPP'], badgeHex: '#F59E0B' },
      { order: 9, topicId: 'd1-supervision', title: 'นิเทศและประเมินแผนการจัดการเรียนรู้', subtitle: 'ผลตรวจแผนฯ 29/30 (ดีมาก) และข้อมูลนิเทศ', icon: 'supervision', pdca: ['C', 'A'], frameworks: ['CIPP', 'PLC'], badgeHex: '#CA8A04' },
      { order: 10, topicId: 'd3-plc', title: 'PLC และการประชุมกลุ่มสาระฯ', subtitle: 'แลกเปลี่ยนเรียนรู้กลุ่มสาระฯ สังคมศึกษาฯ ศุกร์ คาบ 5', icon: 'menu-plc', pdca: ['A'], frameworks: ['PLC'], badgeHex: '#0D9488' },
      { order: 11, topicId: 'd3-pa', title: 'ข้อตกลงในการพัฒนางาน (PA)', subtitle: 'ข้อตกลง ว9/2564 · เป้าหมายและประเด็นท้าทาย', icon: 'menu-pa', pdca: ['P', 'A'], frameworks: ['KPI/PA'], badgeHex: '#DB2777' },
      { order: 12, topicId: 'd3-tsar', title: 'T-SAR และรายงานการประเมินตนเอง', subtitle: 'สรุปผลการทำงานรอบปีและคลัง PDF 4 ฉบับ', icon: 'menu-tsar', pdca: ['C', 'A'], frameworks: ['KPI/PA'], badgeHex: '#7C3AED' }
    ];

    var QUICK_EVIDENCE_LINKS = [
      { id: 'ql-plan', label: 'แผนการสอน', topicId: 'd1-lesson-plan', icon: 'folder-open', tone: 'bg-amber-50 border-amber-200 text-amber-900', iconTone: 'bg-amber-100 text-amber-700' },
      { id: 'ql-media', label: 'สื่อ/นวัตกรรม', topicId: 'd1-media', icon: 'teaching-media', tone: 'bg-sky-50 border-sky-200 text-sky-900', iconTone: 'bg-sky-100 text-sky-700' },
      { id: 'ql-research', label: 'งานวิจัย', topicId: 'd1-research', icon: 'classroom-research', tone: 'bg-pink-50 border-pink-200 text-pink-900', iconTone: 'bg-pink-100 text-pink-700' },
      { id: 'ql-tsar', label: 'T-SAR', topicId: 'd3-tsar', icon: 'menu-tsar', tone: 'bg-purple-50 border-purple-200 text-purple-900', iconTone: 'bg-purple-100 text-[#742B90]' },
      { id: 'ql-plc', label: 'PLC', topicId: 'd3-plc', icon: 'menu-plc', tone: 'bg-emerald-50 border-emerald-200 text-emerald-900', iconTone: 'bg-emerald-100 text-emerald-700' },
      { id: 'ql-pa', label: 'PA', topicId: 'd3-pa', icon: 'menu-pa', tone: 'bg-rose-50 border-rose-200 text-rose-900', iconTone: 'bg-rose-100 text-rose-700' },
      { id: 'ql-curriculum', label: 'รายงานหลักสูตร', topicId: 'd4-curriculum', icon: 'curriculum-report', tone: 'bg-indigo-50 border-indigo-200 text-indigo-900', iconTone: 'bg-indigo-100 text-indigo-700' },
      { id: 'ql-student', label: 'ผลงานนักเรียน', topicId: 'd2-student-works', icon: 'student-works', tone: 'bg-orange-50 border-orange-200 text-orange-900', iconTone: 'bg-orange-100 text-orange-700' }
    ];

    var ALBUM_CACHE_KEY = 'ns_teacher_kms_albums_cache_v1';
    var ACTIVITY_ROOT_FOLDER_ID = '1NkaasNsllImra6G4wGQfewpKmbolPP1C';
    var activityAlbums = [];
    var activityAlbumsLoaded = false;
    var activityConfig2FolderUrl = '';
    var isSyncingAlbums = false;
    var albumRegistryListenerBound = false;
    var activeDashSubView = 'overview';
    var activeDashboardPhase = 'all';
    var activeDashFramework = 'all';
    var dashPortfolioStatus = 'all';
    var dashEvSearch = '';
    var dashEvType = 'all';
    var homeSchFilter = 'all';
    var homeKmCategory = 'all';
    var homeKmSearch = '';
    var homeDashModuleFilter = 'all';
    var detailSchFilter = 'all';
    var editingSlot = null;
    var editingProfilePersonal = false;
    var editingCareerId = null;
    var editingSubjectId = null;

    var HOME_KM_PILLAR_TABS = [
      { id: 'all', label: 'ทั้งหมด' },
      { id: 'articles', label: 'บทความและองค์ความรู้' },
      { id: 'innovations', label: 'นวัตกรรมการสอน' },
      { id: 'evaluation', label: 'การประเมินผลงาน' }
    ];

    var HOME_KM_PILLAR_SPECS = [
      { key: 'km-research', category: 'articles', categoryLabel: 'บทความและองค์ความรู้', topicId: 'd1-research', subMenu: '', kicker: 'CAR · ส22107 & ส23105', title: 'วิจัยและพัฒนาการเรียนรู้ในชั้นเรียน', summary: 'กรอบวิจัยปฏิบัติการในชั้นเรียน (CAR) เชื่อมโยงโครงสร้าง K:P:A (60:20:20) และผลสัมฤทธิ์ผู้เรียนทั้งระดับ ม.2 และ ม.3', actionLabel: 'เปิดคลังวิจัย' },
      { key: 'km-plc', category: 'articles', categoryLabel: 'บทความและองค์ความรู้', topicId: 'd3-plc', subMenu: '', kicker: 'PLC · ศุกร์ คาบ 5', title: 'PLC และการประชุมกลุ่มสาระฯ สังคมศึกษาฯ', summary: 'บันทึกการแลกเปลี่ยนเรียนรู้ทางวิชาชีพร่วมกับหัวหน้ากลุ่มสาระฯ และทีมผู้สอนรายวิชา ส23105 เพื่อยกระดับการสอนรายสัปดาห์', actionLabel: 'เปิดบันทึก PLC' },
      { key: 'km-curriculum', category: 'articles', categoryLabel: 'บทความและองค์ความรู้', topicId: 'd4-curriculum', subMenu: '', kicker: 'หลักสูตร 2551 · ศตวรรษที่ 21', title: 'กรอบหลักสูตรและมาตรฐานผู้เรียน', summary: 'สังเคราะห์มาตรฐานหลักสูตรแกนกลางฯ 2551 ควบคู่หลักสูตรฐานสมรรถนะ และมาตรฐานโรงเรียนมาตรฐานสากล 5 ประการ', actionLabel: 'เปิดกรอบหลักสูตร' },
      { key: 'km-care', category: 'articles', categoryLabel: 'บทความและองค์ความรู้', topicId: 'd4-care', subMenu: '', kicker: 'ดูแลผู้เรียน · พฤหัสบดี คาบ 0', title: 'ระบบดูแลช่วยเหลือนักเรียนและโฮมรูม', summary: 'แนวทางการดูแลนักเรียนในคาบโฮมรูมที่ปรึกษาและการติดตามส่งงานเชิงรุกในรายวิชา ส22107 และ ส23105 เพื่อป้องกันผลเรียน “ร”', actionLabel: 'เปิดระบบดูแลฯ' },
      { key: 'km-media', category: 'innovations', categoryLabel: 'นวัตกรรมการสอน', topicId: 'd1-media', subMenu: '', kicker: 'Co-5STEPs & Jigsaw · 4 MAT', title: 'สื่อ นวัตกรรม เทคโนโลยี และใบงาน', summary: 'ชุดใบงาน 1.1–5.4 การจัดการเรียนรู้เชิงรุก Co-5STEPs ร่วมกับเทคนิค Jigsaw 7 กลุ่ม 5E Roundrobin และแอปพลิเคชันนำเสนอ', actionLabel: 'เปิดคลังสื่อนวัตกรรม' },
      { key: 'km-plans', category: 'innovations', categoryLabel: 'นวัตกรรมการสอน', topicId: 'd1-lesson-plan', subMenu: 'plans', kicker: '18 แผนฯ · ส22107 & ส23105', title: 'แผนการจัดการเรียนรู้รายหน่วย (ม.2 & ม.3)', summary: 'แผนการจัดการเรียนรู้ฉบับสมบูรณ์ 8 หน่วย/8 แผนฯ (ส22107 เศรษฐศาสตร์ 2) และ 6 หน่วย/10 แผนฯ (ส23105 ศาสนาฯ 6)', actionLabel: 'เปิดแผนฯ 18 แผน' },
      { key: 'km-works', category: 'innovations', categoryLabel: 'นวัตกรรมการสอน', topicId: 'd2-student-works', subMenu: '', kicker: 'ข้อ 5.2 · 7 ชิ้นงาน', title: 'ผลงานและชิ้นงานนักเรียนเชิงสร้างสรรค์', summary: 'คลังภาระงานและชิ้นงานผู้เรียนทั้งงานเดี่ยวและงานกลุ่มรวม 7 ชิ้นงาน ที่สะท้อนทักษะคิดวิเคราะห์และการประยุกต์ใช้จริง', actionLabel: 'ดูชิ้นงานนักเรียน' },
      { key: 'km-competency', category: 'innovations', categoryLabel: 'นวัตกรรมการสอน', topicId: 'd2-competency', subMenu: '', kicker: 'ชุมนุม · ลูกเสือ ม.2 · สมรรถนะ 5 ด้าน', title: 'กิจกรรมพัฒนาผู้เรียนและสมรรถนะสำคัญ', summary: 'ออกแบบกิจกรรมเสริมหลักสูตร ทั้งชุมนุม ลูกเสือ ม.2 โฮมรูม และรายวิชาเพิ่มเติม ส20232 เพื่อพัฒนาสมรรถนะ 5 ด้าน', actionLabel: 'เปิดกิจกรรมผู้เรียน' },
      { key: 'km-pa', category: 'evaluation', categoryLabel: 'การประเมินผลงาน', topicId: 'd3-pa', subMenu: '', kicker: 'ว9/2564 · 22 ชม./สัปดาห์', title: 'ข้อตกลงในการพัฒนางาน (PA)', summary: 'ร่องรอยหลักฐานประกอบการประเมิน PA ตามเกณฑ์ ว9/2564 ครอบคลุมภาระงานสอน 18 คาบ โครงการสอน 2 วิชา และประเด็นท้าทาย', actionLabel: 'เปิดหลักฐาน PA' },
      { key: 'km-supervision', category: 'evaluation', categoryLabel: 'การประเมินผลงาน', topicId: 'd1-supervision', subMenu: '', kicker: 'ผลตรวจแผนฯ 29/30 · ดีมาก', title: 'นิเทศและประเมินแผนการจัดการเรียนรู้', summary: 'ผลประเมินความสอดคล้องของแผนการสอนทั้ง ส22107 และ ส23105 โดยหัวหน้ากลุ่มสาระฯ คะแนนเฉลี่ย 2.90 ระดับคุณภาพดีมาก', actionLabel: 'ดูผลนิเทศและประเมิน' },
      { key: 'km-assessment', category: 'evaluation', categoryLabel: 'การประเมินผลงาน', topicId: 'd1-lesson-plan', subMenu: 'assessment', kicker: '70:30 · K:P:A (60:20:20)', title: 'การวัด ประเมินผล และคุณลักษณะ 9 ประการ', summary: 'เกณฑ์การวัดประเมินผลระหว่างเรียน-ปลายภาค 70:30 เกณฑ์จิตพิสัย 10 คะแนน และรูบริคประเมินสมรรถนะและคุณลักษณะ 9 ประการ', actionLabel: 'เปิดเกณฑ์ประเมินผล' },
      { key: 'km-tsar', category: 'evaluation', categoryLabel: 'การประเมินผลงาน', topicId: 'd3-tsar', subMenu: '', kicker: 'T-SAR · PDF 4 ฉบับ (163 หน้า)', title: 'T-SAR และรายงานการประเมินตนเอง', summary: 'สรุปผลปฏิบัติงานรอบปีการศึกษาและคลังเอกสารต้นฉบับ PDF ฉบับสมบูรณ์ 4 ไฟล์ พร้อมแบบรายงานประเมินตนเอง', actionLabel: 'เปิด T-SAR & PDF' }
    ];

    function buildHomeKmCatalogEntries(topics, categoryFilter, query) {
      var topicMap = {};
      (topics || []).forEach(function (t) { topicMap[t.id] = t; });
      var normFilter = (categoryFilter === 'articles' || categoryFilter === 'innovations' || categoryFilter === 'evaluation') ? categoryFilter : 'all';
      var q = String(query || '').trim().toLowerCase();
      return HOME_KM_PILLAR_SPECS.filter(function (spec) {
        if (normFilter !== 'all' && spec.category !== normFilter) return false;
        if (!q) return true;
        var t = topicMap[spec.topicId];
        var hay = [spec.categoryLabel, spec.kicker, spec.title, spec.summary, t ? (t.menuTitle || '') : '', t ? (t.indicatorCode || '') : ''].join(' ').toLowerCase();
        return hay.indexOf(q) >= 0;
      }).map(function (spec) {
        var t = topicMap[spec.topicId];
        return {
          key: spec.key,
          category: spec.category,
          categoryLabel: spec.categoryLabel,
          topicId: spec.topicId,
          subMenu: spec.subMenu,
          kicker: spec.kicker,
          title: spec.title,
          summary: spec.summary,
          actionLabel: spec.actionLabel,
          evidenceCount: (t && Array.isArray(t.evidenceRows)) ? t.evidenceRows.length : 0,
          attachmentCount: (t && Array.isArray(t.attachments)) ? t.attachments.length : 0
        };
      });
    }

    function getDriveFolderUrl(fid) {
      var clean = String(fid || ACTIVITY_ROOT_FOLDER_ID).trim() || ACTIVITY_ROOT_FOLDER_ID;
      return 'https://drive.google.com/drive/folders/' + encodeURIComponent(clean);
    }

    function getDriveImageUrl(fileId) {
      var trimmed = String(fileId || '').trim();
      if (!trimmed) return '';
      if (/^https?:\\/\\//i.test(trimmed)) return safeUrl(trimmed);
      return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(trimmed) + '&sz=w800';
    }

    function loadCachedActivityAlbums() {
      try {
        var raw = localStorage.getItem(ALBUM_CACHE_KEY);
        if (!raw) return [];
        var arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length > 0) return normalizeActivityAlbums(arr, []);
      } catch (e) {}
      return [];
    }

    function saveCachedActivityAlbums(albums) {
      try {
        localStorage.setItem(ALBUM_CACHE_KEY, JSON.stringify(albums));
      } catch (e) {}
    }

    function normalizeActivityAlbums(rawAlbums, prevAlbums, rootFolderId) {
      if (!Array.isArray(rawAlbums)) return [];
      var prevMap = {};
      (prevAlbums || []).forEach(function (a) { prevMap[a.id] = a.cover; });
      return rawAlbums.map(function (entry, idx) {
        var alb = entry && typeof entry === 'object' ? entry : {};
        var folderId = String(alb.id || alb.folderId || ('album-' + idx)).trim();
        var rawImages = alb.images || alb.photos || alb.files || (alb.coverId ? [alb.coverId] : (alb.coverUrl ? [alb.coverUrl] : []));
        var images = Array.isArray(rawImages) ? rawImages.map(function (img) {
          if (typeof img === 'string') return img.trim();
          if (img && typeof img === 'object') {
            return String(img.id || img.fileId || img.thumbUrl || img.thumbnailUrl || img.fullUrl || img.url || img.driveUrl || '').trim();
          }
          return '';
        }).filter(Boolean) : [];
        var prevCover = prevMap[folderId];
        var cover = (prevCover && images.indexOf(prevCover) >= 0) ? prevCover : (images.length > 0 ? images[Math.floor(Math.random() * images.length)] : '');
        var count = typeof alb.count === 'number' ? alb.count : images.length;
        var rawTarget = alb.id || alb.folderId;
        var fallbackUrl = rawTarget ? getDriveFolderUrl(String(rawTarget)) : getDriveFolderUrl(rootFolderId);
        var url = safeUrl(String(alb.url || alb.link || fallbackUrl)) || fallbackUrl;
        return {
          id: folderId,
          name: String(alb.name || alb.title || alb.folderName || 'อัลบั้มกิจกรรม').trim(),
          url: url,
          images: images,
          count: count,
          cover: cover
        };
      }).filter(function (a) { return Boolean(a.name); });
    }

    function extractDriveFolderIdFromUrl(url) {
      var raw = String(url || '').trim();
      if (!raw) return '';
      var m = raw.match(/\\/folders\\/([a-zA-Z0-9_-]+)/);
      return m ? m[1] : '';
    }

    function mapConfig2ActivityFolder(photoFolders, rootFolderId, prevAlbums) {
      var cleanRoot = String(rootFolderId || ACTIVITY_ROOT_FOLDER_ID).trim() || ACTIVITY_ROOT_FOLDER_ID;
      var finder = typeof findBestSyncedCategory === 'function' ? findBestSyncedCategory : null;
      var matched = finder ? finder(photoFolders, {
        menuTitle: 'ภาพกิจกรรม',
        folderTitle: 'ภาพกิจกรรม',
        folderId: cleanRoot
      }) : null;
      if (!matched) {
        return {
          matchedFolder: null,
          folderId: cleanRoot,
          folderUrl: getDriveFolderUrl(cleanRoot),
          folderName: 'ภาพกิจกรรม',
          hasSubfolderAlbums: false,
          albums: []
        };
      }
      var resolvedId = extractDriveFolderIdFromUrl(matched.folderUrl) || cleanRoot;
      var resolvedUrl = safeUrl(matched.folderUrl || getDriveFolderUrl(resolvedId)) || getDriveFolderUrl(resolvedId);
      var resolvedName = String(matched.folderName || matched.categoryName || 'ภาพกิจกรรม').trim();
      var nested = Array.isArray(matched.subfolders) ? matched.subfolders : (Array.isArray(matched.albums) ? matched.albums : null);
      if (nested && nested.length > 0) {
        return {
          matchedFolder: matched,
          folderId: resolvedId,
          folderUrl: resolvedUrl,
          folderName: resolvedName,
          hasSubfolderAlbums: true,
          albums: normalizeActivityAlbums(nested, prevAlbums || [], resolvedId)
        };
      }
      var directPhotos = Array.isArray(matched.photos) ? matched.photos : [];
      if (directPhotos.length > 0) {
        return {
          matchedFolder: matched,
          folderId: resolvedId,
          folderUrl: resolvedUrl,
          folderName: resolvedName,
          hasSubfolderAlbums: false,
          albums: normalizeActivityAlbums([{
            id: resolvedId,
            name: resolvedName,
            url: resolvedUrl,
            photos: directPhotos,
            count: Number(matched.photoCount !== undefined ? matched.photoCount : directPhotos.length)
          }], prevAlbums || [], resolvedId)
        };
      }
      return {
        matchedFolder: matched,
        folderId: resolvedId,
        folderUrl: resolvedUrl,
        folderName: resolvedName,
        hasSubfolderAlbums: false,
        albums: []
      };
    }

    activityAlbums = loadCachedActivityAlbums();
    if (activityAlbums.length === 0 && Array.isArray(SEED_BUNDLE.activityAlbums) && SEED_BUNDLE.activityAlbums.length > 0) {
      activityAlbums = normalizeActivityAlbums(SEED_BUNDLE.activityAlbums, [], ACTIVITY_ROOT_FOLDER_ID);
    }
    if (activityAlbums.length > 0) activityAlbumsLoaded = true;

    function matchesScheduleFilter(slot, filter) {
      if (filter === 'all') return true;
      var code = String(slot.subjectCode || '');
      if (filter === 'ส22107') return code.indexOf('ส22107') >= 0;
      if (filter === 'ส23105') return code.indexOf('ส23105') >= 0;
      return code.indexOf('ส22107') < 0 && code.indexOf('ส23105') < 0;
    }

    function calcEvidenceRatioPercent(topics) {
      var total = 0;
      var completed = 0;
      (topics || []).forEach(function (t) {
        (t.evidenceRows || []).forEach(function (r) {
          total += 1;
          if (r.status === 'ครบถ้วน') completed += 1;
        });
      });
      var percent = total > 0 ? Math.round((completed / total) * 100) : 0;
      return { completedEvidence: completed, totalEvidence: total, percent: percent };
    }

    function calcGroupReadiness(topicMap, ids) {
      var matched = ids.map(function (id) { return topicMap[id]; }).filter(Boolean);
      if (matched.length === 0) return 0;
      var ev = calcEvidenceRatioPercent(matched);
      if (ev.totalEvidence > 0) return ev.percent;
      var sum = matched.reduce(function (acc, t) {
        if (t.status === 'ครบถ้วน') return acc + 100;
        if (t.status === 'กำลังดำเนินการ') return acc + 70;
        return acc + 30;
      }, 0);
      return Math.round(sum / matched.length);
    }

    function computeDashboardSummary() {
      var topics = state.topics || [];
      var topicMap = {};
      topics.forEach(function (t) { topicMap[t.id] = t; });
      var modules = DASHBOARD_MODULE_SPECS.map(function (spec) {
        var matched = topicMap[spec.topicId];
        var rows = (matched && matched.evidenceRows) || [];
        var comp = rows.filter(function (r) { return r.status === 'ครบถ้วน'; }).length;
        return Object.assign({}, spec, {
          status: (matched && matched.status) || 'รอตรวจสอบ',
          evidenceCount: rows.length,
          completedEvidenceCount: comp,
          attachmentCount: ((matched && matched.attachments) || []).length,
          domainId: (matched && matched.domainId) || ''
        });
      });
      var completedModules = modules.filter(function (m) { return m.status === 'ครบถ้วน'; }).length;
      var inProgressModules = modules.filter(function (m) { return m.status === 'กำลังดำเนินการ'; }).length;
      var pendingModules = modules.filter(function (m) { return m.status === 'รอตรวจสอบ'; }).length;
      var evStats = calcEvidenceRatioPercent(topics);
      var teachingHours = (state.workload || []).reduce(function (s, w) { return s + (Number(w.hoursPerWeek) || 0); }, 0);
      var sup = (CURR && CURR.supervision) || { totalScore: 29, maxTotalScore: 30, averageScore: 2.9, qualityLevel: 'ดีมาก' };
      var supPct = Math.round((sup.totalScore / sup.maxTotalScore) * 100);
      var pdfDocs = state.pdfDocuments || (CURR && CURR.pdfDocuments) || [];
      var totalPdfPages = pdfDocs.reduce(function (s, d) { return s + (Number(d.pageCount) || 0); }, 0);
      var totalAttachments = topics.reduce(function (s, t) { return s + ((t.attachments && t.attachments.length) || 0); }, 0);

      var paDimensionDefs = [
        { id: 'pa-learning', domainId: 'cat-learning', label: 'ด้านการจัดการเรียนรู้และผลลัพธ์ผู้เรียน', barColorHex: '#0284C7' },
        { id: 'pa-student', domainId: 'cat-student-dev', label: 'ด้านส่งเสริมและพัฒนาผู้เรียน', barColorHex: '#16A34A' },
        { id: 'pa-professional', domainId: 'cat-professional', label: 'ด้านพัฒนาตนเองและวิชาชีพ', barColorHex: '#742B90' }
      ];
      var paDimensions = paDimensionDefs.map(function (def) {
        var domainTopics = topics.filter(function (t) { return t.domainId === def.domainId; });
        var stats = calcEvidenceRatioPercent(domainTopics);
        return {
          id: def.id,
          label: def.label,
          percent: stats.percent,
          completedTopics: domainTopics.filter(function (t) { return t.status === 'ครบถ้วน'; }).length,
          totalTopics: domainTopics.length,
          completedEvidence: stats.completedEvidence,
          totalEvidence: stats.totalEvidence,
          firstTopicId: (domainTopics[0] && domainTopics[0].id) || 'd1-lesson-plan',
          barColorHex: def.barColorHex
        };
      });

      var performanceBars = [
        { id: 'perf-teaching', label: 'การจัดการเรียนรู้', percent: calcGroupReadiness(topicMap, ['d1-lesson-plan', 'd4-curriculum']), colorHex: '#0EA5E9', targetTopicId: 'd1-lesson-plan' },
        { id: 'perf-student', label: 'ผลลัพธ์ผู้เรียน', percent: calcGroupReadiness(topicMap, ['d2-student-works', 'd2-character', 'd4-care', 'd2-competency']), colorHex: '#22C55E', targetTopicId: 'd2-student-works' },
        { id: 'perf-innovation', label: 'พัฒนานวัตกรรม', percent: calcGroupReadiness(topicMap, ['d1-media', 'd1-research']), colorHex: '#F59E0B', targetTopicId: 'd1-media' },
        { id: 'perf-plc', label: 'PLC/นิเทศ', percent: calcGroupReadiness(topicMap, ['d3-plc', 'd1-supervision']), colorHex: '#A855F7', targetTopicId: 'd1-supervision' },
        { id: 'perf-pa', label: 'PA/T-SAR', percent: calcGroupReadiness(topicMap, ['d3-pa', 'd3-tsar']), colorHex: '#06B6D4', targetTopicId: 'd3-pa' }
      ];

      var verifiedCurriculumBars = [
        { id: 'cur-s22107', label: 'ส22107 (8 หน่วย · 12 คาบ)', valueLabel: sup.totalScore + '/' + sup.maxTotalScore + ' (' + supPct + '%)', percent: supPct, colorHex: '#0284C7', topicId: 'd1-supervision' },
        { id: 'cur-s23105', label: 'ส23105 (10 แผน · 5 คาบ)', valueLabel: sup.totalScore + '/' + sup.maxTotalScore + ' (' + supPct + '%)', percent: supPct, colorHex: '#10B981', topicId: 'd1-lesson-plan' },
        { id: 'cur-ev', label: 'หลักฐานเชิงประจักษ์ทั้งระบบ', valueLabel: evStats.completedEvidence + '/' + evStats.totalEvidence + ' (' + evStats.percent + '%)', percent: evStats.percent, colorHex: '#742B90', topicId: 'd3-tsar' }
      ];

      return {
        modules: modules,
        totalModules: modules.length,
        completedModules: completedModules,
        inProgressModules: inProgressModules,
        pendingModules: pendingModules,
        totalEvidence: evStats.totalEvidence,
        completedEvidence: evStats.completedEvidence,
        totalAttachments: totalAttachments,
        overallProgressPercent: evStats.percent,
        paDimensions: paDimensions,
        performanceBars: performanceBars,
        verifiedCurriculumBars: verifiedCurriculumBars,
        totalPdfCount: pdfDocs.length,
        totalPdfPages: totalPdfPages,
        totalTeachingHours: teachingHours,
        supervision: sup,
        supervisionPercent: supPct
      };
    }

    function updateAlbumHeaderControls() {
      var badge = document.getElementById('home-albums-count-badge');
      if (badge) badge.textContent = activityAlbums.length > 0 ? (activityAlbums.length + ' อัลบั้ม') : 'Google Drive';
      var icon = document.getElementById('home-sync-albums-icon');
      if (icon) {
        if (isSyncingAlbums) icon.classList.add('animate-spin');
        else icon.classList.remove('animate-spin');
      }
    }

    function renderActivityAlbumsGrid() {
      var grid = document.getElementById('activityGalleryGrid');
      if (!grid) return;
      updateAlbumHeaderControls();
      var rawScriptUrl = (state.sync && state.sync.appsScriptUrl) ? String(state.sync.appsScriptUrl).trim() : '';
      var hasBridge = !!(window.google && window.google.script && window.google.script.run && window.google.script.run.getKmActivityAlbumsFromDrive);
      var hasRegistryApi = Boolean((DRIVE_FOLDERS_CFG && DRIVE_FOLDERS_CFG.apiUrl) || (Boolean(rawScriptUrl) && !/\\/dev(?:[?#].*)?$/i.test(rawScriptUrl)) || hasBridge);
      var rootFolderUrl = activityConfig2FolderUrl || getDriveFolderUrl((state.sync && state.sync.driveFolderId) || ACTIVITY_ROOT_FOLDER_ID);
      var driveOpenBtn = document.getElementById('home-open-drive-btn');
      if (driveOpenBtn && rootFolderUrl) driveOpenBtn.setAttribute('href', rootFolderUrl);

      if (activityAlbums.length === 0) {
        var syncingNow = isSyncingAlbums || (!activityAlbumsLoaded && hasRegistryApi);
        grid.innerHTML = '<div class="col-span-full flex flex-col items-center gap-2.5">' +
          '<a href="' + esc(rootFolderUrl) + '" target="_blank" rel="noopener noreferrer" class="group w-full max-w-md rounded-2xl border border-[#D5B9E1] overflow-hidden hover:shadow-md hover:border-[#742B90] transition cursor-pointer bg-white flex flex-col">' +
            '<figure class="m-0 flex flex-1 flex-col">' +
              '<div class="relative h-32 bg-gradient-to-br from-[#5B2072] via-[#742B90] to-[#4338CA] overflow-hidden flex flex-col items-center justify-center text-white p-3">' +
                svgIcon(syncingNow ? 'refresh-cw' : 'folder-open', 'w-9 h-9 text-[#FDE68A] drop-shadow transition duration-300 ' + (syncingNow ? 'animate-spin' : 'group-hover:scale-110')) +
                '<span class="mt-2 text-xs font-bold text-center">' + (syncingNow ? 'กำลังซิงค์ข้อมูล Config2 หมวดหมู่ ภาพกิจกรรม...' : 'คลิกเปิดดูโฟลเดอร์ภาพกิจกรรมใน Google Drive') + '</span>' +
              '</div>' +
              '<figcaption class="p-3 text-center bg-white flex-1 flex flex-col justify-center">' +
                '<span class="block text-xs font-bold text-[#2A0F35] group-hover:text-[#742B90] break-words leading-snug">' +
                  (syncingNow ? 'กำลังเชื่อมต่อคลังภาพหลักฐาน (Config2)...' : 'ภาพกิจกรรม (Google Drive)') +
                '</span>' +
              '</figcaption>' +
            '</figure>' +
          '</a>' +
        '</div>';
        return;
      }

      grid.innerHTML = activityAlbums.map(function (alb, idx) {
        var coverSrc = getDriveImageUrl(alb.cover);
        var photoCount = alb.count || (alb.images && alb.images.length) || 0;
        var fallbackBox = '<div class="' + (coverSrc ? 'hidden' : 'flex') + ' w-full h-full flex-col items-center justify-center text-white p-3 text-center bg-gradient-to-br from-[#5B2072] via-[#742B90] to-[#4338CA] group-hover:scale-105 transition duration-300">' +
          svgIcon('image', 'w-7 h-7 text-[#FDE68A] mb-1.5 shrink-0') +
          '<span class="text-[11px] font-bold leading-snug break-words line-clamp-3">' + esc(alb.name) + '</span>' +
        '</div>';
        return '<article class="group rounded-2xl border border-[#D5B9E1] overflow-hidden hover:shadow-md hover:border-[#742B90] transition bg-white flex flex-col">' +
          '<a href="' + esc(alb.url) + '" target="_blank" rel="noopener noreferrer" class="flex flex-1 flex-col cursor-pointer">' +
            '<figure class="m-0 flex flex-1 flex-col">' +
              '<div class="relative h-32 sm:h-36 bg-[#2A0F35] overflow-hidden flex items-center justify-center shrink-0">' +
                (coverSrc ? '<img src="' + esc(coverSrc) + '" alt="' + esc(alb.name) + '" loading="lazy" referrerpolicy="no-referrer" data-album-cover-img="true" data-album-idx="' + idx + '" data-retry-count="0" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />' : '') +
                fallbackBox +
                (photoCount > 0 ? '<span class="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-xs text-[#FDE68A] text-[10px] font-bold shadow flex items-center gap-1 tabular-nums">' + svgIcon('camera', 'w-3 h-3') + '<span>' + photoCount + ' รูป</span></span>' : '') +
              '</div>' +
              '<figcaption class="p-2.5 sm:p-3 text-center bg-white flex-1 flex flex-col justify-center border-t border-[#E7D8EF]">' +
                '<span class="block text-xs font-bold text-[#2A0F35] group-hover:text-[#742B90] break-words whitespace-normal leading-snug">' + esc(alb.name) + '</span>' +
              '</figcaption>' +
            '</figure>' +
          '</a>' +
        '</article>';
      }).join('');

      grid.querySelectorAll('[data-album-cover-img]').forEach(function (imgEl) {
        imgEl.addEventListener('error', function () {
          var albIdx = Number(imgEl.getAttribute('data-album-idx'));
          var retryCount = Number(imgEl.getAttribute('data-retry-count') || '0');
          var alb = !isNaN(albIdx) ? activityAlbums[albIdx] : null;
          var images = (alb && Array.isArray(alb.images)) ? alb.images : [];
          if (alb && images.length > 1 && retryCount < Math.min(images.length - 1, 3)) {
            var currentIdx = images.indexOf(alb.cover);
            var nextCand = images[(Math.max(0, currentIdx) + retryCount + 1) % images.length];
            var nextSrc = getDriveImageUrl(nextCand);
            if (nextSrc && nextSrc !== imgEl.getAttribute('src')) {
              imgEl.setAttribute('data-retry-count', String(retryCount + 1));
              imgEl.setAttribute('src', nextSrc);
              return;
            }
          }
          imgEl.style.display = 'none';
          var fb = imgEl.nextElementSibling;
          if (fb) { fb.classList.remove('hidden'); fb.classList.add('flex'); }
        });
      });
    }

    function extractAlbumsPayload(data) {
      if (Array.isArray(data)) return data;
      if (data && typeof data === 'object') {
        var cand = data.albums || data.folders || data.activityAlbums;
        if (Array.isArray(cand)) return cand;
      }
      return null;
    }

    function fetchAlbumsJsonp(url) {
      return new Promise(function (resolve, reject) {
        var cbName = '__kmAlbCb_' + Date.now() + '_' + Math.floor(Math.random() * 9999);
        var script = document.createElement('script');
        var timer = window.setTimeout(function () {
          try { delete window[cbName]; } catch (e) { window[cbName] = undefined; }
          if (script.parentNode) script.parentNode.removeChild(script);
          reject(new Error('timeout'));
        }, 12000);
        window[cbName] = function (data) {
          window.clearTimeout(timer);
          try { delete window[cbName]; } catch (e) { window[cbName] = undefined; }
          if (script.parentNode) script.parentNode.removeChild(script);
          resolve(data);
        };
        script.onerror = function () {
          window.clearTimeout(timer);
          try { delete window[cbName]; } catch (e) { window[cbName] = undefined; }
          if (script.parentNode) script.parentNode.removeChild(script);
          reject(new Error('jsonp_error'));
        };
        script.src = url + (url.indexOf('?') >= 0 ? '&' : '?') + 'callback=' + encodeURIComponent(cbName);
        document.head.appendChild(script);
      });
    }

    function pickFreshRandomCovers(list) {
      return (list || []).map(function (alb) {
        if (!alb.images || alb.images.length === 0) return alb;
        var next = alb.images[Math.floor(Math.random() * alb.images.length)];
        if (alb.images.length > 1 && next === alb.cover) {
          var others = alb.images.filter(function (i) { return i !== alb.cover; });
          if (others.length > 0) next = others[Math.floor(Math.random() * others.length)];
        }
        return Object.assign({}, alb, { cover: next });
      });
    }

    function fetchActivityAlbumsFromCloud(manual) {
      var folderId = (state.sync && state.sync.driveFolderId) || ACTIVITY_ROOT_FOLDER_ID;
      var scriptUrl = (state.sync && state.sync.appsScriptUrl) ? String(state.sync.appsScriptUrl).trim() : '';
      var apiCfgUrl = (DRIVE_FOLDERS_CFG && DRIVE_FOLDERS_CFG.apiUrl) ? String(DRIVE_FOLDERS_CFG.apiUrl).trim() : '';
      var gasRun = window.google && window.google.script && window.google.script.run;
      var hasBridge = !!(gasRun && typeof gasRun.getKmActivityAlbumsFromDrive === 'function');
      if (!apiCfgUrl && !scriptUrl && !hasBridge) {
        activityAlbumsLoaded = true;
        renderActivityAlbumsGrid();
        if (manual) showToast('ยังไม่ได้ตั้งค่าลิงก์ซิงค์ Google Drive (Config2)');
        return;
      }
      if (isSyncingAlbums) return;
      isSyncingAlbums = true;
      updateAlbumHeaderControls();
      if (manual) showToast('กำลังซิงค์อัลบั้มภาพกิจกรรมจาก Config2...');

      var finishAlbums = function (nextList, messageIfEmpty) {
        activityAlbumsLoaded = true;
        isSyncingAlbums = false;
        if (Array.isArray(nextList) && nextList.length > 0) {
          activityAlbums = manual ? pickFreshRandomCovers(nextList) : nextList;
          saveCachedActivityAlbums(activityAlbums);
          if (manual) showToast('ซิงค์ภาพกิจกรรมสำเร็จ (' + activityAlbums.length + ' อัลบั้ม)');
        } else if (manual && messageIfEmpty) {
          showToast(messageIfEmpty);
        }
        renderActivityAlbumsGrid();
      };

      var trySubalbumEndpoints = function (targetFolderId, mapped) {
        if (hasBridge) {
          gasRun.withSuccessHandler(function (res) {
            var ext = extractAlbumsPayload(res);
            if (Array.isArray(ext) && ext.length > 0) {
              finishAlbums(normalizeActivityAlbums(ext, manual ? [] : activityAlbums, targetFolderId));
            } else if (mapped && mapped.albums.length > 0) {
              finishAlbums(mapped.albums);
            } else if (Array.isArray(SEED_BUNDLE.activityAlbums) && SEED_BUNDLE.activityAlbums.length > 0) {
              finishAlbums(normalizeActivityAlbums(SEED_BUNDLE.activityAlbums, manual ? [] : activityAlbums, targetFolderId));
            } else if (mapped && mapped.matchedFolder) {
              finishAlbums(normalizeActivityAlbums([{ id: targetFolderId, name: mapped.folderName, url: mapped.folderUrl, images: [], count: 0 }], [], targetFolderId));
            } else {
              finishAlbums(null, 'ยังไม่พบข้อมูลอัลบั้มในหมวดหมู่ ภาพกิจกรรม');
            }
          }).withFailureHandler(function () {
            finishAlbums(mapped && mapped.albums.length > 0 ? mapped.albums : null, 'ยังไม่สามารถดึงข้อมูลอัลบั้มจาก Google Drive ได้ในขณะนี้');
          }).getKmActivityAlbumsFromDrive(targetFolderId);
          return;
        }

        var gasUrl = (scriptUrl && !/\\/dev(?:[?#].*)?$/i.test(scriptUrl)) ? scriptUrl : '';
        if (gasUrl) {
          var albumApiUrl = gasUrl + (gasUrl.indexOf('?') >= 0 ? '&' : '?') + 'action=getAlbums&folderId=' + encodeURIComponent(targetFolderId) + '&_t=' + Date.now();
          fetch(albumApiUrl, { method: 'GET', redirect: 'follow', cache: 'no-store' })
            .then(function (r) { return r.text(); })
            .then(function (txt) {
              try {
                var parsed = JSON.parse(txt);
                var ext = extractAlbumsPayload(parsed);
                if (ext && ext.length > 0) return ext;
              } catch (e) {}
              return fetchAlbumsJsonp(albumApiUrl).then(extractAlbumsPayload);
            })
            .then(function (ext) {
              if (Array.isArray(ext) && ext.length > 0) {
                finishAlbums(normalizeActivityAlbums(ext, manual ? [] : activityAlbums, targetFolderId));
              } else if (mapped && mapped.albums.length > 0) {
                finishAlbums(mapped.albums);
              } else if (Array.isArray(SEED_BUNDLE.activityAlbums) && SEED_BUNDLE.activityAlbums.length > 0) {
                finishAlbums(normalizeActivityAlbums(SEED_BUNDLE.activityAlbums, manual ? [] : activityAlbums, targetFolderId));
              } else if (mapped && mapped.matchedFolder) {
                finishAlbums(normalizeActivityAlbums([{ id: targetFolderId, name: mapped.folderName, url: mapped.folderUrl, images: [], count: 0 }], [], targetFolderId));
              } else {
                finishAlbums(null, 'ยังไม่พบข้อมูลอัลบั้มในหมวดหมู่ ภาพกิจกรรม');
              }
            })
            .catch(function () {
              if (mapped && mapped.albums.length > 0) finishAlbums(mapped.albums);
              else if (Array.isArray(SEED_BUNDLE.activityAlbums) && SEED_BUNDLE.activityAlbums.length > 0) {
                finishAlbums(normalizeActivityAlbums(SEED_BUNDLE.activityAlbums, manual ? [] : activityAlbums, targetFolderId));
              } else if (mapped && mapped.matchedFolder) {
                finishAlbums(normalizeActivityAlbums([{ id: targetFolderId, name: mapped.folderName, url: mapped.folderUrl, images: [], count: 0 }], [], targetFolderId));
              } else {
                finishAlbums(null, 'ยังไม่สามารถดึงข้อมูลอัลบั้มจาก Google Drive ได้ในขณะนี้');
              }
            });
          return;
        }

        if (mapped && mapped.albums.length > 0) {
          finishAlbums(mapped.albums);
        } else if (Array.isArray(SEED_BUNDLE.activityAlbums) && SEED_BUNDLE.activityAlbums.length > 0) {
          finishAlbums(normalizeActivityAlbums(SEED_BUNDLE.activityAlbums, manual ? [] : activityAlbums, targetFolderId));
        } else if (mapped && mapped.matchedFolder) {
          finishAlbums(normalizeActivityAlbums([{ id: targetFolderId, name: mapped.folderName, url: mapped.folderUrl, images: [], count: 0 }], [], targetFolderId));
        } else {
          finishAlbums(null, 'ยังไม่พบข้อมูลอัลบั้มในหมวดหมู่ ภาพกิจกรรม');
        }
      };

      if (typeof syncDriveRegistryData === 'function') {
        syncDriveRegistryData(Boolean(manual), function (registry) {
          var mapped = mapConfig2ActivityFolder(registry && registry.photoFolders, folderId, manual ? [] : activityAlbums);
          if (mapped.folderUrl) activityConfig2FolderUrl = mapped.folderUrl;
          if (mapped.hasSubfolderAlbums && mapped.albums.length > 0) {
            finishAlbums(mapped.albums);
            return;
          }
          trySubalbumEndpoints(mapped.folderId || folderId, mapped);
        }, function () {
          trySubalbumEndpoints(folderId, null);
        });
      } else {
        trySubalbumEndpoints(folderId, null);
      }
    }

    function randomizeActivityCovers() {
      if (activityAlbums.length === 0) {
        fetchActivityAlbumsFromCloud(true);
        return;
      }
      activityAlbums = pickFreshRandomCovers(activityAlbums);
      saveCachedActivityAlbums(activityAlbums);
      renderActivityAlbumsGrid();
      showToast('สุ่มภาพหน้าปกอัลบั้มเรียบร้อยแล้ว');
    }

    function renderHomeView(host) {
      var summary = computeDashboardSummary();
      var workloadItems = state.workload || [];
      var schedule = state.schedule || [];
      var p = state.profile || {};
      var subjectGroupShort = String(p.subjectGroup || '').replace(/^กลุ่มสาระการเรียนรู้/, '').trim() || (p.subjectGroup || '');
      var teachingPeriodCount = schedule.filter(function (s) { return !s.isActivity && String(s.room || '').trim() !== ''; }).length || 17;
      var s22Count = schedule.filter(function (s) { return String(s.subjectCode || '').indexOf('ส22107') >= 0; }).length;
      var s23Count = schedule.filter(function (s) { return String(s.subjectCode || '').indexOf('ส23105') >= 0; }).length;
      var otherSchCount = Math.max(0, schedule.length - s22Count - s23Count);
      var bannerUrl = safeUrl(state.homeBannerUrl || state.headerBannerUrl);
      var pdfDocs = state.pdfDocuments || (CURR && CURR.pdfDocuments) || [];

      var homePeriods = [
        { num: 0, time: '07:40-08:35' }, { num: 1, time: '08:35-09:30' }, { num: 2, time: '09:30-10:25' },
        { num: 3, time: '10:25-11:20' }, { num: 4, time: '11:20-12:15' }, { num: 5, time: '12:15-13:10' },
        { num: 6, time: '13:10-14:05' }, { num: 7, time: '14:05-15:00' }, { num: 8, time: '15:00-15:55' }
      ];
      var homeDays = ['จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์'];

      var schFilters = [
        { id: 'all', label: 'ทั้งหมด (' + schedule.length + ')' },
        { id: 'ส22107', label: 'ส22107 ม.2 (' + s22Count + ')' },
        { id: 'ส23105', label: 'ส23105 ม.3 (' + s23Count + ')' },
        { id: 'other', label: 'ส20232 / กิจกรรม (' + otherSchCount + ')' }
      ];

      var briefScheduleHtml = schedule.length === 0
        ? '<div class="py-8 text-center text-xs text-zinc-500">ยังไม่มีข้อมูลตารางสอน</div>'
        : '<div class="rounded-lg border border-zinc-200 bg-white p-2.5 text-zinc-900">' +
            '<div class="mb-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">' +
              schFilters.map(function (f) {
                var act = homeSchFilter === f.id;
                return '<button type="button" data-home-sch-filter="' + esc(f.id) + '" class="whitespace-nowrap shrink-0 rounded-md border px-2.5 py-1 font-semibold transition ' +
                  (act ? 'border-[#742B90] bg-[#742B90] text-white' : 'border-[#D5B9E1] bg-[#FAF6FB] text-[#431853] hover:bg-[#F4ECF7]') + '">' + esc(f.label) + '</button>';
              }).join('') +
            '</div>' +
            '<div class="mb-2 flex items-start justify-between gap-2">' +
              '<div class="flex items-start gap-2">' +
                schoolLogoHtml('mt-0.5 h-8 w-8 shrink-0 object-contain') +
                '<div class="text-[9.5px] leading-[1.35] text-zinc-800">' +
                  '<div class="text-[11px] font-bold text-black">' + esc(p.schoolName) + '</div>' +
                  '<div>ครูผู้สอน: ' + esc(p.fullName) + '</div>' +
                  '<div>กลุ่มสาระฯ: ' + esc(subjectGroupShort) + '</div>' +
                  '<div>จำนวนคาบสอน: ' + teachingPeriodCount + ' คาบ</div>' +
                '</div>' +
              '</div>' +
              '<div class="shrink-0 pt-0.5 text-right text-[10.5px] font-bold text-black">ตารางสอน ภาคเรียนที่ 2 ปีการศึกษา 2569</div>' +
            '</div>' +
            '<table class="w-full min-w-[540px] table-fixed border-collapse border border-zinc-500 text-center text-[9.5px] leading-tight text-zinc-900">' +
              '<caption class="sr-only">ตารางสอน ภาคเรียนที่ 2 ปีการศึกษา 2569</caption>' +
              '<thead><tr><th scope="col" class="w-[46px] border border-zinc-500 px-1 py-1.5 font-bold align-top">วัน</th>' +
                homePeriods.map(function (hp) {
                  return '<th scope="col" class="border border-zinc-500 px-0.5 py-1 font-bold tabular-nums"><span class="block">' + hp.num + '</span><span class="mt-0.5 block whitespace-nowrap text-[8px] font-semibold tracking-tight">' + hp.time + '</span></th>';
                }).join('') +
              '</tr></thead>' +
              '<tbody>' +
                homeDays.map(function (day) {
                  var cells = homePeriods.map(function (hp) {
                    var slot = schedule.find(function (s) { return s.day === day && Number(s.period) === hp.num; });
                    if (!slot) return '<td class="h-11 border border-zinc-500 px-0.5 py-1"></td>';
                    var matched = matchesScheduleFilter(slot, homeSchFilter);
                    var hl = homeSchFilter === 'all' ? '' : (matched ? 'bg-[#F4ECF7] font-semibold ring-1 ring-inset ring-[#742B90]' : 'opacity-30');
                    if (!String(slot.room || '').trim()) {
                      return '<td class="h-11 border border-zinc-500 px-0.5 py-1 align-middle font-bold text-black ' + hl + '">' + esc(slot.subjectCode) + '</td>';
                    }
                    return '<td class="h-11 border border-zinc-500 px-0.5 py-1 align-middle ' + hl + '"><div class="font-medium">' + esc(slot.subjectCode) + '</div><div>' + esc(slot.classroom) + '</div><div>' + esc(slot.room) + '</div></td>';
                  }).join('');
                  return '<tr><th scope="row" class="h-11 border border-zinc-500 px-1 py-1 font-semibold text-black whitespace-nowrap">' + esc(day) + '</th>' + cells + '</tr>';
                }).join('') +
              '</tbody>' +
            '</table>' +
            '<div class="mt-1.5 text-[9px] leading-snug text-zinc-700">หมายเหตุ: ตารางเรียน ทดลองใช้งาน ระหว่างวันที่ 26 - 30 ตุลาคม 2569 (ปรับปรุงแก้ไข ณ วันที่ 24 ต.ค. 69)</div>' +
          '</div>';

      var sup = summary.supervision || { totalScore: 29, maxTotalScore: 30, averageScore: 2.9, qualityLevel: 'ดีมาก' };
      var supAvgText = Number(sup.averageScore !== undefined ? sup.averageScore : 2.9).toFixed(2);
      var supPct = summary.supervisionPercent || Math.round((sup.totalScore / sup.maxTotalScore) * 100);
      var pdfCompletionPercent = Math.min(100, Math.round((summary.totalPdfCount / 4) * 100));
      var workloadTargetPercent = Math.min(100, Math.round((summary.totalTeachingHours / 22) * 100));

      var kpiStripHtml = '<section id="home-kpi-strip" aria-label="ตัวชี้วัดสรุปผลจริงทั้งระบบ" class="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">' +
        '<button type="button" data-nav="dashboard" class="group flex flex-col justify-between rounded-2xl border border-[#D5B9E1] bg-white p-4 text-left transition hover:border-[#742B90] hover:bg-[#FAF6FB]/50">' +
          '<span class="flex w-full items-center justify-between gap-2 text-xs font-semibold text-zinc-600">' +
            '<span class="truncate">ความครบถ้วนหลักฐานเชิงประจักษ์</span>' +
            svgIcon('check-circle-2', 'h-4 w-4 shrink-0 text-[#742B90]') +
          '</span>' +
          '<span class="mt-2 flex items-baseline gap-2">' +
            '<span class="font-display text-2xl font-bold tracking-tight text-[#2A0F35] tabular-nums group-hover:text-[#742B90]">' + summary.overallProgressPercent + '%</span>' +
            '<span class="text-xs font-semibold text-emerald-700 tabular-nums">' + summary.completedEvidence + '/' + summary.totalEvidence + ' รายการ</span>' +
          '</span>' +
          '<span class="mt-2.5 block h-1.5 w-full overflow-hidden rounded-full bg-[#F1E8F6]">' +
            '<span class="block h-full rounded-full bg-[#742B90]" style="width: ' + summary.overallProgressPercent + '%"></span>' +
          '</span>' +
          '<span class="mt-2 block text-[11px] font-medium text-zinc-500 tabular-nums">เสร็จสมบูรณ์ ' + summary.completedModules + '/' + summary.totalModules + ' หมวด · กำลังดำเนินการ ' + summary.inProgressModules + ' หมวด</span>' +
        '</button>' +

        '<button type="button" data-home-jump="home-section-schedule" class="group flex flex-col justify-between rounded-2xl border border-[#D5B9E1] bg-white p-4 text-left transition hover:border-[#742B90] hover:bg-[#FAF6FB]/50">' +
          '<span class="flex w-full items-center justify-between gap-2 text-xs font-semibold text-zinc-600">' +
            '<span class="truncate">ภาระงานและชั่วโมงสอนจริง</span>' +
            svgIcon('calendar', 'h-4 w-4 shrink-0 text-sky-600') +
          '</span>' +
          '<span class="mt-2 flex items-baseline gap-2">' +
            '<span class="font-display text-2xl font-bold tracking-tight text-[#2A0F35] tabular-nums group-hover:text-[#742B90]">' + summary.totalTeachingHours + '</span>' +
            '<span class="text-xs font-semibold text-sky-700 tabular-nums">ชม./สัปดาห์ · ' + teachingPeriodCount + ' คาบสอน</span>' +
          '</span>' +
          '<span class="mt-2.5 block h-1.5 w-full overflow-hidden rounded-full bg-[#F1E8F6]">' +
            '<span class="block h-full rounded-full bg-sky-600" style="width: ' + workloadTargetPercent + '%"></span>' +
          '</span>' +
          '<span class="mt-2 block text-[11px] font-medium text-zinc-500 tabular-nums">ส22107 (' + s22Count + ' คาบ) · ส23105 (' + s23Count + ' คาบ) · กิจกรรม/PLC ' + otherSchCount + '</span>' +
        '</button>' +

        '<button type="button" data-open-topic="d1-supervision" class="group flex flex-col justify-between rounded-2xl border border-[#D5B9E1] bg-white p-4 text-left transition hover:border-[#742B90] hover:bg-[#FAF6FB]/50">' +
          '<span class="flex w-full items-center justify-between gap-2 text-xs font-semibold text-zinc-600">' +
            '<span class="truncate">ผลประเมินและนิเทศแผนฯ</span>' +
            svgIcon('award', 'h-4 w-4 shrink-0 text-emerald-600') +
          '</span>' +
          '<span class="mt-2 flex items-baseline gap-2">' +
            '<span class="font-display text-2xl font-bold tracking-tight text-[#2A0F35] tabular-nums group-hover:text-[#742B90]">' + sup.totalScore + '/' + sup.maxTotalScore + '</span>' +
            '<span class="text-xs font-semibold text-emerald-700 tabular-nums">' + supPct + '% · ระดับ' + esc(sup.qualityLevel) + '</span>' +
          '</span>' +
          '<span class="mt-2.5 block h-1.5 w-full overflow-hidden rounded-full bg-[#F1E8F6]">' +
            '<span class="block h-full rounded-full bg-emerald-600" style="width: ' + supPct + '%"></span>' +
          '</span>' +
          '<span class="mt-2 block text-[11px] font-medium text-zinc-500 tabular-nums">ค่าเฉลี่ย ' + supAvgText + ' · ตรวจครบทั้ง ส22107 และ ส23105</span>' +
        '</button>' +

        '<button type="button" data-open-topic="d3-tsar" class="group flex flex-col justify-between rounded-2xl border border-[#D5B9E1] bg-white p-4 text-left transition hover:border-[#742B90] hover:bg-[#FAF6FB]/50">' +
          '<span class="flex w-full items-center justify-between gap-2 text-xs font-semibold text-zinc-600">' +
            '<span class="truncate">คลังเอกสารต้นฉบับและไฟล์แนบ</span>' +
            svgIcon('file-text', 'h-4 w-4 shrink-0 text-amber-600') +
          '</span>' +
          '<span class="mt-2 flex items-baseline gap-2">' +
            '<span class="font-display text-2xl font-bold tracking-tight text-[#2A0F35] tabular-nums group-hover:text-[#742B90]">' + summary.totalPdfCount + ' ฉบับ</span>' +
            '<span class="text-xs font-semibold text-amber-700 tabular-nums">รวม ' + summary.totalPdfPages + ' หน้า</span>' +
          '</span>' +
          '<span class="mt-2.5 block h-1.5 w-full overflow-hidden rounded-full bg-[#F1E8F6]">' +
            '<span class="block h-full rounded-full bg-amber-500" style="width: ' + pdfCompletionPercent + '%"></span>' +
          '</span>' +
          '<span class="mt-2 block text-[11px] font-medium text-zinc-500 tabular-nums">ไฟล์แนบในแฟ้ม ' + summary.totalAttachments + ' รายการ · กิจกรรม Drive ' + activityAlbums.length + ' อัลบั้ม</span>' +
        '</button>' +
      '</section>';

      function filterDashboardModules(filterVal) {
        if (filterVal === 'ครบถ้วน') {
          return summary.modules.filter(function (m) { return m.status === 'ครบถ้วน'; });
        }
        if (filterVal === 'pending') {
          return summary.modules.filter(function (m) { return m.status !== 'ครบถ้วน'; });
        }
        return summary.modules;
      }

      function renderDashModulesRowsHtml(filterVal) {
        var list = filterDashboardModules(filterVal);
        if (list.length === 0) {
          return '<tr><td colspan="5" class="px-4 py-8 text-center text-xs text-zinc-500">ไม่มีหมวดงานในสถานะที่เลือก</td></tr>';
        }
        return list.map(function (mod) {
          var pct = mod.evidenceCount > 0 ? Math.round((mod.completedEvidenceCount / mod.evidenceCount) * 100) : 0;
          var stClass = mod.status === 'ครบถ้วน' ? 'text-emerald-700' : (mod.status === 'กำลังดำเนินการ' ? 'text-amber-700' : 'text-zinc-500');
          var orderStr = mod.order < 10 ? ('0' + mod.order) : String(mod.order);
          return '<tr class="hover:bg-[#FAF6FB]/80 transition-colors">' +
            '<td class="px-3.5 py-2.5 font-mono text-xs font-semibold text-zinc-500 tabular-nums">' + orderStr + '</td>' +
            '<td class="px-3.5 py-2.5">' +
              '<button type="button" data-open-topic="' + esc(mod.topicId) + '" class="group block text-left">' +
                '<span class="block text-xs font-bold text-[#2A0F35] group-hover:text-[#742B90] group-hover:underline">' + esc(mod.title) + '</span>' +
                '<span class="mt-0.5 block text-[11px] text-zinc-500 line-clamp-1">' + esc(mod.subtitle) + '</span>' +
              '</button>' +
            '</td>' +
            '<td class="px-3.5 py-2.5 whitespace-nowrap">' +
              '<span class="block text-xs font-semibold text-[#2A0F35] tabular-nums">' + mod.completedEvidenceCount + '/' + mod.evidenceCount + ' <span class="text-[11px] font-normal text-zinc-500">(' + pct + '%)</span></span>' +
              '<span class="mt-1 block h-1.5 w-20 overflow-hidden rounded-full bg-[#F1E8F6]">' +
                '<span class="block h-full rounded-full" style="width: ' + pct + '%; background-color: ' + esc(mod.badgeHex) + '"></span>' +
              '</span>' +
            '</td>' +
            '<td class="px-3.5 py-2.5 whitespace-nowrap text-xs font-semibold ' + stClass + '">' + esc(mod.status) + '</td>' +
            '<td class="px-3.5 py-2.5 text-right whitespace-nowrap">' +
              '<button type="button" data-open-topic="' + esc(mod.topicId) + '" class="inline-flex items-center gap-1 text-xs font-bold text-[#742B90] hover:underline whitespace-nowrap"><span>เปิด</span>' + svgIcon('arrow-right', 'h-3 w-3') + '</button>' +
            '</td>' +
          '</tr>';
        }).join('');
      }

      var dashModTabs = [
        { id: 'all', label: 'ทั้งหมด (' + summary.totalModules + ')' },
        { id: 'ครบถ้วน', label: 'ครบถ้วน (' + summary.completedModules + ')' },
        { id: 'pending', label: 'กำลังดำเนินการ (' + (summary.inProgressModules + summary.pendingModules) + ')' }
      ];

      var analyticsLeftHtml = '<section aria-label="ความพร้อมกรอบ PA และแฟ้มงาน 12 หมวด" class="km-card flex flex-col lg:col-span-7">' +
        '<div class="km-card-head-soft">' +
          '<div class="min-w-0">' +
            '<h2 class="km-h2 flex items-center gap-2">' + svgIcon('layout-dashboard', 'h-4 w-4 shrink-0 text-[#742B90]') + '<span>สรุปความพร้อมตามกรอบ PA และสถานะแฟ้มงาน 12 หมวด</span></h2>' +
            '<p class="mt-0.5 text-xs text-zinc-600">คำนวณแบบเรียลไทม์จากหลักฐานเชิงประจักษ์และแฟ้มงานทั้งหมดในระบบ</p>' +
          '</div>' +
          '<button type="button" data-nav="dashboard" class="km-btn-secondary shrink-0 whitespace-nowrap"><span>Dashboard บูรณาการ</span>' + svgIcon('arrow-right', 'h-3.5 w-3.5') + '</button>' +
        '</div>' +
        '<div class="grid gap-4 border-b border-[#E7D8EF] bg-[#FAF6FB]/50 p-4 sm:grid-cols-12 sm:items-center">' +
          '<div class="flex items-center gap-3.5 sm:col-span-5">' +
            '<div class="relative flex shrink-0 items-center justify-center">' +
              renderDonutSvg(summary.overallProgressPercent) +
              '<div class="absolute inset-0 flex flex-col items-center justify-center text-center">' +
                '<span class="font-display text-lg font-bold leading-none text-[#16A34A] tabular-nums">' + summary.overallProgressPercent + '%</span>' +
                '<span class="mt-0.5 text-[10px] font-semibold text-zinc-500">หลักฐาน</span>' +
              '</div>' +
            '</div>' +
            '<div class="min-w-0 space-y-1 text-xs tabular-nums">' +
              '<div class="font-display text-sm font-bold text-[#2A0F35]">ครบ ' + summary.completedModules + '/' + summary.totalModules + ' หมวด</div>' +
              '<div class="flex items-center justify-between gap-2 text-[11px] text-zinc-600"><span>กำลังดำเนินการ</span><span class="font-bold text-amber-700">' + summary.inProgressModules + ' หมวด</span></div>' +
              '<div class="flex items-center justify-between gap-2 text-[11px] text-zinc-600"><span>หลักฐานครบถ้วน</span><span class="font-bold text-[#742B90]">' + summary.completedEvidence + '/' + summary.totalEvidence + '</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="space-y-2.5 sm:col-span-7 sm:border-l sm:border-[#E7D8EF] sm:pl-4">' +
            summary.paDimensions.map(function (dim) {
              return '<button type="button" data-open-topic="' + esc(dim.firstTopicId) + '" class="group block w-full text-left">' +
                '<span class="flex items-center justify-between gap-2 text-xs"><span class="truncate font-semibold text-[#2A0F35] group-hover:text-[#742B90]">' + esc(dim.label) + '</span><span class="shrink-0 font-mono text-[11px] font-bold text-[#2A0F35] tabular-nums">' + dim.completedEvidence + '/' + dim.totalEvidence + ' · ' + dim.percent + '%</span></span>' +
                '<span class="mt-1 block h-2 w-full overflow-hidden rounded-full bg-white ring-1 ring-[#E7D8EF]"><span class="block h-full rounded-full transition-opacity group-hover:opacity-85" style="width: ' + dim.percent + '%; background-color: ' + esc(dim.barColorHex) + '"></span></span>' +
              '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7D8EF] bg-white px-4 py-3">' +
          '<div class="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="ตัวกรองสถานะแฟ้มงาน 12 หมวด">' +
            dashModTabs.map(function (tab) {
              var isAct = homeDashModuleFilter === tab.id;
              return '<button type="button" role="tab" aria-selected="' + (isAct ? 'true' : 'false') + '" data-home-dash-filter="' + esc(tab.id) + '" class="whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ' +
                (isAct ? 'border-[#742B90] bg-[#742B90] text-white' : 'border-[#D5B9E1] bg-[#FAF6FB] text-[#431853] hover:bg-[#F4ECF7]') + '">' + esc(tab.label) + '</button>';
            }).join('') +
          '</div>' +
          '<span id="home-dash-mod-count" class="text-xs font-semibold text-zinc-500 tabular-nums whitespace-nowrap">แสดง ' + filterDashboardModules(homeDashModuleFilter).length + ' / ' + summary.totalModules + ' หมวด</span>' +
        '</div>' +
        '<div class="overflow-x-auto">' +
          '<table class="km-table min-w-[540px]">' +
            '<caption class="sr-only">สรุปสถานะแฟ้มงานครูทั้ง 12 หมวดจากข้อมูลจริงในระบบ</caption>' +
            '<thead><tr><th scope="col" class="w-10">#</th><th scope="col">หมวดแฟ้มงาน (คลิกเปิดรายละเอียด)</th><th scope="col">หลักฐาน</th><th scope="col">สถานะ</th><th scope="col" class="text-right">เปิดดู</th></tr></thead>' +
            '<tbody id="home-dash-modules-tbody">' + renderDashModulesRowsHtml(homeDashModuleFilter) + '</tbody>' +
          '</table>' +
        '</div>' +
      '</section>';

      var workloadDistributionHtml = workloadItems.length === 0
        ? '<div class="py-6 text-center text-xs text-zinc-500">ยังไม่มีข้อมูลภาระงานในขณะนี้</div>'
        : workloadItems.map(function (item) {
            var hours = Number(item.hoursPerWeek) || 0;
            var sharePct = summary.totalTeachingHours > 0 ? Math.round((hours / summary.totalTeachingHours) * 100) : 0;
            return '<button type="button" data-nav="home-workload" class="group block w-full rounded-xl border border-[#E7D8EF] bg-[#FAF6FB]/65 px-3.5 py-2.5 text-left transition hover:border-[#742B90] hover:bg-white">' +
              '<span class="flex items-start justify-between gap-2">' +
                '<span class="min-w-0 flex-1">' +
                  '<span class="block truncate text-[11px] font-semibold text-[#742B90]">' + esc(item.category) + '</span>' +
                  '<span class="mt-0.5 block truncate text-xs font-bold text-[#2A0F35] group-hover:text-[#742B90]">' + esc(item.taskTitle) + '</span>' +
                '</span>' +
                '<span class="shrink-0 font-mono text-xs font-bold text-[#742B90] tabular-nums">' + hours + ' ชม. <span class="text-[10px] font-normal text-zinc-500">(' + sharePct + '%)</span></span>' +
              '</span>' +
              '<span class="mt-2 block h-1.5 w-full overflow-hidden rounded-full bg-[#EFE6F5]"><span class="block h-full rounded-full bg-[#742B90]" style="width: ' + sharePct + '%"></span></span>' +
            '</button>';
          }).join('');

      var analyticsRightHtml = '<div class="flex flex-col gap-5 lg:col-span-5">' +
        '<section aria-label="ผลการดำเนินงาน 5 ด้านและความครบถ้วนรายวิชา" class="km-card">' +
          '<div class="km-card-head-soft">' +
            '<h2 class="km-h2 flex items-center gap-2">' + svgIcon('bar-chart-3', 'h-4 w-4 shrink-0 text-[#742B90]') + '<span>ระดับผลการดำเนินงาน 5 ด้าน</span></h2>' +
            '<span class="font-mono text-[11px] font-semibold text-[#742B90]">จากข้อมูลจริง</span>' +
          '</div>' +
          '<div class="space-y-4 p-4">' +
            '<div class="grid grid-cols-5 items-end gap-2 pt-1">' +
              summary.performanceBars.map(function (bar) {
                var bh = Math.max(20, Math.round((bar.percent / 100) * 80));
                return '<button type="button" data-open-topic="' + esc(bar.targetTopicId) + '" class="group flex flex-col items-center text-center">' +
                  '<span class="mb-1 font-mono text-[11px] font-bold text-[#2A0F35] tabular-nums">' + bar.percent + '%</span>' +
                  '<span class="flex h-20 w-full items-end justify-center rounded-lg bg-zinc-100 p-1"><span class="block w-full rounded-md transition-opacity group-hover:opacity-85" style="height: ' + bh + 'px; background-color: ' + esc(bar.colorHex) + '"></span></span>' +
                  '<span class="mt-1.5 block text-[10.5px] font-semibold leading-tight text-zinc-700 group-hover:text-[#742B90]">' + esc(bar.label) + '</span>' +
                '</button>';
              }).join('') +
            '</div>' +
            '<div class="space-y-2.5 border-t border-[#E7D8EF] pt-3.5">' +
              summary.verifiedCurriculumBars.map(function (it) {
                return '<button type="button" data-open-topic="' + esc(it.topicId) + '" class="group block w-full text-left">' +
                  '<span class="flex items-center justify-between gap-2 text-xs"><span class="truncate font-semibold text-zinc-700 group-hover:text-[#742B90]">' + esc(it.label) + '</span><span class="shrink-0 font-mono text-[11px] font-bold text-[#2A0F35] tabular-nums">' + esc(it.valueLabel) + '</span></span>' +
                  '<span class="mt-1 block h-2 w-full overflow-hidden rounded-full bg-zinc-100"><span class="block h-full rounded-full" style="width: ' + it.percent + '%; background-color: ' + esc(it.colorHex) + '"></span></span>' +
                '</button>';
              }).join('') +
            '</div>' +
            '<div class="grid grid-cols-2 gap-2 border-t border-[#E7D8EF] pt-3 text-xs tabular-nums">' +
              '<div class="rounded-lg bg-[#FAF6FB] px-3 py-2"><div class="text-[11px] text-zinc-500">โครงสร้างคะแนน K : P : A</div><div class="mt-0.5 font-mono font-bold text-[#742B90]">60 : 20 : 20</div></div>' +
              '<div class="rounded-lg bg-[#FAF6FB] px-3 py-2"><div class="text-[11px] text-zinc-500">อัตราส่วนระหว่างเรียน : ปลายภาค</div><div class="mt-0.5 font-mono font-bold text-[#2A0F35]">70 : 30</div></div>' +
            '</div>' +
          '</div>' +
        '</section>' +
        '<section id="home-section-workload" aria-label="สัดส่วนภาระงานประจำสัปดาห์" class="km-card flex-1 scroll-mt-20">' +
          '<div class="km-card-head-soft">' +
            '<h2 class="km-h2 flex items-center gap-2">' + svgIcon('clipboard-list', 'h-4 w-4 shrink-0 text-[#742B90]') + '<span>สัดส่วนภาระงานประจำสัปดาห์ (' + summary.totalTeachingHours + ' ชม.)</span></h2>' +
            '<button type="button" data-nav="home-workload" class="km-btn-secondary shrink-0 whitespace-nowrap">ดูทั้งหมด</button>' +
          '</div>' +
          '<div class="space-y-2.5 p-4">' + workloadDistributionHtml + '</div>' +
        '</section>' +
      '</div>';

      var analyticsGridHtml = '<section id="home-section-analytics" aria-label="สรุปวิเคราะห์และสถานะแฟ้มงาน" class="grid gap-5 lg:grid-cols-12 scroll-mt-20">' +
        analyticsLeftHtml +
        analyticsRightHtml +
      '</section>';

      var pdfStripHtml = pdfDocs.length === 0 ? '' :
        '<section id="home-section-pdf" class="km-card scroll-mt-20">' +
          '<div class="km-card-head-soft">' +
            '<h2 class="km-h2 flex items-center gap-2">' + svgIcon('file-text', 'h-4 w-4 text-[#742B90]') + '<span>เอกสารต้นฉบับจริง (ไฟล์ PDF ต้นฉบับ · ภาคเรียนที่ 2/2569)</span></h2>' +
            '<button type="button" data-open-topic="d3-tsar" class="km-btn-secondary shrink-0 whitespace-nowrap"><span>เปิดคลังเอกสาร PDF ทั้งหมด</span>' + svgIcon('arrow-right', 'h-3.5 w-3.5') + '</button>' +
          '</div>' +
          '<div class="km-card-body grid gap-3 sm:grid-cols-2 lg:grid-cols-4">' +
            pdfDocs.map(function (doc) {
              var isLessonPlan = doc.id === 'pdf-plan-s22107' || doc.id === 'pdf-plan-s23105';
              var detailAttr = isLessonPlan
                ? ('data-open-lesson-subject="' + (doc.id === 'pdf-plan-s23105' ? 'S23105' : 'S22107') + '"')
                : ('data-open-syllabus="' + (doc.id === 'pdf-syllabus-s23105' ? 'S23105' : 'S22107') + '"');
              return '<article class="flex flex-col justify-between rounded-xl border border-[#E7D8EF] bg-[#FAF6FB]/75 p-4">' +
                '<div>' +
                  '<div class="flex items-center justify-between gap-2 text-xs font-bold text-[#742B90]"><span>' + esc(doc.subjectCode) + '</span><span class="text-[11px] font-semibold text-zinc-600 tabular-nums">' + esc(doc.pageCount) + ' หน้า</span></div>' +
                  '<h3 class="km-h3 mt-1.5">' + esc(doc.title) + '</h3>' +
                  '<p class="km-prose mt-1 text-xs text-zinc-600">' + esc(doc.summary) + '</p>' +
                '</div>' +
                '<div class="mt-3 flex items-center justify-between border-t border-[#E7D8EF] pt-2.5 text-xs font-semibold">' +
                  '<a href="' + esc(safeUrl(doc.url)) + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-[#742B90] hover:underline whitespace-nowrap"><span>เปิดอ่าน PDF</span>' + svgIcon('external-link', 'h-3 w-3') + '</a>' +
                  '<button type="button" ' + detailAttr + ' class="text-zinc-600 hover:text-[#742B90] hover:underline whitespace-nowrap">ดูรายละเอียดในเว็บ</button>' +
                '</div>' +
              '</article>';
            }).join('') +
          '</div>' +
        '</section>';

      var rootDriveUrl = activityConfig2FolderUrl || getDriveFolderUrl((state.sync && state.sync.driveFolderId) || ACTIVITY_ROOT_FOLDER_ID);
      var allKmCatalog = buildHomeKmCatalogEntries(state.topics || [], 'all', '');

      function renderKmCardsHtml() {
        var entries = buildHomeKmCatalogEntries(state.topics || [], homeKmCategory, homeKmSearch);
        if (entries.length === 0) {
          return '<div class="col-span-full flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D5B9E1] bg-[#FAF6FB]/60 px-4 py-10 text-center">' +
            '<p class="m-0 text-sm font-semibold text-[#2A0F35]">ไม่พบรายการความรู้หรือหลักฐานที่ตรงกับคำค้นหา</p>' +
            '<p class="mt-1 text-xs text-zinc-600">ลองเปลี่ยนหมวดหมู่หรือล้างคำค้นหาเพื่อดูรายการทั้งหมด</p>' +
            '<button type="button" id="home-km-reset-btn" class="km-btn-secondary mt-3">แสดงรายการทั้งหมด</button>' +
          '</div>';
        }
        return entries.map(function (entry) {
          var catTone = entry.category === 'articles' ? 'text-[#742B90]' : (entry.category === 'innovations' ? 'text-emerald-700' : 'text-amber-700');
          var submenuAttr = entry.subMenu ? (' data-open-submenu="' + esc(entry.subMenu) + '"') : '';
          return '<article class="group flex flex-col justify-between rounded-xl border border-[#D5B9E1]/85 bg-white p-4 transition hover:border-[#742B90] hover:bg-[#FAF6FB]/45">' +
            '<div>' +
              '<div class="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">' +
                '<span class="' + catTone + '">' + esc(entry.categoryLabel) + '</span>' +
                '<span aria-hidden="true" class="text-zinc-400">·</span>' +
                '<span class="text-zinc-500">' + esc(entry.kicker) + '</span>' +
              '</div>' +
              '<h3 class="mt-1.5 font-display text-sm font-bold leading-snug text-[#2A0F35] group-hover:text-[#742B90]">' + esc(entry.title) + '</h3>' +
              '<p class="mt-1.5 text-xs leading-relaxed text-zinc-600 line-clamp-3">' + esc(entry.summary) + '</p>' +
            '</div>' +
            '<div class="mt-4 flex items-center justify-between gap-2 border-t border-[#F1E8F6] pt-3">' +
              '<span class="text-[11px] font-medium text-zinc-500 tabular-nums">' + entry.evidenceCount + ' หลักฐาน' + (entry.attachmentCount > 0 ? (' · ' + entry.attachmentCount + ' ไฟล์แนบ') : '') + '</span>' +
              '<button type="button" data-open-topic="' + esc(entry.topicId) + '"' + submenuAttr + ' class="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#742B90] hover:underline whitespace-nowrap"><span>' + esc(entry.actionLabel) + '</span>' + svgIcon('arrow-right', 'h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5') + '</button>' +
            '</div>' +
          '</article>';
        }).join('');
      }

      var kmTabsHtml = HOME_KM_PILLAR_TABS.map(function (tab) {
        var count = tab.id === 'all' ? allKmCatalog.length : allKmCatalog.filter(function (it) { return it.category === tab.id; }).length;
        var act = homeKmCategory === tab.id;
        return '<button type="button" role="tab" aria-selected="' + (act ? 'true' : 'false') + '" data-home-km-tab="' + esc(tab.id) + '" class="whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ' +
          (act ? 'border-[#742B90] bg-[#742B90] text-white' : 'border-[#D5B9E1] bg-[#FAF6FB] text-[#431853] hover:bg-[#F4ECF7]') + '">' +
          '<span>' + esc(tab.label) + '</span><span class="ml-1 tabular-nums opacity-85">(' + count + ')</span></button>';
      }).join('');

      var kmHubHtml = '<section id="home-km-hub" aria-label="คลังความรู้และหลักฐานผลงาน KM" class="km-card scroll-mt-20">' +
        '<div class="km-card-head-soft">' +
          '<div class="min-w-0">' +
            '<h2 class="km-h2 flex items-center gap-2">' + svgIcon('book-open', 'h-4 w-4 shrink-0 text-[#742B90]') + '<span>คลังความรู้และหลักฐานผลงาน KM</span></h2>' +
            '<p class="mt-0.5 text-xs text-zinc-600">จำแนกตาม 3 หมวดหลัก: บทความและองค์ความรู้ · นวัตกรรมการสอน · การประเมินผลงานและ PA</p>' +
          '</div>' +
          '<span id="home-km-count" class="text-xs font-semibold text-[#6B4A7A] tabular-nums whitespace-nowrap">แสดง ' + allKmCatalog.length + ' / ' + allKmCatalog.length + ' รายการ</span>' +
        '</div>' +
        '<div class="flex flex-col gap-3 border-b border-[#E7D8EF] bg-white px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">' +
          '<div class="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="ตัวกรองหมวดหมู่ KM">' + kmTabsHtml + '</div>' +
          '<div class="relative w-full lg:w-72 shrink-0">' +
            '<label for="home-km-search" class="sr-only">ค้นหาบทความ นวัตกรรมการสอน หรือหลักฐานประเมินผลงาน</label>' +
            '<span class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-400">' + svgIcon('search', 'h-3.5 w-3.5') + '</span>' +
            '<input id="home-km-search" type="search" value="' + esc(homeKmSearch) + '" placeholder="ค้นหาบทความ นวัตกรรม หรือผลประเมิน..." class="km-input !mt-0 pl-9 text-xs" />' +
          '</div>' +
        '</div>' +
        '<div id="home-km-grid" class="grid gap-3.5 bg-[#FAF6FB]/45 p-4 sm:p-5 md:grid-cols-2 xl:grid-cols-3">' + renderKmCardsHtml() + '</div>' +
      '</section>';

      host.innerHTML = '<div class="km-page">' +
        '<section class="km-hero">' +
          '<div class="relative aspect-[2170/725] w-full overflow-hidden bg-[#5B2072]">' +
            (bannerUrl
              ? '<img src="' + esc(bannerUrl) + '" alt="แบนเนอร์ระบบจัดการความรู้ Teacher KMS ' + esc(p.fullName) + ' โรงเรียนนครสวรรค์" referrerpolicy="no-referrer" class="h-full w-full object-cover object-center" />'
              : '<div class="flex h-full items-center justify-center text-white font-display text-xl font-bold px-6 text-center">ระบบจัดการความรู้ Teacher KMS · ' + esc(p.fullName) + '</div>') +
          '</div>' +
          '<div class="flex flex-col justify-between gap-4 border-t border-[#E7D8EF] bg-white px-5 py-4 sm:px-6 sm:py-5 lg:flex-row lg:items-center">' +
            '<div class="min-w-0 space-y-1.5">' +
              '<p class="m-0 text-xs font-bold tracking-wide text-[#742B90]">' + esc(p.schoolName) + ' · ' + esc(subjectGroupShort) + ' · ภาคเรียนที่ 2/2569</p>' +
              '<h1 class="m-0 font-display text-xl font-bold tracking-tight text-[#2A0F35] sm:text-2xl">ระบบจัดการความรู้ (KM) และคลังหลักฐานผลงานครู</h1>' +
              '<p class="m-0 max-w-3xl text-sm leading-relaxed text-zinc-600">รวบรวมองค์ความรู้ทางการสอน นวัตกรรมการจัดการเรียนรู้ การประเมินผลผู้เรียน และหลักฐานประกอบการประเมิน PA ของ ' + esc(p.fullName) + '</p>' +
            '</div>' +
            '<div class="flex shrink-0 flex-wrap items-center gap-2">' +
              '<button type="button" data-home-jump="home-km-hub" class="km-btn-primary whitespace-nowrap shrink-0">' + svgIcon('book-open', 'h-3.5 w-3.5') + '<span>สำรวจคลังความรู้ KM</span></button>' +
              '<button type="button" data-nav="dashboard" class="km-btn-secondary whitespace-nowrap shrink-0">' + svgIcon('layout-dashboard', 'h-3.5 w-3.5') + '<span>Dashboard บูรณาการ</span></button>' +
              '<button type="button" data-home-jump="home-section-schedule" class="km-btn-secondary whitespace-nowrap shrink-0">' + svgIcon('calendar', 'h-3.5 w-3.5') + '<span>ตารางสอน 2/2569</span></button>' +
            '</div>' +
          '</div>' +
          '<div class="km-hero-foot grid grid-cols-1 divide-y divide-[#E7D8EF] !p-0 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">' +
            '<button type="button" data-nav="profile-personal" class="group flex items-center gap-3 px-4 py-3 text-left transition hover:bg-white/80">' +
              '<span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#742B90]/10 text-[#742B90] transition-colors group-hover:bg-[#742B90] group-hover:text-white">' + svgIcon('user', 'h-4 w-4') + '</span>' +
              '<span class="min-w-0 flex-1 block"><span class="block truncate text-xs font-bold text-[#2A0F35]">' + esc(p.fullName) + '</span><span class="mt-0.5 block truncate text-[11px] font-medium text-zinc-600">ครูผู้สอน · ' + esc(subjectGroupShort) + '</span></span>' +
            '</button>' +
            '<button type="button" data-nav="home-schedule" class="group flex items-center gap-3 px-4 py-3 text-left transition hover:bg-white/80">' +
              '<span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#742B90]/10 text-[#742B90] transition-colors group-hover:bg-[#742B90] group-hover:text-white">' + svgIcon('calendar', 'h-4 w-4') + '</span>' +
              '<span class="min-w-0 flex-1 block"><span class="block truncate text-xs font-bold text-[#2A0F35] tabular-nums">ตารางสอน 2/2569 (' + teachingPeriodCount + ' คาบ)</span><span class="mt-0.5 block truncate text-[11px] font-medium text-zinc-600 tabular-nums">รวม ' + schedule.length + ' รายการ · ' + summary.totalTeachingHours + ' ชม./สัปดาห์</span></span>' +
            '</button>' +
            '<button type="button" data-open-syllabus="S22107" class="group flex items-center gap-3 px-4 py-3 text-left transition hover:bg-white/80">' +
              '<span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#742B90]/10 text-[#742B90] transition-colors group-hover:bg-[#742B90] group-hover:text-white">' + svgIcon('book-open', 'h-4 w-4') + '</span>' +
              '<span class="min-w-0 flex-1 block"><span class="block truncate text-xs font-bold text-[#2A0F35]">รายวิชา ส22107</span><span class="mt-0.5 block truncate text-[11px] font-medium text-zinc-600 tabular-nums">เศรษฐศาสตร์ 2 (ม.2 · ' + s22Count + ' คาบ)</span></span>' +
            '</button>' +
            '<button type="button" data-open-syllabus="S23105" class="group flex items-center gap-3 px-4 py-3 text-left transition hover:bg-white/80">' +
              '<span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#742B90]/10 text-[#742B90] transition-colors group-hover:bg-[#742B90] group-hover:text-white">' + svgIcon('award', 'h-4 w-4') + '</span>' +
              '<span class="min-w-0 flex-1 block"><span class="block truncate text-xs font-bold text-[#2A0F35]">รายวิชา ส23105</span><span class="mt-0.5 block truncate text-[11px] font-medium text-zinc-600 tabular-nums">ศาสนา ศีลธรรมฯ 6 (ม.3 · ' + s23Count + ' คาบ)</span></span>' +
            '</button>' +
          '</div>' +
        '</section>' +

        kpiStripHtml +
        analyticsGridHtml +
        kmHubHtml +

        '<section id="home-section-schedule" class="km-card scroll-mt-20">' +
          '<div class="km-card-head">' +
            '<h2 class="km-h2-white flex items-center gap-2">' + svgIcon('calendar', 'h-4 w-4 text-[#FDE68A]') + '<span>ตารางสอน ภาคเรียนที่ 2 ปีการศึกษา 2569 (' + teachingPeriodCount + ' คาบสอน · ' + summary.totalTeachingHours + ' ชม./สัปดาห์)</span></h2>' +
            '<button type="button" data-nav="home-schedule" class="km-btn-hero-ghost shrink-0 whitespace-nowrap">ดูและจัดการตารางสอน</button>' +
          '</div>' +
          '<div class="km-card-body overflow-x-auto">' + briefScheduleHtml + '</div>' +
        '</section>' +

        pdfStripHtml +

        '<section id="home-section-photos" class="km-card scroll-mt-20">' +
          '<div class="km-card-head">' +
            '<h2 class="km-h2-white flex items-center gap-2">' +
              svgIcon('camera', 'h-4 w-4 text-[#FDE68A]') +
              '<span>ภาพกิจกรรมและหลักฐานประกอบการเรียนรู้</span>' +
              '<span id="home-albums-count-badge" class="rounded-md border border-white/30 bg-white/15 px-2 py-0.5 text-[11px] font-bold text-[#FDE68A] tabular-nums">' +
                (activityAlbums.length > 0 ? (activityAlbums.length + ' อัลบั้ม') : 'Google Drive') +
              '</span>' +
            '</h2>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<button type="button" id="home-randomize-albums-btn" class="km-btn-hero-ghost whitespace-nowrap shrink-0">' + svgIcon('sparkles', 'h-3.5 w-3.5 text-[#FDE68A]') + '<span>สุ่มหน้าปก</span></button>' +
              '<button type="button" id="home-sync-albums-btn" class="km-btn-hero-ghost whitespace-nowrap shrink-0">' + svgIcon('refresh-cw', 'h-3.5 w-3.5 text-[#FDE68A]' + (isSyncingAlbums ? ' animate-spin' : '')) + '<span>ซิงค์ Drive</span></button>' +
              '<a id="home-open-drive-btn" href="' + esc(rootDriveUrl) + '" target="_blank" rel="noopener noreferrer" class="km-btn-hero-gold whitespace-nowrap shrink-0"><span>เปิด Google Drive</span>' + svgIcon('external-link', 'h-3.5 w-3.5') + '</a>' +
            '</div>' +
          '</div>' +
          '<div id="activityGalleryGrid" class="km-card-body grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4"></div>' +
        '</section>' +
      '</div>';

      function refreshHomeDashModulesTable() {
        var tbody = host.querySelector('#home-dash-modules-tbody');
        var countEl = host.querySelector('#home-dash-mod-count');
        var filteredList = filterDashboardModules(homeDashModuleFilter);
        if (tbody) tbody.innerHTML = renderDashModulesRowsHtml(homeDashModuleFilter);
        if (countEl) countEl.textContent = 'แสดง ' + filteredList.length + ' / ' + summary.totalModules + ' หมวด';
        host.querySelectorAll('[data-home-dash-filter]').forEach(function (tabBtn) {
          var isAct = tabBtn.getAttribute('data-home-dash-filter') === homeDashModuleFilter;
          tabBtn.setAttribute('aria-selected', isAct ? 'true' : 'false');
          tabBtn.className = 'whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ' +
            (isAct ? 'border-[#742B90] bg-[#742B90] text-white' : 'border-[#D5B9E1] bg-[#FAF6FB] text-[#431853] hover:bg-[#F4ECF7]');
        });
      }

      host.querySelectorAll('[data-home-dash-filter]').forEach(function (btn) {
        btn.onclick = function () {
          homeDashModuleFilter = btn.getAttribute('data-home-dash-filter') || 'all';
          refreshHomeDashModulesTable();
        };
      });

      function refreshHomeKmGrid() {
        var gridEl = host.querySelector('#home-km-grid');
        var countEl = host.querySelector('#home-km-count');
        if (gridEl) gridEl.innerHTML = renderKmCardsHtml();
        if (countEl) {
          var filteredLen = buildHomeKmCatalogEntries(state.topics || [], homeKmCategory, homeKmSearch).length;
          countEl.textContent = 'แสดง ' + filteredLen + ' / ' + allKmCatalog.length + ' รายการ';
        }
        host.querySelectorAll('[data-home-km-tab]').forEach(function (tabBtn) {
          var isAct = tabBtn.getAttribute('data-home-km-tab') === homeKmCategory;
          tabBtn.setAttribute('aria-selected', isAct ? 'true' : 'false');
          tabBtn.className = 'whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ' +
            (isAct ? 'border-[#742B90] bg-[#742B90] text-white' : 'border-[#D5B9E1] bg-[#FAF6FB] text-[#431853] hover:bg-[#F4ECF7]');
        });
        var resetBtn = host.querySelector('#home-km-reset-btn');
        if (resetBtn) {
          resetBtn.onclick = function () {
            homeKmCategory = 'all';
            homeKmSearch = '';
            var searchInput = host.querySelector('#home-km-search');
            if (searchInput) searchInput.value = '';
            refreshHomeKmGrid();
          };
        }
      }

      host.querySelectorAll('[data-home-km-tab]').forEach(function (btn) {
        btn.onclick = function () {
          homeKmCategory = btn.getAttribute('data-home-km-tab') || 'all';
          refreshHomeKmGrid();
        };
      });

      var kmSearchInput = host.querySelector('#home-km-search');
      if (kmSearchInput) {
        kmSearchInput.oninput = function () {
          homeKmSearch = kmSearchInput.value || '';
          refreshHomeKmGrid();
        };
      }

      var resetBtnInit = host.querySelector('#home-km-reset-btn');
      if (resetBtnInit) {
        resetBtnInit.onclick = function () {
          homeKmCategory = 'all';
          homeKmSearch = '';
          if (kmSearchInput) kmSearchInput.value = '';
          refreshHomeKmGrid();
        };
      }

      host.querySelectorAll('[data-home-jump]').forEach(function (btn) {
        btn.onclick = function () {
          var targetId = btn.getAttribute('data-home-jump');
          if (!targetId) return;
          var targetEl = document.getElementById(targetId);
          if (targetEl && typeof targetEl.scrollIntoView === 'function') {
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        };
      });

      host.querySelectorAll('[data-open-syllabus]').forEach(function (btn) {
        btn.onclick = function () {
          var tab = btn.getAttribute('data-open-syllabus');
          if (tab === 'S22107' || tab === 'S23105') {
            activeSyllabusTab = tab;
            activeLessonSubMenu = 'syllabus';
            openTopic('d1-lesson-plan', false);
          }
        };
      });
      host.querySelectorAll('[data-open-lesson-subject]').forEach(function (btn) {
        btn.onclick = function () {
          var sub = btn.getAttribute('data-open-lesson-subject');
          if (sub === 'S22107' || sub === 'S23105') {
            activeLessonSubject = sub;
            activeLessonUnitNumber = 1;
            activeLessonSubMenu = 'plans';
            openTopic('d1-lesson-plan', false);
          }
        };
      });
      host.querySelectorAll('[data-home-sch-filter]').forEach(function (btn) {
        btn.onclick = function () {
          homeSchFilter = btn.getAttribute('data-home-sch-filter') || 'all';
          renderHomeView(host);
        };
      });
      var syncSvg = host.querySelector('#home-sync-albums-btn svg');
      if (syncSvg) syncSvg.id = 'home-sync-albums-icon';
      var randBtn = host.querySelector('#home-randomize-albums-btn');
      if (randBtn) randBtn.onclick = randomizeActivityCovers;
      var syncBtn = host.querySelector('#home-sync-albums-btn');
      if (syncBtn) syncBtn.onclick = function () { fetchActivityAlbumsFromCloud(true); };

      if (!albumRegistryListenerBound) {
        albumRegistryListenerBound = true;
        window.addEventListener('km-drive-registry-updated', function (e) {
          if (!document.getElementById('activityGalleryGrid')) return;
          var photoFolds = e && e.detail && e.detail.photoFolders;
          if (!Array.isArray(photoFolds)) return;
          var fid = (state.sync && state.sync.driveFolderId) || ACTIVITY_ROOT_FOLDER_ID;
          var mapped = mapConfig2ActivityFolder(photoFolds, fid, activityAlbums);
          if (mapped.folderUrl) activityConfig2FolderUrl = mapped.folderUrl;
          if (mapped.hasSubfolderAlbums && mapped.albums.length > 0) {
            activityAlbums = mapped.albums;
            activityAlbumsLoaded = true;
            saveCachedActivityAlbums(activityAlbums);
            renderActivityAlbumsGrid();
          }
        });
      }
      renderActivityAlbumsGrid();
      fetchActivityAlbumsFromCloud(false);
    }

    function renderDonutSvg(percent) {
      var clamped = Math.max(0, Math.min(100, percent));
      var r = 36, circ = 2 * Math.PI * r, dash = (clamped / 100) * circ;
      return '<svg viewBox="0 0 92 92" class="h-24 w-24 shrink-0 -rotate-90" role="img" aria-label="ความก้าวหน้า 12 หมวดงาน ' + clamped + '%">' +
        '<circle cx="46" cy="46" r="' + r + '" fill="none" stroke="#E7D8EF" stroke-width="11" />' +
        '<circle cx="46" cy="46" r="' + r + '" fill="none" stroke="#16A34A" stroke-width="11" stroke-linecap="round" stroke-dasharray="' + dash.toFixed(2) + ' ' + circ.toFixed(2) + '" />' +
      '</svg>';
    }

    function flattenEvidenceRows() {
      var rows = [];
      (state.topics || []).forEach(function (t) {
        (t.evidenceRows || []).forEach(function (ev) { rows.push({ topic: t, ev: ev }); });
      });
      return rows;
    }

    function renderDashEvidenceTableHtml() {
      var allRows = flattenEvidenceRows();
      var q = dashEvSearch.trim().toLowerCase();
      var filtered = allRows.filter(function (r) {
        var mt = dashEvType === 'all' || r.ev.fileType === dashEvType;
        var mq = !q || String(r.ev.title || '').toLowerCase().indexOf(q) >= 0 || String(r.topic.menuTitle || '').toLowerCase().indexOf(q) >= 0 || String(r.ev.note || '').toLowerCase().indexOf(q) >= 0;
        return mt && mq;
      });
      var summaryLabel = '<span id="dash-ev-count-label" class="text-xs font-semibold text-zinc-600 tabular-nums">แสดง ' + filtered.length + ' / ' + allRows.length + ' รายการ</span>';
      if (filtered.length === 0) {
        return summaryLabel + '<div class="mt-3 rounded-xl border border-[#E7D8EF] bg-[#FAF6FB] py-12 text-center text-sm text-zinc-500">ไม่พบรายการหลักฐานที่ตรงกับคำค้นหา</div>';
      }
      var rowsHtml = filtered.map(function (r, idx) {
        var href = safeUrl(r.ev.linkUrl);
        var stTone = r.ev.status === 'ครบถ้วน' ? 'text-emerald-700' : (r.ev.status === 'กำลังดำเนินการ' ? 'text-amber-700' : 'text-zinc-600');
        return '<tr class="hover:bg-[#FAF6FB]">' +
          '<td class="px-3.5 py-2.5 font-mono text-zinc-500 tabular-nums">' + (idx + 1) + '</td>' +
          '<td class="px-3.5 py-2.5"><div class="font-bold text-[#2A0F35]">' + esc(r.ev.title) + '</div>' + (r.ev.note ? '<div class="text-[11px] text-zinc-500">' + esc(r.ev.note) + '</div>' : '') + '</td>' +
          '<td class="px-3.5 py-2.5"><button type="button" data-open-topic="' + esc(r.topic.id) + '" class="cursor-pointer text-left font-semibold text-[#742B90] hover:underline">' + esc(r.topic.menuTitle) + '</button></td>' +
          '<td class="px-3.5 py-2.5 whitespace-nowrap">' + esc(r.ev.fileType) + '</td>' +
          '<td class="px-3.5 py-2.5 font-mono whitespace-nowrap tabular-nums">' + esc(r.ev.recordedDate) + '</td>' +
          '<td class="px-3.5 py-2.5 whitespace-nowrap font-semibold ' + stTone + '">' + esc(r.ev.status) + '</td>' +
          '<td class="px-3.5 py-2.5 text-right whitespace-nowrap">' +
            (href ? '<a href="' + esc(href) + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 font-semibold text-[#742B90] hover:underline"><span>เปิด</span>' + svgIcon('external-link', 'h-3 w-3') + '</a>' : '—') +
          '</td>' +
        '</tr>';
      }).join('');
      return '<div class="mb-2 flex items-center justify-end">' + summaryLabel + '</div>' +
        '<div class="km-table-wrap"><table class="km-table min-w-[680px]">' +
          '<caption class="sr-only">คลังหลักฐานและเอกสารอ้างอิงทั้ง 12 หมวดงานครู</caption>' +
          '<thead><tr><th scope="col" class="w-12">ที่</th><th scope="col">รายการหลักฐาน</th><th scope="col">หมวดแฟ้มงาน</th><th scope="col">ประเภท</th><th scope="col">วันที่บันทึก</th><th scope="col">สถานะ</th><th scope="col" class="text-right">เชื่อมโยง</th></tr></thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
        '</table></div>';
    }

    function renderDashboardView(host) {
      var summary = computeDashboardSummary();
      var p = state.profile || {};
      var driveUrl = getDriveFolderUrl((state.sync && state.sync.driveFolderId) || ACTIVITY_ROOT_FOLDER_ID);
      var av = safeUrl(p.avatarUrl);
      var posLine = p.academicStanding ? ('ตำแหน่ง ' + p.position + ' (' + p.academicStanding + ')') : ('ตำแหน่ง ' + p.position);
      var allTopics = state.topics || [];

      var heroHtml = '<section class="km-hero">' +
        '<div class="km-hero-head">' +
          '<div class="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">' +
            '<div class="flex items-center gap-3">' +
              schoolLogoHtml('h-12 w-12 shrink-0 rounded-full bg-white p-0.5 object-contain shadow-sm') +
              '<div>' +
                '<div class="km-hero-eyebrow text-[#FDE68A]">' + esc(p.schoolName) + ' · ' + esc(p.affiliation) + '</div>' +
                '<h1 class="km-hero-title">ระบบแฟ้มงานครูและ Dashboard ผลงาน</h1>' +
                '<p class="km-hero-sub">เส้นทางการพัฒนาคุณภาพครู → สู่ผลลัพธ์ที่ดีของผู้เรียน · ส22107 เศรษฐศาสตร์ 2 · ส23105 ศาสนาฯ 6</p>' +
              '</div>' +
            '</div>' +
            '<div class="flex flex-col items-start gap-2 lg:items-end shrink-0">' +
              '<span class="inline-flex items-center gap-1.5 rounded-full border border-[#FDE68A]/50 bg-white/15 px-3 py-1 text-[11px] font-bold text-[#FDE68A]">' + svgIcon('sparkles', 'h-3.5 w-3.5') + '<span>Integrated Framework: ADDIE + PLC + CIPP + IPOO + KPI/PA</span></span>' +
              '<div class="flex flex-wrap items-center gap-2">' +
                '<button type="button" data-nav="profile-personal" class="km-btn-hero-ghost">' + svgIcon('user', 'h-3.5 w-3.5 text-[#FDE68A]') + '<span>ประวัติครูผู้สอน</span></button>' +
                '<a href="' + esc(driveUrl) + '" target="_blank" rel="noopener noreferrer" class="km-btn-hero-gold">' + svgIcon('folder-open', 'h-3.5 w-3.5') + '<span>Google Drive</span></a>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="km-hero-foot flex flex-col justify-between gap-3 sm:flex-row sm:items-center">' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<button type="button" data-dash-subview="overview" class="' + (activeDashSubView === 'overview' ? 'km-btn-primary' : 'km-btn-secondary') + '">โครงสร้างบูรณาการ (3 คอลัมน์)</button>' +
            '<button type="button" data-dash-subview="portfolio" class="' + (activeDashSubView === 'portfolio' ? 'km-btn-primary' : 'km-btn-secondary') + '">แฟ้มงาน ' + summary.totalModules + ' หมวด</button>' +
            '<button type="button" data-dash-subview="evidence" class="' + (activeDashSubView === 'evidence' ? 'km-btn-primary' : 'km-btn-secondary') + '">คลังหลักฐาน (' + summary.totalEvidence + ')</button>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-3 text-xs text-zinc-600 tabular-nums">' +
            '<span>ตรวจแผนฯ 2 วิชา: <strong class="text-emerald-700">29/30 (ดีมาก)</strong></span>' +
            '<span aria-hidden="true">·</span>' +
            '<span>PDF ต้นฉบับ: <strong class="text-[#742B90]">' + summary.totalPdfCount + ' ฉบับ (' + summary.totalPdfPages + ' หน้า)</strong></span>' +
          '</div>' +
        '</div>' +
      '</section>';

      var bodyHtml = '';
      if (activeDashSubView === 'portfolio') {
        var fTopics = allTopics.filter(function (t) { return dashPortfolioStatus === 'all' || t.status === dashPortfolioStatus; });
        var stList = ['all', 'ครบถ้วน', 'กำลังดำเนินการ', 'รอตรวจสอบ'];
        bodyHtml = '<section class="km-card">' +
          '<div class="km-card-head-soft">' +
            '<div><div class="km-hero-eyebrow text-[#742B90]">TEACHER E-PORTFOLIO · แฟ้มงานครู 12 หมวด</div><h2 class="km-h2 mt-0.5">แฟ้มงานทั้งหมด (' + fTopics.length + ' / ' + summary.totalModules + ' หมวด)</h2></div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              stList.map(function (st) {
                var act = dashPortfolioStatus === st;
                return '<button type="button" data-dash-portfolio-status="' + esc(st) + '" class="' + (act ? 'km-btn-primary' : 'km-btn-secondary') + '">' + esc(st === 'all' ? 'ทั้งหมด' : st) + '</button>';
              }).join('') +
              '<button type="button" data-dash-subview="overview" class="km-btn-secondary">' + svgIcon('arrow-left', 'h-3.5 w-3.5') + '<span>กลับโครงสร้าง 3 คอลัมน์</span></button>' +
            '</div>' +
          '</div>' +
          '<div class="km-card-body">' +
            (fTopics.length === 0
              ? '<div class="py-12 text-center text-sm text-zinc-500">ไม่พบหมวดงานในสถานะที่เลือก</div>'
              : '<div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">' + fTopics.map(function (t) {
                  var sb = t.status === 'ครบถ้วน' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : (t.status === 'กำลังดำเนินการ' ? 'border-amber-200 bg-amber-50 text-amber-700' : 'border-zinc-200 bg-zinc-100 text-zinc-700');
                  return '<button type="button" data-open-topic="' + esc(t.id) + '" class="flex flex-col justify-between rounded-xl border border-[#D5B9E1] bg-[#FAF6FB]/65 p-4 text-left transition hover:border-[#742B90] hover:bg-white hover:shadow-xs">' +
                    '<span class="block w-full"><span class="flex items-center justify-between gap-2"><span class="text-xl leading-none" aria-hidden="true">' + esc(getTopicEmoji(t.id, t.menuTitle) || '📄') + '</span><span class="rounded-md border px-2 py-0.5 text-[11px] font-bold ' + sb + '">' + esc(t.status) + '</span></span>' +
                    '<span class="mt-2.5 block text-sm font-bold text-[#2A0F35]">' + esc(t.menuTitle) + '</span><span class="mt-1 block line-clamp-2 text-xs text-zinc-600">' + esc(t.description) + '</span></span>' +
                    '<span class="mt-3 flex w-full items-center justify-between border-t border-[#E7D8EF] pt-2.5 text-[11px] font-semibold text-[#742B90]"><span class="truncate tabular-nums">' + (t.evidenceRows || []).length + ' หลักฐาน · ' + esc(t.indicatorCode || t.domainTitle) + '</span><span class="shrink-0">เปิดดู →</span></span>' +
                  '</button>';
                }).join('') + '</div>') +
          '</div>' +
        '</section>';
      } else if (activeDashSubView === 'evidence') {
        var allR = flattenEvidenceRows();
        var fTypes = ['all'];
        allR.forEach(function (r) { if (r.ev.fileType && fTypes.indexOf(r.ev.fileType) < 0) fTypes.push(r.ev.fileType); });
        bodyHtml = '<section class="km-card">' +
          '<div class="km-card-head-soft sm:items-end">' +
            '<div><div class="km-hero-eyebrow text-[#742B90]">EVIDENCE BANK · หลักฐานเชิงประจักษ์</div><h2 class="km-h2 mt-0.5">คลังหลักฐานและเอกสารอ้างอิง (' + allR.length + ' รายการ)</h2></div>' +
            '<div class="flex flex-wrap items-center gap-2">' +
              '<input id="dash-ev-search-input" type="search" aria-label="ค้นหาชื่อเอกสาร หรือหมวดแฟ้มงาน" value="' + esc(dashEvSearch) + '" placeholder="ค้นหาชื่อเอกสาร หรือหมวด..." class="km-input mt-0 w-auto py-1.5 text-xs" />' +
              '<select id="dash-ev-type-select" aria-label="กรองตามประเภทไฟล์" class="km-input mt-0 w-auto py-1.5 text-xs">' +
                fTypes.map(function (ft) { return '<option value="' + esc(ft) + '" ' + (dashEvType === ft ? 'selected' : '') + '>' + esc(ft === 'all' ? 'ทุกประเภทไฟล์' : ft) + '</option>'; }).join('') +
              '</select>' +
              '<button type="button" data-dash-subview="overview" class="km-btn-secondary">' + svgIcon('arrow-left', 'h-3.5 w-3.5') + '<span>กลับโครงสร้าง 3 คอลัมน์</span></button>' +
            '</div>' +
          '</div>' +
          '<div id="dash-ev-results-host" class="km-card-body">' + renderDashEvidenceTableHtml() + '</div>' +
        '</section>';
      } else {
        var activeFwObj = INTEGRATED_FRAMEWORK_PILLARS.find(function (f) { return f.id === activeDashFramework; }) || null;

        var centerCol = '<section class="km-card flex flex-col xl:col-span-8">' +
          '<div class="km-card-head justify-center"><h2 class="km-h2-white text-center">กรอบการพัฒนางานครูแบบบูรณาการ (Integrated Framework)</h2></div>' +
          '<div class="km-card-body space-y-4 p-3.5">' +
            '<div>' +
              '<div class="mb-2 flex items-center justify-between gap-2 text-[11px]"><span class="font-bold text-[#431853]">5 เสาหลักกรอบการพัฒนา (คลิกเพื่อไฮไลต์หมวดงานที่เกี่ยวข้อง)</span>' + (activeDashFramework !== 'all' ? '<button type="button" data-dash-framework="all" class="font-bold text-[#742B90] hover:underline">แสดงทั้งหมด</button>' : '') + '</div>' +
              '<div class="grid grid-cols-2 gap-1.5 sm:grid-cols-5">' +
                INTEGRATED_FRAMEWORK_PILLARS.map(function (pl) {
                  var isAct = activeDashFramework === pl.id;
                  return '<button type="button" data-dash-framework="' + esc(pl.id) + '" aria-pressed="' + isAct + '" class="flex flex-col overflow-hidden rounded-xl border text-center transition ' + (isAct ? 'border-[#742B90] ring-2 ring-[#742B90]/35 shadow-sm' : pl.cardClass) + '">' +
                    '<span class="block w-full bg-gradient-to-r ' + pl.headerBgClass + ' px-1.5 py-1.5 font-display text-xs font-bold tracking-tight text-white">' + esc(pl.code) + '</span>' +
                    '<span class="flex flex-1 items-center justify-center px-1.5 py-2 text-[10.5px] font-semibold leading-snug text-[#2A0F35]">' + esc(pl.titleTh) + '</span>' +
                  '</button>';
                }).join('') +
              '</div>' +
              (activeFwObj ? '<div class="mt-2 rounded-lg border border-[#D5B9E1] bg-[#FAF6FB] px-3 py-1.5 text-[11px] text-[#431853]"><strong class="text-[#742B90]">' + esc(activeFwObj.code) + ':</strong> <span>' + esc(activeFwObj.detail) + '</span></div>' : '') +
            '</div>' +
            '<div class="rounded-2xl border border-[#E7D8EF] bg-[#FAF6FB]/75 p-3">' +
              '<div class="mb-2.5 flex flex-wrap items-center justify-between gap-2"><span class="text-xs font-bold text-[#742B90]">วงจรพัฒนาคุณภาพ PDCA (คลิกขั้นเพื่อกรองหมวดงาน)</span>' + (activeDashboardPhase !== 'all' ? '<button type="button" data-dash-pdca="all" class="rounded-md border border-[#D5B9E1] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#742B90] hover:bg-[#F4ECF7]">แสดงครบ 4 ขั้น</button>' : '<span class="text-[11px] text-zinc-500">Plan → Do → Check → Act</span>') + '</div>' +
              '<div class="mb-3 flex items-center justify-center gap-3 rounded-xl border border-[#B98CCA] bg-gradient-to-r from-[#531D69] via-[#742B90] to-[#814297] px-3.5 py-2.5 text-white shadow-xs">' +
                (av ? '<img src="' + esc(av) + '" alt="' + esc(p.fullName) + '" referrerpolicy="no-referrer" class="h-10 w-10 shrink-0 rounded-full border-2 border-[#FDE68A] object-cover object-top bg-white" />' : '<span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#FDE68A] bg-white/15 text-[#FDE68A]">' + svgIcon('user', 'h-5 w-5') + '</span>') +
                '<div class="min-w-0 text-left"><div class="text-[10px] font-bold uppercase tracking-wider text-[#FDE68A]">แกนกลางการพัฒนางาน</div><div class="font-display text-xs font-bold leading-snug sm:text-sm">การจัดการเรียนรู้สู่การพัฒนาผู้เรียนอย่างมีคุณภาพ</div></div>' +
              '</div>' +
              '<div class="grid gap-2.5 sm:grid-cols-2">' +
                PDCA_STAGES.map(function (st) {
                  var isAct = activeDashboardPhase === st.code;
                  var modCount = summary.modules.filter(function (m) { return m.pdca.indexOf(st.code) >= 0; }).length;
                  return '<button type="button" data-dash-pdca="' + esc(st.code) + '" aria-pressed="' + isAct + '" class="flex flex-col rounded-xl border p-3 text-left transition ' + st.cardTone + (isAct ? ' ring-2 ring-[#742B90] shadow-sm' : '') + '">' +
                    '<span class="flex w-full items-center justify-between gap-2 border-b border-black/10 pb-2"><span class="flex items-center gap-2"><span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-display text-xs font-bold ' + st.badgeTone + '">' + esc(st.code) + '</span><span class="block"><span class="block font-display text-xs font-bold text-[#2A0F35]">' + esc(st.nameEn) + ' · ' + esc(st.titleTh) + '</span><span class="block text-[10px] text-zinc-600">' + esc(st.subtitleTh) + '</span></span></span><span class="font-mono text-[10px] font-bold text-[#742B90] tabular-nums">' + modCount + ' หมวด</span></span>' +
                    '<span class="mt-2 block space-y-1">' + st.bullets.map(function (b) { return '<span class="flex items-start gap-1.5 text-[11px] leading-snug text-zinc-700"><span class="mt-1.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full" style="background-color: ' + esc(st.accentHex) + '"></span><span>' + esc(b) + '</span></span>'; }).join('') + '</span>' +
                  '</button>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<div class="rounded-2xl border border-[#D5B9E1] bg-white p-3">' +
              '<div class="mb-2.5 flex items-center justify-center"><span class="rounded-full bg-[#742B90] px-4 py-1 font-display text-xs font-bold text-white shadow-2xs">ผลลัพธ์ที่เกิดขึ้น</span></div>' +
              '<div class="grid gap-3 sm:grid-cols-2">' +
                '<div class="rounded-xl border border-sky-200 bg-sky-50/70 p-3"><h3 class="km-h3 flex items-center gap-1.5 text-xs text-sky-950">' + svgIcon('teacher-prof-dev', 'h-4 w-4 text-sky-700') + '<span>' + esc(OUTCOME_PILLARS.teacher.title) + '</span></h3><ul class="mt-2 space-y-1 text-[11px] text-zinc-700">' + OUTCOME_PILLARS.teacher.bullets.map(function (it) { return '<li class="flex items-start gap-1.5"><span class="mt-0.5 shrink-0 text-sky-600">' + svgIcon('check', 'h-3 w-3') + '</span><span>' + esc(it) + '</span></li>'; }).join('') + '</ul></div>' +
                '<div class="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3"><h3 class="km-h3 flex items-center gap-1.5 text-xs text-emerald-950">' + svgIcon('student-works', 'h-4 w-4 text-emerald-700') + '<span>' + esc(OUTCOME_PILLARS.student.title) + '</span></h3><ul class="mt-2 space-y-1 text-[11px] text-zinc-700">' + OUTCOME_PILLARS.student.bullets.map(function (it) { return '<li class="flex items-start gap-1.5"><span class="mt-0.5 shrink-0 text-emerald-600">' + svgIcon('check', 'h-3 w-3') + '</span><span>' + esc(it) + '</span></li>'; }).join('') + '</ul></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</section>';

        var rightCol = '<aside class="flex flex-col gap-3.5 xl:col-span-4">' +
          '<section class="km-card">' +
            '<div class="km-card-head justify-between"><h2 class="km-h2-white flex items-center gap-1.5">' + svgIcon('layout-dashboard', 'h-4 w-4 text-[#FDE68A]') + '<span>Dashboard ภาพรวมผลงานครู</span></h2><button type="button" data-nav="profile-personal" class="km-btn-hero-ghost px-2 py-1 text-[11px]">ประวัติครู</button></div>' +
            '<div class="km-card-body flex items-center gap-3 p-3.5">' +
              (av ? '<img src="' + esc(av) + '" alt="' + esc(p.fullName) + '" referrerpolicy="no-referrer" class="h-14 w-14 shrink-0 rounded-full border-2 border-[#B98CCA] object-cover object-top bg-[#FAF6FB]" />' : '<div class="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[#B98CCA] bg-[#FAF6FB] text-[#742B90]">' + svgIcon('user', 'h-6 w-6') + '</div>') +
              '<div class="min-w-0 flex-1"><div class="truncate font-display text-sm font-bold text-[#2A0F35]">' + esc(p.fullName) + '</div><div class="truncate text-[11px] font-medium text-zinc-700">' + esc(posLine) + ' · ' + esc(p.subjectGroup) + '</div><div class="mt-1 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#742B90]">' + svgIcon('calendar', 'h-3.5 w-3.5') + '<span>ภาคเรียนที่ 2 ปีการศึกษา 2569</span></div></div>' +
            '</div>' +
          '</section>' +
          '<section class="km-card">' +
            '<div class="km-card-head-soft"><h3 class="km-h3 text-xs">ความก้าวหน้า 12 หมวดงาน</h3><button type="button" data-dash-subview="portfolio" class="text-[11px] font-bold text-[#742B90] hover:underline">ดูรายหมวด →</button></div>' +
            '<div class="km-card-body flex items-center gap-4 p-3.5">' +
              '<div class="relative flex items-center justify-center">' + renderDonutSvg(summary.overallProgressPercent) + '<div class="absolute inset-0 flex flex-col items-center justify-center text-center"><span class="font-display text-lg font-bold leading-none text-[#16A34A] tabular-nums">' + summary.overallProgressPercent + '%</span><span class="mt-0.5 text-[9.5px] font-semibold text-zinc-500">หลักฐาน</span></div></div>' +
              '<div class="min-w-0 flex-1 space-y-1 text-xs tabular-nums"><div class="font-display text-sm font-bold text-[#2A0F35]">เสร็จสมบูรณ์ ' + summary.completedModules + ' / ' + summary.totalModules + ' หมวด</div><div class="flex items-center justify-between text-[11px] text-zinc-600"><span>กำลังดำเนินการ</span><span class="font-bold text-amber-700">' + summary.inProgressModules + ' หมวด</span></div><div class="flex items-center justify-between text-[11px] text-zinc-600"><span>หลักฐานครบถ้วน</span><span class="font-bold text-[#742B90]">' + summary.completedEvidence + ' / ' + summary.totalEvidence + ' รายการ</span></div></div>' +
            '</div>' +
          '</section>' +
          '<section class="km-card">' +
            '<div class="km-card-head-soft"><h3 class="km-h3 text-xs">ระดับผลการดำเนินงาน (ภาพรวม)</h3><span class="font-mono text-[10.5px] font-semibold text-[#742B90]">คำนวณจากหลักฐานจริง</span></div>' +
            '<div class="km-card-body p-3.5"><div class="grid grid-cols-5 items-end gap-2 pt-2">' +
              summary.performanceBars.map(function (bar) {
                var bh = Math.max(20, Math.round((bar.percent / 100) * 76));
                return '<button type="button" data-open-topic="' + esc(bar.targetTopicId) + '" class="group flex flex-col items-center text-center"><span class="mb-1 font-mono text-[11px] font-bold text-[#2A0F35] tabular-nums">' + bar.percent + '%</span><span class="flex h-20 w-full items-end justify-center rounded-lg bg-zinc-100 p-1"><span class="block w-full rounded-md transition-opacity group-hover:opacity-85" style="height: ' + bh + 'px; background-color: ' + esc(bar.colorHex) + '"></span></span><span class="mt-1.5 block text-[10px] font-semibold leading-tight text-zinc-700 group-hover:text-[#742B90]">' + esc(bar.label) + '</span></button>';
              }).join('') +
            '</div></div>' +
          '</section>' +
          '<section class="km-card">' +
            '<div class="km-card-head-soft"><h3 class="km-h3 text-xs">ผลประเมินแผนฯ และความครบถ้วนจริง</h3><span class="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 tabular-nums">29/30 (ดีมาก)</span></div>' +
            '<div class="km-card-body space-y-2.5 p-3.5">' +
              summary.verifiedCurriculumBars.map(function (it) {
                return '<button type="button" data-open-topic="' + esc(it.topicId) + '" class="group block w-full text-left"><span class="flex items-center justify-between gap-2 text-[11px]"><span class="font-semibold text-zinc-700 group-hover:text-[#742B90]">' + esc(it.label) + '</span><span class="font-mono font-bold text-[#2A0F35] tabular-nums">' + esc(it.valueLabel) + '</span></span><span class="mt-1 block h-2 w-full overflow-hidden rounded-full bg-zinc-100"><span class="block h-full rounded-full" style="width: ' + it.percent + '%; background-color: ' + esc(it.colorHex) + '"></span></span></button>';
              }).join('') +
              '<div class="grid grid-cols-3 gap-1.5 border-t border-[#E7D8EF] pt-2.5 text-center text-[10.5px] tabular-nums"><div class="rounded-lg bg-[#FAF6FB] px-2 py-1.5"><div class="text-zinc-500">สัดส่วน K:P:A</div><div class="font-mono font-bold text-[#742B90]">60:20:20</div></div><div class="rounded-lg bg-[#FAF6FB] px-2 py-1.5"><div class="text-zinc-500">เอกสาร PDF</div><div class="font-mono font-bold text-[#2A0F35]">' + summary.totalPdfCount + ' ไฟล์ (' + summary.totalPdfPages + ' น.)</div></div><div class="rounded-lg bg-[#FAF6FB] px-2 py-1.5"><div class="text-zinc-500">ภาระงานสอน</div><div class="font-mono font-bold text-[#2A0F35]">' + summary.totalTeachingHours + ' ชม./สัปดาห์</div></div></div>' +
            '</div>' +
          '</section>' +
          '<section class="km-card">' +
            '<div class="km-card-head-soft"><h3 class="km-h3 text-xs">ลิงก์หลักฐาน/แฟ้มงาน</h3><button type="button" data-dash-subview="evidence" class="text-[11px] font-bold text-[#742B90] hover:underline">คลังหลักฐาน (' + summary.totalEvidence + ') →</button></div>' +
            '<div class="km-card-body grid grid-cols-2 gap-2 p-3 sm:grid-cols-4">' +
              QUICK_EVIDENCE_LINKS.map(function (ql) {
                return '<button type="button" data-open-topic="' + esc(ql.topicId) + '" class="flex flex-col items-center justify-center rounded-xl border p-2 text-center transition hover:shadow-xs ' + ql.tone + '"><span class="flex h-8 w-8 items-center justify-center rounded-lg ' + ql.iconTone + '">' + svgIcon(ql.icon, 'h-4 w-4') + '</span><span class="mt-1.5 block text-[10.5px] font-bold leading-tight">' + esc(ql.label) + '</span></button>';
              }).join('') +
            '</div>' +
          '</section>' +
        '</aside>';

        bodyHtml = '<div class="grid gap-4 xl:grid-cols-12">' + centerCol + rightCol + '</div>';
      }

      host.innerHTML = '<div class="km-page pb-2">' + heroHtml + bodyHtml + '</div>';

      function syncDashSidebarHighlight() {
        var hasActiveFilter = activeDashSubView === 'overview' && (activeDashboardPhase !== 'all' || activeDashFramework !== 'all');
        if (hasActiveFilter && typeof collapsedGroups === 'object' && collapsedGroups && collapsedGroups['teacher-work-categories']) {
          collapsedGroups['teacher-work-categories'] = false;
        }
        if (typeof renderChrome === 'function') {
          renderChrome();
        }
      }

      host.querySelectorAll('[data-dash-subview]').forEach(function (btn) {
        btn.onclick = function () {
          var next = btn.getAttribute('data-dash-subview');
          if (!next) return;
          activeDashSubView = next;
          if (next === 'portfolio' && btn.getAttribute('data-dash-portfolio-status') === null) dashPortfolioStatus = 'all';
          renderDashboardView(host);
          syncDashSidebarHighlight();
        };
      });
      host.querySelectorAll('[data-dash-portfolio-status]').forEach(function (btn) {
        btn.onclick = function () {
          dashPortfolioStatus = btn.getAttribute('data-dash-portfolio-status') || 'all';
          activeDashSubView = 'portfolio';
          renderDashboardView(host);
          syncDashSidebarHighlight();
        };
      });
      host.querySelectorAll('[data-dash-pdca]').forEach(function (btn) {
        btn.onclick = function () {
          var next = btn.getAttribute('data-dash-pdca') || 'all';
          activeDashboardPhase = next === 'all' ? 'all' : (activeDashboardPhase === next ? 'all' : next);
          renderDashboardView(host);
          syncDashSidebarHighlight();
        };
      });
      host.querySelectorAll('[data-dash-framework]').forEach(function (btn) {
        btn.onclick = function () {
          var next = btn.getAttribute('data-dash-framework') || 'all';
          activeDashFramework = next === 'all' ? 'all' : (activeDashFramework === next ? 'all' : next);
          renderDashboardView(host);
          syncDashSidebarHighlight();
        };
      });
      host.querySelectorAll('[data-dash-reset-filter]').forEach(function (btn) {
        btn.onclick = function () {
          activeDashboardPhase = 'all';
          activeDashFramework = 'all';
          renderDashboardView(host);
          syncDashSidebarHighlight();
        };
      });
      var evIn = host.querySelector('#dash-ev-search-input');
      var evSel = host.querySelector('#dash-ev-type-select');
      var evHost = host.querySelector('#dash-ev-results-host');
      if (evIn) evIn.oninput = function () { dashEvSearch = evIn.value; if (evHost) evHost.innerHTML = renderDashEvidenceTableHtml(); };
      if (evSel) evSel.onchange = function () { dashEvType = evSel.value; if (evHost) evHost.innerHTML = renderDashEvidenceTableHtml(); };
    }

    function renderScheduleView(host) {
      var schedule = state.schedule || [];
      var s22Count = schedule.filter(function (s) { return String(s.subjectCode || '').indexOf('ส22107') >= 0; }).length;
      var s23Count = schedule.filter(function (s) { return String(s.subjectCode || '').indexOf('ส23105') >= 0; }).length;
      var otherCount = schedule.length - s22Count - s23Count;
      var periods = [
        { num: 0, time: '07:40–08:35' }, { num: 1, time: '08:35–09:30' }, { num: 2, time: '09:30–10:25' },
        { num: 3, time: '10:25–11:20' }, { num: 4, time: '11:20–12:15' }, { num: 5, time: '12:15–13:10' },
        { num: 6, time: '13:10–14:05' }, { num: 7, time: '14:05–15:00' }, { num: 8, time: '15:00–15:55' }
      ];
      var days = ['จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์'];
      var refUrl = safeUrl(state.scheduleReferenceUrl);

      var refHtml = refUrl ? '<div id="sch-ref-card" class="km-card">' +
        '<div class="km-card-head-soft"><h2 class="km-h2">ภาพตารางสอนต้นฉบับ (ภาคเรียนที่ 2 ปีการศึกษา 2569)</h2></div>' +
        '<div class="km-card-body"><img src="' + esc(refUrl) + '" alt="ตารางสอน ภาคเรียนที่ 2 ปีการศึกษา 2569" referrerpolicy="no-referrer" data-sch-ref-img="true" class="max-h-[460px] w-full rounded-lg border border-zinc-200 object-contain bg-zinc-50" /></div>' +
      '</div>' : '';

      var rowsHtml = days.map(function (day) {
        var cells = periods.map(function (pr) {
          var slot = schedule.find(function (s) { return s.day === day && Number(s.period) === pr.num; });
          var content = slot
            ? '<span class="block w-full font-mono text-[11px] font-bold text-[#742B90] truncate">' + esc(slot.subjectCode) + '</span><span class="block w-full line-clamp-2 text-[11px] font-medium leading-snug text-black">' + esc(slot.subjectName) + '</span><span class="flex w-full items-center justify-between gap-1 text-[10px] text-zinc-600 tabular-nums"><span class="truncate">' + esc(slot.classroom) + '</span><span class="shrink-0">' + esc(slot.room) + '</span></span>'
            : '<span class="m-auto text-[11px]">+ เพิ่มคาบ</span>';
          var matched = slot ? matchesScheduleFilter(slot, detailSchFilter) : true;
          var boxCls = slot
            ? (detailSchFilter !== 'all'
                ? (matched ? 'border-2 border-[#742B90] bg-[#F4ECF7] text-black shadow-xs' : 'border border-zinc-200 bg-zinc-50 text-zinc-400 opacity-35')
                : (slot.isActivity ? 'border border-zinc-300 bg-zinc-100 text-black hover:border-[#742B90]' : 'border border-[#742B90]/25 bg-[#F7F1FA] text-black hover:border-[#742B90]'))
            : 'border border-dashed border-zinc-200 bg-white text-zinc-400 hover:border-[#742B90] hover:text-[#742B90]';
          return '<td class="p-1.5 align-top">' + (isEmbedMode
            ? '<div class="flex min-h-[86px] w-full flex-col justify-between rounded-lg p-2 text-left ' + boxCls + '">' + (slot ? content : '<span class="m-auto text-[11px] text-zinc-300">—</span>') + '</div>'
            : '<button type="button" data-sch-day="' + esc(day) + '" data-sch-period="' + pr.num + '" data-sch-time="' + esc(pr.time) + '" class="flex min-h-[86px] w-full flex-col justify-between rounded-lg p-2 text-left transition-colors ' + boxCls + '">' + content + '</button>') + '</td>';
        }).join('');
        return '<tr class="divide-x divide-zinc-200"><th scope="row" class="bg-zinc-50 px-3 py-4 text-left font-bold text-black whitespace-nowrap">' + esc(day) + '</th>' + cells + '</tr>';
      }).join('');

      var filterDefs = [
        { id: 'all', label: 'ทั้งหมด (' + schedule.length + ')' },
        { id: 'ส22107', label: 'ส22107 เศรษฐศาสตร์ 2 ม.2 (' + s22Count + ')' },
        { id: 'ส23105', label: 'ส23105 ศาสนาฯ 6 ม.3 (' + s23Count + ')' },
        { id: 'other', label: 'ส20232 / กิจกรรม (' + otherCount + ')' }
      ];

      var modalHtml = editingSlot ? '<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="sch-modal-title">' +
        '<form id="sch-cell-form" class="km-card w-full max-w-md shadow-xl">' +
          '<div class="km-card-head-soft"><h2 id="sch-modal-title" class="km-h2">แก้ไขตารางสอน · วัน' + esc(editingSlot.day) + ' คาบที่ ' + esc(editingSlot.period) + '</h2></div>' +
          '<div class="km-card-body space-y-4">' +
            '<div class="grid grid-cols-2 gap-3"><div><label for="sch-code" class="km-label">รหัสวิชา</label><input id="sch-code" type="text" value="' + esc(editingSlot.subjectCode) + '" class="km-input" required /></div><div><label for="sch-room" class="km-label">ห้องเรียน</label><input id="sch-room" type="text" value="' + esc(editingSlot.room) + '" class="km-input" /></div></div>' +
            '<div><label for="sch-name" class="km-label">ชื่อรายวิชา / กิจกรรม</label><input id="sch-name" type="text" value="' + esc(editingSlot.subjectName) + '" class="km-input" required /></div>' +
            '<div class="grid grid-cols-2 gap-3"><div><label for="sch-class" class="km-label">ชั้นเรียน</label><input id="sch-class" type="text" value="' + esc(editingSlot.classroom) + '" class="km-input" /></div><div class="flex items-end pb-2"><label for="sch-activity" class="flex items-center gap-2 text-xs font-medium text-black"><input id="sch-activity" type="checkbox" ' + (editingSlot.isActivity ? 'checked' : '') + ' class="h-4 w-4 accent-[#742B90]" /> คาบกิจกรรม / PLC</label></div></div>' +
            '<div class="flex items-center justify-between pt-2">' +
              (editingSlot.subjectCode ? '<button type="button" id="sch-clear-cell" class="text-xs font-semibold text-red-600 hover:underline">ลบคาบนี้</button>' : '<span></span>') +
              '<div class="flex gap-2"><button type="button" id="sch-cancel-cell" class="km-btn-secondary">ยกเลิก</button><button type="submit" class="km-btn-primary">บันทึก</button></div>' +
            '</div>' +
          '</div>' +
        '</form></div>' : '';

      host.innerHTML = '<div class="km-page">' +
        '<section class="km-hero">' +
          '<div class="km-hero-head">' +
            '<div class="km-hero-eyebrow">PROFILE · ตารางสอนภาคเรียนที่ 2 ปีการศึกษา 2569 · จำนวนคาบสอน 17 คาบ</div>' +
            '<h1 class="km-hero-title">ตารางสอน ' + esc(state.profile.fullName) + '</h1>' +
            '<p class="km-hero-sub">' + esc(state.profile.subjectGroup) + (isEmbedMode ? '' : ' · คลิกที่ช่องคาบเรียนใดก็ได้เพื่อเพิ่มหรือแก้ไขรายวิชา') + '</p>' +
          '</div>' +
        '</section>' +
        refHtml +
        '<div class="km-subcard flex flex-wrap items-center justify-between gap-2 p-3">' +
          '<span class="text-xs font-bold text-[#431853]">ตัวกรองไฮไลต์รายวิชา (ภาคเรียนที่ 2/2569):</span>' +
          '<div class="flex flex-wrap gap-1.5 text-xs">' +
            filterDefs.map(function (f) {
              var act = detailSchFilter === f.id;
              return '<button type="button" data-detail-sch-filter="' + esc(f.id) + '" class="' + (act ? 'km-btn-primary' : 'km-btn-secondary') + '">' + esc(f.label) + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="km-table-wrap"><table class="km-table min-w-[1080px]">' +
          '<caption class="sr-only">ตารางสอน ภาคเรียนที่ 2 ปีการศึกษา 2569</caption>' +
          '<thead><tr><th scope="col" class="w-24 border-r border-white/20">วัน / คาบ</th>' +
            periods.map(function (pr) { return '<th scope="col" class="border-r border-white/20 text-center last:border-r-0"><span class="block tabular-nums whitespace-nowrap">' + pr.num + '</span><span class="mt-0.5 block font-mono text-[11px] font-normal text-white/85 tabular-nums whitespace-nowrap">' + pr.time + '</span></th>'; }).join('') +
          '</tr></thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
        '</table></div>' +
        '<p class="km-prose text-xs text-zinc-600">หมายเหตุ: ตารางเรียน ทดลองใช้งาน ระหว่างวันที่ 26 - 30 ตุลาคม 2569 (ปรับปรุงแก้ไข ณ วันที่ 24 ต.ค. 69)</p>' +
        modalHtml +
      '</div>';

      var refImg = host.querySelector('[data-sch-ref-img]');
      if (refImg) refImg.addEventListener('error', function () { var card = host.querySelector('#sch-ref-card'); if (card) card.style.display = 'none'; });

      host.querySelectorAll('[data-detail-sch-filter]').forEach(function (btn) {
        btn.onclick = function () { detailSchFilter = btn.getAttribute('data-detail-sch-filter') || 'all'; renderScheduleView(host); };
      });
      host.querySelectorAll('[data-sch-day]').forEach(function (btn) {
        btn.onclick = function () {
          var day = btn.getAttribute('data-sch-day');
          var period = Number(btn.getAttribute('data-sch-period'));
          var timeRange = btn.getAttribute('data-sch-time') || '';
          var existing = schedule.find(function (s) { return s.day === day && Number(s.period) === period; });
          editingSlot = existing ? Object.assign({}, existing) : { id: 'sc-' + Date.now(), day: day, period: period, timeRange: timeRange, subjectCode: '', subjectName: '', classroom: '', room: '', isActivity: false };
          renderScheduleView(host);
        };
      });
      var cForm = host.querySelector('#sch-cell-form');
      if (cForm && editingSlot) {
        var cur = editingSlot;
        cForm.onsubmit = function (e) {
          e.preventDefault();
          var code = host.querySelector('#sch-code').value.trim();
          var name = host.querySelector('#sch-name').value.trim();
          if (!code || !name) return;
          var nextSch = schedule.filter(function (s) { return !(s.day === cur.day && Number(s.period) === cur.period); });
          nextSch.push(Object.assign({}, cur, {
            subjectCode: code,
            subjectName: name,
            classroom: host.querySelector('#sch-class').value.trim(),
            room: host.querySelector('#sch-room').value.trim(),
            isActivity: !!host.querySelector('#sch-activity').checked
          }));
          state.schedule = nextSch;
          editingSlot = null;
          persistLocal();
          showToast('อัปเดตตารางสอนเรียบร้อยแล้ว');
          renderScheduleView(host);
        };
        var clrBtn = host.querySelector('#sch-clear-cell');
        if (clrBtn) clrBtn.onclick = function () {
          state.schedule = schedule.filter(function (s) { return !(s.day === cur.day && Number(s.period) === cur.period); });
          editingSlot = null;
          persistLocal();
          renderScheduleView(host);
        };
        var canBtn = host.querySelector('#sch-cancel-cell');
        if (canBtn) canBtn.onclick = function () { editingSlot = null; renderScheduleView(host); };
      }
    }

    function renderWorkloadView(host) {
      var workload = state.workload || [];
      var totalH = workload.reduce(function (s, w) { return s + (Number(w.hoursPerWeek) || 0); }, 0);

      var rowsHtml = workload.map(function (item) {
        return '<tr class="hover:bg-zinc-50">' +
          '<td class="px-5 py-3.5 font-medium text-[#742B90]">' + esc(item.category) + '</td>' +
          '<td class="px-4 py-3.5 font-semibold text-black">' + esc(item.taskTitle) + '</td>' +
          '<td class="px-4 py-3.5 text-xs text-zinc-600">' + esc(item.detail) + '</td>' +
          '<td class="px-4 py-3.5 text-right font-mono font-semibold text-black tabular-nums">' + esc(item.hoursPerWeek) + '</td>' +
          (isEmbedMode ? '' : ('<td class="px-4 py-3.5 text-right"><button type="button" data-wl-del="' + esc(item.id) + '" aria-label="ลบ" class="rounded-lg p-1.5 text-zinc-500 hover:bg-red-50 hover:text-red-600">' + svgIcon('trash-2', 'h-4 w-4') + '</button></td>')) +
        '</tr>';
      }).join('');

      var addHtml = isEmbedMode ? '' : '<form id="wl-add-form" class="km-card">' +
        '<div class="km-card-head-soft"><h2 class="km-h2">เพิ่มรายการภาระงาน</h2></div>' +
        '<div class="km-card-body grid gap-3 sm:grid-cols-4">' +
          '<select id="wl-cat" aria-label="หมวดภาระงาน" class="km-input mt-0">' +
            '<option value="1. งานสอนตามตารางสอน">1. งานสอนตามตารางสอน</option>' +
            '<option value="2. งานส่งเสริมและสนับสนุนการจัดการเรียนรู้">2. งานส่งเสริมและสนับสนุนการจัดการเรียนรู้</option>' +
            '<option value="3. งานพัฒนาตนเองและวิชาชีพ (PLC)">3. งานพัฒนาตนเองและวิชาชีพ (PLC)</option>' +
            '<option value="4. งานตอบสนองนโยบายและจุดเน้นโรงเรียน">4. งานตอบสนองนโยบายและจุดเน้นโรงเรียน</option>' +
          '</select>' +
          '<input id="wl-title" type="text" aria-label="ชื่องาน หรือรายวิชา" placeholder="ชื่องาน / รายวิชา" class="km-input mt-0" required />' +
          '<input id="wl-detail" type="text" aria-label="รายละเอียดเพิ่มเติม" placeholder="รายละเอียดเพิ่มเติม" class="km-input mt-0" />' +
          '<div class="flex gap-2"><input id="wl-hours" type="number" aria-label="จำนวนชั่วโมงต่อสัปดาห์" min="0.5" step="0.5" value="2" class="km-input mt-0 w-24 tabular-nums" /><button type="submit" class="km-btn-primary flex-1">' + svgIcon('plus', 'h-4 w-4') + '<span>เพิ่ม</span></button></div>' +
        '</div>' +
      '</form>';

      host.innerHTML = '<div class="km-page">' +
        '<section class="km-hero">' +
          '<div class="km-hero-head flex flex-col justify-between gap-3 sm:flex-row sm:items-center">' +
            '<div><div class="km-hero-eyebrow">PROFILE · ภาระงานครู</div><h1 class="km-hero-title">สรุปภาระงานตามมาตรฐานตำแหน่ง (ก.ค.ศ.)</h1></div>' +
            '<div class="km-btn-hero-gold shrink-0 cursor-default tabular-nums">' + svgIcon('clock', 'h-4 w-4') + '<span>รวม ' + totalH + ' ชั่วโมง / สัปดาห์</span></div>' +
          '</div>' +
        '</section>' +
        '<div class="km-table-wrap"><table class="km-table">' +
          '<caption class="sr-only">สรุปภาระงานตามมาตรฐานตำแหน่ง (ก.ค.ศ.)</caption>' +
          '<thead><tr><th scope="col">หมวดภาระงาน</th><th scope="col">รายการปฏิบัติงาน</th><th scope="col">รายละเอียด</th><th scope="col" class="text-right">ชม./สัปดาห์</th>' + (isEmbedMode ? '' : '<th scope="col" class="text-right">จัดการ</th>') + '</tr></thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
        '</table></div>' + addHtml +
      '</div>';

      var f = host.querySelector('#wl-add-form');
      if (f) f.onsubmit = function (e) {
        e.preventDefault();
        var cat = host.querySelector('#wl-cat').value;
        var title = host.querySelector('#wl-title').value.trim();
        var detail = host.querySelector('#wl-detail').value.trim() || '-';
        var hrs = Number(host.querySelector('#wl-hours').value);
        if (!title || isNaN(hrs) || hrs <= 0) return;
        state.workload.push({ id: 'wl-' + Date.now(), category: cat, taskTitle: title, detail: detail, hoursPerWeek: hrs });
        persistLocal();
        showToast('เพิ่มภาระงานแล้ว');
        renderWorkloadView(host);
      };
      host.querySelectorAll('[data-wl-del]').forEach(function (btn) {
        btn.onclick = function () {
          var id = btn.getAttribute('data-wl-del');
          var target = workload.find(function (w) { return w.id === id; });
          if (!target) return;
          openConfirm({
            title: 'ยืนยันการลบรายการภาระงาน',
            description: 'ต้องการลบรายการ "' + target.taskTitle + '" ออกจากตารางภาระงานหรือไม่?',
            confirmLabel: 'ลบรายการ',
            onConfirm: function () {
              state.workload = state.workload.filter(function (w) { return w.id !== target.id; });
              persistLocal();
              renderWorkloadView(host);
            }
          });
        };
      });
    }

    function renderProfileView(host, mode) {
      var p = state.profile || {};
      if (mode === 'personal') {
        var rightHtml = (editingProfilePersonal && !isEmbedMode)
          ? '<form id="prof-edit-form" class="space-y-4"><div class="grid gap-4 sm:grid-cols-2">' +
              '<div><label for="prof-fullName" class="km-label">ชื่อ-นามสกุล</label><input id="prof-fullName" type="text" value="' + esc(p.fullName) + '" class="km-input" required /></div>' +
              '<div><label for="prof-position" class="km-label">ตำแหน่ง</label><input id="prof-position" type="text" value="' + esc(p.position) + '" class="km-input" /></div>' +
              '<div><label for="prof-academicStanding" class="km-label">วิทยฐานะ</label><input id="prof-academicStanding" type="text" value="' + esc(p.academicStanding) + '" class="km-input" /></div>' +
              '<div><label for="prof-subjectGroup" class="km-label">กลุ่มสาระการเรียนรู้</label><input id="prof-subjectGroup" type="text" value="' + esc(p.subjectGroup) + '" class="km-input" /></div>' +
              '<div><label for="prof-schoolName" class="km-label">สถานศึกษา</label><input id="prof-schoolName" type="text" value="' + esc(p.schoolName) + '" class="km-input" /></div>' +
              '<div><label for="prof-affiliation" class="km-label">สังกัด</label><input id="prof-affiliation" type="text" value="' + esc(p.affiliation) + '" class="km-input" /></div>' +
              '<div><label for="prof-email" class="km-label">อีเมลติดต่อ</label><input id="prof-email" type="email" value="' + esc(p.email) + '" class="km-input" /></div>' +
              '<div><label for="prof-phone" class="km-label">เบอร์โทรศัพท์</label><input id="prof-phone" type="text" value="' + esc(p.phone) + '" class="km-input" /></div>' +
            '</div>' +
            '<div><label for="prof-education" class="km-label">วุฒิการศึกษา (บรรทัดละ 1 รายการ)</label><textarea id="prof-education" rows="3" class="km-input">' + esc((p.education || []).join('\\n')) + '</textarea></div>' +
            '<div><label for="prof-motto" class="km-label">คติประจำใจในการสอน</label><textarea id="prof-motto" rows="2" class="km-input">' + esc(p.motto) + '</textarea></div>' +
            '<div class="flex justify-end gap-2"><button type="button" id="prof-cancel-edit" class="km-btn-secondary">ยกเลิก</button><button type="submit" class="km-btn-primary">บันทึกข้อมูล</button></div></form>'
          : '<div class="space-y-6">' +
              '<div><h2 class="km-h2">ข้อมูลตำแหน่งและสังกัด</h2><dl class="mt-3 grid gap-3 text-sm sm:grid-cols-2">' +
                '<div class="km-subcard p-3"><dt class="km-meta-label">สถานศึกษา</dt><dd class="km-meta-value">' + esc(p.schoolName) + '</dd></div>' +
                '<div class="km-subcard p-3"><dt class="km-meta-label">สังกัด</dt><dd class="km-meta-value">' + esc(p.affiliation) + '</dd></div>' +
                '<div class="km-subcard p-3"><dt class="km-meta-label">ตำแหน่ง</dt><dd class="km-meta-value">' + esc(p.academicStanding ? (p.position + ' · ' + p.academicStanding) : p.position) + '</dd></div>' +
                '<div class="km-subcard p-3"><dt class="km-meta-label">กลุ่มสาระการเรียนรู้</dt><dd class="km-meta-value">' + esc(p.subjectGroup) + '</dd></div>' +
              '</dl></div>' +
              '<div><h2 class="km-h2">ประวัติการศึกษา</h2>' +
                ((p.education && p.education.length > 0)
                  ? '<ul class="km-prose mt-2.5 list-disc space-y-1.5 pl-5">' + p.education.map(function (ed) { return '<li>' + esc(ed) + '</li>'; }).join('') + '</ul>'
                  : '<p class="km-prose mt-2 text-zinc-500">ยังไม่ระบุข้อมูลวุฒิการศึกษา (สามารถเพิ่มได้ในโหมดแก้ไข)</p>') +
              '</div>' +
              '<div class="km-subcard bg-[#F7F1FA]"><h2 class="km-h3 text-xs text-[#742B90]">อุดมการณ์และคติประจำใจในการจัดการเรียนรู้</h2><p class="km-prose mt-1 font-medium text-black">“' + esc(p.motto) + '”</p></div>' +
            '</div>';

        var av = safeUrl(p.avatarUrl);
        host.innerHTML = '<div class="km-page">' +
          '<section class="km-hero">' +
            '<div class="km-hero-head flex flex-col justify-between gap-4 sm:flex-row sm:items-center">' +
              '<div><div class="km-hero-eyebrow">PROFILE · ประวัติส่วนตัว</div><h1 class="km-hero-title">' + esc(p.fullName) + '</h1><p class="km-hero-sub">' + esc(p.academicStanding || p.position) + ' · ' + esc(p.schoolName) + '</p></div>' +
              (isEmbedMode ? '' : ('<button type="button" id="prof-toggle-edit" class="km-btn-hero-ghost shrink-0">' + svgIcon('edit-3', 'h-4 w-4') + '<span>' + (editingProfilePersonal ? 'ยกเลิกการแก้ไข' : 'แก้ไขประวัติส่วนตัว') + '</span></button>')) +
            '</div>' +
          '</section>' +
          '<div class="grid gap-6 lg:grid-cols-3">' +
            '<div class="km-card"><div class="km-card-body text-center">' +
              (av ? '<img src="' + esc(av) + '" alt="' + esc(p.fullName) + '" referrerpolicy="no-referrer" class="mx-auto h-44 w-44 rounded-xl border border-zinc-200 object-cover object-top" />' : '<div class="mx-auto flex h-44 w-44 items-center justify-center rounded-xl border border-zinc-200 bg-[#F7F1FA] text-[#742B90]">' + svgIcon('user', 'h-16 w-16') + '</div>') +
              (isEmbedMode ? '' : ('<label for="prof-avatar-upload" class="km-btn-secondary mt-3">' + svgIcon('camera', 'h-3.5 w-3.5 text-[#742B90]') + '<span>เปลี่ยนรูปประจำตัว</span><input id="prof-avatar-upload" type="file" accept="image/*" class="sr-only" /></label>')) +
              '<h2 class="km-h2 mt-4">' + esc(p.fullName) + '</h2>' +
              '<p class="text-sm font-medium text-[#742B90]">' + esc(p.academicStanding || p.position) + '</p>' +
              '<p class="mt-1 text-xs text-zinc-600">' + esc(p.subjectGroup) + '</p>' +
              '<div class="mt-5 space-y-2 border-t border-zinc-100 pt-4 text-left text-xs text-zinc-700">' +
                (p.email ? '<div class="flex items-center gap-2">' + svgIcon('mail', 'h-3.5 w-3.5 text-[#742B90]') + ' <span>' + esc(p.email) + '</span></div>' : '') +
                (p.phone ? '<div class="flex items-center gap-2">' + svgIcon('phone', 'h-3.5 w-3.5 text-[#742B90]') + ' <span class="tabular-nums">' + esc(p.phone) + '</span></div>' : '') +
              '</div>' +
            '</div></div>' +
            '<div class="km-card lg:col-span-2"><div class="km-card-body">' + rightHtml + '</div></div>' +
          '</div>' +
        '</div>';

        var avUp = host.querySelector('#prof-avatar-upload');
        if (avUp) {
          avUp.onchange = function () {
            var file = avUp.files && avUp.files[0];
            if (!file) return;
            var reader = new FileReader();
            reader.onload = function () {
              state.profile = Object.assign({}, p, { avatarUrl: String(reader.result || '') });
              persistLocal();
              renderChrome();
              showToast('อัปเดตรูปโปรไฟล์ครูเรียบร้อยแล้ว');
              renderProfileView(host, 'personal');
            };
            reader.readAsDataURL(file);
          };
        }
        var tb = host.querySelector('#prof-toggle-edit');
        if (tb) tb.onclick = function () { editingProfilePersonal = !editingProfilePersonal; renderProfileView(host, 'personal'); };
        var pf = host.querySelector('#prof-edit-form');
        if (pf) {
          pf.onsubmit = function (e) {
            e.preventDefault();
            state.profile = Object.assign({}, p, {
              fullName: host.querySelector('#prof-fullName').value.trim() || p.fullName,
              position: host.querySelector('#prof-position').value.trim() || p.position,
              academicStanding: host.querySelector('#prof-academicStanding').value.trim(),
              subjectGroup: host.querySelector('#prof-subjectGroup').value.trim(),
              schoolName: host.querySelector('#prof-schoolName').value.trim() || p.schoolName,
              affiliation: host.querySelector('#prof-affiliation').value.trim(),
              email: host.querySelector('#prof-email').value.trim(),
              phone: host.querySelector('#prof-phone').value.trim(),
              education: host.querySelector('#prof-education').value.split('\\n').map(function (s) { return s.trim(); }).filter(Boolean),
              motto: host.querySelector('#prof-motto').value.trim()
            });
            editingProfilePersonal = false;
            persistLocal();
            renderChrome();
            showToast('บันทึกข้อมูลส่วนตัวเรียบร้อยแล้ว');
            renderProfileView(host, 'personal');
          };
          var cb = host.querySelector('#prof-cancel-edit');
          if (cb) cb.onclick = function () { editingProfilePersonal = false; renderProfileView(host, 'personal'); };
        }
        return;
      }

      if (mode === 'career') {
        var ch = p.careerHistory || [];
        var editingCareer = editingCareerId ? ch.find(function (c) { return c.id === editingCareerId; }) : null;
        var careerFormHtml = isEmbedMode
          ? ''
          : '<form id="career-form" class="km-card">' +
              '<div class="km-card-head-soft"><h2 class="km-h2">' + (editingCareer ? 'แก้ไขประวัติการทำงาน' : 'เพิ่มประวัติการทำงาน / รับราชการ') + '</h2>' + (editingCareer ? '<button type="button" id="career-cancel-edit" class="km-btn-secondary">ยกเลิกแก้ไข</button>' : '') + '</div>' +
              '<div class="km-card-body space-y-4">' +
                '<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">' +
                  '<input id="car-period" type="text" aria-label="ช่วงปี" value="' + esc(editingCareer ? editingCareer.period : '') + '" placeholder="ช่วงปี (เช่น 2566 – ปัจจุบัน)" class="km-input mt-0" required />' +
                  '<input id="car-pos" type="text" aria-label="ตำแหน่ง" value="' + esc(editingCareer ? editingCareer.position : '') + '" placeholder="ตำแหน่ง" class="km-input mt-0" required />' +
                  '<input id="car-dept" type="text" aria-label="กลุ่มสาระ หรือฝ่ายงาน" value="' + esc(editingCareer ? editingCareer.department : '') + '" placeholder="กลุ่มสาระฯ / ฝ่ายงาน" class="km-input mt-0" />' +
                  '<input id="car-school" type="text" aria-label="สถานศึกษา" value="' + esc(editingCareer ? editingCareer.school : p.schoolName) + '" placeholder="สถานศึกษา" class="km-input mt-0" />' +
                '</div>' +
                '<button type="submit" class="km-btn-primary">' + svgIcon(editingCareer ? 'save' : 'plus', 'h-4 w-4') + '<span>' + (editingCareer ? 'บันทึกการแก้ไข' : 'เพิ่มรายการ') + '</span></button>' +
              '</div>' +
            '</form>';

        host.innerHTML = '<div class="km-page">' +
          '<section class="km-hero"><div class="km-hero-head"><div class="km-hero-eyebrow">PROFILE · ประวัติการทำงาน</div><h1 class="km-hero-title">ประวัติการปฏิบัติงานและรับราชการ · ' + esc(p.fullName) + '</h1></div></section>' +
          '<div class="space-y-4">' +
            (ch.length === 0
              ? '<div class="km-subcard border-dashed p-8 text-center text-sm text-zinc-500">ยังไม่มีข้อมูลประวัติการทำงาน สามารถเพิ่มรายการได้จากแบบฟอร์มด้านล่าง</div>'
              : ch.map(function (item) {
                  return '<article class="km-card"><div class="km-card-body flex items-start justify-between gap-4">' +
                    '<div class="flex items-start gap-4"><div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F7F1FA] text-[#742B90]">' + svgIcon('briefcase', 'h-5 w-5') + '</div><div><div class="km-meta-label text-[#742B90] tabular-nums">' + esc(item.period) + '</div><h2 class="km-h2 mt-0.5">' + esc(item.position) + '</h2><p class="km-prose mt-1 text-zinc-600">' + esc(item.department) + ' · ' + esc(item.school) + '</p></div></div>' +
                    (isEmbedMode ? '' : ('<div class="flex items-center gap-1"><button type="button" data-career-edit="' + esc(item.id) + '" aria-label="แก้ไขประวัติการทำงาน ' + esc(item.position) + '" class="rounded-lg p-2 text-zinc-500 hover:bg-[#F7F1FA] hover:text-[#742B90]">' + svgIcon('pencil', 'h-4 w-4') + '</button><button type="button" data-career-del="' + esc(item.id) + '" aria-label="ลบประวัติการทำงาน ' + esc(item.position) + '" class="rounded-lg p-2 text-zinc-400 hover:bg-red-50 hover:text-red-600">' + svgIcon('trash-2', 'h-4 w-4') + '</button></div>')) +
                  '</div></article>';
                }).join('')) +
          '</div>' + careerFormHtml +
        '</div>';

        var cancelCarBtn = host.querySelector('#career-cancel-edit');
        if (cancelCarBtn) cancelCarBtn.onclick = function () { editingCareerId = null; renderProfileView(host, 'career'); };
        host.querySelectorAll('[data-career-edit]').forEach(function (btn) {
          btn.onclick = function () { editingCareerId = btn.getAttribute('data-career-edit'); renderProfileView(host, 'career'); };
        });
        host.querySelectorAll('[data-career-del]').forEach(function (btn) {
          btn.onclick = function () {
            var cid = btn.getAttribute('data-career-del');
            var target = ch.find(function (c) { return c.id === cid; });
            if (!target) return;
            openConfirm({
              title: 'ยืนยันการลบประวัติการทำงาน',
              description: 'ต้องการลบรายการ "' + target.position + ' (' + target.period + ')" หรือไม่?',
              confirmLabel: 'ลบรายการ',
              onConfirm: function () {
                if (editingCareerId === cid) editingCareerId = null;
                state.profile = Object.assign({}, p, { careerHistory: ch.filter(function (c) { return c.id !== cid; }) });
                persistLocal();
                renderProfileView(host, 'career');
                showToast('ลบประวัติการทำงานแล้ว');
              }
            });
          };
        });
        var cForm = host.querySelector('#career-form');
        if (cForm) {
          cForm.onsubmit = function (e) {
            e.preventDefault();
            var period = host.querySelector('#car-period').value.trim();
            var position = host.querySelector('#car-pos').value.trim();
            var department = host.querySelector('#car-dept').value.trim();
            var school = host.querySelector('#car-school').value.trim();
            if (!period || !position) return;
            var nextHistory = editingCareer
              ? ch.map(function (c) { return c.id === editingCareer.id ? { id: c.id, period: period, position: position, department: department || p.subjectGroup, school: school || p.schoolName } : c; })
              : ch.concat([{ id: 'car-' + Date.now(), period: period, position: position, department: department || p.subjectGroup, school: school || p.schoolName }]);
            state.profile = Object.assign({}, p, { careerHistory: nextHistory });
            editingCareerId = null;
            persistLocal();
            renderProfileView(host, 'career');
            showToast('บันทึกประวัติการทำงานเรียบร้อยแล้ว');
          };
        }
        return;
      }

      var subs = p.taughtSubjects || [];
      var editingSubject = editingSubjectId ? subs.find(function (s) { return s.id === editingSubjectId; }) : null;
      var subFormHtml = isEmbedMode
        ? ''
        : '<form id="sub-form" class="km-card">' +
            '<div class="km-card-head-soft"><h2 class="km-h2">' + (editingSubject ? 'แก้ไขรายวิชาที่สอน' : 'เพิ่มรายวิชาที่รับผิดชอบ') + '</h2>' + (editingSubject ? '<button type="button" id="sub-cancel-edit" class="km-btn-secondary">ยกเลิกแก้ไข</button>' : '') + '</div>' +
            '<div class="km-card-body space-y-4">' +
              '<div class="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">' +
                '<input id="sub-code" type="text" aria-label="รหัสวิชา" value="' + esc(editingSubject ? editingSubject.code : '') + '" placeholder="รหัสวิชา" class="km-input mt-0" required />' +
                '<input id="sub-name" type="text" aria-label="ชื่อรายวิชา" value="' + esc(editingSubject ? editingSubject.name : '') + '" placeholder="ชื่อรายวิชา" class="km-input mt-0 sm:col-span-2" required />' +
                '<input id="sub-grade" type="text" aria-label="ระดับชั้น" value="' + esc(editingSubject ? editingSubject.gradeLevel : '') + '" placeholder="ระดับชั้น" class="km-input mt-0" />' +
                '<input id="sub-credits" type="number" aria-label="หน่วยกิต" step="0.5" min="0.5" value="' + esc(editingSubject ? editingSubject.credits : 1.0) + '" placeholder="หน่วยกิต" class="km-input mt-0 tabular-nums" />' +
                '<input id="sub-hours" type="number" aria-label="จำนวนชั่วโมงต่อสัปดาห์" min="1" value="' + esc(editingSubject ? editingSubject.hoursPerWeek : 2) + '" placeholder="ชม./สัปดาห์" class="km-input mt-0 tabular-nums" />' +
              '</div>' +
              '<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">' +
                '<input id="sub-sem" type="text" aria-label="ภาคเรียน" value="' + esc(editingSubject ? editingSubject.semester : 'ภาคเรียนที่ 2/2569') + '" placeholder="ภาคเรียน" class="km-input mt-0 w-full sm:w-64" />' +
                '<button type="submit" class="km-btn-primary">' + svgIcon(editingSubject ? 'save' : 'plus', 'h-4 w-4') + '<span>' + (editingSubject ? 'บันทึกรายวิชา' : 'เพิ่มรายวิชา') + '</span></button>' +
              '</div>' +
            '</div>' +
          '</form>';

      host.innerHTML = '<div class="km-page">' +
        '<section class="km-hero"><div class="km-hero-head"><div class="km-hero-eyebrow">PROFILE · รายวิชาที่สอน</div><h1 class="km-hero-title">รายวิชาที่รับผิดชอบการสอน · ' + esc(p.fullName) + '</h1></div></section>' +
        '<div class="km-table-wrap"><table class="km-table">' +
          '<caption class="sr-only">รายวิชาที่รับผิดชอบการสอน</caption>' +
          '<thead><tr><th scope="col">รหัสวิชา</th><th scope="col">ชื่อรายวิชา</th><th scope="col">ระดับชั้น</th><th scope="col" class="text-right">หน่วยกิต</th><th scope="col" class="text-right">ชม./สัปดาห์</th><th scope="col">ภาคเรียน</th>' + (isEmbedMode ? '' : '<th scope="col" class="text-right">จัดการ</th>') + '</tr></thead>' +
          '<tbody>' + subs.map(function (sub) {
            return '<tr><td class="font-mono font-bold text-[#742B90]">' + esc(sub.code) + '</td><td class="font-semibold text-black"><span class="inline-flex items-center gap-2">' + svgIcon('book-open', 'h-4 w-4 text-zinc-400') + '<span>' + esc(sub.name) + '</span></span></td><td class="text-zinc-700">' + esc(sub.gradeLevel) + '</td><td class="text-right font-mono tabular-nums text-black">' + Number(sub.credits).toFixed(1) + '</td><td class="text-right font-mono tabular-nums text-black">' + esc(sub.hoursPerWeek) + '</td><td class="text-xs text-zinc-600">' + esc(sub.semester) + '</td>' +
              (isEmbedMode ? '' : ('<td class="text-right whitespace-nowrap"><button type="button" data-sub-edit="' + esc(sub.id) + '" aria-label="แก้ไขรายวิชา ' + esc(sub.code) + '" class="rounded-lg p-1.5 text-zinc-500 hover:bg-[#F7F1FA] hover:text-[#742B90]">' + svgIcon('pencil', 'h-4 w-4') + '</button><button type="button" data-sub-del="' + esc(sub.id) + '" aria-label="ลบรายวิชา ' + esc(sub.code) + '" class="rounded-lg p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600">' + svgIcon('trash-2', 'h-4 w-4') + '</button></td>')) +
            '</tr>';
          }).join('') + '</tbody>' +
        '</table></div>' + subFormHtml +
      '</div>';

      var cancelSubBtn = host.querySelector('#sub-cancel-edit');
      if (cancelSubBtn) cancelSubBtn.onclick = function () { editingSubjectId = null; renderProfileView(host, 'subjects'); };
      host.querySelectorAll('[data-sub-edit]').forEach(function (btn) {
        btn.onclick = function () { editingSubjectId = btn.getAttribute('data-sub-edit'); renderProfileView(host, 'subjects'); };
      });
      host.querySelectorAll('[data-sub-del]').forEach(function (btn) {
        btn.onclick = function () {
          var sid = btn.getAttribute('data-sub-del');
          var target = subs.find(function (s) { return s.id === sid; });
          if (!target) return;
          openConfirm({
            title: 'ยืนยันการลบรายวิชา',
            description: 'ต้องการลบรายวิชา "' + target.code + ' ' + target.name + '" หรือไม่?',
            confirmLabel: 'ลบรายวิชา',
            onConfirm: function () {
              if (editingSubjectId === sid) editingSubjectId = null;
              state.profile = Object.assign({}, p, { taughtSubjects: subs.filter(function (s) { return s.id !== sid; }) });
              persistLocal();
              renderProfileView(host, 'subjects');
              showToast('ลบรายวิชาแล้ว');
            }
          });
        };
      });
      var sForm = host.querySelector('#sub-form');
      if (sForm) {
        sForm.onsubmit = function (e) {
          e.preventDefault();
          var code = host.querySelector('#sub-code').value.trim();
          var name = host.querySelector('#sub-name').value.trim();
          var gradeLevel = host.querySelector('#sub-grade').value.trim();
          var credits = Number(host.querySelector('#sub-credits').value || '1');
          var hoursPerWeek = Number(host.querySelector('#sub-hours').value || '2');
          var semester = host.querySelector('#sub-sem').value.trim();
          if (!code || !name) return;
          var nextSubs = editingSubject
            ? subs.map(function (s) { return s.id === editingSubject.id ? { id: s.id, code: code, name: name, gradeLevel: gradeLevel || '-', credits: credits, hoursPerWeek: hoursPerWeek, semester: semester || '-' } : s; })
            : subs.concat([{ id: 'sub-' + Date.now(), code: code, name: name, gradeLevel: gradeLevel || '-', credits: credits, hoursPerWeek: hoursPerWeek, semester: semester || '-' }]);
          state.profile = Object.assign({}, p, { taughtSubjects: nextSubs });
          editingSubjectId = null;
          persistLocal();
          renderProfileView(host, 'subjects');
          showToast('บันทึกรายวิชาเรียบร้อยแล้ว');
        };
      }
    }
  `;
}
