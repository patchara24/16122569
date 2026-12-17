import { INITIAL_CATEGORIES, INITIAL_KM_STATE } from './data/seedData.js';
import { DRIVE_FOLDERS_CONFIG } from './utils/driveAlbums.js';
import { createKmGoogleDoc, deleteDriveFile } from './utils/googleWorkspace.js';
import { upgradePersistedKmState } from './utils/kmLogic.js';
import { safeStorageGet, safeStorageSet } from './utils/safeStorage.js';
import { ADMIN_ONLY_SECTIONS, HASH_TO_SECTION, buildAppUrl, parseAppParams } from './utils/urlParams.js';
import {
  escapeHtml,
  HOME_BANNER_URL,
  renderConfirmModalHtml,
  renderLightboxModalHtml,
  safeUrl,
  schoolLogoFallbackSvg,
} from './html/dom.js';
import { iconSvg } from './html/icons.js';
import {
  bindSidebarEvents,
  renderFooterHtml,
  renderHeaderHtml,
  renderSidebarHtml,
} from './html/sidebarHtml.js';
import { getDashboardHighlightedTopicIds, mountDashboardView } from './html/dashboardHtml.js';
import {
  mountHomeMainView,
  mountScheduleView,
  mountWorkloadView,
} from './html/homeHtml.js';
import { mountProfileView } from './html/profileHtml.js';
import { mountTopicDetailView, mountTopicEditView } from './html/topicHtml.js';
import { setActiveLessonSubMenu } from './html/realContentViews.js';
import { mountGoogleWorkspaceSyncView } from './html/databaseSyncHtml.js';
import { mountDriveDocsImagesView } from './html/driveDocsImagesHtml.js';
import { mountGoogleSitesExportView } from './html/googleSitesHtml.js';

const STORAGE_KEY = 'nssc-km-k3-patchara-v1';

function migrateLegacyStructure(categories, topics) {
  const realCatIds = new Set(['cat-curriculum', 'cat-learners', 'cat-professional']);
  const hasAllRealCats = [...realCatIds].every((id) => categories.some((c) => c.id === id));
  const hasCurrentStructure = topics.some(
    (t) => t.id === 'd4-care' || t.id === 'syllabus-s22107-s23105'
  );
  const hasFakePlaceholderLinks = topics.some((t) =>
    t.evidenceRows?.some((ev) => ev.linkUrl === 'https://docs.google.com' || ev.linkUrl === 'https://sheets.google.com')
  );

  if (hasAllRealCats && hasCurrentStructure && !hasFakePlaceholderLinks) {
    return { categories, topics, upgradedFromOldSeed: false };
  }

  const legacyKnownIds = new Set([
    'domain1',
    'domain2',
    'domain3',
    'domain4',
    'workload-12',
    ...realCatIds,
  ]);
  const customCats = categories.filter((c) => !legacyKnownIds.has(c.id));
  const nextCategories = [
    ...INITIAL_CATEGORIES,
    ...customCats.map((c, idx) => ({ ...c, sortOrder: INITIAL_CATEGORIES.length + idx + 1 })),
  ];

  const oldCoreIds = new Set([
    'syllabus-s22107-s23105',
    'd1-lesson-plan',
    'd1-supervision',
    'd1-research',
    'd1-media',
    'd1-learning',
    'd1-outcomes',
    'd1-character',
    'd2-student-works',
    'd2-character',
    'd2-competency',
    'd2-care',
    'd2-curriculum',
    'd2-tsar',
    'd3-pa',
    'd3-plc',
    'd3-tsar',
    'd3-supervision',
    'd3-prof-innovation',
    'd4-curriculum',
    'd4-care',
  ]);

  const customTopics = topics
    .filter((t) => !oldCoreIds.has(t.id))
    .map((t) => {
      const matched = nextCategories.find((c) => c.id === t.domainId) ?? INITIAL_CATEGORIES[0];
      return {
        ...t,
        domainId: matched.id,
        domainTitle: matched.title,
        indicatorCountLabel: matched.indicatorsLabel,
      };
    });

  return {
    categories: nextCategories,
    topics: [...INITIAL_KM_STATE.topics, ...customTopics],
    upgradedFromOldSeed: true,
  };
}

