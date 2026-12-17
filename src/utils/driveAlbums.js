import { safeUrl } from '../html/dom.js';
import { safeStorageGet, safeStorageSet } from './safeStorage.js';

export const ACTIVITY_ROOT_FOLDER_ID = '1NkaasNsllImra6G4wGQfewpKmbolPP1C';
export const ALBUM_CACHE_KEY = 'ns_teacher_kms_albums_cache_v1';
export const ALBUM_SYNC_INTERVAL_MS = 30000;

export const DRIVE_FOLDERS_CONFIG = {
  apiUrl:
    'https://script.google.com/macros/s/AKfycbx6zwAw_H7NvbBmfxDcDt03JWaK_6CDktcb-nkgt7m147OSLzwUJXibRwjZI7YqhYXSuA/exec',
  folders: [
    {
      title: 'โครงการสอน (ส22107 & ส23105)',
      docFolderId: '13V2UE2u6esID1IIuzpOtXdHZ3EXwYt35',
      imgFolderId: '1XxoflShRBYVxajLiz82T_z4frbFL-Ixp',
    },
    {
      title: 'แผนการจัดการเรียนรู้',
      docFolderId: '1_8ORYHV6xY_w2gAC5eegmacj1pdUTmGj',
      imgFolderId: '1VPKGtp3LohlXZ8C6YlTEHQzk7B-8xCtL',
    },
    {
      title: 'นิเทศการสอน (29/30)2',
      docFolderId: '18x52YTA5lasx03MJUaUd7mjcFmfW9Jr5',
      imgFolderId: '1xu9jGBqsHJjjVEdsIM8Xb1ChBGRrmQz1',
    },
    {
      title: 'กรอบหลักสูตรและมาตรฐานผู้เรียน',
      docFolderId: '1iQm8Ek7kM-jf_OqrhQlRyF8dAVmHnLUR',
      imgFolderId: '1Bd4rMJoJA1vJMNtgY9g3BjdnvLGPdv_2',
    },
    {
      title: 'สื่อการเรียนรู้ ใบงาน',
      docFolderId: '1wrhUPBs2JumInPysu5AfsaLObt_SYa0-',
      imgFolderId: '1BAB012TlcAdruQShwbEirPqHyGFwxIyc',
    },
    {
      title: 'คุณลักษณะอันพึง',
      docFolderId: '1hvQa0FspumtWIeowuZvActafG9m2UJjS',
      imgFolderId: '1LoQu5Ni8TjvFuv_V89eQYBz_f7D3HdPI',
    },
    {
      title: 'กิจกรรมพัฒนาผู้เรียน',
      docFolderId: '18ZARlrLds3zPvZ-dJlY0-DSQ6VATy-Fb',
      imgFolderId: '1s-MOA2WHqtalQPEdmPcZVSUda7KdyS8f',
    },
    {
      title: 'PLC',
      docFolderId: '1ZApMDAsq67dOOKgIzW6ScnIEcJ7p-3c6',
      imgFolderId: '1CIozcYn8jJqDFLBV-t_0eXFcbJykLiYZ',
    },
    {
      title: 'วิจัยปฏิบัติการในชั้นเรียน',
      docFolderId: '1A0HZfrhZjBMQYW0NIGA5I4xfE3iJ57jX',
      imgFolderId: '15RTQXfPvj1FBSuZb743KebOAnFO_KMMe',
    },
    {
      title: '(PA)',
      docFolderId: '1eB5zRFsj52fTVgopNtYh67vouP_6n1XY',
      imgFolderId: '1gLGt4biFdqqB-u_xbCSEmJmfFDaavlwf',
    },
    {
      title: 'T-SAR และคลังเอกสาร',
      docFolderId: '1bbKUE9udwISX_gdQEicTQedFAIBt7a7n',
      imgFolderId: '1dKF1eChaLuEDNnakZT6ZF6fhTvkCRPcf',
    },
    {
      title: 'ภาพกิจกรรม',
      docFolderId: '',
      imgFolderId: ACTIVITY_ROOT_FOLDER_ID,
    },
  ],
  topicToFolderIndex: {
    'syllabus-s22107-s23105': 0,
    'd1-lesson-plan': 1,
    'd1-supervision': 2,
    'd4-curriculum': 3,
    'd1-media': 4,
    'd2-student-works': 4,
    'd2-character': 5,
    'd4-care': 6,
    'd2-competency': 6,
    'd3-plc': 7,
    'd1-research': 8,
    'd3-pa': 9,
    'd3-tsar': 10,
  },
};

export function getDriveFolderUrl(folderId = ACTIVITY_ROOT_FOLDER_ID) {
  const cleanId = (folderId || ACTIVITY_ROOT_FOLDER_ID).trim();
  return `https://drive.google.com/drive/folders/${encodeURIComponent(cleanId)}`;
}

