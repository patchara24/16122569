import { REAL_PDF_DOCUMENTS, SUPERVISION_EVALUATION } from '../data/realCurriculumData.js';

export const INTEGRATED_FRAMEWORK_PILLARS = [
  {
    id: 'ADDIE',
    code: 'ADDIE',
    titleTh: 'ออกแบบและพัฒนาการเรียนรู้',
    detail: 'โครงการสอน แผนฯ 18 แผน การวัดและประเมินผล และสื่อ/ใบงาน',
    topics: ['d1-lesson-plan', 'd1-media'],
    headerBgClass: 'from-sky-500 to-blue-600',
    cardClass: 'border-sky-200 bg-sky-50/85 text-sky-950 hover:border-sky-400',
    badgeClass: 'bg-sky-600 text-white',
    accentHex: '#0284C7',
  },
  {
    id: 'IPOO',
    code: 'IPOO',
    titleTh: 'เชื่อมโยงผลงานสู่ผลลัพธ์ผู้เรียน',
    detail: 'ผลงานนักเรียน คุณลักษณะ 9 ประการ สมรรถนะ 5 ด้าน และดูแลช่วยเหลือ',
    topics: ['d2-student-works', 'd2-character', 'd4-care', 'd2-competency'],
    headerBgClass: 'from-emerald-500 to-green-600',
    cardClass: 'border-emerald-200 bg-emerald-50/85 text-emerald-950 hover:border-emerald-400',
    badgeClass: 'bg-emerald-600 text-white',
    accentHex: '#16A34A',
  },
  {
    id: 'CIPP',
    code: 'CIPP',
    titleTh: 'ประเมินคุณภาพและปรับปรุง',
    detail: 'ประเมินผลการใช้หลักสูตร นิเทศตรวจแผนฯ 29/30 และวิจัยชั้นเรียน',
    topics: ['d4-curriculum', 'd1-supervision', 'd1-research'],
    headerBgClass: 'from-amber-500 to-orange-500',
    cardClass: 'border-amber-200 bg-amber-50/85 text-amber-950 hover:border-amber-400',
    badgeClass: 'bg-amber-500 text-white',
    accentHex: '#D97706',
  },
  {
    id: 'PLC',
    code: 'PLC',
    titleTh: 'เรียนรู้ร่วมกันพัฒนางาน',
    detail: 'แลกเปลี่ยนเรียนรู้กลุ่มสาระฯ สังคมศึกษาฯ วันศุกร์ คาบ 5',
    topics: ['d3-plc', 'd1-supervision', 'd1-research'],
    headerBgClass: 'from-violet-600 to-purple-700',
    cardClass: 'border-violet-200 bg-violet-50/85 text-violet-950 hover:border-violet-400',
    badgeClass: 'bg-violet-600 text-white',
    accentHex: '#7C3AED',
  },
  {
    id: 'KPI/PA',
    code: 'KPI/PA',
    titleTh: 'กำหนดเป้าหมายและประเมินผล',
    detail: 'ข้อตกลงพัฒนางาน ว9/2564 รายงาน T-SAR และผลลัพธ์ผู้เรียน',
    topics: ['d3-pa', 'd3-tsar', 'd2-student-works'],
    headerBgClass: 'from-pink-500 to-rose-600',
    cardClass: 'border-pink-200 bg-pink-50/85 text-pink-950 hover:border-pink-400',
    badgeClass: 'bg-pink-600 text-white',
    accentHex: '#DB2777',
  },
];

