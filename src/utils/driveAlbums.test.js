import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTIVITY_ROOT_FOLDER_ID,
  DRIVE_FOLDERS_CONFIG,
  enrichPhotoFoldersWithSubfolders,
  extractDriveFolderIdFromUrl,
  extractRawAlbumsPayload,
  fetchActivityAlbumsFromConfig2,
  fetchDriveActivityAlbums,
  findBestSyncedCategory,
  getDriveFolderUrl,
  getDriveImageUrl,
  isAppsScriptDevUrl,
  mapConfig2PhotoFolderToAlbums,
  normalizeActivityAlbums,
  normalizeSyncedDocCategories,
  normalizeSyncedPhotoFolders,
  parseJsonTextSafe,
  pickFolderCoverPhoto,
  pickRandomAlbumCovers,
  scoreCategoryNameSimilarity,
  syncDriveRegistryData,
} from './driveAlbums.js';

test('getDriveImageUrl formats Drive file IDs as thumbnail URLs and preserves http/https URLs', () => {
  assert.equal(getDriveImageUrl(''), '');
  assert.equal(
    getDriveImageUrl('1AbCdEfGhIjK'),
    'https://drive.google.com/thumbnail?id=1AbCdEfGhIjK&sz=w800'
  );
  assert.equal(
    getDriveImageUrl('https://example.com/photo.jpg'),
    'https://example.com/photo.jpg'
  );
  assert.equal(
    getDriveFolderUrl(),
    `https://drive.google.com/drive/folders/${ACTIVITY_ROOT_FOLDER_ID}`
  );
});

test('normalizeActivityAlbums normalizes diverse album payloads and preserves existing covers when valid', () => {
  const prev = [
    {
      id: 'folder-1',
      name: 'กิจกรรมวันครู',
      url: 'https://drive.google.com/drive/folders/folder-1',
      images: ['img-a', 'img-b'],
      count: 2,
      cover: 'img-b',
    },
  ];

  const normalized = normalizeActivityAlbums(
    [
      {
        folderId: 'folder-1',
        folderName: 'กิจกรรมวันครู 2569',
        photos: [{ id: 'img-a' }, { fileId: 'img-b' }, { id: 'img-c' }],
      },
      {
        id: 'folder-2',
        title: 'ค่ายพัฒนาผู้เรียน',
        coverId: 'img-x',
      },
    ],
    prev
  );

  assert.equal(normalized.length, 2);
  assert.equal(normalized[0].id, 'folder-1');
  assert.equal(normalized[0].name, 'กิจกรรมวันครู 2569');
  assert.equal(normalized[0].cover, 'img-b');
  assert.equal(normalized[0].count, 3);
  assert.equal(normalized[1].cover, 'img-x');
  assert.equal(
    normalized[1].url,
    'https://drive.google.com/drive/folders/folder-2'
  );
});

test('pickRandomAlbumCovers picks a different cover when multiple images exist', () => {
  const albums = [
    {
      id: 'f1',
      name: 'อัลบั้ม 1',
      url: 'https://drive.google.com/drive/folders/f1',
      images: ['img-1', 'img-2'],
      count: 2,
      cover: 'img-1',
    },
  ];
  const randomized = pickRandomAlbumCovers(albums);
  assert.equal(randomized[0].cover, 'img-2');
});

test('extractRawAlbumsPayload handles albums, folders, activityAlbums, and top-level arrays', () => {
  assert.deepEqual(extractRawAlbumsPayload({ albums: [{ id: '1' }] }), [{ id: '1' }]);
  assert.deepEqual(extractRawAlbumsPayload({ folders: [{ id: '2' }] }), [{ id: '2' }]);
  assert.deepEqual(extractRawAlbumsPayload({ activityAlbums: [{ id: '3' }] }), [{ id: '3' }]);
  assert.deepEqual(extractRawAlbumsPayload([{ id: '4' }]), [{ id: '4' }]);
  assert.equal(extractRawAlbumsPayload({ ok: false }), null);
});