function loadInitialState() {
  try {
    const saved = safeStorageGet(STORAGE_KEY);
    if (!saved) return INITIAL_KM_STATE;
    const parsed = JSON.parse(saved);
    const rawCategories =
      Array.isArray(parsed.categories) && parsed.categories.length > 0
        ? parsed.categories
        : INITIAL_CATEGORIES;
    const rawTopics =
      Array.isArray(parsed.topics) && parsed.topics.length > 0
        ? parsed.topics
        : INITIAL_KM_STATE.topics;
    const migrated = migrateLegacyStructure(rawCategories, rawTopics);

    const isLegacyScienceSeed =
      parsed.profile?.subjectGroup === 'กลุ่มสาระการเรียนรู้วิทยาศาสตร์และเทคโนโลยี' ||
      (Array.isArray(parsed.schedule) &&
        parsed.schedule.some(
          (s) => s.subjectCode === 'ว31103' || s.subjectCode === 'ว32281'
        ));

    const rawAvatarUrl = parsed.profile?.avatarUrl?.trim() || '';
    const resolvedAvatarUrl =
      !rawAvatarUrl ||
      rawAvatarUrl.startsWith('/src/assets/images/')
        ? INITIAL_KM_STATE.profile.avatarUrl
        : rawAvatarUrl;

    const rawBannerUrl = parsed.headerBannerUrl?.trim() || '';
    const resolvedBannerUrl =
      !rawBannerUrl || rawBannerUrl.startsWith('/src/assets/images/')
        ? INITIAL_KM_STATE.headerBannerUrl
        : rawBannerUrl;

    const cleanTopics = migrated.topics.map((t) => {
      const seedMatch = INITIAL_KM_STATE.topics.find((s) => s.id === t.id);
      if (t.id === 'd1-research' && t.reflection.includes('Google Sheets') && seedMatch) {
        return { ...t, reflection: seedMatch.reflection };
      }
      if (t.id === 'd3-pa' && (t.indicatorCode.includes('คศ.3') || t.menuTitle.includes('คศ.3') || t.description.includes('คศ.3')) && seedMatch) {
        return {
          ...t,
          indicatorCode: seedMatch.indicatorCode,
          menuTitle: seedMatch.menuTitle,
          description: seedMatch.description,
        };
      }
      return t;
    });

    const mergedProfile = {
      ...INITIAL_KM_STATE.profile,
      ...(parsed.profile ?? {}),
      avatarUrl: resolvedAvatarUrl,
      academicStanding: parsed.profile?.academicStanding?.includes('คศ.3')
        ? ''
        : (parsed.profile?.academicStanding ?? INITIAL_KM_STATE.profile.academicStanding),
      phone: parsed.profile?.phone === '056-221-155'
        ? ''
        : (parsed.profile?.phone ?? INITIAL_KM_STATE.profile.phone),
      education:
        Array.isArray(parsed.profile?.education) &&
        !parsed.profile.education.some((e) => e.includes('นเรศวร'))
          ? parsed.profile.education
          : INITIAL_KM_STATE.profile.education,
      careerHistory:
        Array.isArray(parsed.profile?.careerHistory) &&
        !parsed.profile.careerHistory.some((c) => /คศ\.[123]/.test(c.position))
          ? parsed.profile.careerHistory
          : INITIAL_KM_STATE.profile.careerHistory,
    };

    if (isLegacyScienceSeed || migrated.upgradedFromOldSeed) {
      return {
        ...INITIAL_KM_STATE,
        headerBannerUrl: resolvedBannerUrl,
        scheduleReferenceUrl:
          parsed.scheduleReferenceUrl && !parsed.scheduleReferenceUrl.startsWith('/src/assets/')
            ? parsed.scheduleReferenceUrl
            : INITIAL_KM_STATE.scheduleReferenceUrl,
        categories: migrated.categories,
        profile: {
          ...INITIAL_KM_STATE.profile,
          fullName: parsed.profile?.fullName || INITIAL_KM_STATE.profile.fullName,
          email: parsed.profile?.email || INITIAL_KM_STATE.profile.email,
          phone: mergedProfile.phone,
          avatarUrl: resolvedAvatarUrl,
        },
        topics: cleanTopics,
        sync: {
          driveFolderId:
            parsed.sync?.driveFolderId?.trim() || INITIAL_KM_STATE.sync.driveFolderId,
          appsScriptUrl:
            parsed.sync?.appsScriptUrl?.trim() || INITIAL_KM_STATE.sync.appsScriptUrl,
          lastSyncedAt: parsed.sync?.lastSyncedAt || INITIAL_KM_STATE.sync.lastSyncedAt,
        },
      };
    }

    const baseState = {
      ...INITIAL_KM_STATE,
      ...parsed,
      headerBannerUrl: resolvedBannerUrl,
      categories: migrated.categories,
      profile: mergedProfile,
      sync: {
        driveFolderId:
          parsed.sync?.driveFolderId?.trim() || INITIAL_KM_STATE.sync.driveFolderId,
        appsScriptUrl:
          parsed.sync?.appsScriptUrl?.trim() || INITIAL_KM_STATE.sync.appsScriptUrl,
        lastSyncedAt: parsed.sync?.lastSyncedAt || INITIAL_KM_STATE.sync.lastSyncedAt,
      },
      topics: cleanTopics,
      schedule: Array.isArray(parsed.schedule)
        ? parsed.schedule
        : INITIAL_KM_STATE.schedule,
      workload: Array.isArray(parsed.workload)
        ? parsed.workload
        : INITIAL_KM_STATE.workload,
    };

    return upgradePersistedKmState(baseState, INITIAL_KM_STATE);
  } catch {
    return INITIAL_KM_STATE;
  }
}