export function getDriveImageUrl(fileId) {
  const trimmed = String(fileId ?? '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return safeUrl(trimmed);
  }
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(trimmed)}&sz=w800`;
}

export function normalizeActivityAlbums(
  rawAlbums,
  prevAlbums = [],
  rootFolderId = ACTIVITY_ROOT_FOLDER_ID
) {
  if (!Array.isArray(rawAlbums)) return [];
  const prevCoverMap = new Map(prevAlbums.map((a) => [a.id, a.cover]));

  return rawAlbums
    .map((entry, idx) => {
      const alb = entry && typeof entry === 'object' ? entry : {};
      const folderId = String(alb.id || alb.folderId || `album-${idx}`).trim();
      const rawImages =
        alb.images ??
        alb.photos ??
        alb.files ??
        (alb.coverId ? [alb.coverId] : alb.coverUrl ? [alb.coverUrl] : []);

      const images = Array.isArray(rawImages)
        ? rawImages
            .map((img) => {
              if (typeof img === 'string') return img.trim();
              if (img && typeof img === 'object') {
                return String(
                  img.id ||
                    img.fileId ||
                    img.thumbUrl ||
                    img.thumbnailUrl ||
                    img.fullUrl ||
                    img.url ||
                    img.driveUrl ||
                    ''
                ).trim();
              }
              return '';
            })
            .filter(Boolean)
        : [];

      const prevCover = prevCoverMap.get(folderId);
      const cover =
        prevCover && images.includes(prevCover)
          ? prevCover
          : images.length > 0
            ? images[Math.floor(Math.random() * images.length)]
            : '';

      const count = typeof alb.count === 'number' ? alb.count : images.length;
      const rawTargetFolder = alb.id || alb.folderId;
      const fallbackUrl = rawTargetFolder
        ? getDriveFolderUrl(String(rawTargetFolder))
        : getDriveFolderUrl(rootFolderId);
      const url = safeUrl(String(alb.url || alb.link || fallbackUrl), fallbackUrl);

      return {
        id: folderId,
        name: String(alb.name || alb.title || alb.folderName || 'อัลบั้มกิจกรรม').trim(),
        url,
        images,
        count,
        cover,
      };
    })
    .filter((a) => Boolean(a.name));
}

export function pickRandomAlbumCovers(albums) {
  return albums.map((alb) => {
    if (!alb.images || alb.images.length === 0) return alb;
    let nextCover = alb.images[Math.floor(Math.random() * alb.images.length)];
    if (alb.images.length > 1 && nextCover === alb.cover) {
      const others = alb.images.filter((img) => img !== alb.cover);
      if (others.length > 0) {
        nextCover = others[Math.floor(Math.random() * others.length)];
      }
    }
    return { ...alb, cover: nextCover };
  });
}

export function loadCachedActivityAlbums(prevAlbums = []) {
  try {
    const cached = safeStorageGet(ALBUM_CACHE_KEY);
    if (!cached) return [];
    const parsed = JSON.parse(cached);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return normalizeActivityAlbums(parsed, prevAlbums);
    }
  } catch {
    // Ignore storage parse failure
  }
  return [];
}

export function saveCachedActivityAlbums(albums) {
  try {
    safeStorageSet(ALBUM_CACHE_KEY, JSON.stringify(albums));
  } catch {
    // Ignore storage quota failure
  }
}

export function extractRawAlbumsPayload(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return null;
  const candidate = data.albums ?? data.folders ?? data.activityAlbums;
  return Array.isArray(candidate) ? candidate : null;
}

function fetchViaJsonp(url) {
  return new Promise((resolve, reject) => {
    const cbName = `__kmAlbumJsonp_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const script = document.createElement('script');

    const cleanup = () => {
      window.clearTimeout(timer);
      try {
        delete window[cbName];
      } catch {
        window[cbName] = undefined;
      }
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };

    const timer = window.setTimeout(() => {
      cleanup();
      reject(new Error('หมดเวลาเชื่อมต่อ Google Drive ผ่าน JSONP'));
    }, 12000);

    window[cbName] = (data) => {
      cleanup();
      resolve(data);
    };

    script.onerror = () => {
      cleanup();
      reject(new Error('ไม่สามารถโหลดข้อมูลอัลบั้มผ่าน JSONP ได้'));
    };

    const sep = url.includes('?') ? '&' : '?';
    script.src = `${url}${sep}callback=${encodeURIComponent(cbName)}`;
    document.head.appendChild(script);
  });
}

export function parseJsonTextSafe(text) {
  if (typeof text !== 'string') return null;
  const trimmed = text.trim();
  if (!trimmed || trimmed.startsWith('<')) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    return null;
  }
}

export function isAppsScriptDevUrl(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.hostname === 'script.google.com' && parsed.pathname.endsWith('/dev');
  } catch {
    return /\/dev(?:[?#].*)?$/i.test(trimmed);
  }
}

export async function fetchDriveActivityAlbums(
  appsScriptUrl,
  folderId = ACTIVITY_ROOT_FOLDER_ID,
  options
) {
  const manual = Boolean(options?.manual);
  const cleanFolderId = (folderId || ACTIVITY_ROOT_FOLDER_ID).trim();

  // 1. Direct Apps Script HtmlService bridge if hosted inside Google Sites / Apps Script
  const gasRun = window?.google?.script?.run;

  if (gasRun && typeof gasRun.getKmActivityAlbumsFromDrive === 'function') {
    const res = await new Promise((resolve, reject) => {
      gasRun
        .withSuccessHandler(resolve)
        .withFailureHandler(reject)
        .getKmActivityAlbumsFromDrive?.(cleanFolderId);
    });
    const extracted = extractRawAlbumsPayload(res);
    if (extracted) return extracted;
  }

  const trimmedUrl = String(appsScriptUrl || '').trim();
  if (!trimmedUrl) return null;

  if (isAppsScriptDevUrl(trimmedUrl)) {
    if (manual) {
      throw new Error(
        'URL ปัจจุบันเป็นโหมดทดสอบ (/dev) กรุณา Deploy เป็น Web App (/exec) และตั้งค่า Who has access เป็น Anyone ก่อนซิงค์'
      );
    }
    return null;
  }

  const sep = trimmedUrl.includes('?') ? '&' : '?';
  const albumApiUrl = `${trimmedUrl}${sep}action=getAlbums&folderId=${encodeURIComponent(
    cleanFolderId
  )}&_t=${Date.now()}`;

  // 2. Direct GET fetch
  try {
    const res = await fetch(albumApiUrl, {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store',
    });
    const data = parseJsonTextSafe(await res.text());
    const extracted = extractRawAlbumsPayload(data);
    if (extracted) return extracted;
  } catch {
    // Fall through to JSONP and backend proxy
  }

  // 3. JSONP GET fallback
  try {
    const data = await fetchViaJsonp(albumApiUrl);
    const extracted = extractRawAlbumsPayload(data);
    if (extracted) return extracted;
  } catch {
    // Fall through to server proxy
  }

  // 4. Server proxy fallback (/api/apps-script)
  const proxyRes = await fetch('/api/apps-script', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      scriptUrl: trimmedUrl,
      action: 'getAlbums',
      payload: { folderId: cleanFolderId },
    }),
  });
  const proxyText = await proxyRes.text();
  const proxyData = parseJsonTextSafe(proxyText);
  if (!proxyData) {
    if (manual) {
      throw new Error('ไม่สามารถซิงค์อัลบั้มภาพจาก Google Drive ได้ในขณะนี้ (เซิร์ฟเวอร์ไม่ได้ส่งข้อมูล JSON)');
    }
    return null;
  }
  if (!proxyRes.ok) {
    if (manual) {
      throw new Error(proxyData.error || 'ไม่สามารถซิงค์อัลบั้มภาพจาก Google Drive ได้');
    }
    return null;
  }
  return extractRawAlbumsPayload(proxyData);
}