test('parseJsonTextSafe and isAppsScriptDevUrl handle HTML payloads and /dev endpoints safely', () => {
  assert.equal(parseJsonTextSafe('<html><head><title>404</title></head></html>'), null);
  assert.equal(parseJsonTextSafe('   '), null);
  assert.equal(parseJsonTextSafe('{not valid json'), null);
  assert.deepEqual(parseJsonTextSafe('{"ok":true,"albums":[]}'), { ok: true, albums: [] });

  assert.equal(
    isAppsScriptDevUrl('https://script.google.com/macros/s/AKfycby123/dev'),
    true
  );
  assert.equal(
    isAppsScriptDevUrl('https://script.google.com/macros/s/AKfycby123/exec'),
    false
  );
});

test('fetchDriveActivityAlbums handles /dev URLs and HTML proxy responses without throwing SyntaxError', async () => {
  const origWindow = globalThis.window;
  const origDocument = globalThis.document;
  const origFetch = globalThis.fetch;

  globalThis.window = {};
  globalThis.document = {
    head: { appendChild: () => undefined },
    createElement: () => ({}),
  };

  let fetchCalls = 0;
  globalThis.fetch = async () => {
    fetchCalls += 1;
    return new Response('<html><head><title>Error</title></head><body>HTML</body></html>', {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
    });
  };

  try {
    const devAuto = await fetchDriveActivityAlbums(
      'https://script.google.com/macros/s/AKfycby123/dev',
      ACTIVITY_ROOT_FOLDER_ID,
      { manual: false }
    );
    assert.equal(devAuto, null);
    assert.equal(fetchCalls, 0);

    await assert.rejects(
      () =>
        fetchDriveActivityAlbums(
          'https://script.google.com/macros/s/AKfycby123/dev',
          ACTIVITY_ROOT_FOLDER_ID,
          { manual: true }
        ),
      /โหมดทดสอบ \(\/dev\)/
    );

    const htmlAuto = await fetchDriveActivityAlbums(
      'https://script.google.com/macros/s/AKfycby123/exec',
      ACTIVITY_ROOT_FOLDER_ID,
      { manual: false }
    );
    assert.equal(htmlAuto, null);

    await assert.rejects(
      () =>
        fetchDriveActivityAlbums(
          'https://script.google.com/macros/s/AKfycby123/exec',
          ACTIVITY_ROOT_FOLDER_ID,
          { manual: true }
        ),
      /ไม่ได้ส่งข้อมูล JSON/
    );
  } finally {
    globalThis.window = origWindow;
    globalThis.document = origDocument;
    globalThis.fetch = origFetch;
  }
});