const PROFILE_MENU_ITEMS = [
  { section: 'profile-personal', href: '#profile-personal', label: 'ประวัติส่วนตัว', icon: 'user' },
  { section: 'profile-career', href: '#profile-career', label: 'ประวัติการทำงาน', icon: 'briefcase' },
  { section: 'profile-subjects', href: '#profile-subjects', label: 'รายวิชาที่สอน', icon: 'book-open' },
  { section: 'home-schedule', href: '#profile-schedule', label: 'ตารางสอน', icon: 'calendar' },
  { section: 'home-workload', href: '#profile-workload', label: 'ภาระงาน', icon: 'clipboard-list' },
];

let appState = loadInitialState();
const initialParams = parseAppParams({
  search: typeof window !== 'undefined' ? window.location.search : '',
  hash: typeof window !== 'undefined' ? window.location.hash : '',
  topics: appState.topics,
  folders: DRIVE_FOLDERS_CONFIG.folders,
});

let activeUrlParams = { ...initialParams };
const embedMode = initialParams.embedMode;
let activeSection = initialParams.activeSection;
let activeTopicId =
  initialParams.activeTopicId || appState.topics[0]?.id || INITIAL_KM_STATE.topics[0].id;
if (initialParams.lessonSubMenu) {
  setActiveLessonSubMenu(initialParams.lessonSubMenu);
}
let editingTopic = false;
let mobileMenuOpen = false;
const apiUrlOverride = initialParams.apiUrl;
if (apiUrlOverride) {
  appState.sync.appsScriptUrl = apiUrlOverride;
}
if (initialParams.folderId && activeSection === 'drive-docs-images') {
  appState.sync.driveFolderId = initialParams.folderId;
}

function clearTransientUrlParams() {
  activeUrlParams = {
    ...activeUrlParams,
    driveTab: 'part1',
    folderIndex: null,
    folderId: '',
    searchQuery: '',
  };
}

const collapsedGroups = {};
let activeConfirm = null;
let activeLightbox = null;
let toastTimeout;