export const DRIVE_REGISTRY_CACHE_KEY = 'km_drive_registry_cache_v1';
export const DRIVE_REGISTRY_TTL_MS = 60000;

let sharedDriveRegistryState = null;
let sharedDriveRegistryPromise = null;

function normalizeMatchText(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/^\s*\d+\s*[.):\-]+\s*/, '')
    .replace(/[()[\]{}·•/\\,_:\-&–—]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildCharTrigrams(compactStr) {
  const s = String(compactStr || '');
  if (!s) return [];
  if (s.length <= 3) return [s];
  const grams = [];
  const seen = new Set();
  for (let i = 0; i <= s.length - 3; i += 1) {
    const g = s.slice(i, i + 3);
    if (!seen.has(g)) {
      seen.add(g);
      grams.push(g);
    }
  }
  return grams;
}

export function scoreCategoryNameSimilarity(queryText, candidateText) {
  const qNorm = normalizeMatchText(queryText);
  const cNorm = normalizeMatchText(candidateText);
  if (!qNorm || !cNorm) return 0;

  const qCompact = qNorm.replace(/\s+/g, '');
  const cCompact = cNorm.replace(/\s+/g, '');
  if (!qCompact || !cCompact) return 0;
  if (qCompact === cCompact) return 1.0;

  const qTokens = qNorm.split(' ').filter(Boolean);
  const cTokens = cNorm.split(' ').filter(Boolean);
  const qTokenSet = new Set(qTokens);

  let tokenExactScore = 0;
  const sigCTokens = cTokens.filter((t) => t.length >= 2 && !/^\d+$/.test(t));
  const sigQTokens = qTokens.filter((t) => t.length >= 2 && !/^\d+$/.test(t));
  if (sigCTokens.length > 0 && sigQTokens.length > 0) {
    const matchedCTokens = sigCTokens.filter((t) => qTokenSet.has(t));
    if (matchedCTokens.length === sigCTokens.length && sigCTokens.length <= 2) {
      tokenExactScore = 0.88;
    } else if (sigQTokens.every((t) => cTokens.includes(t)) && sigQTokens.length <= 2) {
      tokenExactScore = 0.88;
    }
  }

  const qGrams = buildCharTrigrams(qCompact);
  const cGrams = buildCharTrigrams(cCompact);
  const cGramSet = new Set(cGrams);
  let shared = 0;
  for (const g of qGrams) {
    if (cGramSet.has(g)) shared += 1;
  }

  const minLen = Math.min(qGrams.length, cGrams.length);
  const containment = minLen > 0 ? shared / minLen : 0;
  const dice = qGrams.length + cGrams.length > 0 ? (2 * shared) / (qGrams.length + cGrams.length) : 0;

  let substringScore = 0;
  if (Math.min(qCompact.length, cCompact.length) >= 4) {
    if (qCompact.includes(cCompact) || cCompact.includes(qCompact)) {
      substringScore = 0.84 + 0.15 * dice;
    }
  }

  const gramScore = 0.65 * containment + 0.35 * dice;
  return Math.min(1.0, Math.max(tokenExactScore, substringScore, gramScore));
}

export function findBestSyncedCategory(items, options = {}) {
  const list = Array.isArray(items) ? items : [];
  if (list.length === 0) return null;

  const {
    menuTitle = '',
    folderTitle = '',
    folderId = '',
    fallbackIndex = -1,
  } = options;

  // 1. High-confidence similarity match against topic menuTitle (handles renamed folders or topic-specific categories like ภาระงานและชิ้นงานนักเรียน)
  if (menuTitle) {
    let bestItem = null;
    let bestScore = 0;
    for (const item of list) {
      const catScore = scoreCategoryNameSimilarity(menuTitle, item?.categoryName || '');
      const fldScore = scoreCategoryNameSimilarity(menuTitle, item?.folderName || '');
      const score = Math.max(catScore, fldScore * 0.95);
      if (score > bestScore) {
        bestScore = score;
        bestItem = item;
      }
    }
    if (bestItem && bestScore >= 0.48) {
      return bestItem;
    }
  }

  // 2. Folder URL / ID match
  if (folderId) {
    const byId = list.find((item) => item?.folderUrl && item.folderUrl.includes(folderId));
    if (byId) return byId;
  }

  // 3. Similarity match against configured folderTitle (handles updated Drive folder IDs)
  if (folderTitle) {
    let bestFolderMatch = null;
    let bestFolderScore = 0;
    for (const item of list) {
      const catScore = scoreCategoryNameSimilarity(folderTitle, item?.categoryName || '');
      const fldScore = scoreCategoryNameSimilarity(folderTitle, item?.folderName || '');
      const score = Math.max(catScore, fldScore * 0.95);
      if (score > bestFolderScore) {
        bestFolderScore = score;
        bestFolderMatch = item;
      }
    }
    if (bestFolderMatch && bestFolderScore >= 0.45) {
      return bestFolderMatch;
    }
  }

  // 4. Fallback index if configured topic mapped to a known folder slot
  if (typeof fallbackIndex === 'number' && fallbackIndex >= 0 && list[fallbackIndex]) {
    return list[fallbackIndex];
  }

  return null;
}

export function normalizeSyncedDocCategories(rawList) {
  if (!Array.isArray(rawList)) return [];
  return rawList.map((cat) => {
    const folderUrl = safeUrl(cat?.folderUrl || '', '#');
    const files = Array.isArray(cat?.files) ? cat.files : [];
    return {
      categoryName: String(cat?.categoryName || cat?.title || '-'),
      folderName: String(cat?.folderName || cat?.categoryName || '-'),
      folderUrl,
      fileCount: Number(cat?.fileCount ?? files.length ?? 0),
      status: String(cat?.status || 'ปกติ'),
      files: files.map((file) => ({
        name: String(file?.name || 'เอกสารไม่ระบุชื่อ'),
        mimeType: String(file?.mimeType || file?.type || 'FILE'),
        size: String(file?.size || '-'),
        lastUpdated: String(file?.lastUpdated || file?.createdDate || '-'),
        url: safeUrl(file?.url || folderUrl, folderUrl || '#'),
      })),
    };
  });
}

const DRIVE_NON_IMAGE_EXT_RE = /\.(pdf|docx?|xlsx?|pptx?|txt|csv|zip|rar|7z|mp4|mov|avi|mp3|wav)$/i;
const DRIVE_IMAGE_EXT_RE = /\.(jpe?g|png|gif|webp|bmp|svg|heic)$/i;
const DRIVE_VALID_ID_RE = /^[a-zA-Z0-9_-]{10,120}$/;

function extractDriveId(rawValue) {
  const s = String(rawValue || '').trim();
  if (!s) return '';
  const folderMatch = s.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (folderMatch) return folderMatch[1];
  const fileMatch = s.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch) return fileMatch[1];
  const idParamMatch = s.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idParamMatch) return idParamMatch[1];
  if (DRIVE_VALID_ID_RE.test(s) && !/^https?:/i.test(s)) return s;
  return '';
}