export const PDCA_STAGES = [
  {
    code: 'P',
    nameEn: 'Plan',
    titleTh: 'วางแผน',
    subtitleTh: 'วิเคราะห์ ออกแบบ ปรับหลักสูตร',
    bullets: ['วิเคราะห์ผู้เรียน/บริบท', 'กำหนดเป้าหมาย (PA)', 'ออกแบบการเรียนรู้ (ADDIE)'],
    accentHex: '#0284C7',
    cardTone: 'border-sky-200 bg-sky-50/80 hover:border-sky-400',
    badgeTone: 'bg-sky-600 text-white',
  },
  {
    code: 'D',
    nameEn: 'Do',
    titleTh: 'ปฏิบัติ',
    subtitleTh: 'จัดการเรียนรู้ สื่อ ดูแลผู้เรียน',
    bullets: [
      'จัดการเรียนรู้',
      'ใช้สื่อ/นวัตกรรม',
      'ดำเนินกิจกรรมพัฒนา (สมรรถนะ/คุณลักษณะ)',
      'ดูแลช่วยเหลือนักเรียน',
    ],
    accentHex: '#16A34A',
    cardTone: 'border-emerald-200 bg-emerald-50/80 hover:border-emerald-400',
    badgeTone: 'bg-emerald-600 text-white',
  },
  {
    code: 'C',
    nameEn: 'Check',
    titleTh: 'ตรวจสอบ',
    subtitleTh: 'ประเมิน นิเทศ รายงานหลักสูตร',
    bullets: [
      'ประเมินผลผู้เรียน',
      'ติดตามผล (IPOO)',
      'นิเทศการสอน',
      'รวบรวมหลักฐาน',
      'รายงานผลการใช้หลักสูตร',
    ],
    accentHex: '#D97706',
    cardTone: 'border-amber-200 bg-amber-50/80 hover:border-amber-400',
    badgeTone: 'bg-amber-500 text-white',
  },
  {
    code: 'A',
    nameEn: 'Act',
    titleTh: 'พัฒนา',
    subtitleTh: 'PLC T-SAR PA ขยายผล',
    bullets: [
      'สะท้อนผล (PLC)',
      'ปรับปรุงการเรียนรู้',
      'สรุปและรายงาน (T-SAR)',
      'ประเมินและพัฒนางาน (PA)',
      'ขยายผล/เผยแพร่',
    ],
    accentHex: '#742B90',
    cardTone: 'border-purple-200 bg-purple-50/80 hover:border-[#742B90]',
    badgeTone: 'bg-[#742B90] text-white',
  },
];

export const OUTCOME_PILLARS = {
  teacher: {
    title: 'ผลการพัฒนาของครู',
    bullets: [
      'สมรรถนะการจัดการเรียนรู้สูงขึ้น',
      'มีสื่อ/นวัตกรรมและงานวิจัย',
      'พัฒนาวิชาชีพอย่างต่อเนื่อง (PLC)',
      'บรรลุเป้าหมายตาม PA',
      'มีรายงาน T-SAR และหลักฐานครบถ้วน',
    ],
  },
  student: {
    title: 'ผลลัพธ์ของนักเรียน',
    bullets: [
      'ผลสัมฤทธิ์ทางการเรียนดีขึ้น',
      'มีสมรรถนะตามหลักสูตร',
      'มีคุณลักษณะอันพึงประสงค์',
      'ได้รับการดูแลช่วยเหลืออย่างทั่วถึง',
      'มีผลงาน/รางวัล/การยอมรับ',
    ],
  },
};