function persistState() {
  safeStorageSet(STORAGE_KEY, JSON.stringify(appState));
}

function getActiveTopic() {
  return appState.topics.find((t) => t.id === activeTopicId) ?? appState.topics[0];
}

function renderToast(message) {
  const toastRoot = document.getElementById('toast-root');
  if (!toastRoot) return;
  if (toastTimeout) {
    window.clearTimeout(toastTimeout);
    toastTimeout = undefined;
  }
  if (!message) {
    toastRoot.textContent = '';
    toastRoot.classList.add('hidden');
    return;
  }
  toastRoot.textContent = message;
  toastRoot.classList.remove('hidden');
  toastTimeout = window.setTimeout(() => {
    toastRoot.classList.add('hidden');
    toastRoot.textContent = '';
  }, 3500);
}

function renderModal() {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;

  if (activeConfirm) {
    modalRoot.innerHTML = renderConfirmModalHtml(activeConfirm);
    const confirmOpts = activeConfirm;
    modalRoot.querySelectorAll('[data-confirm-cancel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeConfirm = null;
        renderModal();
      });
    });
    modalRoot.querySelector('#confirm-dialog-overlay')?.addEventListener('click', (e) => {
      if (e.target?.id === 'confirm-dialog-overlay') {
        activeConfirm = null;
        renderModal();
      }
    });
    modalRoot.querySelector('[data-confirm-ok]')?.addEventListener('click', () => {
      activeConfirm = null;
      renderModal();
      void confirmOpts.onConfirm();
    });
    return;
  }

  if (activeLightbox) {
    modalRoot.innerHTML = renderLightboxModalHtml(activeLightbox);
    modalRoot.querySelector('[data-lightbox-close]')?.addEventListener('click', () => {
      activeLightbox = null;
      renderModal();
    });
    modalRoot.querySelector('#lightbox-overlay')?.addEventListener('click', (e) => {
      if (e.target?.id === 'lightbox-overlay') {
        activeLightbox = null;
        renderModal();
      }
    });
    return;
  }

  modalRoot.innerHTML = '';
}

function renderChrome() {
  const headerEl = document.getElementById('top-header');
  const desktopAsideEl = document.getElementById('desktop-sidebar');
  const mobileDrawerEl = document.getElementById('mobile-drawer');
  const mobileHostEl = document.getElementById('mobile-sidebar-host');
  const footerEl = document.getElementById('app-footer');
  const mainViewportEl = document.getElementById('main-viewport');

  if (embedMode) {
    const appShellEl = document.getElementById('app-shell');
    if (appShellEl) {
      appShellEl.classList.remove('min-h-screen');
      appShellEl.classList.add('min-h-0');
    }
    headerEl?.classList.add('hidden');
    desktopAsideEl?.classList.add('hidden');
    desktopAsideEl?.classList.remove('lg:block');
    mobileDrawerEl?.classList.add('hidden');
    footerEl?.classList.add('hidden');
    if (mainViewportEl) {
      mainViewportEl.className = 'min-w-0 flex-1 bg-white p-2 sm:p-4';
    }
    return;
  }

  if (headerEl) {
    headerEl.innerHTML = renderHeaderHtml(
      appState,
      activeSection,
      activeTopicId,
      mobileMenuOpen
    );
  }

  const highlightedTopics =
    activeSection === 'dashboard' || activeSection === 'dashboard2'
      ? getDashboardHighlightedTopicIds()
      : null;

  const sidebarHtml = renderSidebarHtml(
    appState,
    activeSection,
    activeTopicId,
    collapsedGroups,
    highlightedTopics
  );

  const toggleGroup = (groupId) => {
    collapsedGroups[groupId] = !collapsedGroups[groupId];
    renderChrome();
  };

  const desktopSidebarEl = document.getElementById('desktop-sidebar-scroll');
  if (desktopSidebarEl) {
    desktopSidebarEl.innerHTML = sidebarHtml;
    bindSidebarEvents(desktopSidebarEl, actions, collapsedGroups, toggleGroup);
  }

  if (mobileDrawerEl && mobileHostEl) {
    if (mobileMenuOpen) {
      mobileDrawerEl.classList.remove('hidden');
      mobileDrawerEl.classList.add('flex');
      mobileDrawerEl.setAttribute('aria-hidden', 'false');
      mobileHostEl.innerHTML = sidebarHtml;
      bindSidebarEvents(mobileHostEl, actions, collapsedGroups, toggleGroup);
    } else {
      mobileDrawerEl.classList.add('hidden');
      mobileDrawerEl.classList.remove('flex');
      mobileDrawerEl.setAttribute('aria-hidden', 'true');
      mobileHostEl.innerHTML = '';
    }
  }

  if (footerEl) {
    footerEl.innerHTML = renderFooterHtml(appState);
  }
}