function isImageEntry(entry) {
  if (!entry) return false;
  if (typeof entry === 'string') {
    const s = entry.trim();
    if (!s) return false;
    if (DRIVE_NON_IMAGE_EXT_RE.test(s)) return false;
    return DRIVE_IMAGE_EXT_RE.test(s) || /^https?:\/\//i.test(s) || DRIVE_VALID_ID_RE.test(s);
  }
  if (typeof entry !== 'object') return false;
  const mime = String(entry.mimeType || entry.type || '').toLowerCase();
  const name = String(entry.name || entry.title || '').trim();
  if (mime.startsWith('image/')) return true;
  if (DRIVE_NON_IMAGE_EXT_RE.test(name)) return false;
  if (DRIVE_IMAGE_EXT_RE.test(name)) return true;
  return Boolean(entry.thumbUrl || entry.thumbnailUrl || entry.fullUrl);
}

function normalizeSinglePhotoItem(img, folderUrl = '#', subLabel = '') {
  if (!img) return null;
  if (typeof img === 'string') {
    const raw = img.trim();
    if (!raw || DRIVE_NON_IMAGE_EXT_RE.test(raw)) return null;
    const itemId = extractDriveId(raw);
    const thumb = /^https?:\/\//i.test(raw)
      ? safeUrl(raw, folderUrl || '#')
      : itemId
        ? `https://drive.google.com/thumbnail?id=${encodeURIComponent(itemId)}&sz=w800`
        : '';
    const full = /^https?:\/\//i.test(raw)
      ? safeUrl(raw, folderUrl || '#')
      : itemId
        ? `https://drive.google.com/thumbnail?id=${encodeURIComponent(itemId)}&sz=w1600`
        : '';
    if (!thumb) return null;
    return {
      id: itemId,
      name: subLabel ? `ภาพ${subLabel}` : 'ภาพหลักฐาน',
      subfolderName: String(subLabel || ''),
      thumbUrl: thumb,
      fullUrl: full || thumb,
      fallbackUrl: itemId ? `https://lh3.googleusercontent.com/d/${encodeURIComponent(itemId)}=w800` : '',
      driveUrl: itemId ? `https://drive.google.com/file/d/${encodeURIComponent(itemId)}/view` : thumb,
    };
  }
  if (typeof img !== 'object') return null;
  const itemId = extractDriveId(
    img.id || img.fileId || img.driveUrl || img.fullUrl || img.url || img.thumbUrl || img.thumbnailUrl
  );
  const resolvedThumb =
    img.thumbUrl ||
    img.thumbnailUrl ||
    (itemId ? `https://drive.google.com/thumbnail?id=${encodeURIComponent(itemId)}&sz=w800` : '') ||
    img.fullUrl ||
    img.url ||
    folderUrl;
  const resolvedFull =
    img.fullUrl ||
    (itemId ? `https://drive.google.com/thumbnail?id=${encodeURIComponent(itemId)}&sz=w1600` : '') ||
    img.url ||
    img.thumbUrl ||
    img.thumbnailUrl ||
    folderUrl;
  const resolvedDrive =
    img.driveUrl ||
    img.url ||
    (itemId ? `https://drive.google.com/file/d/${encodeURIComponent(itemId)}/view` : '') ||
    img.fullUrl ||
    folderUrl;
  const resolvedFb =
    img.fallbackUrl ||
    (itemId ? `https://lh3.googleusercontent.com/d/${encodeURIComponent(itemId)}=w800` : '');

  return {
    id: itemId,
    name: String(img.name || img.title || 'ภาพหลักฐาน'),
    subfolderName: String(img.subfolderName || subLabel || ''),
    thumbUrl: safeUrl(resolvedThumb, folderUrl || '#'),
    fullUrl: safeUrl(resolvedFull, folderUrl || '#'),
    fallbackUrl: resolvedFb ? safeUrl(resolvedFb, '') : '',
    driveUrl: safeUrl(resolvedDrive, folderUrl || '#'),
  };
}

function dedupePhotosList(photos) {
  const seen = new Set();
  const out = [];
  for (const p of photos || []) {
    if (!p) continue;
    const key = p.id || p.thumbUrl || p.fullUrl || p.name;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(p);
  }
  return out;
}