test('findBestSyncedCategory matches topic menuTitle accurately to similar categoryName entries and supports folderId fallback', () => {
  const sampleCategories = [
    { categoryName: '1. โครงการสอน (ส22107 & ส23105)', folderName: 'โครงการสอน', folderUrl: 'https://drive.google.com/drive/folders/other-0', files: [{ name: 'doc0.pdf' }] },
    { categoryName: '2. แผนการจัดการเรียนรู้', folderName: 'แผนการสอน', folderUrl: 'https://drive.google.com/drive/folders/other-1', files: [{ name: 'doc1.pdf' }] },
    { categoryName: '3. นิเทศการสอน (29/30)2', folderName: 'นิเทศการสอน', folderUrl: 'https://drive.google.com/drive/folders/other-2', files: [{ name: 'doc2.pdf' }] },
    { categoryName: '4. กรอบหลักสูตรและมาตรฐานผู้เรียน', folderName: 'หลักสูตร', folderUrl: 'https://drive.google.com/drive/folders/other-3', files: [{ name: 'doc3.pdf' }] },
    { categoryName: '5. สื่อการเรียนรู้ ใบงาน', folderName: 'สื่อและใบงาน', folderUrl: 'https://drive.google.com/drive/folders/1wrhUPBs2JumInPysu5AfsaLObt_SYa0-', files: [{ name: 'doc4.pdf' }] },
    { categoryName: '6. คุณลักษณะอันพึง', folderName: 'คุณลักษณะ', folderUrl: 'https://drive.google.com/drive/folders/other-5', files: [{ name: 'doc5.pdf' }] },
    { categoryName: '7. กิจกรรมพัฒนาผู้เรียน', folderName: 'พัฒนาผู้เรียน', folderUrl: 'https://drive.google.com/drive/folders/other-6', files: [{ name: 'doc6.pdf' }] },
    { categoryName: '8. PLC', folderName: 'PLC กลุ่มสาระ', folderUrl: 'https://drive.google.com/drive/folders/other-7', files: [{ name: 'doc7.pdf' }] },
    { categoryName: '9. วิจัยปฏิบัติการในชั้นเรียน', folderName: 'วิจัย CAR', folderUrl: 'https://drive.google.com/drive/folders/other-8', files: [{ name: 'doc8.pdf' }] },
    { categoryName: '10. (PA)', folderName: 'ข้อตกลง PA', folderUrl: 'https://drive.google.com/drive/folders/other-9', files: [{ name: 'doc9.pdf' }] },
    { categoryName: '11. T-SAR และคลังเอกสาร', folderName: 'T-SAR PDF', folderUrl: 'https://drive.google.com/drive/folders/other-10', files: [{ name: 'doc10.pdf' }] },
  ];

  const menuPairs = [
    ['โครงการสอน (ส22107 & ส23105)', '1. โครงการสอน (ส22107 & ส23105)'],
    ['แผนการจัดการเรียนรู้ ส22107 & ส23105 (18 แผน)', '2. แผนการจัดการเรียนรู้'],
    ['ผลตรวจแผนและนิเทศการสอน (29/30)', '3. นิเทศการสอน (29/30)2'],
    ['กรอบหลักสูตรและมาตรฐานผู้เรียน', '4. กรอบหลักสูตรและมาตรฐานผู้เรียน'],
    ['สื่อการเรียนรู้และใบงาน (1.1–5.4 & ส23105)', '5. สื่อการเรียนรู้ ใบงาน'],
    ['คุณลักษณะอันพึงประสงค์ 9 ประการ', '6. คุณลักษณะอันพึง'],
    ['กิจกรรมพัฒนาผู้เรียน (โฮมรูม · ชุมนุม · ลูกเสือ)', '7. กิจกรรมพัฒนาผู้เรียน'],
    ['PLC และประชุมกลุ่มสาระฯ สังคมศึกษาฯ', '8. PLC'],
    ['วิจัยปฏิบัติการในชั้นเรียน (CAR)', '9. วิจัยปฏิบัติการในชั้นเรียน'],
    ['ข้อตกลงในการพัฒนางาน (PA)', '10. (PA)'],
    ['T-SAR และคลังเอกสารต้นฉบับ PDF', '11. T-SAR และคลังเอกสาร'],
  ];

  for (const [menuTitle, expectedCategory] of menuPairs) {
    const matched = findBestSyncedCategory(sampleCategories, { menuTitle });
    assert.equal(matched?.categoryName, expectedCategory, `Expected ${menuTitle} to match ${expectedCategory}`);
  }

  // Fallback to folderId when student works has no separate category in API
  const studentWorksFallback = findBestSyncedCategory(sampleCategories, {
    menuTitle: 'ภาระงานและชิ้นงานนักเรียน',
    folderTitle: DRIVE_FOLDERS_CONFIG.folders[4].title,
    folderId: DRIVE_FOLDERS_CONFIG.folders[4].docFolderId,
    fallbackIndex: 4,
  });
  assert.equal(studentWorksFallback?.categoryName, '5. สื่อการเรียนรู้ ใบงาน');

  // If API adds a dedicated student works category, name similarity prefers it directly over fallback folderId
  const withStudentWorksCat = [
    ...sampleCategories,
    { categoryName: 'ภาระงานและชิ้นงานนักเรียน', folderName: 'ชิ้นงาน ม.2-3', folderUrl: 'https://drive.google.com/drive/folders/sw-new', files: [] },
  ];
  const studentWorksDirect = findBestSyncedCategory(withStudentWorksCat, {
    menuTitle: 'ภาระงานและชิ้นงานนักเรียน',
    folderTitle: DRIVE_FOLDERS_CONFIG.folders[4].title,
    folderId: DRIVE_FOLDERS_CONFIG.folders[4].docFolderId,
    fallbackIndex: 4,
  });
  assert.equal(studentWorksDirect?.categoryName, 'ภาระงานและชิ้นงานนักเรียน');
  assert.ok(scoreCategoryNameSimilarity('แผนการจัดการเรียนรู้ ส22107', 'แผนการจัดการเรียนรู้') > 0.8);
});