function renderProfileSubNavHtml() {
  if (embedMode || !PROFILE_MENU_ITEMS.some((item) => item.section === activeSection)) {
    return '';
  }
  const bannerSrc = safeUrl(appState.profile.bannerUrl || HOME_BANNER_URL, HOME_BANNER_URL);
  const linksHtml = PROFILE_MENU_ITEMS.map((item) => {
    const active = activeSection === item.section;
    return `<li><a
      href="${escapeHtml(item.href)}"
      data-nav="${escapeHtml(item.section)}"
      ${active ? 'aria-current="page"' : ''}
      class="${active ? 'km-btn-hero-gold' : 'km-btn-hero-ghost'} no-underline"
    >${iconSvg(item.icon, active ? 'h-3.5 w-3.5' : 'h-3.5 w-3.5 text-[#FDE68A]')}<span>${escapeHtml(item.label)}</span></a></li>`;
  }).join('');

  return `<section class="km-hero mb-6" aria-label="แถบเมนูหมวดหมู่ PROFILE">
    <div class="km-hero-head !py-3">
      ${
        bannerSrc
          ? `<img src="${escapeHtml(bannerSrc)}" alt="" aria-hidden="true" referrerpolicy="no-referrer" class="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover object-center opacity-35 blur-[2px]" />`
          : ''
      }
      <div aria-hidden="true" class="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#431853]/92 via-[#672482]/85 to-[#814297]/82"></div>
      <div class="relative z-10 flex items-center">
        <nav aria-label="แถบเมนู PROFILE" class="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span class="inline-flex items-center gap-1.5 pr-1 text-xs font-bold text-[#FDE68A]">
            ${iconSvg('list', 'h-3.5 w-3.5 shrink-0')}
            <span>PROFILE</span>
          </span>
          <ul class="m-0 flex list-none flex-wrap items-center gap-1.5 sm:gap-2 p-0">
            ${linksHtml}
          </ul>
        </nav>
      </div>
    </div>
  </section>`;
}

function renderMainViewport() {
  const mainEl = document.getElementById('main-viewport');
  if (!mainEl) return;

  mainEl.innerHTML = `${renderProfileSubNavHtml()}<div id="page-content-host"></div>`;

  const host = mainEl.querySelector('#page-content-host');
  if (!host) return;

  const activeTopic = getActiveTopic();

  if (activeSection === 'home') {
    mountHomeMainView(host, actions);
  } else if (activeSection === 'dashboard' || activeSection === 'dashboard2') {
    mountDashboardView(host, actions);
  } else if (activeSection === 'home-schedule') {
    mountScheduleView(host, actions);
  } else if (activeSection === 'home-workload') {
    mountWorkloadView(host, actions);
  } else if (activeSection === 'profile-personal') {
    mountProfileView(host, 'personal', actions);
  } else if (activeSection === 'profile-career') {
    mountProfileView(host, 'career', actions);
  } else if (activeSection === 'profile-subjects') {
    mountProfileView(host, 'subjects', actions);
  } else if (activeSection === 'topic-view' && activeTopic) {
    if (editingTopic && !embedMode) {
      mountTopicEditView(host, activeTopic, actions);
    } else {
      mountTopicDetailView(host, activeTopic, actions);
    }
  } else if (activeSection === 'workspace-sync' && !embedMode) {
    mountGoogleWorkspaceSyncView(host, actions);
  } else if (activeSection === 'drive-docs-images') {
    mountDriveDocsImagesView(host, actions);
  } else if (activeSection === 'google-sites' && !embedMode) {
    mountGoogleSitesExportView(host, actions);
  } else {
    mountHomeMainView(host, actions);
  }
}