function normalizeSubfolderEntry(sub, parentFolderUrl = '#') {
  if (!sub || typeof sub !== 'object') return null;
  const rawUrl = String(sub.url || sub.folderUrl || sub.link || '').trim();
  const subId = extractDriveId(sub.id || sub.folderId || rawUrl) || String(sub.id || sub.folderId || '').trim();
  const subName = String(sub.name || sub.folderName || sub.title || 'อัลบั้มกิจกรรม').trim();
  if (!subName) return null;
  const subUrl = safeUrl(
    rawUrl || (subId ? getDriveFolderUrl(subId) : parentFolderUrl),
    parentFolderUrl || '#'
  );

  const rawPhotoLists = [sub.photos, sub.images, sub.items, sub.media];
  const collected = [];
  for (const list of rawPhotoLists) {
    if (Array.isArray(list)) {
      for (const item of list) {
        const normalized = normalizeSinglePhotoItem(item, subUrl, subName);
        if (normalized) collected.push(normalized);
      }
    }
  }
  if (Array.isArray(sub.files)) {
    for (const file of sub.files) {
      if (isImageEntry(file)) {
        const normalized = normalizeSinglePhotoItem(file, subUrl, subName);
        if (normalized) collected.push(normalized);
      }
    }
  }
  const photos = dedupePhotosList(collected);
  const images = photos.map((p) => p.id || p.thumbUrl || p.fullUrl).filter(Boolean);
  const coverCandidate = String(sub.cover || sub.coverId || sub.coverUrl || '').trim();
  const cover =
    coverCandidate && images.includes(coverCandidate)
      ? coverCandidate
      : images.length > 0
        ? images[Math.floor(Math.random() * images.length)]
        : '';
  const rawCount = Number(sub.photoCount ?? sub.count ?? photos.length);

  return {
    id: subId || `sub-${subName}`,
    name: subName,
    url: subUrl,
    photos,
    images,
    photoCount: Math.max(Number.isNaN(rawCount) ? 0 : rawCount, photos.length),
    count: Math.max(Number.isNaN(rawCount) ? 0 : rawCount, photos.length),
    cover,
  };
}

export function pickFolderCoverPhoto(folder, preferredIndex = 0) {
  const rawPhotos = Array.isArray(folder?.photos)
    ? folder.photos
    : Array.isArray(folder?.images)
      ? folder.images
      : [];
  if (rawPhotos.length === 0) return null;

  const normalizedPhotos = rawPhotos
    .map((p) =>
      p && typeof p === 'object' && p.thumbUrl
        ? p
        : normalizeSinglePhotoItem(p, folder?.folderUrl || folder?.url || '#', folder?.name || '')
    )
    .filter(Boolean);
  if (normalizedPhotos.length === 0) return null;

  const safeIdx =
    typeof preferredIndex === 'number' && preferredIndex >= 0 && preferredIndex < normalizedPhotos.length
      ? preferredIndex
      : 0;
  const coverPhoto = normalizedPhotos[safeIdx] || normalizedPhotos[0];
  const seen = new Set();
  const candidateUrls = [];
  for (const raw of [coverPhoto.thumbUrl, coverPhoto.fullUrl, coverPhoto.fallbackUrl]) {
    const u = String(raw || '').trim();
    if (u && u !== '#' && !seen.has(u)) {
      seen.add(u);
      candidateUrls.push(u);
    }
  }
  return {
    coverPhoto,
    coverIndex: safeIdx,
    candidateUrls,
  };
}

export function normalizeSyncedPhotoFolders(rawList, docCategories = []) {
  if (!Array.isArray(rawList)) return [];
  const normalizedDocs = Array.isArray(docCategories) ? docCategories : [];

  return rawList.map((folder) => {
    const f = folder && typeof folder === 'object' ? folder : {};
    const folderUrl = safeUrl(f.folderUrl || '', '#');
    const folderId = extractDriveId(f.folderId || folderUrl);
    const matchedCfg = folderId
      ? DRIVE_FOLDERS_CONFIG.folders.find(
          (cfg) => cfg.imgFolderId === folderId || cfg.docFolderId === folderId
        )
      : null;
    const categoryName = String(f.categoryName || f.title || matchedCfg?.title || '-');
    const folderName = String(
      (f.folderName && f.folderName !== '-' ? f.folderName : '') || f.name || categoryName || '-'
    );

    const directCollected = [];
    for (const list of [f.directPhotos, f.photos, f.images, f.items, f.media]) {
      if (Array.isArray(list)) {
        for (const img of list) {
          const item = normalizeSinglePhotoItem(img, folderUrl, '');
          if (item) directCollected.push(item);
        }
      }
    }
    if (Array.isArray(f.files)) {
      for (const file of f.files) {
        if (isImageEntry(file)) {
          const item = normalizeSinglePhotoItem(file, folderUrl, '');
          if (item) directCollected.push(item);
        }
      }
    }
    const directPhotos = dedupePhotosList(directCollected);

    const subfolders = [];
    const seenSubIds = new Set();
    for (const subList of [f.subfolders, f.albums, f.folders]) {
      if (!Array.isArray(subList)) continue;
      for (const sub of subList) {
        const normalizedSub = normalizeSubfolderEntry(sub, folderUrl);
        if (!normalizedSub) continue;
        const key = normalizedSub.id || normalizedSub.name;
        if (seenSubIds.has(key)) continue;
        seenSubIds.add(key);
        subfolders.push(normalizedSub);
      }
    }

    let photos = dedupePhotosList([
      ...directPhotos,
      ...subfolders.flatMap((sub) => sub.photos || []),
    ]);

    if (photos.length === 0 && normalizedDocs.length > 0) {
      const matchedDoc = findBestSyncedCategory(normalizedDocs, {
        menuTitle: categoryName,
        folderTitle: folderName,
        folderId,
      });
      if (matchedDoc && Array.isArray(matchedDoc.files)) {
        const docImgs = [];
        for (const file of matchedDoc.files) {
          if (isImageEntry(file)) {
            const img = normalizeSinglePhotoItem(
              file,
              matchedDoc.folderUrl || folderUrl,
              matchedDoc.folderName || ''
            );
            if (img) docImgs.push(img);
          }
        }
        photos = dedupePhotosList(docImgs);
      }
    }

    const rawCount = Number(f.photoCount ?? photos.length);
    return {
      categoryName,
      folderName,
      folderUrl,
      folderId,
      photoCount: Math.max(Number.isNaN(rawCount) ? 0 : rawCount, photos.length),
      status: String(f.status || 'ปกติ'),
      directPhotos,
      subfolders,
      photos,
      _subfoldersScanned: Boolean(f._subfoldersScanned),
    };
  });
}

