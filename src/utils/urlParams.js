import { validateAppsScriptUrl } from './kmLogic.js';

export const HASH_TO_SECTION = {
  '#home': 'home',
  '#dashboard': 'dashboard',
  '#dashboard2': 'dashboard',
  '#profile-personal': 'profile-personal',
  '#profile-career': 'profile-career',
  '#profile-subjects': 'profile-subjects',
  '#profile-schedule': 'home-schedule',
  '#home-schedule': 'home-schedule',
  '#profile-workload': 'home-workload',
  '#home-workload': 'home-workload',
  '#drive-docs-images': 'drive-docs-images',
};

export const ADMIN_ONLY_SECTIONS = new Set(['workspace-sync', 'google-sites']);

const VALID_SECTIONS = new Set([
  'home',
  'dashboard',
  'profile-personal',
  'profile-career',
  'profile-subjects',
  'home-schedule',
  'home-workload',
  'drive-docs-images',
  'workspace-sync',
  'google-sites',
  'topic-view',
]);

const SECTION_ALIASES = {
  dashboard2: 'dashboard',
  'profile-schedule': 'home-schedule',
  schedule: 'home-schedule',
  'profile-workload': 'home-workload',
  workload: 'home-workload',
  personal: 'profile-personal',
  career: 'profile-career',
  subjects: 'profile-subjects',
  drive: 'drive-docs-images',
  docs: 'drive-docs-images',
  images: 'drive-docs-images',
  sync: 'workspace-sync',
  sites: 'google-sites',
};

export function parseBooleanParam(raw) {
  const normalized = String(raw ?? '').trim().toLowerCase();
  return normalized === '1' || normalized === 'true' || normalized === 'yes' || normalized === 'on';
}