function renderAll() {
  renderChrome();
  renderMainViewport();
}

const actions = {
  getState: () => appState,
  isEmbedMode: () => embedMode,
  getUrlParams: () => activeUrlParams,

  onDashboardFilterChange: (highlightedSet) => {
    if (highlightedSet && collapsedGroups['teacher-work-categories']) {
      collapsedGroups['teacher-work-categories'] = false;
    }
    renderChrome();
  },

  navigateToSection: (section) => {
    const safeSection = embedMode && ADMIN_ONLY_SECTIONS.has(section) ? 'home' : section;
    clearTransientUrlParams();
    activeUrlParams = { ...activeUrlParams, activeSection: safeSection, activeTopicId: '' };
    activeSection = safeSection;
    editingTopic = false;
    mobileMenuOpen = false;
    if (typeof window !== 'undefined') {
      try {
        const nextUrl = buildAppUrl({
          baseUrl: window.location.pathname,
          page: safeSection,
          embed: embedMode,
          api: apiUrlOverride,
        });
        window.history.replaceState(null, '', nextUrl || window.location.pathname);
      } catch {
        // Ignore SecurityError in sandboxed Google Sites iframes
      }
    }
    renderAll();
    window.scrollTo({ top: 0, behavior: 'auto' });
  },

  openTopic: (topicId, editMode = false) => {
    let resolvedId = topicId;
    if (resolvedId === 'syllabus-s22107-s23105') {
      resolvedId = 'd1-lesson-plan';
      setActiveLessonSubMenu('syllabus');
    }
    clearTransientUrlParams();
    activeUrlParams = { ...activeUrlParams, activeSection: 'topic-view', activeTopicId: resolvedId };
    activeTopicId = resolvedId;
    activeSection = 'topic-view';
    editingTopic = embedMode ? false : Boolean(editMode);
    mobileMenuOpen = false;
    if (typeof window !== 'undefined') {
      try {
        const nextUrl = buildAppUrl({
          baseUrl: window.location.pathname,
          topic: resolvedId,
          embed: embedMode,
          api: apiUrlOverride,
        });
        window.history.replaceState(null, '', nextUrl || window.location.pathname);
      } catch {
        // Ignore SecurityError in sandboxed Google Sites iframes
      }
    }
    renderAll();
    window.scrollTo({ top: 0, behavior: 'auto' });
  },

  setEditingTopic: (editing) => {
    if (embedMode) return;
    editingTopic = Boolean(editing);
    renderMainViewport();
    window.scrollTo({ top: 0, behavior: 'auto' });
  },

  showToast: (msg) => {
    renderToast(msg);
  },

  openConfirm: (options) => {
    activeConfirm = options;
    renderModal();
  },

  openLightbox: (att) => {
    activeLightbox = att;
    renderModal();
  },

  saveTopic: (updated, previousId) => {
    const targetId = previousId ?? updated.id;
    appState = {
      ...appState,
      topics: appState.topics.map((t) => (t.id === targetId ? updated : t)),
    };
    if (activeTopicId === targetId) {
      activeTopicId = updated.id;
      if (updated.id !== targetId && activeSection === 'topic-view') {
        activeUrlParams = { ...activeUrlParams, activeTopicId: updated.id };
        if (typeof window !== 'undefined') {
          try {
            const nextUrl = buildAppUrl({
              baseUrl: window.location.pathname,
              topic: updated.id,
              embed: embedMode,
              api: apiUrlOverride,
            });
            window.history.replaceState(null, '', nextUrl || window.location.pathname);
          } catch {
            // Ignore SecurityError in sandboxed Google Sites iframes
          }
        }
      }
    }
    editingTopic = false;
    persistState();
    renderAll();
    renderToast(`บันทึกข้อมูล "${updated.menuTitle}" (ID: ${updated.id}) เรียบร้อยแล้ว`);
  },

  updateSchedule: (slots) => {
    appState = { ...appState, schedule: slots };
    persistState();
    renderMainViewport();
    renderToast('อัปเดตตารางสอนเรียบร้อยแล้ว');
  },

  updateScheduleImage: (url) => {
    appState = { ...appState, scheduleReferenceUrl: url };
    persistState();
    renderMainViewport();
  },

  updateWorkload: (items) => {
    appState = { ...appState, workload: items };
    persistState();
    renderMainViewport();
    renderToast('อัปเดตภาระงานเรียบร้อยแล้ว');
  },

  updateProfile: (profile) => {
    appState = { ...appState, profile };
    persistState();
    renderChrome();
    renderMainViewport();
    renderToast('บันทึกข้อมูลส่วนตัวเรียบร้อยแล้ว');
  },

  deleteAttachment: async (topicId, att) => {
    const appsScriptUrl = appState.sync.appsScriptUrl.trim();
    if (att.driveFileId && appsScriptUrl) {
      try {
        await deleteDriveFile(appsScriptUrl, att.driveFileId);
      } catch (err) {
        renderToast(
          err instanceof Error ? err.message : 'ไม่สามารถลบไฟล์บน Google Drive ได้'
        );
      }
    }
    appState = {
      ...appState,
      topics: appState.topics.map((t) =>
        t.id === topicId
          ? {
              ...t,
              attachments: t.attachments.filter((a) => a.id !== att.id),
              updatedAt: new Date().toISOString().slice(0, 10),
            }
          : t
      ),
    };
    persistState();
    renderAll();
    renderToast(`ลบไฟล์ "${att.name}" แล้ว`);
  },

  createGoogleDoc: async (topic) => {
    const appsScriptUrl = appState.sync.appsScriptUrl.trim();
    try {
      const created = await createKmGoogleDoc(
        appsScriptUrl,
        topic,
        appState.profile.fullName,
        appState.sync.driveFolderId
      );
      appState = {
        ...appState,
        topics: appState.topics.map((t) =>
          t.id === topic.id
            ? {
                ...t,
                workspaceLinks: {
                  ...t.workspaceLinks,
                  docsUrl: created.documentUrl,
                },
              }
            : t
        ),
      };
      persistState();
      renderMainViewport();
      renderToast('สร้างเอกสารรายงานใน Google Docs ผ่าน Apps Script เรียบร้อยแล้ว');
    } catch (err) {
      renderToast(err instanceof Error ? err.message : 'สร้าง Google Docs ไม่สำเร็จ');
    }
  },

  updateSyncMeta: (driveFolderId, appsScriptUrlNext, lastSyncedAt) => {
    appState = {
      ...appState,
      sync: {
        ...appState.sync,
        driveFolderId,
        appsScriptUrl: appsScriptUrlNext,
        lastSyncedAt: lastSyncedAt ?? appState.sync.lastSyncedAt,
      },
    };
    persistState();
    renderAll();
  },
};