export function loadCachedDriveRegistry() {
  if (sharedDriveRegistryState) return sharedDriveRegistryState;
  try {
    const raw = safeStorageGet(DRIVE_REGISTRY_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      (Array.isArray(parsed.docCategories) || Array.isArray(parsed.photoFolders))
    ) {
      const docs = normalizeSyncedDocCategories(parsed.docCategories || []);
      sharedDriveRegistryState = {
        docCategories: docs,
        photoFolders: normalizeSyncedPhotoFolders(parsed.photoFolders || [], docs),
        lastSync: String(parsed.lastSync || ''),
        syncedAt: Number(parsed.syncedAt || 0),
      };
      return sharedDriveRegistryState;
    }
  } catch {
    // ignore storage parse failure
  }
  return null;
}

export function saveCachedDriveRegistry(payload) {
  const docs = normalizeSyncedDocCategories(payload?.docCategories || []);
  const normalized = {
    docCategories: docs,
    photoFolders: normalizeSyncedPhotoFolders(payload?.photoFolders || [], docs),
    lastSync: String(payload?.lastSync || ''),
    syncedAt: Number(payload?.syncedAt || Date.now()),
  };
  sharedDriveRegistryState = normalized;
  try {
    safeStorageSet(DRIVE_REGISTRY_CACHE_KEY, JSON.stringify(normalized));
  } catch {
    // ignore storage quota failure
  }
  try {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      window.dispatchEvent(new CustomEvent('km-drive-registry-updated', { detail: normalized }));
    }
  } catch {
    // ignore event dispatch failure
  }
  return normalized;
}

export async function syncDriveRegistryData({ apiUrl = '', force = false } = {}) {
  const cached = loadCachedDriveRegistry();
  if (!force && cached && Date.now() - cached.syncedAt < DRIVE_REGISTRY_TTL_MS) {
    return { ...cached, fromCache: true };
  }

  if (sharedDriveRegistryPromise && !force) {
    return sharedDriveRegistryPromise;
  }

  const run = (async () => {
    const nowTime = new Date().toLocaleTimeString('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const gasRun = typeof window !== 'undefined' ? window.google?.script?.run : null;
    if (
      gasRun &&
      typeof gasRun.getDocumentsData === 'function' &&
      typeof gasRun.getPhotosData === 'function'
    ) {
      const [docRes, photoRes] = await Promise.all([
        new Promise((resolve, reject) => {
          gasRun.withSuccessHandler(resolve).withFailureHandler(reject).getDocumentsData();
        }),
        new Promise((resolve, reject) => {
          gasRun.withSuccessHandler(resolve).withFailureHandler(reject).getPhotosData();
        }),
      ]);
      const docOk = Boolean(docRes?.success && Array.isArray(docRes.items));
      const photoOk = Boolean(photoRes?.success && Array.isArray(photoRes.items));
      if (!docOk && !photoOk) {
        throw new Error(docRes?.error || photoRes?.error || 'ไม่สามารถซิงค์ข้อมูลจาก Google Drive ได้ในขณะนี้');
      }
      const saved = saveCachedDriveRegistry({
        docCategories: docOk ? docRes.items : [],
        photoFolders: photoOk ? photoRes.items : [],
        lastSync: docRes?.lastSync || nowTime,
        syncedAt: Date.now(),
      });
      return { ...saved, fromCache: false };
    }

    const activeUrl = String(apiUrl || DRIVE_FOLDERS_CONFIG.apiUrl || '').trim();
    if (!activeUrl) {
      throw new Error('ยังไม่ได้ตั้งค่าลิงก์ซิงค์ Google Drive');
    }

    const sep = activeUrl.includes('?') ? '&' : '?';
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer =
      controller && typeof window !== 'undefined'
        ? window.setTimeout(() => controller.abort(), 15000)
        : null;
    try {
      const res = await fetch(`${activeUrl}${sep}_t=${Date.now()}`, {
        method: 'GET',
        redirect: 'follow',
        cache: 'no-store',
        ...(controller ? { signal: controller.signal } : {}),
      });
      if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
      const json = await res.json();
      if (!json || json.success === false || json.error) {
        throw new Error(json?.error || 'ไม่สามารถอ่านข้อมูล JSON จาก API ได้');
      }
      const saved = saveCachedDriveRegistry({
        docCategories: Array.isArray(json.docCategories) ? json.docCategories : [],
        photoFolders: Array.isArray(json.photoFolders) ? json.photoFolders : [],
        lastSync: json.lastSync || nowTime,
        syncedAt: Date.now(),
      });
      return { ...saved, fromCache: false };
    } finally {
      if (timer !== null && typeof window !== 'undefined') {
        window.clearTimeout(timer);
      }
    }
  })();

  sharedDriveRegistryPromise = run;
  try {
    return await run;
  } finally {
    if (sharedDriveRegistryPromise === run) {
      sharedDriveRegistryPromise = null;
    }
  }
}

export function extractDriveFolderIdFromUrl(url) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  const match = raw.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : '';
}

