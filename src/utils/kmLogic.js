export function generateMenuIdFromTitle(
  menuTitle,
  existingIds = [],
  fallbackPrefix = 'menu'
) {
  const normalized = String(menuTitle || '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}\s_-]+/gu, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');

  const base = normalized || fallbackPrefix;
  const taken = new Set(existingIds.map((id) => id.trim()).filter(Boolean));
  if (!taken.has(base)) {
    return base;
  }
  let counter = 2;
  while (taken.has(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}

export function generateCategoryIdFromTitle(categoryTitle, existingIds = []) {
  return generateMenuIdFromTitle(categoryTitle, existingIds, 'cat');
}

export function formatCategoryIndicatorsLabel(categoryId, label) {
  const trimmed = String(label || '').trim();
  if (trimmed) return trimmed;
  if (categoryId === 'cat-curriculum') return '5 หมวด · แผนฯ 18 · วัดผล';
  if (categoryId === 'cat-learners') return '3 หมวด · ดูแล · กิจกรรม · หลักสูตร';
  if (categoryId === 'cat-professional') return '4 หมวด · นิเทศ · PLC · PA · T-SAR';
  if (categoryId === 'workload-12') return '12 เมนูย่อย';
  return 'หมวดหมู่เพิ่มเติม';
}

export function computeDashboardMetrics(state) {
  const totalMenus = state.topics.length;
  const completedMenus = state.topics.filter((t) => t.status === 'ครบถ้วน').length;
  const inProgressMenus = state.topics.filter((t) => t.status !== 'ครบถ้วน').length;
  const totalEvidenceRows = state.topics.reduce((acc, t) => acc + t.evidenceRows.length, 0);
  const totalAttachments = state.topics.reduce((acc, t) => acc + t.attachments.length, 0);
  const totalTeachingHours = state.workload.reduce((acc, w) => acc + w.hoursPerWeek, 0);
  const completionPercent = totalMenus === 0 ? 0 : Math.round((completedMenus / totalMenus) * 100);

  const baseCategories =
    Array.isArray(state.categories) && state.categories.length > 0
      ? [...state.categories].sort((a, b) => a.sortOrder - b.sortOrder)
      : [
          {
            id: 'cat-curriculum',
            title: 'การจัดการเรียนรู้และผลลัพธ์ผู้เรียน',
            indicatorsLabel: '5 หมวด · แผนฯ 18 · วัดผล',
            sortOrder: 1,
          },
        ];

  const knownIds = new Set(baseCategories.map((c) => c.id));
  const extraCategories = [];
  for (const topic of state.topics) {
    if (!knownIds.has(topic.domainId)) {
      knownIds.add(topic.domainId);
      extraCategories.push({
        id: topic.domainId,
        title: topic.domainTitle || topic.domainId,
        indicatorsLabel: topic.indicatorCountLabel || 'หมวดหมู่เพิ่มเติม',
        sortOrder: baseCategories.length + extraCategories.length + 1,
      });
    }
  }

  const allCategories = [...baseCategories, ...extraCategories];

  const domainStats = allCategories.map((cat) => {
    const items = state.topics.filter((t) => t.domainId === cat.id);
    return {
      domainId: cat.id,
      title: cat.title,
      indicatorsLabel: cat.indicatorsLabel,
      menuCount: items.length,
      completedCount: items.filter((t) => t.status === 'ครบถ้วน').length,
      evidenceCount: items.reduce((sum, t) => sum + t.evidenceRows.length, 0),
    };
  });

  return {
    totalMenus,
    completedMenus,
    inProgressMenus,
    totalEvidenceRows,
    totalAttachments,
    totalTeachingHours,
    completionPercent,
    domainStats,
  };
}

export function filterTopics(topics, domainFilter, searchQuery) {
  const q = String(searchQuery || '').trim().toLowerCase();
  return topics.filter((topic) => {
    if (domainFilter !== 'all' && topic.domainId !== domainFilter) {
      return false;
    }
    if (!q) return true;
    const inId = topic.id.toLowerCase().includes(q);
    const inTitle = topic.menuTitle.toLowerCase().includes(q);
    const inDesc = topic.description.toLowerCase().includes(q);
    const inDomain = topic.domainTitle.toLowerCase().includes(q);
    const inEvidence = topic.evidenceRows.some((e) => e.title.toLowerCase().includes(q));
    return inId || inTitle || inDesc || inDomain || inEvidence;
  });
}

export function validateKmTopic(topic) {
  const errors = {};
  if (!topic.id.trim()) {
    errors.id = 'กรุณาระบุรหัสเมนู (menu_id)';
  }
  if (!topic.menuTitle.trim()) {
    errors.menuTitle = 'กรุณาระบุชื่อหัวข้อ / เมนู';
  }
  if (!topic.academicYear.trim()) {
    errors.academicYear = 'กรุณาระบุปีการศึกษา';
  }
  if (!topic.fiscalYear.trim()) {
    errors.fiscalYear = 'กรุณาระบุปีงบประมาณ';
  }
  if (!topic.description.trim()) {
    errors.description = 'กรุณากรอกคำอธิบายหัวข้อ';
  }
  if (topic.objectives.filter((o) => o.trim().length > 0).length === 0) {
    errors.objectives = 'กรุณาระบุวัตถุประสงค์อย่างน้อย 1 ข้อ';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function normalizeCanvaUrls(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) {
    return {
      valid: false,
      viewUrl: '',
      embedUrl: '',
      error: 'กรุณาระบุลิงก์งานออกแบบ Canva',
    };
  }

  let parsed;
  try {
    parsed = new URL(
      trimmed.startsWith('http://') || trimmed.startsWith('https://')
        ? trimmed
        : `https://${trimmed}`
    );
  } catch {
    return {
      valid: false,
      viewUrl: '',
      embedUrl: '',
      error: 'รูปแบบลิงก์ Canva ไม่ถูกต้อง',
    };
  }

  const host = parsed.hostname.toLowerCase();
  const isCanvaHost =
    host === 'canva.com' ||
    host.endsWith('.canva.com') ||
    host === 'canva.site' ||
    host.endsWith('.canva.site');

  if (!isCanvaHost) {
    return {
      valid: false,
      viewUrl: '',
      embedUrl: '',
      error: 'กรุณาใช้ลิงก์จาก canva.com หรือ canva.site เท่านั้น',
    };
  }

  const designMatch = parsed.pathname.match(/^\/design\/([^/]+)(?:\/([^/]+))?/);
  if (designMatch) {
    const designId = designMatch[1];
    const token =
      designMatch[2] &&
      designMatch[2] !== 'edit' &&
      designMatch[2] !== 'view' &&
      designMatch[2] !== 'watch'
        ? `/${designMatch[2]}`
        : '';
    const base = `https://www.canva.com/design/${designId}${token}/view`;
    return {
      valid: true,
      viewUrl: base,
      embedUrl: `${base}?embed`,
    };
  }

  const viewUrl = parsed.toString();
  return {
    valid: true,
    viewUrl,
    embedUrl: viewUrl,
  };
}

export function validateAppsScriptUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) {
    return { valid: false, url: '', error: 'กรุณาระบุ Web App URL จาก Google Apps Script' };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return { valid: false, url: trimmed, error: 'URL ของ Apps Script ต้องขึ้นต้นด้วย https://' };
    }
    if (parsed.hostname !== 'script.google.com') {
      return {
        valid: false,
        url: trimmed,
        error: 'อนุญาตเฉพาะ URL จาก script.google.com เท่านั้น',
      };
    }
    if (
      !parsed.pathname.startsWith('/macros/') ||
      (!parsed.pathname.endsWith('/exec') && !parsed.pathname.endsWith('/dev'))
    ) {
      return {
        valid: false,
        url: trimmed,
        error: 'URL ต้องเป็น Web App URL ที่ลงท้ายด้วย /exec (เช่น https://script.google.com/macros/s/.../exec)',
      };
    }
    return { valid: true, url: parsed.toString() };
  } catch {
    return { valid: false, url: trimmed, error: 'รูปแบบ Web App URL ไม่ถูกต้อง' };
  }
}