export const DASHBOARD_MODULE_SPECS = [
  {
    order: 1,
    topicId: 'd1-lesson-plan',
    title: 'แผนการจัดการเรียนรู้',
    subtitle: 'โครงการสอน · แผนฯ 18 แผน · การวัดและประเมินผล',
    icon: 'lesson-plan',
    pdca: ['P', 'D'],
    frameworks: ['ADDIE'],
    badgeHex: '#0284C7',
  },
  {
    order: 2,
    topicId: 'd1-research',
    title: 'วิจัยและพัฒนาการเรียนรู้ในชั้นเรียน',
    subtitle: 'แก้ปัญหาและพัฒนาการเรียนรู้ (CAR)',
    icon: 'classroom-research',
    pdca: ['C', 'A'],
    frameworks: ['CIPP', 'PLC'],
    badgeHex: '#D97706',
  },
  {
    order: 3,
    topicId: 'd1-media',
    title: 'สื่อ นวัตกรรม เทคโนโลยี และใบงาน',
    subtitle: 'ใบงาน 1.1–5.4, Co-5STEPs Jigsaw & แอปฯ',
    icon: 'teaching-media',
    pdca: ['D'],
    frameworks: ['ADDIE'],
    badgeHex: '#2563EB',
  },
  {
    order: 4,
    topicId: 'd2-student-works',
    title: 'ผลงานและชิ้นงานนักเรียน',
    subtitle: 'ภาระงาน 7 ชิ้นงาน ส22107 & ส23105',
    icon: 'student-works',
    pdca: ['D', 'C'],
    frameworks: ['IPOO', 'KPI/PA'],
    badgeHex: '#16A34A',
  },
  {
    order: 5,
    topicId: 'd2-character',
    title: 'คุณลักษณะอันพึงประสงค์และสมรรถนะผู้เรียน',
    subtitle: 'คุณลักษณะ 9 ประการ (10 คะแนน) & สมรรถนะ 5 ด้าน',
    icon: 'desirable-traits',
    pdca: ['D', 'C'],
    frameworks: ['IPOO'],
    badgeHex: '#10B981',
  },
  {
    order: 6,
    topicId: 'd4-care',
    title: 'ระบบดูแลช่วยเหลือนักเรียน',
    subtitle: 'โฮมรูมที่ปรึกษา · ป้องกัน “ร” · ติดตามรายกรณี',
    icon: 'student-care',
    pdca: ['D', 'A'],
    frameworks: ['IPOO'],
    badgeHex: '#E11D48',
  },
  {
    order: 7,
    topicId: 'd2-competency',
    title: 'กิจกรรมพัฒนาผู้เรียนและสมรรถนะ',
    subtitle: 'โฮมรูม · ชุมนุม · ลูกเสือ ม.2 · ส20232',
    icon: 'student-competency',
    pdca: ['P', 'D'],
    frameworks: ['IPOO'],
    badgeHex: '#EA580C',
  },
  {
    order: 8,
    topicId: 'd4-curriculum',
    title: 'กรอบหลักสูตรและมาตรฐานผู้เรียน',
    subtitle: 'หลักสูตร 2551 · มาตรฐานสากล · ศตวรรษที่ 21',
    icon: 'curriculum-report',
    pdca: ['P', 'C'],
    frameworks: ['CIPP'],
    badgeHex: '#F59E0B',
  },
  {
    order: 9,
    topicId: 'd1-supervision',
    title: 'นิเทศและประเมินแผนการจัดการเรียนรู้',
    subtitle: 'ผลตรวจแผนฯ 29/30 (ดีมาก) & นิเทศชั้นเรียน',
    icon: 'supervision',
    pdca: ['C', 'A'],
    frameworks: ['CIPP', 'PLC'],
    badgeHex: '#CA8A04',
  },
  {
    order: 10,
    topicId: 'd3-plc',
    title: 'PLC และการประชุมกลุ่มสาระฯ',
    subtitle: 'กลุ่มสาระฯ สังคมศึกษาฯ ทุกวันศุกร์ คาบ 5',
    icon: 'menu-plc',
    pdca: ['A'],
    frameworks: ['PLC'],
    badgeHex: '#0D9488',
  },
  {
    order: 11,
    topicId: 'd3-pa',
    title: 'ข้อตกลงในการพัฒนางาน (PA)',
    subtitle: 'ข้อตกลง ว9/2564 · เป้าหมายและประเด็นท้าทาย',
    icon: 'menu-pa',
    pdca: ['P', 'A'],
    frameworks: ['KPI/PA'],
    badgeHex: '#DB2777',
  },
  {
    order: 12,
    topicId: 'd3-tsar',
    title: 'T-SAR และรายงานการประเมินตนเอง',
    subtitle: 'สรุปผลรอบปีการศึกษา 2569 และคลัง PDF 4 ฉบับ',
    icon: 'menu-tsar',
    pdca: ['C', 'A'],
    frameworks: ['KPI/PA'],
    badgeHex: '#7C3AED',
  },
];

export const QUICK_EVIDENCE_LINKS = [
  { id: 'ql-plan', label: 'แผนฯ & โครงการสอน', topicId: 'd1-lesson-plan', icon: 'folder-open', tone: 'bg-amber-50 border-amber-200 text-amber-900', iconTone: 'bg-amber-100 text-amber-700' },
  { id: 'ql-media', label: 'สื่อและใบงาน', topicId: 'd1-media', icon: 'teaching-media', tone: 'bg-sky-50 border-sky-200 text-sky-900', iconTone: 'bg-sky-100 text-sky-700' },
  { id: 'ql-research', label: 'วิจัยฯ ชั้นเรียน', topicId: 'd1-research', icon: 'classroom-research', tone: 'bg-pink-50 border-pink-200 text-pink-900', iconTone: 'bg-pink-100 text-pink-700' },
  { id: 'ql-tsar', label: 'T-SAR', topicId: 'd3-tsar', icon: 'menu-tsar', tone: 'bg-purple-50 border-purple-200 text-purple-900', iconTone: 'bg-purple-100 text-[#742B90]' },
  { id: 'ql-plc', label: 'PLC กลุ่มสาระฯ', topicId: 'd3-plc', icon: 'menu-plc', tone: 'bg-emerald-50 border-emerald-200 text-emerald-900', iconTone: 'bg-emerald-100 text-emerald-700' },
  { id: 'ql-pa', label: 'PA ว9/2564', topicId: 'd3-pa', icon: 'menu-pa', tone: 'bg-rose-50 border-rose-200 text-rose-900', iconTone: 'bg-rose-100 text-rose-700' },
  { id: 'ql-curriculum', label: 'กรอบหลักสูตร', topicId: 'd4-curriculum', icon: 'curriculum-report', tone: 'bg-indigo-50 border-indigo-200 text-indigo-900', iconTone: 'bg-indigo-100 text-indigo-700' },
  { id: 'ql-student', label: 'ผลงานนักเรียน', topicId: 'd2-student-works', icon: 'student-works', tone: 'bg-orange-50 border-orange-200 text-orange-900', iconTone: 'bg-orange-100 text-orange-700' },
];

