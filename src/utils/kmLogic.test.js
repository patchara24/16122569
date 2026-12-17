import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import JSZip from 'jszip';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import {
  LESSON_PLANS_S23105,
  NSSC_CURRICULUM_FRAMEWORKS,
  REAL_PDF_DOCUMENTS,
  SUPERVISION_EVALUATION,
  SUPERVISION_EVALUATION_S23105,
} from '../data/realCurriculumData.js';
import { INITIAL_KM_STATE } from '../data/seedData.js';
import {
  computeDashboardMetrics,
  filterTopics,
  generateAppsScriptCode,
  generateCategoryIdFromTitle,
  generateMenuIdFromTitle,
  normalizeCanvaUrls,
  upgradePersistedKmState,
  validateAppsScriptUrl,
  validateKmTopic,
} from './kmLogic.js';
import {
  buildEntryFullPageLink,
  buildEntryInternalEmbedUrl,
  buildFullPageLinksMap,
  buildGoogleSitesStructureCatalog,
  generatePureHtmlMenuWidget,
} from './googleSitesCatalog.js';
import { renderSidebarHtml } from '../html/sidebarHtml.js';
import { iconSvg } from '../html/icons.js';
import {
  buildGoogleSitesZipBlob,
  collectGoogleSitesZipManifest,
  DEFAULT_GOOGLE_SITES_FULLPAGES_ZIP_FILENAME,
  DEFAULT_GOOGLE_SITES_ZIP_FILENAME,
} from './googleSitesZip.js';
import { generatePureHtmlGoogleSitesPage } from './pureHtmlExport.js';
import { DASHBOARD_MODULE_SPECS, getHighlightedTopicIds } from './dashboardMetrics.js';
import { safeStorageGet, safeStorageRemove, safeStorageSet } from './safeStorage.js';

test('computeDashboardMetrics calculates 12 menus across 3 real categories accurately and scales with dynamic categories', () => {
  const metrics = computeDashboardMetrics(INITIAL_KM_STATE);
  assert.equal(metrics.totalMenus, 12);
  assert.equal(metrics.domainStats.length, 3);
  assert.equal(metrics.domainStats[0].title, 'การจัดการเรียนรู้และผลลัพธ์ผู้เรียน');
  assert.equal(metrics.domainStats[0].menuCount, 5);
  assert.deepEqual(
    metrics.domainStats.map((d) => d.menuCount),
    [5, 3, 4]
  );
  assert.equal(metrics.totalTeachingHours, 22);
  assert.ok(metrics.totalEvidenceRows >= 15);

  const withExtraCategory = {
    ...INITIAL_KM_STATE,
    categories: [
      ...INITIAL_KM_STATE.categories,
      { id: 'cat2', title: 'นวัตกรรมเพิ่มเติม', indicatorsLabel: '2 ตัวชี้วัด', sortOrder: 4 },
    ],
  };
  const updatedMetrics = computeDashboardMetrics(withExtraCategory);
  assert.equal(updatedMetrics.domainStats.length, 4);
  assert.equal(updatedMetrics.domainStats[3].title, 'นวัตกรรมเพิ่มเติม');
  assert.equal(updatedMetrics.domainStats[3].menuCount, 0);
});

test('filterTopics filters by category and search query (including menu_id)', () => {
  const plcOnly = filterTopics(INITIAL_KM_STATE.topics, 'cat-professional', 'PLC และการประชุมกลุ่มสาระฯ');
  assert.equal(plcOnly.length, 1);
  assert.equal(plcOnly[0].menuTitle, 'PLC และการประชุมกลุ่มสาระฯ');

  const byId = filterTopics(INITIAL_KM_STATE.topics, 'all', 'd1-lesson-plan');
  assert.equal(byId.length, 1);
  assert.equal(byId[0].menuTitle, 'แผนการจัดการเรียนรู้');

  const all12 = filterTopics(INITIAL_KM_STATE.topics, 'all', '');
  assert.deepEqual(
    all12.map((t) => t.id),
    [
      'd1-lesson-plan',
      'd1-research',
      'd1-media',
      'd2-student-works',
      'd2-character',
      'd4-care',
      'd2-competency',
      'd4-curriculum',
      'd1-supervision',
      'd3-plc',
      'd3-pa',
      'd3-tsar',
    ]
  );

  const curriculumTopics = filterTopics(INITIAL_KM_STATE.topics, 'cat-curriculum', '');
  assert.equal(curriculumTopics.length, 5);
});

test('validateKmTopic rejects missing required fields without silent fallback', () => {
  const validResult = validateKmTopic(INITIAL_KM_STATE.topics[0]);
  assert.equal(validResult.valid, true);

  const invalid = {
    ...INITIAL_KM_STATE.topics[0],
    id: '   ',
    menuTitle: '   ',
    academicYear: '',
    objectives: [''],
  };
  const invalidResult = validateKmTopic(invalid);
  assert.equal(invalidResult.valid, false);
  assert.ok(invalidResult.errors.id);
  assert.ok(invalidResult.errors.menuTitle);
  assert.ok(invalidResult.errors.academicYear);
  assert.ok(invalidResult.errors.objectives);
});

test('generateMenuIdFromTitle & generateCategoryIdFromTitle derive clean unique IDs from Thai/English names', () => {
  assert.equal(
    generateMenuIdFromTitle('คลังสื่อ AI เพื่อการเรียนรู้'),
    'คลังสื่อ-ai-เพื่อการเรียนรู้'
  );
  assert.equal(
    generateMenuIdFromTitle('  จัดการเรียนรู้ (Active Learning)!  '),
    'จัดการเรียนรู้-active-learning'
  );
  assert.equal(
    generateMenuIdFromTitle('จัดการเรียนรู้', ['จัดการเรียนรู้']),
    'จัดการเรียนรู้-2'
  );
  assert.equal(
    generateMenuIdFromTitle('จัดการเรียนรู้', ['จัดการเรียนรู้', 'จัดการเรียนรู้-2']),
    'จัดการเรียนรู้-3'
  );
  assert.equal(generateMenuIdFromTitle('***'), 'menu');
  assert.equal(generateCategoryIdFromTitle('***'), 'cat');
});