export function generateAppsScriptCode(
  defaultDriveFolderId = '1NkaasNsllImra6G4wGQfewpKmbolPP1C'
) {
  const safeFolderId = (defaultDriveFolderId || '1NkaasNsllImra6G4wGQfewpKmbolPP1C').replace(
    /[^a-zA-Z0-9_-]/g,
    ''
  );
  return `// Google Apps Script (Code.gs) สำหรับระบบ KM ครูพัชรา ทาเอื้อ โรงเรียนนครสวรรค์ (Google Drive + Google Docs + Google Sites)
// วิธีติดตั้ง:
// 1) เปิด https://script.google.com -> สร้างโปรเจกต์ใหม่ -> วางโค้ดนี้ใน Code.gs
// 2) (สำหรับฝังใน Google Sites แบบเต็มระบบ) กด + เพิ่มไฟล์ HTML ชื่อ "Index" แล้ววางโค้ด Index.html ที่ดาวน์โหลด/คัดลอกจากระบบ
// 3) กด ทำให้ใช้งานได้ (Deploy) -> Web app -> Execute as: Me -> Who has access: Anyone
// 4) นำ Web App URL (/exec) ไปวางในหน้า "ตั้งค่า Google Drive & Apps Script" หรือนำไปฝังใน Google Sites -> แทรก -> ฝัง -> ตาม URL

const DEFAULT_DRIVE_FOLDER_ID = '${safeFolderId}';

function jsonResponse(obj, callbackName) {
  const json = JSON.stringify(obj);
  if (callbackName && /^[a-zA-Z_$][a-zA-Z0-9_$.]*$/.test(callbackName)) {
    return ContentService
      .createTextOutput(callbackName + '(' + json + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService
    .createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
}

function collectFolderImageIds_(folder, depth) {
  const ids = [];
  const files = folder.getFiles();
  while (files.hasNext()) {
    const f = files.next();
    if (String(f.getMimeType() || '').indexOf('image/') === 0) {
      ids.push(f.getId());
    }
  }
  if (depth < 2) {
    const children = folder.getFolders();
    while (children.hasNext()) {
      const child = children.next();
      const childIds = collectFolderImageIds_(child, depth + 1);
      for (var i = 0; i < childIds.length; i += 1) {
        ids.push(childIds[i]);
      }
    }
  }
  return ids;
}

function getDriveActivityAlbums_(folderId) {
  const rootId = String(folderId || DEFAULT_DRIVE_FOLDER_ID).trim();
  const rootFolder = DriveApp.getFolderById(rootId);
  const subFolders = rootFolder.getFolders();
  const albums = [];

  while (subFolders.hasNext()) {
    const sub = subFolders.next();
    const imgIds = collectFolderImageIds_(sub, 0);
    albums.push({
      id: sub.getId(),
      name: sub.getName(),
      url: sub.getUrl(),
      images: imgIds,
      count: imgIds.length,
      cover: imgIds.length ? imgIds[0] : '',
    });
  }

  if (albums.length === 0) {
    const rootImgIds = collectFolderImageIds_(rootFolder, 1);
    if (rootImgIds.length > 0) {
      albums.push({
        id: rootFolder.getId(),
        name: rootFolder.getName(),
        url: rootFolder.getUrl(),
        images: rootImgIds,
        count: rootImgIds.length,
        cover: rootImgIds[0],
      });
    }
  }

  albums.sort(function (a, b) {
    return String(b.name || '').localeCompare(String(a.name || ''), 'th');
  });

  return {
    ok: true,
    folderId: rootId,
    albums: albums,
  };
}

function getKmActivityAlbumsFromDrive(folderId) {
  return getDriveActivityAlbums_(folderId || DEFAULT_DRIVE_FOLDER_ID);
}

function doGet(e) {
  const params = (e && e.parameter) || {};
  const mode = String(params.mode || '').trim();
  const action = String(params.action || '').trim();
  const callback = String(params.callback || '').trim();
  const folderId = String(params.folderId || params.driveFolderId || DEFAULT_DRIVE_FOLDER_ID).trim();

  if (mode === 'ping' || action === 'ping') {
    try {
      const folder = DriveApp.getFolderById(folderId);
      return jsonResponse({
        ok: true,
        service: 'NSSC-KM-Drive-Apps-Script',
        driveFolderId: folder.getId(),
        folderName: folder.getName(),
        folderUrl: folder.getUrl(),
      }, callback);
    } catch (err) {
      return jsonResponse({ ok: false, error: err && err.message ? err.message : String(err) }, callback);
    }
  }

  if (action === 'getAlbums') {
    try {
      return jsonResponse(getDriveActivityAlbums_(folderId), callback);
    } catch (err) {
      return jsonResponse({ ok: false, error: err && err.message ? err.message : String(err) }, callback);
    }
  }

  // ค่าเริ่มต้น: ให้บริการหน้าเว็บ HTML (Index.html) พร้อมส่งต่อพารามิเตอร์และอนุญาตฝังบน Google Sites (ALLOWALL)
  try {
    const gasParamsJson = JSON.stringify({
      page: String(params.page || params.p || params.section || params.view || '').trim(),
      topic: String(params.topic || params.t || '').trim(),
      tab: String(params.tab || '').trim(),
      folder: String(params.folder || params.folderId || '').trim(),
      q: String(params.q || params.search || '').trim(),
      embed: String(params.embed || '').trim(),
      api: String(params.api || params.scriptUrl || '').trim(),
    }).replace(/</g, '\\\\u003c');
    const rawHtml = HtmlService.createHtmlOutputFromFile('Index').getContent();
    const gasTag = '<script id="km-gas-params" type="application/json">' + gasParamsJson + '</script>';
    const patchedHtml = /<\\/head>/i.test(rawHtml)
      ? rawHtml.replace(/<\\/head>/i, function () { return gasTag + '</head>'; })
      : (gasTag + rawHtml);
    return HtmlService.createHtmlOutput(patchedHtml)
      .setTitle('KM ครูพัชรา ทาเอื้อ · โรงเรียนนครสวรรค์')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  } catch (htmlErr) {
    return jsonResponse({
      ok: true,
      service: 'NSSC-KM-Drive-Apps-Script',
      driveFolderId: DEFAULT_DRIVE_FOLDER_ID,
      hint: 'สร้างไฟล์ HTML ชื่อ Index ใน Apps Script เพื่อแสดงหน้าเว็บใน Google Sites',
    }, callback);
  }
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const action = body.action || '';
    const payload = body.payload || {};
    const targetFolderId = String(payload.driveFolderId || payload.folderId || DEFAULT_DRIVE_FOLDER_ID).trim();

    if (action === 'ping') {
      const folder = DriveApp.getFolderById(targetFolderId);
      return jsonResponse({
        ok: true,
        service: 'NSSC-KM-Drive-Apps-Script',
        driveFolderId: folder.getId(),
        folderName: folder.getName(),
        folderUrl: folder.getUrl(),
      });
    }

    if (action === 'listDriveFiles') {
      const folderId = (payload.folderId || DEFAULT_DRIVE_FOLDER_ID).trim();
      const files = [];
      let iter;
      if (folderId) {
        iter = DriveApp.getFolderById(folderId).getFiles();
      } else {
        iter = DriveApp.searchFiles("trashed = false and (mimeType contains 'image/' or mimeType = 'application/pdf')");
      }

      while (iter.hasNext() && files.length < 30) {
        const f = iter.next();
        const mime = f.getMimeType();
        if (folderId && mime.indexOf('image/') !== 0 && mime !== 'application/pdf') {
          continue;
        }
        const id = f.getId();
        files.push({
          id: id,
          name: f.getName(),
          mimeType: mime,
          webViewLink: f.getUrl(),
          thumbnailLink: mime.indexOf('image/') === 0
            ? 'https://drive.google.com/thumbnail?id=' + id + '&sz=w800'
            : '',
          createdTime: f.getDateCreated().toISOString(),
        });
      }

      return jsonResponse({ ok: true, files: files });
    }

    if (action === 'getAlbums') {
      return jsonResponse(getDriveActivityAlbums_(payload.folderId || DEFAULT_DRIVE_FOLDER_ID));
    }

    if (action === 'uploadDriveFile') {
      const bytes = Utilities.base64Decode(payload.base64Data || '');
      const blob = Utilities.newBlob(
        bytes,
        payload.mimeType || 'application/octet-stream',
        payload.fileName || 'km-evidence-file'
      );
      const folderId = (payload.folderId || DEFAULT_DRIVE_FOLDER_ID).trim();
      const file = folderId
        ? DriveApp.getFolderById(folderId).createFile(blob)
        : DriveApp.createFile(blob);

      try {
        file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      } catch (shareErr) {
        // Ignore if sharing is handled by parent folder
      }

      const id = file.getId();
      const mime = file.getMimeType();
      return jsonResponse({
        ok: true,
        file: {
          id: id,
          name: file.getName(),
          mimeType: mime,
          webViewLink: file.getUrl(),
          thumbnailLink: mime.indexOf('image/') === 0
            ? 'https://drive.google.com/thumbnail?id=' + id + '&sz=w800'
            : '',
          createdTime: file.getDateCreated().toISOString(),
        },
      });
    }

    if (action === 'deleteDriveFile') {
      const fileId = (payload.fileId || '').trim();
      if (!fileId) {
        return jsonResponse({ ok: false, error: 'ไม่พบรหัสไฟล์ที่ต้องการลบ' });
      }
      DriveApp.getFileById(fileId).setTrashed(true);
      return jsonResponse({ ok: true });
    }

    if (action === 'createKmDoc') {
      const doc = DocumentApp.create(payload.title || 'KM_Report');
      const body = doc.getBody();
      if (payload.bodyText) {
        body.setText(String(payload.bodyText));
      }
      doc.saveAndClose();

      const folderId = (payload.folderId || DEFAULT_DRIVE_FOLDER_ID).trim();
      if (folderId) {
        const docFile = DriveApp.getFileById(doc.getId());
        DriveApp.getFolderById(folderId).addFile(docFile);
      }

      return jsonResponse({
        ok: true,
        documentId: doc.getId(),
        documentUrl: doc.getUrl(),
      });
    }

    return jsonResponse({ ok: false, error: 'ไม่รองรับคำสั่ง: ' + action });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  }
}`;
}