test('normalizeSyncedDocCategories, normalizeSyncedPhotoFolders, and syncDriveRegistryData normalize HTTP and GAS data cleanly', async () => {
  const docs = normalizeSyncedDocCategories([
    {
      categoryName: 'แผนการจัดการเรียนรู้',
      folderUrl: 'https://drive.google.com/drive/folders/abc',
      files: [{ name: 'plan1.pdf', type: 'PDF', createdDate: '2026-10-22', url: 'https://drive.google.com/file/d/1/view' }],
    },
  ]);
  assert.equal(docs[0].fileCount, 1);
  assert.equal(docs[0].files[0].mimeType, 'PDF');
  assert.equal(docs[0].files[0].lastUpdated, '2026-10-22');

  const photos = normalizeSyncedPhotoFolders([
    {
      categoryName: 'นิเทศการสอน',
      folderUrl: 'https://drive.google.com/drive/folders/xyz',
      photos: [{ name: 'img1.jpg', thumbnailUrl: 'https://example.com/t.jpg', url: 'https://example.com/full.jpg' }],
    },
  ]);
  assert.equal(photos[0].photoCount, 1);
  assert.equal(photos[0].photos[0].thumbUrl, 'https://example.com/t.jpg');
  assert.equal(photos[0].photos[0].driveUrl, 'https://example.com/full.jpg');

  const origWindow = globalThis.window;
  const origFetch = globalThis.fetch;
  let fetchHits = 0;
  globalThis.window = {
    dispatchEvent: () => true,
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
  };
  globalThis.fetch = async () => {
    fetchHits += 1;
    return new Response(
      JSON.stringify({
        success: true,
        lastSync: '10:30:00',
        docCategories: [{ categoryName: 'PLC', folderUrl: 'https://drive.google.com/drive/folders/p1', files: [] }],
        photoFolders: [{ categoryName: 'PLC', folderUrl: 'https://drive.google.com/drive/folders/p2', photos: [] }],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  try {
    const synced = await syncDriveRegistryData({ apiUrl: 'https://script.google.com/macros/s/test/exec', force: true });
    assert.equal(fetchHits, 1);
    assert.equal(synced.lastSync, '10:30:00');
    assert.equal(synced.docCategories[0].categoryName, 'PLC');
    assert.equal(synced.photoFolders[0].categoryName, 'PLC');
  } finally {
    globalThis.window = origWindow;
    globalThis.fetch = origFetch;
  }
});

test('extractDriveFolderIdFromUrl and mapConfig2PhotoFolderToAlbums support Config2 "ภาพกิจกรรม" nested, direct, and empty-subfolder payloads', () => {
  assert.equal(
    extractDriveFolderIdFromUrl('https://drive.google.com/drive/folders/1NkaasNsllImra6G4wGQfewpKmbolPP1C?usp=sharing'),
    '1NkaasNsllImra6G4wGQfewpKmbolPP1C'
  );
  assert.equal(extractDriveFolderIdFromUrl('https://example.com/no-folder'), '');

  const nestedMapped = mapConfig2PhotoFolderToAlbums([
    { categoryName: '1. โครงการสอน', folderUrl: 'https://drive.google.com/drive/folders/other', photos: [] },
    {
      categoryName: 'ภาพกิจกรรม',
      folderName: 'ภาพกิจกรรมหลัก',
      folderUrl: 'https://drive.google.com/drive/folders/1NkaasNsllImra6G4wGQfewpKmbolPP1C',
      subfolders: [
        { id: 'sub-plc', name: 'PLC', photos: [{ thumbUrl: 'https://img.test/plc-1.jpg' }, { fullUrl: 'https://img.test/plc-2.jpg' }] },
      ],
    },
  ]);
  assert.equal(nestedMapped.hasSubfolderAlbums, true);
  assert.equal(nestedMapped.folderId, '1NkaasNsllImra6G4wGQfewpKmbolPP1C');
  assert.equal(nestedMapped.albums.length, 1);
  assert.equal(nestedMapped.albums[0].name, 'PLC');
  assert.ok(['https://img.test/plc-1.jpg', 'https://img.test/plc-2.jpg'].includes(nestedMapped.albums[0].cover));

  const directMapped = mapConfig2PhotoFolderToAlbums([
    {
      categoryName: 'ภาพกิจกรรม',
      folderUrl: 'https://drive.google.com/drive/folders/1NkaasNsllImra6G4wGQfewpKmbolPP1C',
      photoCount: 2,
      photos: [
        { name: 'a.jpg', thumbUrl: 'https://img.test/a.jpg', driveUrl: 'https://drive.google.com/file/d/a/view' },
        { name: 'b.jpg', fullUrl: 'https://img.test/b.jpg' },
      ],
    },
  ]);
  assert.equal(directMapped.hasSubfolderAlbums, false);
  assert.equal(directMapped.albums.length, 1);
  assert.equal(directMapped.albums[0].count, 2);
  assert.ok(['https://img.test/a.jpg', 'https://img.test/b.jpg'].includes(directMapped.albums[0].cover));

  const emptyPhotosMapped = mapConfig2PhotoFolderToAlbums([
    {
      categoryName: 'ภาพกิจกรรม',
      folderName: 'ภาพกิจกรรม',
      folderUrl: 'https://drive.google.com/drive/folders/1NkaasNsllImra6G4wGQfewpKmbolPP1C',
      photoCount: 0,
      photos: [],
    },
  ]);
  assert.equal(emptyPhotosMapped.folderId, '1NkaasNsllImra6G4wGQfewpKmbolPP1C');
  assert.equal(emptyPhotosMapped.albums.length, 0);
});

test('fetchActivityAlbumsFromConfig2 resolves Config2 "ภาพกิจกรรม" folder and scans subfolders with random cover photos', async () => {
  const origWindow = globalThis.window;
  const origFetch = globalThis.fetch;
  globalThis.window = {
    dispatchEvent: () => true,
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
  };

  const fetchedUrls = [];
  globalThis.fetch = async (url) => {
    const strUrl = String(url);
    fetchedUrls.push(strUrl);
    if (strUrl.startsWith('/api/drive-folder-photos')) {
      return new Response(
        JSON.stringify({
          ok: true,
          folderId: '1NkaasNsllImra6G4wGQfewpKmbolPP1C',
          albums: [
            {
              id: '1oaDUH1WQCoiwwBOvNtMl74Npmxk7M-AO',
              name: 'PLC',
              url: 'https://drive.google.com/drive/folders/1oaDUH1WQCoiwwBOvNtMl74Npmxk7M-AO',
              images: ['img-plc-1', 'img-plc-2'],
              count: 2,
            },
            {
              id: '1o1nLRSo14yVbnP4aSsr0ezvKsogtAAkh',
              name: 'การจัดการเรียนรู้วิชาเศรษศาสตร์2ส22107',
              url: 'https://drive.google.com/drive/folders/1o1nLRSo14yVbnP4aSsr0ezvKsogtAAkh',
              images: ['img-econ-1'],
              count: 1,
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        lastSync: '14:20:00',
        docCategories: [],
        photoFolders: [
          {
            categoryName: 'ภาพกิจกรรม',
            folderName: 'ภาพกิจกรรม',
            folderUrl: 'https://drive.google.com/drive/folders/1NkaasNsllImra6G4wGQfewpKmbolPP1C',
            photoCount: 0,
            photos: [],
          },
        ],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  try {
    const res = await fetchActivityAlbumsFromConfig2({
      apiUrl: 'https://script.google.com/macros/s/test-config2/exec',
      force: true,
    });
    assert.equal(res.folderId, '1NkaasNsllImra6G4wGQfewpKmbolPP1C');
    assert.equal(res.lastSync, '14:20:00');
    assert.equal(res.albums.length, 2);
    assert.equal(res.albums[0].name, 'PLC');
    assert.ok(['img-plc-1', 'img-plc-2'].includes(res.albums[0].cover));
    assert.equal(res.albums[1].name, 'การจัดการเรียนรู้วิชาเศรษศาสตร์2ส22107');
    assert.equal(res.albums[1].cover, 'img-econ-1');
    assert.ok(fetchedUrls.some((u) => u.includes('/api/drive-folder-photos?folderId=1NkaasNsllImra6G4wGQfewpKmbolPP1C')));
  } finally {
    globalThis.window = origWindow;
    globalThis.fetch = origFetch;
  }
});

test('pickFolderCoverPhoto clamps indices, deduplicates candidate URLs, and returns null for empty folders', () => {
  assert.equal(pickFolderCoverPhoto(null), null);
  assert.equal(pickFolderCoverPhoto({ photos: [] }), null);

  const folder = {
    folderUrl: 'https://drive.google.com/drive/folders/abc1234567890',
    photos: [
      {
        id: 'file-1',
        name: 'one.jpg',
        thumbUrl: 'https://img.test/1-thumb.jpg',
        fullUrl: 'https://img.test/1-thumb.jpg',
        fallbackUrl: 'https://img.test/1-fb.jpg',
      },
      {
        id: 'file-2',
        name: 'two.jpg',
        thumbUrl: 'https://img.test/2-thumb.jpg',
        fullUrl: 'https://img.test/2-full.jpg',
        fallbackUrl: 'https://img.test/2-fb.jpg',
      },
    ],
  };

  const pickedSecond = pickFolderCoverPhoto(folder, 1);
  assert.equal(pickedSecond?.coverIndex, 1);
  assert.equal(pickedSecond?.coverPhoto.id, 'file-2');
  assert.deepEqual(pickedSecond?.candidateUrls, [
    'https://img.test/2-thumb.jpg',
    'https://img.test/2-full.jpg',
    'https://img.test/2-fb.jpg',
  ]);

  const clampedOutOfRange = pickFolderCoverPhoto(folder, 99);
  assert.equal(clampedOutOfRange?.coverIndex, 0);
  assert.deepEqual(clampedOutOfRange?.candidateUrls, [
    'https://img.test/1-thumb.jpg',
    'https://img.test/1-fb.jpg',
  ]);
});

test('normalizeSyncedPhotoFolders preserves subfolders, directPhotos, flattened photos, and doc-image fallback', () => {
  const normalized = normalizeSyncedPhotoFolders(
    [
      {
        categoryName: '1. โครงการสอน',
        folderUrl: 'https://drive.google.com/drive/folders/folderPrimary12345',
        directPhotos: ['directId1234567'],
        subfolders: [
          {
            id: 'subAlpha1234567',
            name: 'อัลบั้มสอน ม.2',
            photos: [
              {
                id: 'subPhoto1234567',
                name: 'class.jpg',
                thumbUrl: 'https://img.test/sub-1.jpg',
              },
            ],
          },
          {
            id: 'subEmpty1234567',
            name: 'อัลบั้มรอภาพ',
            photos: [],
          },
        ],
      },
      {
        categoryName: '2. แผนการจัดการเรียนรู้',
        folderUrl: 'https://drive.google.com/drive/folders/folderDocsFallback1',
        photos: [],
      },
    ],
    [
      {
        categoryName: '2. แผนการจัดการเรียนรู้',
        folderUrl: 'https://drive.google.com/drive/folders/folderDocsFallback1',
        files: [
          { name: 'lesson-cover.png', url: 'https://drive.google.com/file/d/docImg123456789/view' },
          { name: 'lesson-plan.pdf', url: 'https://drive.google.com/file/d/docPdf123456789/view' },
        ],
      },
    ]
  );

  assert.equal(normalized.length, 2);
  assert.equal(normalized[0].directPhotos.length, 1);
  assert.equal(normalized[0].subfolders.length, 2);
  assert.equal(normalized[0].subfolders[0].name, 'อัลบั้มสอน ม.2');
  assert.equal(normalized[0].subfolders[0].photos.length, 1);
  assert.equal(normalized[0].subfolders[1].name, 'อัลบั้มรอภาพ');
  assert.equal(normalized[0].subfolders[1].photos.length, 0);
  assert.equal(normalized[0].photos.length, 2);

  assert.equal(normalized[1].photos.length, 1);
  assert.equal(normalized[1].photos[0].id, 'docImg123456789');
});

test('enrichPhotoFoldersWithSubfolders scans priorityFolderId first across all categories and dispatches registry update', async () => {
  const origWindow = globalThis.window;
  const origFetch = globalThis.fetch;
  const origCustomEvent = globalThis.CustomEvent;

  const dispatchedEvents = [];
  globalThis.CustomEvent = class MockCustomEvent {
    constructor(type, init) {
      this.type = type;
      this.detail = init?.detail;
    }
  };
  globalThis.window = {
    dispatchEvent: (evt) => {
      dispatchedEvents.push(evt);
      return true;
    },
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
  };

  const scannedOrder = [];
  globalThis.fetch = async (url) => {
    const strUrl = String(url);
    const match = strUrl.match(/folderId=([^&]+)/);
    const fid = match ? decodeURIComponent(match[1]) : '';
    scannedOrder.push(fid);
    return new Response(
      JSON.stringify({
        ok: true,
        folderId: fid,
        albums: [
          {
            id: `sub-${fid}`,
            name: `อัลบั้ม-${fid}`,
            url: `https://drive.google.com/drive/folders/sub-${fid}`,
            photos: [
              {
                id: `photo-${fid}-1`,
                name: 'pic1.jpg',
                thumbUrl: `https://img.test/${fid}/1.jpg`,
              },
            ],
            count: 1,
          },
        ],
        photos: [
          {
            id: `photo-${fid}-1`,
            name: 'pic1.jpg',
            thumbUrl: `https://img.test/${fid}/1.jpg`,
          },
        ],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  try {
    const inputFolders = [
      {
        categoryName: '1. โครงการสอน',
        folderUrl: 'https://drive.google.com/drive/folders/folderCatAlpha1234',
        photos: [],
      },
      {
        categoryName: '2. แผนการจัดการเรียนรู้',
        folderUrl: 'https://drive.google.com/drive/folders/folderCatBeta12345',
        photos: [],
      },
      {
        categoryName: '3. นิเทศการสอน',
        folderUrl: 'https://drive.google.com/drive/folders/folderCatGamma1234',
        photos: [],
      },
    ];

    const enriched = await enrichPhotoFoldersWithSubfolders(inputFolders, [], {
      priorityFolderId: 'folderCatGamma1234',
      force: true,
    });

    assert.equal(scannedOrder[0], 'folderCatGamma1234');
    assert.equal(scannedOrder.length, 3);
    assert.equal(enriched.length, 3);
    assert.equal(enriched[0]._subfoldersScanned, true);
    assert.equal(enriched[0].subfolders[0].name, 'อัลบั้ม-folderCatAlpha1234');
    assert.equal(enriched[1].subfolders[0].name, 'อัลบั้ม-folderCatBeta12345');
    assert.equal(enriched[2].subfolders[0].name, 'อัลบั้ม-folderCatGamma1234');
    assert.ok(dispatchedEvents.some((e) => e.type === 'km-drive-registry-updated'));
  } finally {
    globalThis.window = origWindow;
    globalThis.fetch = origFetch;
    globalThis.CustomEvent = origCustomEvent;
  }
});