export function mapConfig2PhotoFolderToAlbums(photoFolders, options = {}) {
  const rootFolderId = String(options.rootFolderId || ACTIVITY_ROOT_FOLDER_ID).trim();
  const prevAlbums = Array.isArray(options.prevAlbums) ? options.prevAlbums : [];
  const matchedFolder = findBestSyncedCategory(photoFolders, {
    menuTitle: options.menuTitle || 'ภาพกิจกรรม',
    folderTitle: options.folderTitle || 'ภาพกิจกรรม',
    folderId: rootFolderId,
  });

  if (!matchedFolder) {
    return {
      matchedFolder: null,
      folderId: rootFolderId,
      folderUrl: getDriveFolderUrl(rootFolderId),
      folderName: 'ภาพกิจกรรม',
      hasSubfolderAlbums: false,
      albums: [],
    };
  }

  const resolvedFolderId =
    extractDriveFolderIdFromUrl(matchedFolder.folderUrl) || rootFolderId;
  const resolvedFolderUrl = safeUrl(
    matchedFolder.folderUrl || getDriveFolderUrl(resolvedFolderId),
    getDriveFolderUrl(resolvedFolderId)
  );
  const resolvedFolderName = String(
    matchedFolder.folderName || matchedFolder.categoryName || 'ภาพกิจกรรม'
  ).trim();

  const nestedSubfolders = Array.isArray(matchedFolder.subfolders)
    ? matchedFolder.subfolders
    : Array.isArray(matchedFolder.albums)
      ? matchedFolder.albums
      : null;

  if (nestedSubfolders && nestedSubfolders.length > 0) {
    return {
      matchedFolder,
      folderId: resolvedFolderId,
      folderUrl: resolvedFolderUrl,
      folderName: resolvedFolderName,
      hasSubfolderAlbums: true,
      albums: normalizeActivityAlbums(nestedSubfolders, prevAlbums, resolvedFolderId),
    };
  }

  const directPhotos = Array.isArray(matchedFolder.photos) ? matchedFolder.photos : [];
  if (directPhotos.length > 0) {
    return {
      matchedFolder,
      folderId: resolvedFolderId,
      folderUrl: resolvedFolderUrl,
      folderName: resolvedFolderName,
      hasSubfolderAlbums: false,
      albums: normalizeActivityAlbums(
        [
          {
            id: resolvedFolderId,
            name: resolvedFolderName,
            url: resolvedFolderUrl,
            photos: directPhotos,
            count: Number(matchedFolder.photoCount ?? directPhotos.length),
          },
        ],
        prevAlbums,
        resolvedFolderId
      ),
    };
  }

  return {
    matchedFolder,
    folderId: resolvedFolderId,
    folderUrl: resolvedFolderUrl,
    folderName: resolvedFolderName,
    hasSubfolderAlbums: false,
    albums: [],
  };
}

async function fetchDriveFolderSubalbums(
  folderId = ACTIVITY_ROOT_FOLDER_ID,
  prevAlbums = []
) {
  const cleanId = String(folderId || ACTIVITY_ROOT_FOLDER_ID).trim();
  if (!cleanId) return null;

  try {
    const res = await fetch(
      `/api/drive-folder-photos?folderId=${encodeURIComponent(cleanId)}&includeSubfolders=1&_t=${Date.now()}`,
      {
        method: 'GET',
        cache: 'no-store',
      }
    );
    const data = parseJsonTextSafe(await res.text());
    if (!res.ok || !data || data.ok === false) return null;

    if (Array.isArray(data.albums) && data.albums.length > 0) {
      return normalizeActivityAlbums(data.albums, prevAlbums, cleanId);
    }

    if (Array.isArray(data.photos) && data.photos.length > 0) {
      return normalizeActivityAlbums(
        [
          {
            id: cleanId,
            name: 'ภาพกิจกรรม',
            url: getDriveFolderUrl(cleanId),
            photos: data.photos,
            count: data.photos.length,
          },
        ],
        prevAlbums,
        cleanId
      );
    }
  } catch {
    // Ignore when /api/drive-folder-photos is unreachable
  }
  return null;
}

export async function fetchActivityAlbumsFromConfig2(options = {}) {
  const {
    apiUrl = '',
    appsScriptUrl = '',
    folderId = ACTIVITY_ROOT_FOLDER_ID,
    prevAlbums = [],
    force = false,
  } = options;

  let registry = null;
  try {
    registry = await syncDriveRegistryData({
      apiUrl: apiUrl || DRIVE_FOLDERS_CONFIG.apiUrl,
      force,
    });
  } catch {
    registry = loadCachedDriveRegistry();
  }

  const activePrev = force ? [] : prevAlbums;
  const mapped = mapConfig2PhotoFolderToAlbums(registry?.photoFolders || [], {
    rootFolderId: folderId,
    prevAlbums: activePrev,
  });

  const targetFolderId = mapped.folderId || folderId || ACTIVITY_ROOT_FOLDER_ID;
  const baseResult = {
    folderId: targetFolderId,
    folderUrl: mapped.folderUrl || getDriveFolderUrl(targetFolderId),
    folderName: mapped.folderName || 'ภาพกิจกรรม',
    lastSync: registry?.lastSync || '',
    matchedCategoryName: mapped.matchedFolder?.categoryName || 'ภาพกิจกรรม',
  };

  if (mapped.hasSubfolderAlbums && mapped.albums.length > 0) {
    return {
      ...baseResult,
      albums: mapped.albums,
    };
  }

  // Scan Google Drive subfolders of the Config2 "ภาพกิจกรรม" folder
  const subAlbums = await fetchDriveFolderSubalbums(targetFolderId, activePrev);
  if (Array.isArray(subAlbums) && subAlbums.length > 0) {
    return {
      ...baseResult,
      albums: subAlbums,
    };
  }

  // Optional GAS getAlbums bridge/endpoint fallback
  const gasEndpoint = String(appsScriptUrl || '').trim();
  if (gasEndpoint || (typeof window !== 'undefined' && window.google?.script?.run?.getKmActivityAlbumsFromDrive)) {
    try {
      const rawGas = await fetchDriveActivityAlbums(gasEndpoint, targetFolderId, { manual: false });
      if (Array.isArray(rawGas) && rawGas.length > 0) {
        return {
          ...baseResult,
          albums: normalizeActivityAlbums(rawGas, activePrev, targetFolderId),
        };
      }
    } catch {
      // Fall back to Config2 direct photos/folder card
    }
  }

  if (mapped.albums.length > 0) {
    return {
      ...baseResult,
      albums: mapped.albums,
    };
  }

  if (mapped.matchedFolder) {
    return {
      ...baseResult,
      albums: normalizeActivityAlbums(
        [
          {
            id: targetFolderId,
            name: baseResult.folderName,
            url: baseResult.folderUrl,
            images: [],
            count: 0,
          },
        ],
        activePrev,
        targetFolderId
      ),
    };
  }

  return {
    ...baseResult,
    albums: [],
  };
}

const subfolderScanCache = new Map();
let activeEnrichSubfoldersPromise = null;