test('normalizeCanvaUrls validates and converts Canva design URLs to view and embed URLs', () => {
  const empty = normalizeCanvaUrls('   ');
  assert.equal(empty.valid, false);
  assert.ok(empty.error);

  const nonCanva = normalizeCanvaUrls('https://example.com/design/123');
  assert.equal(nonCanva.valid, false);
  assert.ok(nonCanva.error);

  const editLink = normalizeCanvaUrls('https://www.canva.com/design/DAGAbc12345/xyzToken/edit');
  assert.equal(editLink.valid, true);
  assert.equal(editLink.viewUrl, 'https://www.canva.com/design/DAGAbc12345/xyzToken/view');
  assert.equal(editLink.embedUrl, 'https://www.canva.com/design/DAGAbc12345/xyzToken/view?embed');

  const siteLink = normalizeCanvaUrls('https://patchara-km.my.canva.site/portfolio');
  assert.equal(siteLink.valid, true);
  assert.equal(siteLink.viewUrl, 'https://patchara-km.my.canva.site/portfolio');
});

test('validateAppsScriptUrl enforces https script.google.com macros endpoints and generateAppsScriptCode uses Drive-only integration without Google Sheets', () => {
  assert.equal(validateAppsScriptUrl('').valid, false);
  assert.equal(validateAppsScriptUrl('http://script.google.com/macros/s/abc/exec').valid, false);
  assert.equal(validateAppsScriptUrl('https://evil.example.com/macros/s/abc/exec').valid, false);
  assert.equal(validateAppsScriptUrl('https://script.google.com/home').valid, false);

  const okExec = validateAppsScriptUrl('  https://script.google.com/macros/s/AKfycb123/exec  ');
  assert.equal(okExec.valid, true);
  assert.equal(okExec.url, 'https://script.google.com/macros/s/AKfycb123/exec');

  const code = generateAppsScriptCode('1NkaasNsllImra6G4wGQfewpKmbolPP1C');
  assert.ok(code.includes('DEFAULT_DRIVE_FOLDER_ID'));
  assert.ok(code.includes('1NkaasNsllImra6G4wGQfewpKmbolPP1C'));
  assert.ok(code.includes('DriveApp'));
  assert.ok(code.includes('uploadDriveFile'));
  assert.ok(code.includes('createKmDoc'));
  assert.equal(code.includes('verifyPassword'), false);
  assert.equal(code.includes('setupScriptPassword'), false);
  assert.equal(code.includes('changeScriptPassword'), false);
  assert.ok(code.includes('XFrameOptionsMode.ALLOWALL'));
  assert.ok(code.includes('getAlbums'));
  assert.ok(code.includes('getKmActivityAlbumsFromDrive'));

  assert.equal(code.includes('SpreadsheetApp'), false);
  assert.equal(code.includes('DEFAULT_SPREADSHEET_ID'), false);
  assert.equal(code.includes('pushDatabase'), false);
  assert.equal(code.includes('pullDatabase'), false);
  assert.equal(code.includes('getKmDatabaseFromSheets'), false);
  assert.equal(code.includes('saveKmDatabaseToSheets'), false);
  assert.equal(code.includes('คศ.3'), false);

  let renderedHtml = '';
  const gasSandbox = {
    DriveApp: {},
    ContentService: {
      MimeType: { JSON: 'JSON', JAVASCRIPT: 'JS' },
      createTextOutput: (txt) => ({ setMimeType: () => txt }),
    },
    HtmlService: {
      XFrameOptionsMode: { ALLOWALL: 'ALLOWALL' },
      createHtmlOutputFromFile: () => ({
        getContent: () => '<!doctype html><html><HEAD><title>Test</title></HEAD><body>OK</body></html>',
      }),
      createHtmlOutput: (html) => {
        renderedHtml = html;
        return {
          setTitle() { return this; },
          setXFrameOptionsMode() { return this; },
          addMetaTag() { return this; },
          getContent: () => renderedHtml,
        };
      },
    },
  };
  vm.runInNewContext(code, gasSandbox);
  gasSandbox.doGet({
    parameter: {
      page: 'drive-docs-images',
      tab: 'part2',
      folder: '1',
      q: "$&$$$'PA</script>",
      embed: '1',
      api: 'https://script.google.com/macros/s/AKfycbTest/exec',
    },
  });
  assert.ok(renderedHtml.includes('<script id="km-gas-params" type="application/json">'));
  assert.ok(renderedHtml.includes('</head><body>OK</body>'));
  const gasJsonMatch = renderedHtml.match(/<script id="km-gas-params" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(gasJsonMatch);
  const parsedGas = JSON.parse(gasJsonMatch[1]);
  assert.equal(parsedGas.page, 'drive-docs-images');
  assert.equal(parsedGas.tab, 'part2');
  assert.equal(parsedGas.folder, '1');
  assert.equal(parsedGas.q, "$&$$$'PA</script>");
  assert.equal(parsedGas.embed, '1');
  assert.equal(parsedGas.api, 'https://script.google.com/macros/s/AKfycbTest/exec');
});

test('generatePureHtmlGoogleSitesPage generates valid standalone HTML5 with localStorage persistence and zero read-only locks or Google Sheets references', () => {
  const html = generatePureHtmlGoogleSitesPage(INITIAL_KM_STATE, {
    assetBaseUrl: '',
  });
  assert.ok(html.startsWith('<!DOCTYPE html>'));
  assert.ok(html.includes('id="km-seed-json"'));
  assert.ok(html.includes('2569'));
  assert.ok(html.includes('ส22107'));
  assert.ok(html.includes('ส23105'));
  assert.ok(html.includes('Co-5STEPs'));
  assert.ok(html.includes('แผนฯ ส23105'));
  assert.ok(html.includes('localStorage'));
  assert.ok(html.includes('Dashboard'));
  assert.ok(html.includes('Integrated Framework: ADDIE + PLC + CIPP + IPOO + KPI/PA'));
  assert.equal(html.includes('Dashboard2'), false);
  assert.ok(html.includes('drive-docs-images'));
  assert.ok(html.includes('d1-lesson-plan'));
  assert.ok(html.includes('d4-care'));
  assert.ok(html.includes('โครงการสอนและข้อมูลรายวิชา'));
  assert.ok(html.includes('การวัดและประเมินผลการเรียนรู้'));
  assert.ok(html.includes('ระบบดูแลช่วยเหลือนักเรียน'));
  assert.ok(html.includes('วิจัยและพัฒนาการเรียนรู้ในชั้นเรียน'));
  assert.ok(html.includes('กรอบหลักสูตรและมาตรฐานผู้เรียน'));
  assert.ok(html.includes('นิเทศและประเมินแผนการจัดการเรียนรู้'));
  assert.ok(html.includes('PLC และการประชุมกลุ่มสาระฯ'));
  assert.ok(html.includes('ข้อตกลงในการพัฒนางาน (PA)'));
  assert.ok(html.includes('T-SAR และรายงานการประเมินตนเอง'));
  assert.ok(html.includes('topic-drive-docs-images-section'));
  assert.ok(html.includes('lg:w-[30%]'));
  assert.ok(html.includes('initialFolderParam'));
  assert.ok(html.includes('clearTransientParams'));
  assert.ok(html.includes('initialApiUrl || savedApiUrl'));
  assert.equal(html.includes('isReadOnlyMode'), false);
  assert.equal(html.includes('readOnly'), false);
  assert.equal(html.includes('window.alert'), false);
  assert.equal(html.includes('window.open'), false);
  assert.equal(html.includes('history.replaceState'), false);
  assert.equal(html.includes('/gviz/tq'), false);
  assert.equal(html.includes('SpreadsheetApp'), false);
  assert.equal(html.includes('Google Sheets'), false);
  assert.equal(html.includes('1EwXiDGvnreoiY2iqnNJMNoKOO6fPT6OQFgHp3haDnWU'), false);
  assert.equal(html.includes('คศ.3'), false);
  assert.equal(html.includes('/api/'), false);
  assert.equal(html.includes('cdn.tailwindcss.com'), false);
  assert.ok(html.includes('<style id="km-pure-css">'));
  assert.ok(html.includes('nssc-km-resize'));

  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scriptMatches.length >= 1);
  for (const match of scriptMatches) {
    new vm.Script(match[1]);
  }

  // Semantic HTML5 landmark & JSON script assertions
  assert.ok(html.includes('href="#main-viewport"'));
  assert.ok(html.includes('<main id="main-viewport" tabindex="-1"'));
  assert.ok(html.includes('<header id="top-header"'));
  assert.ok(html.includes('<footer id="app-footer"'));

  const seedMatch = html.match(/<script id="km-seed-json" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(seedMatch);
  const parsedSeed = JSON.parse(seedMatch[1]);
  assert.equal(parsedSeed.state.profile.fullName, 'นางสาวพัชรา ทาเอื้อ');
});

test('HTML5 semantics: no block elements inside buttons, no bare clickable img, and accessible tables across templates', () => {
  const indexHtml = readFileSync(join(process.cwd(), 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('href="#main-viewport"'));
  assert.ok(indexHtml.includes('<main id="main-viewport" tabindex="-1"'));

  const htmlDir = join(process.cwd(), 'src/html');
  const htmlFiles = readdirSync(htmlDir)
    .filter((f) => f.endsWith('.js'))
    .map((f) => ({ name: 'src/html/' + f, content: readFileSync(join(htmlDir, f), 'utf8') }));

  const pureFiles = ['pureHtmlIcons.js', 'pureHtmlClientRuntime.js', 'pureHtmlViewsRuntime.js', 'pureHtmlTopicRuntime.js', 'googleSitesCatalog.js', 'googleSitesZip.js']
    .map((f) => ({ name: 'src/utils/' + f, content: readFileSync(join(process.cwd(), 'src/utils/' + f), 'utf8') }));

  const allSources = [
    { name: 'index.html', content: indexHtml },
    ...htmlFiles,
    ...pureFiles,
  ];

  // Reconstruct string-concatenated HTML fragments per file to detect nested block tags inside <button>...</button>
  const badButtonTagRe = /<(div|p|h[1-6]|section|article|a)\b/i;
  for (const src of allSources) {
    const normalized = src.content
      .replace(/['"`]\s*\+\s*['"`]/g, '')
      .replace(/['"`]\s*,\s*['"`]/g, '');
    const buttonMatches = normalized.matchAll(/<button\b[\s\S]*?<\/button>/gi);
    for (const m of buttonMatches) {
      assert.equal(
        badButtonTagRe.test(m[0]),
        false,
        `Found invalid nested tag inside <button> in ${src.name}: ${m[0].slice(0, 140)}`
      );
    }
    assert.equal(
      /<img\b[^>]*data-ddi-open-lb/i.test(src.content),
      false,
      `Found bare clickable <img> in ${src.name}`
    );

    const tableMatches = normalized.matchAll(/<table\b[\s\S]*?<\/table>/gi);
    for (const tm of tableMatches) {
      assert.ok(
        /<caption\b/i.test(tm[0]),
        `Table missing <caption> in ${src.name}: ${tm[0].slice(0, 120)}`
      );
      assert.ok(
        /<th\b[^>]*\bscope=/i.test(tm[0]),
        `Table missing <th scope=...> in ${src.name}: ${tm[0].slice(0, 120)}`
      );
    }
  }
});

test('INITIAL_KM_STATE.profile and curriculum rubrics match verified official PDFs without fabricated credentials', () => {
  assert.equal(INITIAL_KM_STATE.profile.fullName, 'นางสาวพัชรา ทาเอื้อ');
  assert.equal(INITIAL_KM_STATE.profile.position, 'ครู');
  assert.equal(INITIAL_KM_STATE.profile.academicStanding, '');
  assert.equal(INITIAL_KM_STATE.profile.phone, '');
  assert.deepEqual(INITIAL_KM_STATE.profile.education, []);
  assert.equal(INITIAL_KM_STATE.profile.email, 'patchara.t@nssc.ac.th');
  assert.equal(INITIAL_KM_STATE.sync.driveFolderId, '1NkaasNsllImra6G4wGQfewpKmbolPP1C');

  assert.equal(SUPERVISION_EVALUATION.totalScore, 29);
  assert.equal(SUPERVISION_EVALUATION.maxTotalScore, 30);
  assert.equal(SUPERVISION_EVALUATION.qualityScale.length, 3);
  assert.equal(SUPERVISION_EVALUATION.qualityScale[2].label, 'น้อยมาก');
  assert.equal(SUPERVISION_EVALUATION.qualityScale[2].range, '1.00 – 1.49');

  assert.equal(LESSON_PLANS_S23105.length, 10);
  assert.equal(SUPERVISION_EVALUATION_S23105.totalScore, 29);
  assert.equal(REAL_PDF_DOCUMENTS.length, 4);
  assert.equal(
    REAL_PDF_DOCUMENTS.reduce((sum, doc) => sum + doc.pageCount, 0),
    163
  );

  assert.equal(NSSC_CURRICULUM_FRAMEWORKS.desirableTraitRubric10.totalScore, 10);
  assert.ok(NSSC_CURRICULUM_FRAMEWORKS.desirableTraitRubric10.passRange.includes('6 – 10 คะแนน'));
  assert.deepEqual(
    NSSC_CURRICULUM_FRAMEWORKS.desirableTraitRubric10.indicators[0].criteria.map((c) => c.score),
    [4, 3, 2, 1]
  );
});

test('upgradePersistedKmState upgrades legacy localStorage state to menu-reorg-v2 while merging syllabus into lesson-plan and preserving custom items', () => {
  const preS23105State = {
    ...INITIAL_KM_STATE,
    seedRevision: 's23105-v1',
    profile: {
      ...INITIAL_KM_STATE.profile,
      taughtSubjects: INITIAL_KM_STATE.profile.taughtSubjects.map((sub) =>
        sub.id === 'sub-2'
          ? { ...sub, hoursPerWeek: 6, semester: 'ภาคเรียนที่ 2 / 2569' }
          : sub
      ),
    },
    workload: INITIAL_KM_STATE.workload.map((w) =>
      w.id === 'wl-1'
        ? { ...w, hoursPerWeek: 12, taskTitle: 'ส22107 เศรษฐศาสตร์ 2 จำนวน 12 คาบ' }
        : w
    ),
    topics: [
      ...INITIAL_KM_STATE.topics
        .filter((t) => t.id !== 'd4-care')
        .map((t) => {
          if (t.id === 'd1-lesson-plan') {
            return {
              ...t,
              menuTitle: 'แผนการจัดการเรียนรู้ (8 แผน)',
              evidenceRows: t.evidenceRows.filter((ev) => ev.id !== 'ev-lp-3' && ev.id !== 'ev-lp-4'),
              attachments: [
                ...t.attachments.filter((a) => a.id !== 'att-lp-2'),
                {
                  id: 'att-user-custom',
                  name: 'custom-photo.jpg',
                  kind: 'image',
                  url: 'data:image/png;base64,AAA',
                  uploadedAt: '2026-10-25',
                  caption: 'ภาพอัปโหลดเอง',
                },
              ],
              workspaceLinks: {
                ...t.workspaceLinks,
                docsUrl: 'https://docs.google.com/document/d/custom123',
              },
            };
          }
          if (t.id === 'd3-tsar') {
            return {
              ...t,
              evidenceRows: t.evidenceRows.filter((ev) => ev.id !== 'ev-tsar-pdf-4'),
              attachments: t.attachments.filter((a) => a.id !== 'att-tsar-4'),
            };
          }
          return t;
        }),
      {
        ...INITIAL_KM_STATE.topics[0],
        id: 'syllabus-s22107-s23105',
        menuTitle: 'โครงการสอนและแผนการจัดการเรียนรู้',
        evidenceRows: [
          {
            id: 'ev-syl-legacy-custom',
            title: 'เอกสารเพิ่มเติมจากโครงการสอนเดิม',
            fileType: 'PDF',
            recordedDate: '2026-10-24',
            linkUrl: 'https://drive.google.com/file/d/legacySyl',
            status: 'ครบถ้วน',
            note: 'รายการที่ผู้สอนเคยบันทึกไว้',
          },
        ],
        attachments: [
          {
            id: 'att-syl-legacy-custom',
            name: 'syllabus-custom.pdf',
            kind: 'pdf',
            url: 'https://drive.google.com/file/d/legacySylAtt',
            uploadedAt: '2026-10-24',
            caption: 'ไฟล์แนบโครงการสอนเดิม',
          },
        ],
      },
      {
        ...INITIAL_KM_STATE.topics[0],
        id: 'custom-topic-user',
        menuTitle: 'หัวข้อเพิ่มเติมของผู้สอน',
      },
    ],
    sync: {
      driveFolderId: 'custom-folder-id',
      appsScriptUrl: 'https://script.google.com/macros/s/custom/exec',
      lastSyncedAt: '2026-10-25 10:00',
    },
  };

  const upgraded = upgradePersistedKmState(preS23105State, INITIAL_KM_STATE);
  assert.equal(upgraded.seedRevision, 'menu-reorg-v2');
  assert.equal(upgraded.sync.driveFolderId, 'custom-folder-id');
  assert.equal(upgraded.sync.appsScriptUrl, 'https://script.google.com/macros/s/custom/exec');
  assert.ok(upgraded.topics.some((t) => t.id === 'custom-topic-user'));
  assert.ok(upgraded.topics.some((t) => t.id === 'd4-care'));
  assert.equal(upgraded.topics.some((t) => t.id === 'syllabus-s22107-s23105'), false);

  const upgradedLp = upgraded.topics.find((t) => t.id === 'd1-lesson-plan');
  assert.equal(upgradedLp.menuTitle, 'แผนการจัดการเรียนรู้');
  assert.ok(upgradedLp.evidenceRows.some((ev) => ev.id === 'ev-lp-3'));
  assert.ok(upgradedLp.evidenceRows.some((ev) => ev.id === 'ev-lp-4'));
  assert.ok(upgradedLp.evidenceRows.some((ev) => ev.id === 'ev-syl-legacy-custom'));
  assert.ok(upgradedLp.attachments.some((a) => a.id === 'att-lp-2'));
  assert.ok(upgradedLp.attachments.some((a) => a.id === 'att-user-custom'));
  assert.ok(upgradedLp.attachments.some((a) => a.id === 'att-syl-legacy-custom'));
  assert.equal(upgradedLp.workspaceLinks.docsUrl, 'https://docs.google.com/document/d/custom123');

  const coreOrderIds = upgraded.topics
    .filter((t) => t.id !== 'custom-topic-user')
    .map((t) => t.id);
  assert.deepEqual(
    coreOrderIds,
    INITIAL_KM_STATE.topics.map((t) => t.id)
  );

  const upgradedTsar = upgraded.topics.find((t) => t.id === 'd3-tsar');
  assert.ok(upgradedTsar.evidenceRows.some((ev) => ev.id === 'ev-tsar-pdf-4'));
  assert.ok(upgradedTsar.attachments.some((a) => a.id === 'att-tsar-4'));

  const upgradedSub2 = upgraded.profile.taughtSubjects.find((s) => s.id === 'sub-2');
  assert.equal(upgradedSub2.hoursPerWeek, 5);
  const upgradedWl1 = upgraded.workload.find((w) => w.id === 'wl-1');
  assert.equal(upgradedWl1.hoursPerWeek, 17);
});

test('safeStorage falls back to in-memory storage when window.localStorage throws SecurityError in Google Sites iframe', () => {
  const originalWindow = globalThis.window;
  try {
    const blockedWindow = {};
    Object.defineProperty(blockedWindow, 'localStorage', {
      get() {
        throw new Error('SecurityError: Failed to read localStorage in sandboxed iframe');
      },
    });
    globalThis.window = blockedWindow;

    safeStorageSet('gs-test-key', 'ok-value');
    assert.equal(safeStorageGet('gs-test-key'), 'ok-value');
    safeStorageRemove('gs-test-key');
    assert.equal(safeStorageGet('gs-test-key'), null);
  } finally {
    if (originalWindow === undefined) {
      delete globalThis.window;
    } else {
      globalThis.window = originalWindow;
    }
  }
});

test('buildGoogleSitesStructureCatalog builds complete hierarchical menu-content TOC with unique keys and contentOnly options', () => {
  const catalog = buildGoogleSitesStructureCatalog(INITIAL_KM_STATE);
  assert.equal(catalog.groups.length, 6);
  assert.equal(catalog.entries.length, 21);

  const keys = new Set(catalog.entries.map((e) => e.key));
  assert.equal(keys.size, 21);

  for (const entry of catalog.entries) {
    assert.ok(entry.suggestedFileName.endsWith('.html'));
    assert.ok(entry.suggestedSlug.length > 0);
    assert.equal(entry.exportOptions.contentOnly, true);
    assert.ok(entry.exportOptions.initialSection);
  }

  const scheduleEntry = catalog.entries.find((e) => e.key === 'page:home-schedule');
  assert.ok(scheduleEntry);
  assert.equal(scheduleEntry.exportOptions.initialSection, 'home-schedule');

  const drivePart2 = catalog.entries.find((e) => e.key === 'page:drive-docs-images:part2');
  assert.ok(drivePart2);
  assert.equal(drivePart2.exportOptions.initialDriveTab, 'part2');
});

test('generatePureHtmlGoogleSitesPage supports parameter-free contentOnly mode locked to specific section or topic', () => {
  const scheduleHtml = generatePureHtmlGoogleSitesPage(INITIAL_KM_STATE, {
    contentOnly: true,
    initialSection: 'home-schedule',
    assetBaseUrl: '',
  });
  const seedScheduleMatch = scheduleHtml.match(/<script id="km-seed-json" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(seedScheduleMatch);
  const parsedSchedule = JSON.parse(seedScheduleMatch[1]);
  assert.equal(parsedSchedule.config.contentOnly, true);
  assert.equal(parsedSchedule.config.initialSection, 'home-schedule');

  for (const m of scheduleHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    new vm.Script(m[1]);
  }

  const topicHtml = generatePureHtmlGoogleSitesPage(INITIAL_KM_STATE, {
    contentOnly: true,
    initialSection: 'topic-view',
    initialTopicId: 'd1-lesson-plan',
    assetBaseUrl: '',
  });
  const seedTopicMatch = topicHtml.match(/<script id="km-seed-json" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(seedTopicMatch);
  const parsedTopic = JSON.parse(seedTopicMatch[1]);
  assert.equal(parsedTopic.config.contentOnly, true);
  assert.equal(parsedTopic.config.initialTopicId, 'd1-lesson-plan');

  for (const m of topicHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    new vm.Script(m[1]);
  }
});

test('generatePureHtmlMenuWidget generates valid standalone horizontal & vertical Google Sites menu widgets', () => {
  const horiz = generatePureHtmlMenuWidget(INITIAL_KM_STATE, {
    layout: 'horizontal',
    googleSitesBaseUrl: 'https://sites.google.com/nssc.ac.th/patchara-km',
    activeKey: 'page:dashboard',
  });
  assert.ok(horiz.startsWith('<!DOCTYPE html>'));
  assert.equal(horiz.includes('/api/'), false);
  assert.equal(horiz.includes('window.alert'), false);
  assert.equal(horiz.includes('window.open'), false);
  assert.ok(horiz.includes('https://sites.google.com/nssc.ac.th/patchara-km/dashboard'));
  assert.ok(horiz.includes('nssc-km-resize'));

  const hSeedMatch = horiz.match(/<script id="km-menu-seed" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(hSeedMatch);
  const hData = JSON.parse(hSeedMatch[1]);
  assert.equal(hData.layout, 'horizontal');
  assert.equal(hData.hasExternalBase, true);
  assert.equal(hData.groups.length, 6);

  for (const m of horiz.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    new vm.Script(m[1]);
  }

  const vert = generatePureHtmlMenuWidget(INITIAL_KM_STATE, {
    layout: 'vertical',
  });
  const vSeedMatch = vert.match(/<script id="km-menu-seed" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(vSeedMatch);
  const vData = JSON.parse(vSeedMatch[1]);
  assert.equal(vData.layout, 'vertical');
  assert.equal(vData.hasExternalBase, false);

  for (const m of vert.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    new vm.Script(m[1]);
  }

  const internalMenu = generatePureHtmlMenuWidget(INITIAL_KM_STATE, {
    layout: 'horizontal',
    linkMode: 'internal',
    internalAppBaseUrl: 'https://km.example.com',
  });
  const iSeedMatch = internalMenu.match(/<script id="km-menu-seed" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(iSeedMatch);
  const iData = JSON.parse(iSeedMatch[1]);
  assert.equal(iData.linkMode, 'internal');
  const iItems = iData.groups.flatMap((g) => g.items);
  assert.equal(
    iItems.find((i) => i.key === 'page:dashboard')?.href,
    'https://km.example.com/?page=dashboard&embed=1'
  );
  assert.equal(
    iItems.find((i) => i.key === 'topic:d1-lesson-plan')?.href,
    'https://km.example.com/?topic=d1-lesson-plan&embed=1'
  );
  for (const m of internalMenu.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    new vm.Script(m[1]);
  }

  const catalog = buildGoogleSitesStructureCatalog(INITIAL_KM_STATE);
  const homeEntry = catalog.entries.find((e) => e.key === 'page:home');
  assert.equal(
    buildEntryInternalEmbedUrl(homeEntry, 'https://km.example.com', true),
    'https://km.example.com/?page=home&embed=1'
  );

  const sidebarHtml = renderSidebarHtml(INITIAL_KM_STATE, 'home', '', {});
  assert.ok(sidebarHtml.includes('href="?page=home"'));
  assert.ok(sidebarHtml.includes('href="?page=dashboard"'));
  assert.ok(sidebarHtml.includes('href="?page=home-schedule"'));
  assert.ok(sidebarHtml.includes('href="?topic=d1-lesson-plan"'));
  assert.ok(sidebarHtml.includes('href="?page=google-sites"'));
  assert.ok(sidebarHtml.includes('หมวดงานครู'));
  assert.ok(sidebarHtml.includes('sidebar-group-list-teacher-work-categories'));
  assert.ok(sidebarHtml.includes('แผนการจัดการเรียนรู้'));
  assert.ok(sidebarHtml.includes('โครงการสอนและข้อมูลรายวิชา'));
  assert.ok(sidebarHtml.includes('การวัดและประเมินผลการเรียนรู้'));
  assert.ok(sidebarHtml.includes('data-lesson-submenu="syllabus"'));
  assert.ok(sidebarHtml.includes('data-lesson-submenu="assessment"'));
  assert.ok(sidebarHtml.includes('วิจัยและพัฒนาการเรียนรู้ในชั้นเรียน'));
  assert.ok(sidebarHtml.includes('ระบบดูแลช่วยเหลือนักเรียน'));
  assert.ok(sidebarHtml.includes('กิจกรรมพัฒนาผู้เรียนและสมรรถนะ'));
  assert.ok(sidebarHtml.includes('กรอบหลักสูตรและมาตรฐานผู้เรียน'));
  assert.ok(sidebarHtml.includes('นิเทศและประเมินแผนการจัดการเรียนรู้'));
  assert.ok(sidebarHtml.includes('PLC และการประชุมกลุ่มสาระฯ'));
  assert.ok(sidebarHtml.includes('T-SAR และรายงานการประเมินตนเอง'));
  assert.equal(sidebarHtml.includes('sidebar-group-list-cat-curriculum'), false);
  assert.equal(sidebarHtml.includes('sidebar-group-list-cat-learners'), false);
  assert.equal(sidebarHtml.includes('sidebar-group-list-cat-professional'), false);
});

test('iconSvg renders non-empty SVG geometry for preview eye icon and Pure HTML export resolves evidenceRows linkUrl with assetBaseUrl', () => {
  const eyeSvg = iconSvg('eye', 'h-4 w-4');
  assert.ok(eyeSvg.includes('<path'));
  assert.ok(eyeSvg.includes('<circle'));

  const html = generatePureHtmlGoogleSitesPage(INITIAL_KM_STATE, {
    assetBaseUrl: 'https://km.example.com/',
  });
  const seedMatch = html.match(/<script id="km-seed-json" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(seedMatch);
  const parsed = JSON.parse(seedMatch[1]);
  const lessonPlan = parsed.state.topics.find((t) => t.id === 'd1-lesson-plan');
  assert.ok(lessonPlan);
  assert.ok(lessonPlan.evidenceRows[0].linkUrl.startsWith('https://km.example.com/assets/'));
});

test('collectGoogleSitesZipManifest and buildGoogleSitesZipBlob package separated menus, 21 HTML pages, Apps Script files, and detailed installation guides into a valid ZIP', async () => {
  const options = {
    googleSitesBaseUrl: 'https://sites.google.com/nssc.ac.th/patchara-km',
    assetBaseUrl: 'https://km.example.com',
    appsScriptUrl: 'https://script.google.com/macros/s/AKfycbZipTest/exec',
    driveFolderId: '1NkaasNsllImra6G4wGQfewpKmbolPP1C',
    outputType: 'uint8array',
  };

  const manifest = collectGoogleSitesZipManifest(INITIAL_KM_STATE, options);
  assert.equal(manifest.catalog.entries.length, 21);
  assert.equal(manifest.files.length, 29);

  const built = await buildGoogleSitesZipBlob(INITIAL_KM_STATE, options);
  assert.equal(built.fileName, DEFAULT_GOOGLE_SITES_ZIP_FILENAME);
  assert.equal(built.pageCount, 21);
  assert.equal(built.fileCount, 29);
  assert.ok(built.archive instanceof Uint8Array);
  assert.ok(built.archive.byteLength > 100000);

  const loaded = await JSZip.loadAsync(built.archive);
  const zipPaths = Object.keys(loaded.files).filter((p) => !loaded.files[p].dir);
  assert.equal(zipPaths.length, 29);

  const expectedStatic = [
    '00-คู่มือการติดตั้ง-Google-Sites.html',
    '00-วิธีการติดตั้ง-Google-Sites.txt',
    '01-เมนูนำทาง/km-menu-horizontal.html',
    '01-เมนูนำทาง/km-menu-vertical.html',
    '03-แบบรวมทั้งระบบ/km-google-sites.html',
    '04-Apps-Script-เสริม/Code.gs',
    '04-Apps-Script-เสริม/Index.html',
    '04-Apps-Script-เสริม/README-Apps-Script.txt',
  ];
  for (const p of expectedStatic) {
    assert.ok(loaded.file(p), `Missing expected ZIP entry: ${p}`);
  }

  for (const entry of manifest.catalog.entries) {
    const entryPath = `02-เนื้อหาแยกหน้า/${entry.suggestedFileName}`;
    assert.ok(loaded.file(entryPath), `Missing separated content HTML in ZIP: ${entryPath}`);
  }

  const guideHtml = await loaded.file('00-คู่มือการติดตั้ง-Google-Sites.html').async('string');
  assert.ok(guideHtml.startsWith('<!DOCTYPE html>'));
  assert.ok(guideHtml.includes('<caption'));
  assert.ok(guideHtml.includes('<th scope="col"'));
  assert.ok(guideHtml.includes('https://sites.google.com/nssc.ac.th/patchara-km/d1-lesson-plan'));
  assert.ok(guideHtml.includes('km-topic-d1-lesson-plan.html'));
  assert.equal(guideHtml.includes('คศ.3'), false);
  assert.equal(guideHtml.includes('Google Sheets'), false);
  assert.equal(guideHtml.includes('SpreadsheetApp'), false);
  assert.equal(guideHtml.includes('/api/'), false);

  const guideTxt = await loaded.file('00-วิธีการติดตั้ง-Google-Sites.txt').async('string');
  assert.ok(guideTxt.includes('01-เมนูนำทาง/km-menu-horizontal.html'));
  assert.ok(guideTxt.includes('02-เนื้อหาแยกหน้า/km-page-dashboard.html'));
  assert.equal(guideTxt.includes('คศ.3'), false);

  const horizMenu = await loaded.file('01-เมนูนำทาง/km-menu-horizontal.html').async('string');
  assert.ok(horizMenu.includes('https://sites.google.com/nssc.ac.th/patchara-km/dashboard'));
  assert.equal(horizMenu.includes('/dashboard2'), false);

  const lessonPlanHtml = await loaded.file('02-เนื้อหาแยกหน้า/km-topic-d1-lesson-plan.html').async('string');
  const seedMatch = lessonPlanHtml.match(/<script id="km-seed-json" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(seedMatch);
  const parsedSeed = JSON.parse(seedMatch[1]);
  assert.equal(parsedSeed.config.contentOnly, true);
  assert.equal(parsedSeed.config.initialTopicId, 'd1-lesson-plan');
  assert.equal(parsedSeed.config.appsScriptUrl, 'https://script.google.com/macros/s/AKfycbZipTest/exec');
});

test('full-page per-HTML embed exports support parameter-free links, non-separated menu+content rendering, and full-pages ZIP package', async () => {
  const catalog = buildGoogleSitesStructureCatalog(INITIAL_KM_STATE);
  for (const entry of catalog.entries) {
    assert.ok(entry.fullPageFileName.startsWith('km-full-'));
    assert.ok(entry.fullPageFileName.endsWith('.html'));
    assert.equal(entry.fullPageExportOptions.contentOnly, false);
    assert.equal(entry.fullPageExportOptions.initialSection, entry.exportOptions.initialSection);
  }

  const dashEntry = catalog.entries.find((e) => e.key === 'page:dashboard');
  assert.ok(dashEntry);
  assert.equal(buildEntryFullPageLink(dashEntry, { mode: 'in-app' }), 'km-full-dashboard.html');
  assert.equal(
    buildEntryFullPageLink(dashEntry, {
      mode: 'html-files',
      htmlFilesBaseUrl: 'https://km.example.com/pages/',
    }),
    'https://km.example.com/pages/km-full-dashboard.html'
  );
  assert.equal(
    buildEntryFullPageLink(dashEntry, {
      mode: 'google-sites',
      googleSitesBaseUrl: 'https://sites.google.com/nssc.ac.th/patchara-km',
    }),
    'https://sites.google.com/nssc.ac.th/patchara-km/dashboard'
  );

  const linkMap = buildFullPageLinksMap(catalog, {
    mode: 'html-files',
    htmlFilesBaseUrl: '',
  });
  assert.equal(linkMap.sections['dashboard'], 'km-full-dashboard.html');
  assert.equal(linkMap.topics['d1-lesson-plan'], 'km-full-topic-d1-lesson-plan.html');
  assert.equal(Object.values(linkMap.sections).some((v) => v.includes('?page=')), false);
  assert.equal(Object.values(linkMap.topics).some((v) => v.includes('?topic=')), false);

  const fullLessonHtml = generatePureHtmlGoogleSitesPage(INITIAL_KM_STATE, {
    ...catalog.entries.find((e) => e.key === 'topic:d1-lesson-plan').fullPageExportOptions,
    fullPageLinkMode: 'html-files',
    assetBaseUrl: 'https://km.example.com',
  });
  const seedMatch = fullLessonHtml.match(/<script id="km-seed-json" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(seedMatch);
  const parsed = JSON.parse(seedMatch[1]);
  assert.equal(parsed.config.contentOnly, false);
  assert.equal(parsed.config.initialTopicId, 'd1-lesson-plan');
  assert.equal(parsed.config.fullPageLinkMode, 'html-files');
  assert.equal(parsed.config.externalNavMode, 'navigate');
  assert.equal(parsed.config.pageLinks.topics['d1-lesson-plan'], 'km-full-topic-d1-lesson-plan.html');
  for (const m of fullLessonHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    new vm.Script(m[1]);
  }

  const builtFullZip = await buildGoogleSitesZipBlob(INITIAL_KM_STATE, {
    zipScope: 'full-pages',
    fullPageLinkMode: 'google-sites',
    googleSitesBaseUrl: 'https://sites.google.com/nssc.ac.th/patchara-km',
    assetBaseUrl: 'https://km.example.com',
    outputType: 'uint8array',
  });
  assert.equal(builtFullZip.fileName, DEFAULT_GOOGLE_SITES_FULLPAGES_ZIP_FILENAME);
  assert.equal(builtFullZip.pageCount, 21);
  assert.equal(builtFullZip.fileCount, 27);

  const loaded = await JSZip.loadAsync(builtFullZip.archive);
  assert.ok(loaded.file('01-ทั้งหน้าแยกไฟล์/km-full-home.html'));
  assert.ok(loaded.file('01-ทั้งหน้าแยกไฟล์/km-full-topic-d1-lesson-plan.html'));
  const gsTopicHtml = await loaded.file('01-ทั้งหน้าแยกไฟล์/km-full-topic-d1-lesson-plan.html').async('string');
  const gsSeedMatch = gsTopicHtml.match(/<script id="km-seed-json" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(gsSeedMatch);
  const gsParsed = JSON.parse(gsSeedMatch[1]);
  assert.equal(gsParsed.config.contentOnly, false);
  assert.equal(gsParsed.config.fullPageLinkMode, 'google-sites');
  assert.equal(
    gsParsed.config.pageLinks.sections['dashboard'],
    'https://sites.google.com/nssc.ac.th/patchara-km/dashboard'
  );
});

test('getHighlightedTopicIds and renderSidebarHtml highlight matching teacher-work-categories items and ul container when PDCA/framework filter is active', () => {
  assert.equal(getHighlightedTopicIds(DASHBOARD_MODULE_SPECS, 'all', 'all'), null);

  const planSet = getHighlightedTopicIds(DASHBOARD_MODULE_SPECS, 'P', 'all');
  assert.ok(planSet instanceof Set);
  assert.ok(planSet.has('d1-lesson-plan'));
  assert.ok(planSet.has('d2-competency'));
  assert.ok(planSet.has('d4-curriculum'));
  assert.ok(planSet.has('d3-pa'));
  assert.equal(planSet.has('d3-plc'), false);

  const combinedSet = getHighlightedTopicIds(DASHBOARD_MODULE_SPECS, 'P', 'ADDIE');
  assert.deepEqual([...combinedSet].sort(), ['d1-lesson-plan']);

  const highlightedSidebarHtml = renderSidebarHtml(
    INITIAL_KM_STATE,
    'dashboard',
    '',
    {},
    planSet
  );
  assert.ok(highlightedSidebarHtml.includes('id="sidebar-group-list-teacher-work-categories"'));
  assert.ok(highlightedSidebarHtml.includes('data-sidebar-highlight-active="true"'));
  assert.ok(highlightedSidebarHtml.includes('href="?topic=d1-lesson-plan" data-sidebar-topic="d1-lesson-plan" data-sidebar-highlighted="true"'));
  assert.ok(highlightedSidebarHtml.includes('href="?topic=d3-plc" data-sidebar-topic="d3-plc" data-sidebar-highlighted="false"'));
  assert.ok(highlightedSidebarHtml.includes(`${planSet.size}/12`));
  assert.ok(highlightedSidebarHtml.includes('ring-2 ring-[#742B90]/35'));
  assert.ok(highlightedSidebarHtml.includes('opacity-45'));

  const unfilteredSidebarHtml = renderSidebarHtml(INITIAL_KM_STATE, 'dashboard', '', {}, null);
  assert.equal(unfilteredSidebarHtml.includes('data-sidebar-highlight-active="true"'), false);
  assert.equal(unfilteredSidebarHtml.includes('data-sidebar-highlighted='), false);
});