export function normalizeSectionParam(rawPage, embedMode = false) {
  const key = String(rawPage ?? '').trim().toLowerCase().replace(/^#/, '');
  if (!key) return '';
  const mapped = SECTION_ALIASES[key] || key;
  if (!VALID_SECTIONS.has(mapped) || mapped === 'topic-view') return '';
  if (embedMode && ADMIN_ONLY_SECTIONS.has(mapped)) return 'home';
  return mapped;
}

export function normalizeDriveTabParam(rawTab) {
  const key = String(rawTab ?? '').trim().toLowerCase();
  if (key === 'part2' || key === 'photos' || key === 'images' || key === 'config2') {
    return 'part2';
  }
  if (key === 'part1' || key === 'docs' || key === 'documents' || key === 'config1') {
    return 'part1';
  }
  return '';
}

export function resolveFolderParam(rawFolder, folders = []) {
  const clean = String(rawFolder ?? '').trim();
  if (!clean) return { folderIndex: null, folderId: '' };

  if (/^\d+$/.test(clean)) {
    const idx = Number(clean);
    if (idx >= 0 && idx < folders.length) {
      return {
        folderIndex: idx,
        folderId: folders[idx]?.docFolderId || folders[idx]?.imgFolderId || '',
      };
    }
    return { folderIndex: null, folderId: '' };
  }

  if (/^[a-zA-Z0-9_-]{10,120}$/.test(clean)) {
    const matchedIdx = folders.findIndex(
      (f) => f.docFolderId === clean || f.imgFolderId === clean
    );
    return {
      folderIndex: matchedIdx >= 0 ? matchedIdx : null,
      folderId: clean,
    };
  }

  return { folderIndex: null, folderId: '' };
}

export function parseAppParams(options = {}) {
  const {
    search = '',
    hash = '',
    topics = [],
    folders = [],
    gasParams = null,
  } = options;

  const query = new URLSearchParams(String(search || ''));
  const readParam = (...names) => {
    for (const name of names) {
      const fromQuery = query.get(name);
      if (fromQuery !== null && String(fromQuery).trim() !== '') {
        return String(fromQuery).trim();
      }
      if (gasParams && typeof gasParams === 'object') {
        const fromGas = gasParams[name];
        if (fromGas !== undefined && fromGas !== null && String(fromGas).trim() !== '') {
          return String(fromGas).trim();
        }
      }
    }
    return '';
  };

  const embedMode = parseBooleanParam(readParam('embed', 'embedMode'));
  const rawTopic = readParam('topic', 't');
  const rawPage = readParam('page', 'p', 'section', 'view');
  const rawTab = readParam('tab');
  const rawFolder = readParam('folder', 'folderId');
  const rawQuery = readParam('q', 'search').slice(0, 120);
  const rawApiUrl = readParam('api', 'scriptUrl');

  let apiUrl = '';
  let apiError = '';
  if (rawApiUrl) {
    const check = validateAppsScriptUrl(rawApiUrl);
    if (check.valid && check.url) {
      apiUrl = check.url;
    } else {
      apiError = check.error || 'URL ของ Apps Script ไม่ถูกต้อง';
    }
  }

  let activeTopicId = '';
  let lessonSubMenu = '';
  const rawSubMenu = readParam('submenu', 'sub');
  if (rawSubMenu === 'syllabus' || rawSubMenu === 'plans' || rawSubMenu === 'assessment') {
    lessonSubMenu = rawSubMenu;
  }

  const resolveTopicAlias = (rawId) => {
    if (rawId === 'syllabus-s22107-s23105') {
      const lp = topics.find((t) => t.id === 'd1-lesson-plan');
      if (lp) {
        if (!lessonSubMenu) lessonSubMenu = 'syllabus';
        return lp.id;
      }
    }
    const found = topics.find((t) => t.id === rawId);
    return found ? found.id : '';
  };

  if (rawTopic) {
    activeTopicId = resolveTopicAlias(rawTopic);
  } else if (hash && /^#topic[=:](.+)$/i.test(hash)) {
    const hashTopicMatch = hash.match(/^#topic[=:](.+)$/i);
    const decodedTopicId = hashTopicMatch ? decodeURIComponent(hashTopicMatch[1]).trim() : '';
    activeTopicId = resolveTopicAlias(decodedTopicId);
  }

  let activeSection = '';
  if (activeTopicId) {
    activeSection = 'topic-view';
  } else if (rawPage) {
    activeSection = normalizeSectionParam(rawPage, embedMode) || 'home';
  } else if (hash && hash in HASH_TO_SECTION) {
    const hashed = HASH_TO_SECTION[hash];
    activeSection = embedMode && ADMIN_ONLY_SECTIONS.has(hashed) ? 'home' : hashed;
  } else {
    activeSection = 'home';
  }

  const driveTab = normalizeDriveTabParam(rawTab) || 'part1';
  const { folderIndex, folderId } = resolveFolderParam(rawFolder, folders);

  return {
    activeSection,
    activeTopicId,
    lessonSubMenu,
    embedMode,
    driveTab,
    folderIndex,
    folderId,
    searchQuery: rawQuery,
    apiUrl,
    apiError,
  };
}

export function buildAppUrl(options = {}) {
  const {
    baseUrl = '',
    page = '',
    topic = '',
    tab = '',
    folder = '',
    q = '',
    embed = false,
    api = '',
  } = options;

  const params = new URLSearchParams();
  const cleanTopic = String(topic || '').trim();
  const cleanPage = normalizeSectionParam(page, Boolean(embed));

  if (cleanTopic) {
    params.set('topic', cleanTopic);
  } else if (cleanPage && cleanPage !== 'home') {
    params.set('page', cleanPage);
  }

  const cleanTab = normalizeDriveTabParam(tab);
  if (cleanTab && (cleanPage === 'drive-docs-images' || (!cleanTopic && cleanTab === 'part2'))) {
    params.set('tab', cleanTab);
  }

  const cleanFolder = String(folder ?? '').trim();
  if (cleanFolder) {
    params.set('folder', cleanFolder);
  }

  const cleanQ = String(q || '').trim().slice(0, 120);
  if (cleanQ) {
    params.set('q', cleanQ);
  }

  if (embed) {
    params.set('embed', '1');
  }

  const cleanApi = String(api || '').trim();
  if (cleanApi) {
    const check = validateAppsScriptUrl(cleanApi);
    if (check.valid && check.url) {
      params.set('api', check.url);
    }
  }

  const qs = params.toString();
  const cleanBase = String(baseUrl || '').split('#')[0].split('?')[0];
  if (!cleanBase) {
    return qs ? `?${qs}` : '';
  }
  return qs ? `${cleanBase}?${qs}` : cleanBase;
}