const S23105_UPDATED_TOPIC_IDS = new Set([
  'syllabus-s22107-s23105',
  'd1-lesson-plan',
  'd1-supervision',
  'd4-curriculum',
  'd2-student-works',
  'd1-media',
  'd3-plc',
  'd1-research',
  'd3-pa',
  'd3-tsar',
]);

const CORE_REORG_TOPIC_ORDER = [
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
];

function applyS23105Upgrade(saved, seedState) {
  const savedTopics = Array.isArray(saved.topics) ? saved.topics : [];
  const seedTopics = Array.isArray(seedState.topics) ? seedState.topics : [];
  const hasTopicEvidence = (topicId, evId) =>
    savedTopics.some(
      (t) =>
        t.id === topicId &&
        Array.isArray(t.evidenceRows) &&
        t.evidenceRows.some((ev) => ev.id === evId)
    );

  const alreadyHasS23105 =
    saved.seedRevision === 's23105-v1' ||
    (hasTopicEvidence('d1-lesson-plan', 'ev-syl-3') &&
      hasTopicEvidence('d1-lesson-plan', 'ev-lp-3') &&
      hasTopicEvidence('d3-tsar', 'ev-tsar-pdf-4'));

  let nextTopics = savedTopics;
  if (!alreadyHasS23105) {
    const seedTopicMap = new Map(seedTopics.map((t) => [t.id, t]));
    nextTopics = savedTopics.map((topic) => {
      if (!S23105_UPDATED_TOPIC_IDS.has(topic.id)) return topic;
      const seedTopic = seedTopicMap.get(topic.id);
      if (!seedTopic) return topic;

      const existingEvRows = Array.isArray(topic.evidenceRows) ? topic.evidenceRows : [];
      const existingEvMap = new Map(existingEvRows.map((ev) => [ev.id, ev]));
      const seedEvIds = new Set(seedTopic.evidenceRows.map((ev) => ev.id));
      const mergedEvidenceRows = [
        ...seedTopic.evidenceRows.map((seedEv) => existingEvMap.get(seedEv.id) ?? seedEv),
        ...existingEvRows.filter((ev) => !seedEvIds.has(ev.id)),
      ];

      const existingAttachments = Array.isArray(topic.attachments) ? topic.attachments : [];
      const existingAttMap = new Map(existingAttachments.map((att) => [att.id, att]));
      const seedAttIds = new Set(seedTopic.attachments.map((att) => att.id));
      const mergedAttachments = [
        ...seedTopic.attachments.map((seedAtt) => existingAttMap.get(seedAtt.id) ?? seedAtt),
        ...existingAttachments.filter((att) => !seedAttIds.has(att.id)),
      ];

      return {
        ...topic,
        menuTitle: seedTopic.menuTitle,
        indicatorCode: seedTopic.indicatorCode,
        description: seedTopic.description,
        objectives: [...seedTopic.objectives],
        evidenceRows: mergedEvidenceRows,
        attachments: mergedAttachments,
        workspaceLinks: {
          ...seedTopic.workspaceLinks,
          ...(topic.workspaceLinks ?? {}),
        },
        studentOutcomes: seedTopic.studentOutcomes,
        studentMetrics: seedTopic.studentMetrics.map((m) => ({ ...m })),
        reflection: seedTopic.reflection,
        improvementNotes: seedTopic.improvementNotes ?? topic.improvementNotes ?? '',
        nextSteps: seedTopic.nextSteps,
        updatedAt: seedTopic.updatedAt,
      };
    });
  }

  const savedProfile = saved.profile ?? seedState.profile;
  const seedSub2 = seedState.profile?.taughtSubjects?.find((s) => s.id === 'sub-2');
  const nextTaughtSubjects = Array.isArray(savedProfile?.taughtSubjects)
    ? savedProfile.taughtSubjects.map((sub) => {
        if (
          sub.id === 'sub-2' &&
          seedSub2 &&
          !String(sub.semester || '').includes('ร่วมสอน')
        ) {
          return { ...seedSub2 };
        }
        return sub;
      })
    : seedState.profile?.taughtSubjects ?? [];

  const seedWl1 = seedState.workload?.find((w) => w.id === 'wl-1');
  const nextWorkload = Array.isArray(saved.workload)
    ? saved.workload.map((w) => {
        if (w.id === 'wl-1' && seedWl1 && !String(w.taskTitle || '').includes('ส23105')) {
          return { ...seedWl1 };
        }
        return w;
      })
    : seedState.workload ?? [];

  return {
    ...saved,
    profile: {
      ...savedProfile,
      taughtSubjects: nextTaughtSubjects,
    },
    topics: nextTopics,
    workload: nextWorkload,
  };
}

