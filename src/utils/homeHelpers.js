export const SCHEDULE_DAYS = [
  'จันทร์',
  'อังคาร',
  'พุธ',
  'พฤหัสบดี',
  'ศุกร์',
];

export const SCHEDULE_PERIODS = [
  { num: 0, time: '07:40–08:35' },
  { num: 1, time: '08:35–09:30' },
  { num: 2, time: '09:30–10:25' },
  { num: 3, time: '10:25–11:20' },
  { num: 4, time: '11:20–12:15' },
  { num: 5, time: '12:15–13:10' },
  { num: 6, time: '13:10–14:05' },
  { num: 7, time: '14:05–15:00' },
  { num: 8, time: '15:00–15:55' },
];

export function getScheduleSlot(schedule, day, period) {
  return schedule.find((s) => s.day === day && s.period === period);
}

const WEEKDAYS = SCHEDULE_DAYS;

export function buildBriefScheduleRows(schedule, maxRows = 9) {
  const sorted = [...schedule].sort((a, b) => a.period - b.period);
  const timeOrder = [];
  const rowMap = new Map();

  for (const slot of sorted) {
    if (!WEEKDAYS.includes(slot.day)) continue;
    const key = slot.timeRange.trim();
    if (!key) continue;
    if (!rowMap.has(key)) {
      timeOrder.push(key);
      rowMap.set(key, {
        period: slot.period,
        timeSlot: key,
        days: {
          จันทร์: null,
          อังคาร: null,
          พุธ: null,
          พฤหัสบดี: null,
          ศุกร์: null,
        },
      });
    }
    const row = rowMap.get(key);
    const subjectCode = slot.subjectCode?.trim() || slot.subjectName?.trim() || '-';
    row.days[slot.day] = {
      subjectCode,
      classroom: slot.classroom?.trim() || '',
      room: slot.room?.trim() || '',
      isActivity: slot.isActivity,
    };
  }

  return timeOrder.slice(0, maxRows).map((t) => rowMap.get(t));
}

export function collectHomeActivityPhotos(topics, maxItems = 5) {
  const seenUrls = new Set();
  const results = [];

  for (const topic of topics) {
    for (const att of topic.attachments) {
      if (att.kind !== 'image' || !att.url || seenUrls.has(att.url)) continue;
      seenUrls.add(att.url);
      results.push({
        id: att.id,
        url: att.url,
        caption: att.caption || att.name || topic.menuTitle,
        topicId: topic.id,
        topicTitle: topic.menuTitle,
      });
      if (results.length >= maxItems) {
        return results;
      }
    }
  }

  return results;
}

export const HOME_KM_PILLAR_TABS = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'articles', label: 'บทความและองค์ความรู้' },
  { id: 'innovations', label: 'นวัตกรรมการสอน' },
  { id: 'evaluation', label: 'การประเมินผลงาน' },
];