export function filterModulesByPdca(modules, stage) {
  if (!stage || stage === 'all') {
    return modules;
  }
  return modules.filter((m) => m.pdca.includes(stage));
}

export function filterModulesByFramework(modules, frameworkId) {
  if (!frameworkId || frameworkId === 'all') {
    return modules;
  }
  return modules.filter((m) => Array.isArray(m.frameworks) && m.frameworks.includes(frameworkId));
}

export function getHighlightedTopicIds(modules, pdcaStage = 'all', frameworkId = 'all') {
  const hasPdca = Boolean(pdcaStage && pdcaStage !== 'all');
  const hasFramework = Boolean(frameworkId && frameworkId !== 'all');
  if (!hasPdca && !hasFramework) {
    return null;
  }
  const matched = modules.filter((m) => {
    const matchPdca = !hasPdca || (Array.isArray(m.pdca) && m.pdca.includes(pdcaStage));
    const matchFw = !hasFramework || (Array.isArray(m.frameworks) && m.frameworks.includes(frameworkId));
    return matchPdca && matchFw;
  });
  return new Set(matched.map((m) => m.topicId));
}

function calcEvidenceRatio(topics) {
  let totalEvidence = 0;
  let completedEvidence = 0;
  for (const topic of topics) {
    for (const row of topic.evidenceRows ?? []) {
      totalEvidence += 1;
      if (row.status === 'ครบถ้วน') {
        completedEvidence += 1;
      }
    }
  }
  const percent = totalEvidence > 0 ? Math.round((completedEvidence / totalEvidence) * 100) : 0;
  return { completedEvidence, totalEvidence, percent };
}

function calcModuleGroupReadiness(topicMap, topicIds) {
  const matched = topicIds.map((id) => topicMap.get(id)).filter(Boolean);
  if (matched.length === 0) return 0;
  const ev = calcEvidenceRatio(matched);
  if (ev.totalEvidence > 0) {
    return ev.percent;
  }
  const scoreSum = matched.reduce((acc, t) => {
    if (t.status === 'ครบถ้วน') return acc + 100;
    if (t.status === 'กำลังดำเนินการ') return acc + 70;
    return acc + 30;
  }, 0);
  return Math.round(scoreSum / matched.length);
}

export function flattenEvidenceBankRows(topics) {
  const rows = [];
  for (const topic of topics ?? []) {
    for (const ev of topic.evidenceRows ?? []) {
      rows.push({ topic, ev });
    }
  }
  return rows;
}

export function filterEvidenceBankRows(rows, query, fileType) {
  const q = String(query || '').trim().toLowerCase();
  return rows.filter(({ topic, ev }) => {
    const matchType = !fileType || fileType === 'all' || ev.fileType === fileType;
    const matchQ =
      !q ||
      String(ev.title || '').toLowerCase().includes(q) ||
      String(topic.menuTitle || '').toLowerCase().includes(q) ||
      String(ev.note || '').toLowerCase().includes(q);
    return matchType && matchQ;
  });
}