function bindGlobalDelegation() {
  const headerEl = document.getElementById('top-header');
  headerEl?.addEventListener('click', (e) => {
    const target = e.target;
    if (target.closest('#mobile-menu-toggle')) {
      mobileMenuOpen = !mobileMenuOpen;
      renderChrome();
      return;
    }
    const catBtn = target.closest('[data-header-cat]');
    if (catBtn) {
      const firstTopicId = catBtn.dataset.firstTopic;
      if (firstTopicId) {
        actions.openTopic(firstTopicId, false);
      } else {
        actions.navigateToSection('home');
      }
      return;
    }
    const navBtn = target.closest('[data-nav]');
    if (navBtn) {
      e.preventDefault();
      const sec = navBtn.dataset.nav;
      if (sec) actions.navigateToSection(sec);
    }
  });

  const mainEl = document.getElementById('main-viewport');
  mainEl?.addEventListener('click', (e) => {
    const target = e.target;
    const topicBtn = target.closest('[data-open-topic]');
    if (topicBtn) {
      e.preventDefault();
      const sub = topicBtn.dataset.openSubmenu;
      if (sub === 'syllabus' || sub === 'plans' || sub === 'assessment') {
        setActiveLessonSubMenu(sub);
      }
      const tid = topicBtn.dataset.openTopic;
      if (tid) actions.openTopic(tid, false);
      return;
    }
    const navBtn = target.closest('[data-nav]');
    if (navBtn) {
      e.preventDefault();
      const sec = navBtn.dataset.nav;
      if (sec) actions.navigateToSection(sec);
    }
  });

  document.getElementById('mobile-drawer-backdrop')?.addEventListener('click', () => {
    mobileMenuOpen = false;
    renderChrome();
  });

  // Fallback SVG when /api/school-logo fails to load
  document.addEventListener(
    'error',
    (e) => {
      const el = e.target;
      if (el instanceof HTMLImageElement && el.dataset.schoolLogo === 'true') {
        el.outerHTML = schoolLogoFallbackSvg(el.className);
      }
    },
    true
  );

  window.addEventListener('hashchange', () => {
    const curHash = window.location.hash || '';
    const topicMatch = curHash.match(/^#topic[=:](.+)$/i);
    if (topicMatch) {
      let decodedTid = decodeURIComponent(topicMatch[1]).trim();
      if (decodedTid === 'syllabus-s22107-s23105') {
        decodedTid = 'd1-lesson-plan';
        setActiveLessonSubMenu('syllabus');
      }
      const foundTopic = appState.topics.find((t) => t.id === decodedTid);
      if (foundTopic) {
        clearTransientUrlParams();
        activeUrlParams = { ...activeUrlParams, activeSection: 'topic-view', activeTopicId: foundTopic.id };
        activeTopicId = foundTopic.id;
        activeSection = 'topic-view';
        editingTopic = false;
        renderAll();
        return;
      }
    }
    const mapped = HASH_TO_SECTION[curHash];
    if (mapped) {
      const safeSection = embedMode && ADMIN_ONLY_SECTIONS.has(mapped) ? 'home' : mapped;
      clearTransientUrlParams();
      activeUrlParams = { ...activeUrlParams, activeSection: safeSection, activeTopicId: '' };
      activeSection = safeSection;
      editingTopic = false;
      renderAll();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (activeConfirm || activeLightbox) {
        activeConfirm = null;
        activeLightbox = null;
        renderModal();
        return;
      }
      if (mobileMenuOpen) {
        mobileMenuOpen = false;
        renderChrome();
      }
    }
  });
}

function setupGoogleSitesFrameAutoResize() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  let inFrame = false;
  try {
    inFrame = window.self !== window.top;
  } catch {
    inFrame = true;
  }
  if (!inFrame && !embedMode) return;

  let lastSentHeight = 0;
  const notifyHeight = () => {
    try {
      const shell = document.getElementById('app-shell');
      const nextHeight = Math.max(
        shell ? shell.scrollHeight : 0,
        document.body ? document.body.scrollHeight : 0
      );
      if (nextHeight > 0 && Math.abs(nextHeight - lastSentHeight) >= 4) {
        lastSentHeight = nextHeight;
        window.parent?.postMessage(
          { type: 'nssc-km-resize', height: nextHeight, section: activeSection },
          '*'
        );
      }
    } catch {
      // Ignore cross-origin postMessage restrictions
    }
  };

  if (typeof ResizeObserver === 'function') {
    const observer = new ResizeObserver(() => notifyHeight());
    const shellEl = document.getElementById('app-shell');
    if (shellEl) observer.observe(shellEl);
  }
  window.addEventListener('resize', notifyHeight);
  notifyHeight();
}

function bootstrap() {
  bindGlobalDelegation();
  renderAll();
  setupGoogleSitesFrameAutoResize();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