async function fetchFolderPhotoDetailFromServer(folderId) {
  const cleanId = extractDriveId(folderId);
  if (!cleanId || !DRIVE_VALID_ID_RE.test(cleanId)) return null;
  try {
    const res = await fetch(
      `/api/drive-folder-photos?folderId=${encodeURIComponent(cleanId)}&includeSubfolders=1&_t=${Date.now()}`,
      {
        method: 'GET',
        cache: 'no-store',
      }
    );
    const data = parseJsonTextSafe(await res.text());
    if (!res.ok || !data || data.ok === false) return null;
    return {
      folderId: cleanId,
      albums: Array.isArray(data.albums) ? data.albums : [],
      photos: Array.isArray(data.photos) ? data.photos : [],
      fetchedAt: Date.now(),
    };
  } catch {
    return null;
  }
}

function mergeScannedFolderDetail(folder, detail) {
  if (!detail) return { folder, changed: false };

  const existingSubCount = Array.isArray(folder.subfolders) ? folder.subfolders.length : 0;
  const existingPhotoCount = Array.isArray(folder.photos) ? folder.photos.length : 0;

  const scannedSubfolders = detail.albums
    .map((alb) => normalizeSubfolderEntry(alb, folder.folderUrl || getDriveFolderUrl(detail.folderId)))
    .filter(Boolean);

  const scannedPhotos = dedupePhotosList(
    detail.photos
      .map((p) => normalizeSinglePhotoItem(p, folder.folderUrl || getDriveFolderUrl(detail.folderId), p.subfolderName || ''))
      .filter(Boolean)
  );

  const nextSubfolders = scannedSubfolders.length > 0 ? scannedSubfolders : (folder.subfolders || []);
  const nextPhotos =
    scannedPhotos.length > 0
      ? dedupePhotosList([
          ...scannedPhotos,
          ...nextSubfolders.flatMap((sub) => sub.photos || []),
        ])
      : folder.photos || [];

  const nextCount = Math.max(Number(folder.photoCount || 0), nextPhotos.length);
  const changed =
    !folder._subfoldersScanned ||
    nextSubfolders.length !== existingSubCount ||
    nextPhotos.length !== existingPhotoCount ||
    nextSubfolders.some((sub, i) => (folder.subfolders?.[i]?.photoCount ?? -1) !== sub.photoCount);

  return {
    changed,
    folder: {
      ...folder,
      subfolders: nextSubfolders,
      photos: nextPhotos,
      photoCount: nextCount,
      _subfoldersScanned: true,
    },
  };
}

export async function enrichPhotoFoldersWithSubfolders(
  photoFolders,
  docCategories = [],
  options = {}
) {
  const list = Array.isArray(photoFolders) ? photoFolders : [];
  if (list.length === 0) return [];

  const force = Boolean(options?.force);
  const priorityFolderId = extractDriveId(options?.priorityFolderId || '');

  if (activeEnrichSubfoldersPromise && !force && !priorityFolderId) {
    return activeEnrichSubfoldersPromise;
  }

  const run = (async () => {
    const normalizedInput = normalizeSyncedPhotoFolders(list, docCategories);
    const now = Date.now();

    const needsScan = (folder) => {
      const fid = extractDriveId(folder.folderId || folder.folderUrl);
      if (!fid) return false;
      if (force) return true;
      const cached = subfolderScanCache.get(fid);
      if (cached && now - cached.fetchedAt < DRIVE_REGISTRY_TTL_MS) return false;
      return !folder._subfoldersScanned;
    };

    const targetIds = [];
    const seenIds = new Set();
    if (priorityFolderId) {
      seenIds.add(priorityFolderId);
      const priorityFolder = normalizedInput.find(
        (f) => extractDriveId(f.folderId || f.folderUrl) === priorityFolderId
      );
      if (!priorityFolder || needsScan(priorityFolder)) {
        targetIds.push(priorityFolderId);
      }
    }
    for (const folder of normalizedInput) {
      const fid = extractDriveId(folder.folderId || folder.folderUrl);
      if (!fid || seenIds.has(fid)) continue;
      if (needsScan(folder)) {
        seenIds.add(fid);
        targetIds.push(fid);
      }
    }

    // Scan priority folder first so active menu renders subfolder albums quickly
    if (priorityFolderId && targetIds[0] === priorityFolderId) {
      const detail = await fetchFolderPhotoDetailFromServer(priorityFolderId);
      if (detail) {
        subfolderScanCache.set(priorityFolderId, detail);
      }
    }

    const remainingIds = targetIds.filter((id) => !(priorityFolderId && id === priorityFolderId));
    const concurrency = 4;
    let cursor = 0;
    const workers = Array.from({ length: Math.min(concurrency, remainingIds.length) }, async () => {
      while (cursor < remainingIds.length) {
        const idx = cursor++;
        const fid = remainingIds[idx];
        const detail = await fetchFolderPhotoDetailFromServer(fid);
        if (detail) {
          subfolderScanCache.set(fid, detail);
        }
      }
    });
    await Promise.all(workers);

    let anyChanged = false;
    const enrichedFolders = normalizedInput.map((folder) => {
      const fid = extractDriveId(folder.folderId || folder.folderUrl);
      const detail = fid ? subfolderScanCache.get(fid) : null;
      if (!detail) return folder;
      const merged = mergeScannedFolderDetail(folder, detail);
      if (merged.changed) anyChanged = true;
      return merged.folder;
    });

    if (anyChanged) {
      const latest = loadCachedDriveRegistry();
      const activeDocs =
        Array.isArray(docCategories) && docCategories.length > 0
          ? docCategories
          : latest?.docCategories || [];
      saveCachedDriveRegistry({
        docCategories: activeDocs,
        photoFolders: enrichedFolders,
        lastSync: latest?.lastSync || '',
        syncedAt: latest?.syncedAt || Date.now(),
      });
    }

    return enrichedFolders;
  })();

  if (!force && !priorityFolderId) {
    activeEnrichSubfoldersPromise = run;
  }
  try {
    return await run;
  } finally {
    if (activeEnrichSubfoldersPromise === run) {
      activeEnrichSubfoldersPromise = null;
    }
  }
}