export function computeDashboardSummary(state) {
  const topics = state?.topics ?? [];
  const topicMap = new Map(topics.map((t) => [t.id, t]));

  const modules = DASHBOARD_MODULE_SPECS.map((spec) => {
    const matched = topicMap.get(spec.topicId);
    const evidenceRows = matched?.evidenceRows ?? [];
    const completedEvidenceCount = evidenceRows.filter((r) => r.status === 'ครบถ้วน').length;
    return {
      ...spec,
      status: matched?.status ?? 'รอตรวจสอบ',
      evidenceCount: evidenceRows.length,
      completedEvidenceCount,
      attachmentCount: matched?.attachments?.length ?? 0,
      domainId: matched?.domainId ?? '',
    };
  });

  const completedModules = modules.filter((m) => m.status === 'ครบถ้วน').length;
  const inProgressModules = modules.filter((m) => m.status === 'กำลังดำเนินการ').length;
  const pendingModules = modules.filter((m) => m.status === 'รอตรวจสอบ').length;
  const moduleCompletionPercent =
    modules.length > 0 ? Math.round((completedModules / modules.length) * 100) : 0;

  const totalStats = calcEvidenceRatio(topics);

  const paDimensionDefs = [
    {
      id: 'pa-learning',
      domainId: 'cat-curriculum',
      label: 'ด้านการจัดการเรียนรู้และผลลัพธ์ผู้เรียน',
      subtitle: 'แผนฯ 18 แผน · วัดผล · วิจัย · สื่อ/ใบงาน · ชิ้นงาน · คุณลักษณะ',
      barColorHex: '#16A34A',
    },
    {
      id: 'pa-support',
      domainId: 'cat-learners',
      label: 'ด้านส่งเสริมและพัฒนาผู้เรียน',
      subtitle: 'ดูแลช่วยเหลือนักเรียน · กิจกรรมพัฒนาผู้เรียน · กรอบหลักสูตร',
      barColorHex: '#2563EB',
    },
    {
      id: 'pa-professional',
      domainId: 'cat-professional',
      label: 'ด้านพัฒนาตนเองและวิชาชีพ',
      subtitle: 'นิเทศ 29/30 · PLC · PA ว9/2564 · T-SAR',
      barColorHex: '#742B90',
    },
  ];

  const paDimensions = paDimensionDefs.map((def) => {
    const domainTopics = topics.filter((t) => t.domainId === def.domainId);
    const stats = calcEvidenceRatio(domainTopics);
    return {
      id: def.id,
      label: def.label,
      subtitle: def.subtitle,
      percent: stats.percent,
      completedTopics: domainTopics.filter((t) => t.status === 'ครบถ้วน').length,
      totalTopics: domainTopics.length,
      completedEvidence: stats.completedEvidence,
      totalEvidence: stats.totalEvidence,
      firstTopicId: domainTopics[0]?.id ?? 'd1-lesson-plan',
      barColorHex: def.barColorHex,
    };
  });

  const performanceBars = [
    {
      id: 'perf-teaching',
      label: 'การจัดการเรียนรู้',
      percent: calcModuleGroupReadiness(topicMap, [
        'd1-lesson-plan',
        'd4-curriculum',
      ]),
      colorHex: '#0EA5E9',
      targetTopicId: 'd1-lesson-plan',
    },
    {
      id: 'perf-student',
      label: 'ผลลัพธ์ผู้เรียน',
      percent: calcModuleGroupReadiness(topicMap, [
        'd2-student-works',
        'd2-character',
        'd4-care',
        'd2-competency',
      ]),
      colorHex: '#22C55E',
      targetTopicId: 'd2-student-works',
    },
    {
      id: 'perf-innovation',
      label: 'พัฒนานวัตกรรม',
      percent: calcModuleGroupReadiness(topicMap, ['d1-media', 'd1-research']),
      colorHex: '#F59E0B',
      targetTopicId: 'd1-media',
    },
    {
      id: 'perf-plc',
      label: 'PLC/นิเทศ',
      percent: calcModuleGroupReadiness(topicMap, ['d3-plc', 'd1-supervision']),
      colorHex: '#A855F7',
      targetTopicId: 'd1-supervision',
    },
    {
      id: 'perf-pa',
      label: 'PA/T-SAR',
      percent: calcModuleGroupReadiness(topicMap, ['d3-pa', 'd3-tsar']),
      colorHex: '#06B6D4',
      targetTopicId: 'd3-pa',
    },
  ];

  const teachingHours = (state?.workload ?? []).reduce(
    (sum, item) => sum + (Number(item.hoursPerWeek) || 0),
    0
  );

  const supervisionPercent = Math.round(
    (SUPERVISION_EVALUATION.totalScore / SUPERVISION_EVALUATION.maxTotalScore) * 100
  );
  const totalPdfPages = REAL_PDF_DOCUMENTS.reduce((s, d) => s + (Number(d.pageCount) || 0), 0);

  const verifiedCurriculumBars = [
    {
      id: 'cur-s22107',
      label: 'ส22107 (8 หน่วย · 12 คาบ)',
      valueLabel: `${SUPERVISION_EVALUATION.totalScore}/${SUPERVISION_EVALUATION.maxTotalScore} (${supervisionPercent}%)`,
      percent: supervisionPercent,
      colorHex: '#0284C7',
      topicId: 'd1-supervision',
    },
    {
      id: 'cur-s23105',
      label: 'ส23105 (10 แผน · 5 คาบ)',
      valueLabel: `${SUPERVISION_EVALUATION.totalScore}/${SUPERVISION_EVALUATION.maxTotalScore} (${supervisionPercent}%)`,
      percent: supervisionPercent,
      colorHex: '#10B981',
      topicId: 'd1-lesson-plan',
    },
    {
      id: 'cur-ev',
      label: 'หลักฐานเชิงประจักษ์ทั้งระบบ',
      valueLabel: `${totalStats.completedEvidence}/${totalStats.totalEvidence} (${totalStats.percent}%)`,
      percent: totalStats.percent,
      colorHex: '#742B90',
      topicId: 'd3-tsar',
    },
  ];

  const outcomes = [
    {
      id: 'out-supervision',
      label: 'ผลตรวจแผนฯ',
      value: `${SUPERVISION_EVALUATION.totalScore}/${SUPERVISION_EVALUATION.maxTotalScore}`,
      caption: `ส22107 & ส23105 · ระดับ${SUPERVISION_EVALUATION.qualityLevel}`,
      targetTopicId: 'd1-supervision',
    },
    {
      id: 'out-workload',
      label: 'ภาระงานสอน',
      value: `${teachingHours} ชม.`,
      caption: '17 คาบ + กิจกรรม',
      targetTopicId: 'd2-competency',
    },
    {
      id: 'out-character',
      label: 'คุณลักษณะฯ',
      value: '9 ประการ',
      caption: 'สมรรถนะ 5 ด้าน',
      targetTopicId: 'd2-character',
    },
  ];

  const reportShortcuts = [
    {
      id: 'rep-tsar',
      shortLabel: 'T-SAR',
      subLabel: 'ประเมินตนเอง / PDF',
      kind: 'topic',
      topicId: 'd3-tsar',
    },
    {
      id: 'rep-pa',
      shortLabel: 'PA',
      subLabel: 'ผลการพัฒนางาน',
      kind: 'topic',
      topicId: 'd3-pa',
    },
    {
      id: 'rep-plc',
      shortLabel: 'PLC',
      subLabel: 'รายงานกลุ่มสาระฯ',
      kind: 'topic',
      topicId: 'd3-plc',
    },
    {
      id: 'rep-supervision',
      shortLabel: 'นิเทศการสอน',
      subLabel: 'ผลตรวจ 29/30',
      kind: 'topic',
      topicId: 'd1-supervision',
    },
    {
      id: 'rep-plan-pdf',
      shortLabel: 'แผนฯ ส22107',
      subLabel: 'ไฟล์ PDF 89 หน้า',
      kind: 'pdf',
      pdfUrl: REAL_PDF_DOCUMENTS[0]?.url ?? '',
      topicId: 'd1-lesson-plan',
    },
    {
      id: 'rep-plan-s23105-pdf',
      shortLabel: 'แผนฯ ส23105',
      subLabel: 'ไฟล์ PDF 62 หน้า',
      kind: 'pdf',
      pdfUrl: REAL_PDF_DOCUMENTS[3]?.url ?? '',
      topicId: 'd1-lesson-plan',
    },
  ];

  return {
    modules,
    totalModules: modules.length,
    completedModules,
    inProgressModules,
    pendingModules,
    moduleCompletionPercent,
    totalEvidence: totalStats.totalEvidence,
    completedEvidence: totalStats.completedEvidence,
    overallProgressPercent: totalStats.percent,
    paDimensions,
    performanceBars,
    verifiedCurriculumBars,
    totalPdfCount: REAL_PDF_DOCUMENTS.length,
    totalPdfPages,
    outcomes,
    reportShortcuts,
    totalTeachingHours: teachingHours,
  };
}