export function upgradePersistedKmState(saved, seedState) {
  if (!saved || typeof saved !== 'object') return seedState;
  if (saved.seedRevision === 'menu-reorg-v2') return saved;

  const afterS23105 = applyS23105Upgrade(saved, seedState);
  const seedCategories = Array.isArray(seedState.categories) ? seedState.categories : [];
  const savedCategories = Array.isArray(afterS23105.categories) ? afterS23105.categories : [];
  const coreCatIds = new Set(seedCategories.map((c) => c.id));
  const customCategories = savedCategories.filter((c) => !coreCatIds.has(c.id));
  const nextCategories = [
    ...seedCategories.map((c) => ({ ...c })),
    ...customCategories.map((c, idx) => ({ ...c, sortOrder: seedCategories.length + idx + 1 })),
  ];

  const seedTopics = Array.isArray(seedState.topics) ? seedState.topics : [];
  const seedTopicMap = new Map(seedTopics.map((t) => [t.id, t]));
  const savedTopics = Array.isArray(afterS23105.topics) ? afterS23105.topics : [];
  const savedTopicMap = new Map(savedTopics.map((t) => [t.id, t]));

  // Rescue any user-added attachments, evidenceRows, or workspaceLinks from legacy syllabus-s22107-s23105
  const legacySyllabus = savedTopicMap.get('syllabus-s22107-s23105');
  const coreOrderSet = new Set(CORE_REORG_TOPIC_ORDER);

  const mergeListById = (seedList, existingList) => {
    const existingMap = new Map((existingList || []).map((item) => [item.id, item]));
    const seedIds = new Set((seedList || []).map((item) => item.id));
    return [
      ...(seedList || []).map((seedItem) => existingMap.get(seedItem.id) ?? seedItem),
      ...(existingList || []).filter((item) => !seedIds.has(item.id)),
    ];
  };

  const mergedCoreTopics = CORE_REORG_TOPIC_ORDER.map((topicId) => {
    const seedTopic = seedTopicMap.get(topicId);
    const existing = savedTopicMap.get(topicId);
    if (!seedTopic) return existing;
    if (!existing) return seedTopic;

    let extraEvidence = existing.evidenceRows || [];
    let extraAttachments = existing.attachments || [];
    let mergedLinks = {
      ...seedTopic.workspaceLinks,
      ...(existing.workspaceLinks ?? {}),
    };

    if (topicId === 'd1-lesson-plan' && legacySyllabus) {
      const existingEvIds = new Set(extraEvidence.map((e) => e.id));
      const rescuedEv = (legacySyllabus.evidenceRows || []).filter((e) => !existingEvIds.has(e.id));
      extraEvidence = [...extraEvidence, ...rescuedEv];

      const existingAttIds = new Set(extraAttachments.map((a) => a.id));
      const rescuedAtt = (legacySyllabus.attachments || []).filter(
        (a) => a.id !== 'att-syl-3' && !existingAttIds.has(a.id)
      );
      extraAttachments = [...extraAttachments, ...rescuedAtt];

      const legLinks = legacySyllabus.workspaceLinks || {};
      mergedLinks = {
        driveFolderUrl: mergedLinks.driveFolderUrl || legLinks.driveFolderUrl || '',
        sheetsUrl: mergedLinks.sheetsUrl || legLinks.sheetsUrl || '',
        docsUrl: mergedLinks.docsUrl || legLinks.docsUrl || '',
        slidesUrl: mergedLinks.slidesUrl || legLinks.slidesUrl || '',
      };
    }

    return {
      ...existing,
      domainId: seedTopic.domainId,
      domainTitle: seedTopic.domainTitle,
      indicatorCountLabel: seedTopic.indicatorCountLabel,
      indicatorCode: seedTopic.indicatorCode,
      menuTitle: seedTopic.menuTitle,
      description: seedTopic.description,
      objectives: [...seedTopic.objectives],
      evidenceRows: mergeListById(seedTopic.evidenceRows, extraEvidence),
      attachments: mergeListById(seedTopic.attachments, extraAttachments),
      workspaceLinks: mergedLinks,
      studentOutcomes: seedTopic.studentOutcomes,
      studentMetrics: seedTopic.studentMetrics.map((m) => ({ ...m })),
      reflection: seedTopic.reflection,
      improvementNotes: seedTopic.improvementNotes ?? existing.improvementNotes ?? '',
      nextSteps: seedTopic.nextSteps,
      updatedAt: seedTopic.updatedAt,
    };
  }).filter(Boolean);

  const customTopics = savedTopics
    .filter((t) => t.id !== 'syllabus-s22107-s23105' && !coreOrderSet.has(t.id))
    .map((t) => {
      const cat = nextCategories.find((c) => c.id === t.domainId);
      return cat
        ? {
            ...t,
            domainTitle: cat.title,
            indicatorCountLabel: cat.indicatorsLabel,
          }
        : t;
    });

  return {
    ...afterS23105,
    seedRevision: 'menu-reorg-v2',
    categories: nextCategories,
    topics: [...mergedCoreTopics, ...customTopics],
  };
}