export const HOME_KM_PILLAR_SPECS = [
  {
    key: 'km-research',
    category: 'articles',
    categoryLabel: 'บทความและองค์ความรู้',
    topicId: 'd1-research',
    subMenu: '',
    kicker: 'CAR · ส22107 & ส23105',
    title: 'วิจัยและพัฒนาการเรียนรู้ในชั้นเรียน',
    summary:
      'กรอบวิจัยปฏิบัติการในชั้นเรียน (CAR) เชื่อมโยงโครงสร้าง K:P:A (60:20:20) และผลสัมฤทธิ์ผู้เรียนทั้งระดับ ม.2 และ ม.3',
    actionLabel: 'เปิดคลังวิจัย',
  },
  {
    key: 'km-plc',
    category: 'articles',
    categoryLabel: 'บทความและองค์ความรู้',
    topicId: 'd3-plc',
    subMenu: '',
    kicker: 'PLC · ศุกร์ คาบ 5',
    title: 'PLC และการประชุมกลุ่มสาระฯ สังคมศึกษาฯ',
    summary:
      'บันทึกการแลกเปลี่ยนเรียนรู้ทางวิชาชีพร่วมกับหัวหน้ากลุ่มสาระฯ และทีมผู้สอนรายวิชา ส23105 เพื่อยกระดับการสอนรายสัปดาห์',
    actionLabel: 'เปิดบันทึก PLC',
  },
  {
    key: 'km-curriculum',
    category: 'articles',
    categoryLabel: 'บทความและองค์ความรู้',
    topicId: 'd4-curriculum',
    subMenu: '',
    kicker: 'หลักสูตร 2551 · ศตวรรษที่ 21',
    title: 'กรอบหลักสูตรและมาตรฐานผู้เรียน',
    summary:
      'สังเคราะห์มาตรฐานหลักสูตรแกนกลางฯ 2551 ควบคู่หลักสูตรฐานสมรรถนะ และมาตรฐานโรงเรียนมาตรฐานสากล 5 ประการ',
    actionLabel: 'เปิดกรอบหลักสูตร',
  },
  {
    key: 'km-care',
    category: 'articles',
    categoryLabel: 'บทความและองค์ความรู้',
    topicId: 'd4-care',
    subMenu: '',
    kicker: 'ดูแลผู้เรียน · พฤหัสบดี คาบ 0',
    title: 'ระบบดูแลช่วยเหลือนักเรียนและโฮมรูม',
    summary:
      'แนวทางการดูแลนักเรียนในคาบโฮมรูมที่ปรึกษาและการติดตามส่งงานเชิงรุกในรายวิชา ส22107 และ ส23105 เพื่อป้องกันผลเรียน “ร”',
    actionLabel: 'เปิดระบบดูแลฯ',
  },
  {
    key: 'km-media',
    category: 'innovations',
    categoryLabel: 'นวัตกรรมการสอน',
    topicId: 'd1-media',
    subMenu: '',
    kicker: 'Co-5STEPs & Jigsaw · 4 MAT',
    title: 'สื่อ นวัตกรรม เทคโนโลยี และใบงาน',
    summary:
      'ชุดใบงาน 1.1–5.4 การจัดการเรียนรู้เชิงรุก Co-5STEPs ร่วมกับเทคนิค Jigsaw 7 กลุ่ม 5E Roundrobin และแอปพลิเคชันนำเสนอ',
    actionLabel: 'เปิดคลังสื่อนวัตกรรม',
  },
  {
    key: 'km-plans',
    category: 'innovations',
    categoryLabel: 'นวัตกรรมการสอน',
    topicId: 'd1-lesson-plan',
    subMenu: 'plans',
    kicker: '18 แผนฯ · ส22107 & ส23105',
    title: 'แผนการจัดการเรียนรู้รายหน่วย (ม.2 & ม.3)',
    summary:
      'แผนการจัดการเรียนรู้ฉบับสมบูรณ์ 8 หน่วย/8 แผนฯ (ส22107 เศรษฐศาสตร์ 2) และ 6 หน่วย/10 แผนฯ (ส23105 ศาสนาฯ 6)',
    actionLabel: 'เปิดแผนฯ 18 แผน',
  },
  {
    key: 'km-works',
    category: 'innovations',
    categoryLabel: 'นวัตกรรมการสอน',
    topicId: 'd2-student-works',
    subMenu: '',
    kicker: 'ข้อ 5.2 · 7 ชิ้นงาน',
    title: 'ผลงานและชิ้นงานนักเรียนเชิงสร้างสรรค์',
    summary:
      'คลังภาระงานและชิ้นงานผู้เรียนทั้งงานเดี่ยวและงานกลุ่มรวม 7 ชิ้นงาน ที่สะท้อนทักษะคิดวิเคราะห์และการประยุกต์ใช้จริง',
    actionLabel: 'ดูชิ้นงานนักเรียน',
  },
  {
    key: 'km-competency',
    category: 'innovations',
    categoryLabel: 'นวัตกรรมการสอน',
    topicId: 'd2-competency',
    subMenu: '',
    kicker: 'ชุมนุม · ลูกเสือ ม.2 · สมรรถนะ 5 ด้าน',
    title: 'กิจกรรมพัฒนาผู้เรียนและสมรรถนะสำคัญ',
    summary:
      'ออกแบบกิจกรรมเสริมหลักสูตร ทั้งชุมนุม ลูกเสือ ม.2 โฮมรูม และรายวิชาเพิ่มเติม ส20232 เพื่อพัฒนาสมรรถนะ 5 ด้าน',
    actionLabel: 'เปิดกิจกรรมผู้เรียน',
  },
  {
    key: 'km-pa',
    category: 'evaluation',
    categoryLabel: 'การประเมินผลงาน',
    topicId: 'd3-pa',
    subMenu: '',
    kicker: 'ว9/2564 · 22 ชม./สัปดาห์',
    title: 'ข้อตกลงในการพัฒนางาน (PA)',
    summary:
      'ร่องรอยหลักฐานประกอบการประเมิน PA ตามเกณฑ์ ว9/2564 ครอบคลุมภาระงานสอน 18 คาบ โครงการสอน 2 วิชา และประเด็นท้าทาย',
    actionLabel: 'เปิดหลักฐาน PA',
  },
  {
    key: 'km-supervision',
    category: 'evaluation',
    categoryLabel: 'การประเมินผลงาน',
    topicId: 'd1-supervision',
    subMenu: '',
    kicker: 'ผลตรวจแผนฯ 29/30 · ดีมาก',
    title: 'นิเทศและประเมินแผนการจัดการเรียนรู้',
    summary:
      'ผลประเมินความสอดคล้องของแผนการสอนทั้ง ส22107 และ ส23105 โดยหัวหน้ากลุ่มสาระฯ คะแนนเฉลี่ย 2.90 ระดับคุณภาพดีมาก',
    actionLabel: 'ดูผลนิเทศและประเมิน',
  },
  {
    key: 'km-assessment',
    category: 'evaluation',
    categoryLabel: 'การประเมินผลงาน',
    topicId: 'd1-lesson-plan',
    subMenu: 'assessment',
    kicker: '70:30 · K:P:A (60:20:20)',
    title: 'การวัด ประเมินผล และคุณลักษณะ 9 ประการ',
    summary:
      'เกณฑ์การวัดประเมินผลระหว่างเรียน-ปลายภาค 70:30 เกณฑ์จิตพิสัย 10 คะแนน และรูบริคประเมินสมรรถนะและคุณลักษณะ 9 ประการ',
    actionLabel: 'เปิดเกณฑ์ประเมินผล',
  },
  {
    key: 'km-tsar',
    category: 'evaluation',
    categoryLabel: 'การประเมินผลงาน',
    topicId: 'd3-tsar',
    subMenu: '',
    kicker: 'T-SAR · PDF 4 ฉบับ (163 หน้า)',
    title: 'T-SAR และรายงานการประเมินตนเอง',
    summary:
      'สรุปผลปฏิบัติงานรอบปีการศึกษาและคลังเอกสารต้นฉบับ PDF ฉบับสมบูรณ์ 4 ไฟล์ พร้อมแบบรายงานประเมินตนเอง',
    actionLabel: 'เปิด T-SAR & PDF',
  },
];

export function buildHomeKmCatalogEntries(topics = [], categoryFilter = 'all', query = '') {
  const topicMap = new Map((topics || []).map((t) => [t.id, t]));
  const normalizedFilter =
    categoryFilter === 'articles' || categoryFilter === 'innovations' || categoryFilter === 'evaluation'
      ? categoryFilter
      : 'all';
  const q = String(query || '').trim().toLowerCase();

  return HOME_KM_PILLAR_SPECS.filter((spec) => {
    if (normalizedFilter !== 'all' && spec.category !== normalizedFilter) {
      return false;
    }
    const topic = topicMap.get(spec.topicId);
    if (!q) return true;
    const haystack = [
      spec.categoryLabel,
      spec.kicker,
      spec.title,
      spec.summary,
      topic?.menuTitle || '',
      topic?.indicatorCode || '',
    ]
      .join(' ')
      .toLowerCase();
    return haystack.indexOf(q) >= 0;
  }).map((spec) => {
    const topic = topicMap.get(spec.topicId);
    return {
      ...spec,
      evidenceCount: Array.isArray(topic?.evidenceRows) ? topic.evidenceRows.length : 0,
      attachmentCount: Array.isArray(topic?.attachments) ? topic.attachments.length : 0,
    };
  });
}

