import { REAL_PDF_DOCUMENTS, SUPERVISION_EVALUATION } from '../data/realCurriculumData.js';
import { setActiveLessonSubject, setActiveLessonSubMenu, setActiveSyllabusTab } from './realContentViews.js';
import { SCHOOL_LOGO_URL } from '../data/seedData.js';
import { computeDashboardSummary } from '../utils/dashboardMetrics.js';
import {
  ACTIVITY_ROOT_FOLDER_ID,
  ALBUM_SYNC_INTERVAL_MS,
  DRIVE_FOLDERS_CONFIG,
  fetchActivityAlbumsFromConfig2,
  getDriveFolderUrl,
  getDriveImageUrl,
  isAppsScriptDevUrl,
  loadCachedActivityAlbums,
  loadCachedDriveRegistry,
  mapConfig2PhotoFolderToAlbums,
  pickRandomAlbumCovers,
  saveCachedActivityAlbums,
} from '../utils/driveAlbums.js';
import {
  buildHomeKmCatalogEntries,
  getScheduleSlot,
  HOME_KM_PILLAR_TABS,
  SCHEDULE_DAYS,
  SCHEDULE_PERIODS,
} from '../utils/homeHelpers.js';
import { computeDashboardMetrics } from '../utils/kmLogic.js';
import { escapeHtml, HOME_BANNER_URL, readFileAsDataUrl, safeUrl } from './dom.js';
import { getTopicEmoji, getTopicIcon, iconSvg } from './icons.js';
import { safeStorageGet } from '../utils/safeStorage.js';

let activityAlbums = loadCachedActivityAlbums();
let activityAlbumsLoaded = activityAlbums.length > 0;
let activityConfig2FolderUrl = '';
let isSyncingAlbums = false;
let albumRealtimeTimer;
let albumVisibilityBound = false;
let albumRegistryListenerBound = false;
let activeHomeActions = null;
let homeScheduleFilter = 'all';
let homeKmCategory = 'all';
let homeKmSearch = '';
let homeDashModuleFilter = 'all';

function renderHomeDonutSvg(percent) {
  const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
  const r = 36;
  const circ = 2 * Math.PI * r;
  const dash = (clamped / 100) * circ;
  return `<svg viewBox="0 0 92 92" class="h-24 w-24 shrink-0 -rotate-90" role="img" aria-label="ความครบถ้วนหลักฐาน ${clamped}%">
    <circle cx="46" cy="46" r="${r}" fill="none" stroke="#E7D8EF" stroke-width="11" />
    <circle cx="46" cy="46" r="${r}" fill="none" stroke="#16A34A" stroke-width="11" stroke-linecap="round" stroke-dasharray="${dash.toFixed(2)} ${circ.toFixed(2)}" />
  </svg>`;
}

function matchesScheduleFilter(slot, filter) {
  if (filter === 'all') return true;
  if (filter === 'ส22107') return slot.subjectCode.includes('ส22107');
  if (filter === 'ส23105') return slot.subjectCode.includes('ส23105');
  return !slot.subjectCode.includes('ส22107') && !slot.subjectCode.includes('ส23105');
}

function hasAppsScriptBridge() {
  const win = window;
  return Boolean(win?.google?.script?.run?.getKmActivityAlbumsFromDrive);
}

function updateAlbumHeaderControls() {
  const countBadge = document.getElementById('home-albums-count-badge');
  if (countBadge) {
    countBadge.textContent =
      activityAlbums.length > 0 ? `${activityAlbums.length} อัลบั้ม` : 'Google Drive';
  }
  const syncIcon = document.getElementById('home-sync-albums-icon');
  if (syncIcon) {
    if (isSyncingAlbums) {
      syncIcon.classList.add('animate-spin');
    } else {
      syncIcon.classList.remove('animate-spin');
    }
  }
}

function getActiveDriveFolderId() {
  return (
    activeHomeActions?.getState().sync.driveFolderId.trim() || ACTIVITY_ROOT_FOLDER_ID
  );
}

function hasConfig2RegistryUrl() {
  const apiUrl = String(DRIVE_FOLDERS_CONFIG?.apiUrl || '').trim();
  const scriptUrl = String(activeHomeActions?.getState().sync.appsScriptUrl || '').trim();
  return Boolean(apiUrl) || (Boolean(scriptUrl) && !isAppsScriptDevUrl(scriptUrl)) || hasAppsScriptBridge();
}

function getActiveAppsScriptApiUrl() {
  const saved = safeStorageGet('km_apps_script_api_url');
  if (saved && saved.startsWith('https://script.google.com/')) {
    return saved;
  }
  return DRIVE_FOLDERS_CONFIG?.apiUrl || '';
}

function renderActivityAlbumsGrid() {
  const grid = document.getElementById('activityGalleryGrid');
  if (!grid) return;

  updateAlbumHeaderControls();

  const hasSyncConfigured = hasConfig2RegistryUrl();
  const rootFolderUrl = activityConfig2FolderUrl || getDriveFolderUrl(getActiveDriveFolderId());

  const driveOpenBtn = document.getElementById('home-open-drive-btn');
  if (driveOpenBtn && rootFolderUrl) {
    driveOpenBtn.setAttribute('href', rootFolderUrl);
  }

  if (activityAlbums.length === 0) {
    const syncingNow = isSyncingAlbums || (!activityAlbumsLoaded && hasSyncConfigured);
    grid.innerHTML = `<div class="col-span-full flex flex-col items-center gap-2.5">
      <a href="${escapeHtml(rootFolderUrl)}" target="_blank" rel="noopener noreferrer" class="group w-full max-w-md rounded-2xl border border-[#D5B9E1] overflow-hidden hover:shadow-md hover:border-[#742B90] transition cursor-pointer bg-white block">
        <figure class="m-0 flex flex-col">
          <div class="relative h-32 bg-gradient-to-br from-[#5B2072] via-[#742B90] to-[#4338CA] overflow-hidden flex flex-col items-center justify-center text-white p-3">
            ${iconSvg(
              syncingNow ? 'refresh-cw' : 'folder-open',
              `w-9 h-9 text-[#FDE68A] drop-shadow transition duration-300 ${
                syncingNow ? 'animate-spin' : 'group-hover:scale-110'
              }`
            )}
            <span class="mt-2 text-xs font-bold text-center">
              ${
                syncingNow
                  ? 'กำลังซิงค์ข้อมูล Config2 หมวดหมู่ ภาพกิจกรรม...'
                  : 'คลิกเปิดดูโฟลเดอร์ภาพกิจกรรมใน Google Drive'
              }
            </span>
          </div>
          <figcaption class="p-3 text-center bg-white flex-1 flex flex-col justify-center">
            <span class="text-xs font-bold text-[#2A0F35] group-hover:text-[#742B90] break-words leading-snug">
              ${
                syncingNow
                  ? 'กำลังเชื่อมต่อคลังภาพหลักฐาน (Config2)...'
                  : 'ภาพกิจกรรม (Google Drive)'
              }
            </span>
          </figcaption>
        </figure>
      </a>
    </div>`;
    return;
  }

  grid.innerHTML = activityAlbums
    .map((alb, idx) => {
      const coverSrc = getDriveImageUrl(alb.cover);
      const photoCount = alb.count ?? alb.images?.length ?? 0;

      const fallbackPlaceholder = `<div class="${
        coverSrc ? 'hidden' : 'flex'
      } w-full h-full flex-col items-center justify-center text-white p-3 text-center bg-gradient-to-br from-[#5B2072] via-[#742B90] to-[#4338CA] group-hover:scale-105 transition duration-300">
        ${iconSvg('image', 'w-7 h-7 text-[#FDE68A] mb-1.5 shrink-0')}
        <span class="text-[11px] font-bold leading-snug break-words line-clamp-3">${escapeHtml(alb.name)}</span>
      </div>`;

      return `<article class="rounded-2xl border border-[#D5B9E1] overflow-hidden hover:shadow-md hover:border-[#742B90] transition bg-white">
        <a href="${escapeHtml(alb.url)}" target="_blank" rel="noopener noreferrer" class="group block h-full cursor-pointer">
          <figure class="m-0 flex h-full flex-col">
            <div class="relative h-32 sm:h-36 bg-[#2A0F35] overflow-hidden flex items-center justify-center shrink-0">
              ${
                coverSrc
                  ? `<img src="${escapeHtml(coverSrc)}" alt="${escapeHtml(alb.name)}" loading="lazy" referrerpolicy="no-referrer" data-album-cover-img="true" data-album-idx="${idx}" data-retry-count="0" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />`
                  : ''
              }
              ${fallbackPlaceholder}
              ${
                photoCount > 0
                  ? `<span class="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-xs text-[#FDE68A] text-[10px] font-bold shadow flex items-center gap-1 tabular-nums">
                      ${iconSvg('camera', 'w-3 h-3')}<span>${photoCount} รูป</span>
                    </span>`
                  : ''
              }
            </div>
            <figcaption class="p-2.5 sm:p-3 text-center bg-white flex-1 flex flex-col justify-center border-t border-[#E7D8EF]">
              <h3 class="m-0 text-xs font-bold text-[#2A0F35] group-hover:text-[#742B90] break-words whitespace-normal leading-snug" title="${escapeHtml(alb.name)}">
                ${escapeHtml(alb.name)}
              </h3>
            </figcaption>
          </figure>
        </a>
      </article>`;
    })
    .join('');

  grid.querySelectorAll('[data-album-cover-img]').forEach((imgEl) => {
    imgEl.addEventListener('error', () => {
      const albIdx = Number(imgEl.getAttribute('data-album-idx'));
      const retryCount = Number(imgEl.getAttribute('data-retry-count') || '0');
      const alb = Number.isInteger(albIdx) ? activityAlbums[albIdx] : null;
      const images = Array.isArray(alb?.images) ? alb.images : [];
      if (alb && images.length > 1 && retryCount < Math.min(images.length - 1, 3)) {
        const currentCoverIdx = images.indexOf(alb.cover);
        const nextCandidate = images[(Math.max(0, currentCoverIdx) + retryCount + 1) % images.length];
        const nextSrc = getDriveImageUrl(nextCandidate);
        if (nextSrc && nextSrc !== imgEl.getAttribute('src')) {
          imgEl.setAttribute('data-retry-count', String(retryCount + 1));
          imgEl.setAttribute('src', nextSrc);
          return;
        }
      }
      imgEl.style.display = 'none';
      const fallbackBox = imgEl.nextElementSibling;
      if (fallbackBox) {
        fallbackBox.classList.remove('hidden');
        fallbackBox.classList.add('flex');
      }
    });
  });
}

async function fetchActivityAlbumsFromCloud(manual = false) {
  const appsScriptUrl = activeHomeActions?.getState().sync.appsScriptUrl.trim() || '';
  const apiUrl = getActiveAppsScriptApiUrl();

  if (!apiUrl && !appsScriptUrl && !hasAppsScriptBridge()) {
    activityAlbumsLoaded = true;
    renderActivityAlbumsGrid();
    if (manual) {
      activeHomeActions?.showToast('ยังไม่ได้ตั้งค่าลิงก์ซิงค์ Google Drive (Config2)');
    }
    return;
  }

  if (isSyncingAlbums) return;
  isSyncingAlbums = true;
  updateAlbumHeaderControls();
  if (manual) {
    activeHomeActions?.showToast('กำลังซิงค์อัลบั้มภาพกิจกรรมจาก Config2...');
  }

  const folderId = getActiveDriveFolderId();
  try {
    const result = await fetchActivityAlbumsFromConfig2({
      apiUrl,
      appsScriptUrl,
      folderId,
      prevAlbums: activityAlbums,
      force: manual,
      manual,
    });
    if (result.folderUrl) {
      activityConfig2FolderUrl = result.folderUrl;
    }
    if (Array.isArray(result.albums) && result.albums.length > 0) {
      activityAlbums = manual ? pickRandomAlbumCovers(result.albums) : result.albums;
      saveCachedActivityAlbums(activityAlbums);
      if (manual) {
        activeHomeActions?.showToast(`ซิงค์ภาพกิจกรรมสำเร็จ (${activityAlbums.length} อัลบั้ม)`);
      }
    } else if (manual) {
      activeHomeActions?.showToast('ยังไม่พบข้อมูลอัลบั้มในหมวดหมู่ ภาพกิจกรรม');
    }
  } catch (err) {
    if (manual) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'ไม่สามารถซิงค์อัลบั้มได้ในขณะนี้';
      activeHomeActions?.showToast(message);
    }
  } finally {
    activityAlbumsLoaded = true;
    isSyncingAlbums = false;
    renderActivityAlbumsGrid();
  }
}

function randomizeActivityCovers() {
  if (activityAlbums.length === 0) {
    void fetchActivityAlbumsFromCloud(true);
    return;
  }
  activityAlbums = pickRandomAlbumCovers(activityAlbums);
  saveCachedActivityAlbums(activityAlbums);
  renderActivityAlbumsGrid();
  activeHomeActions?.showToast('สุ่มภาพหน้าปกอัลบั้มเรียบร้อยแล้ว');
}

function startRealtimeAlbumSync() {
  if (albumRealtimeTimer !== undefined) {
    window.clearInterval(albumRealtimeTimer);
  }
  albumRealtimeTimer = window.setInterval(() => {
    if (!document.hidden && document.getElementById('activityGalleryGrid')) {
      void fetchActivityAlbumsFromCloud(false);
    }
  }, ALBUM_SYNC_INTERVAL_MS);

  if (!albumVisibilityBound) {
    albumVisibilityBound = true;
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && document.getElementById('activityGalleryGrid')) {
        void fetchActivityAlbumsFromCloud(false);
      }
    });
  }

  if (!albumRegistryListenerBound) {
    albumRegistryListenerBound = true;
    window.addEventListener('km-drive-registry-updated', (e) => {
      if (!document.getElementById('activityGalleryGrid')) return;
      const photoFolders = e?.detail?.photoFolders;
      if (!Array.isArray(photoFolders)) return;
      const mapped = mapConfig2PhotoFolderToAlbums(photoFolders, {
        rootFolderId: getActiveDriveFolderId(),
        prevAlbums: activityAlbums,
      });
      if (mapped.folderUrl) {
        activityConfig2FolderUrl = mapped.folderUrl;
      }
      if (mapped.albums.length > 0 && mapped.hasSubfolderAlbums) {
        activityAlbums = mapped.albums;
        activityAlbumsLoaded = true;
        saveCachedActivityAlbums(activityAlbums);
        renderActivityAlbumsGrid();
      } else if (!isSyncingAlbums) {
        void fetchActivityAlbumsFromCloud(false);
      }
    });
  }
}

export function mountHomeMainView(container, actions) {
  activeHomeActions = actions;
  if (activityAlbums.length === 0) {
    activityAlbums = loadCachedActivityAlbums();
    if (activityAlbums.length > 0) activityAlbumsLoaded = true;
  }
  const cachedReg = loadCachedDriveRegistry();
  if (cachedReg?.photoFolders?.length) {
    const mapped = mapConfig2PhotoFolderToAlbums(cachedReg.photoFolders, {
      rootFolderId: getActiveDriveFolderId(),
      prevAlbums: activityAlbums,
    });
    if (mapped.folderUrl) {
      activityConfig2FolderUrl = mapped.folderUrl;
    }
    if (activityAlbums.length === 0 && mapped.albums.length > 0) {
      activityAlbums = mapped.albums;
      activityAlbumsLoaded = true;
    }
  }

  const render = () => {
    const state = actions.getState();
    const metrics = computeDashboardMetrics(state);
    const summary = computeDashboardSummary(state);
    const workloadItems = state.workload ?? [];

    const pdfStripHtml = `<section id="home-section-pdf" class="km-card scroll-mt-20">
      <div class="km-card-head-soft">
        <h2 class="km-h2 flex items-center gap-2">
          ${iconSvg('file-text', 'h-4 w-4 text-[#742B90]')}
          <span>เอกสารต้นฉบับจริง (ไฟล์ PDF ต้นฉบับ · ภาคเรียนที่ 2/2569)</span>
        </h2>
        <button type="button" data-open-topic="d3-tsar" class="km-btn-secondary shrink-0 whitespace-nowrap">
          <span>เปิดคลังเอกสาร PDF ทั้งหมด</span>
          ${iconSvg('arrow-right', 'h-3.5 w-3.5')}
        </button>
      </div>
      <div class="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        ${REAL_PDF_DOCUMENTS.map(
          (doc) => {
            const detailAttr =
              doc.id === 'pdf-plan-s22107'
                ? 'data-open-lesson-subject="S22107"'
                : doc.id === 'pdf-plan-s23105'
                  ? 'data-open-lesson-subject="S23105"'
                  : doc.id === 'pdf-syllabus-s23105'
                    ? 'data-open-syllabus="S23105"'
                    : 'data-open-syllabus="S22107"';
            return `<article class="flex flex-col justify-between rounded-xl border border-[#E7D8EF] bg-[#FAF6FB]/75 p-4">
            <div>
              <div class="flex items-center justify-between gap-2 text-xs font-bold text-[#742B90]">
                <span>${escapeHtml(doc.subjectCode)}</span>
                <span class="text-[11px] font-semibold text-zinc-600 tabular-nums">${doc.pageCount} หน้า</span>
              </div>
              <h3 class="km-h3 mt-1.5">${escapeHtml(doc.title)}</h3>
              <p class="km-prose mt-1 text-xs text-zinc-600">${escapeHtml(doc.summary)}</p>
            </div>
            <div class="mt-3 flex items-center justify-between border-t border-[#E7D8EF] pt-2.5 text-xs font-semibold">
              <a href="${escapeHtml(safeUrl(doc.url))}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-[#742B90] hover:underline whitespace-nowrap">
                <span>เปิดอ่าน PDF</span>
                ${iconSvg('external-link', 'h-3 w-3')}
              </a>
              <button type="button" ${detailAttr} class="text-zinc-600 hover:text-[#742B90] hover:underline whitespace-nowrap">ดูรายละเอียดในเว็บ</button>
            </div>
          </article>`;
          }
        ).join('')}
      </div>
    </section>`;

    const homePeriods = SCHEDULE_PERIODS;
    const homeDays = SCHEDULE_DAYS;
    const subjectGroupShort = state.profile.subjectGroup.replace(/^กลุ่มสาระการเรียนรู้/, '').trim() || state.profile.subjectGroup;
    const teachingPeriodCount = state.schedule.filter((s) => !s.isActivity && s.room.trim() !== '').length || 17;
    const s22Count = state.schedule.filter((s) => s.subjectCode.includes('ส22107')).length;
    const s23Count = state.schedule.filter((s) => s.subjectCode.includes('ส23105')).length;
    const otherSchCount = Math.max(0, state.schedule.length - s22Count - s23Count);

    const scheduleFilterBarHtml = `<div class="mb-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
      ${[
        { id: 'all', label: `ทั้งหมด (${state.schedule.length})` },
        { id: 'ส22107', label: `ส22107 ม.2 (${s22Count})` },
        { id: 'ส23105', label: `ส23105 ม.3 (${s23Count})` },
        { id: 'other', label: `ส20232 / กิจกรรม (${otherSchCount})` },
      ]
        .map(
          (f) => `<button type="button" data-home-sch-filter="${f.id}" class="whitespace-nowrap shrink-0 rounded-md border px-2.5 py-1 font-semibold transition ${
            homeScheduleFilter === f.id
              ? 'border-[#742B90] bg-[#742B90] text-white'
              : 'border-[#D5B9E1] bg-[#FAF6FB] text-[#431853] hover:bg-[#F4ECF7]'
          }">${escapeHtml(f.label)}</button>`
        )
        .join('')}
    </div>`;

    const briefScheduleHtml =
      state.schedule.length === 0
        ? `<div class="py-8 text-center text-xs text-zinc-500">ยังไม่มีข้อมูลตารางสอน</div>`
        : `<div class="rounded-lg border border-zinc-200 bg-white p-2.5 text-zinc-900">
            ${scheduleFilterBarHtml}
            <div class="mb-2 flex items-start justify-between gap-2">
              <div class="flex items-start gap-2">
                <img
                  src="${escapeHtml(SCHOOL_LOGO_URL)}"
                  alt="ตราโรงเรียนนครสวรรค์"
                  class="mt-0.5 h-8 w-8 shrink-0 object-contain"
                />
                <div class="text-[9.5px] leading-[1.35] text-zinc-800">
                  <div class="text-[11px] font-bold text-black">${escapeHtml(state.profile.schoolName)}</div>
                  <div>ครูผู้สอน: ${escapeHtml(state.profile.fullName)}</div>
                  <div>กลุ่มสาระฯ: ${escapeHtml(subjectGroupShort)}</div>
                  <div>จำนวนคาบสอน: ${teachingPeriodCount} คาบ</div>
                </div>
              </div>
              <div class="shrink-0 pt-0.5 text-right text-[10.5px] font-bold text-black">
                ตารางสอน ภาคเรียนที่ 2 ปีการศึกษา 2569
              </div>
            </div>

            <table class="w-full min-w-[540px] table-fixed border-collapse border border-zinc-500 text-center text-[9.5px] leading-tight text-zinc-900">
              <caption class="sr-only">ตารางสอน ภาคเรียนที่ 2 ปีการศึกษา 2569</caption>
              <thead>
                <tr>
                  <th scope="col" class="w-[46px] border border-zinc-500 px-1 py-1.5 font-bold align-top">วัน</th>
                  ${homePeriods
                    .map(
                      (p) => `<th scope="col" class="border border-zinc-500 px-0.5 py-1 font-bold tabular-nums">
                        <span class="block">${p.num}</span>
                        <span class="mt-0.5 block whitespace-nowrap text-[8px] font-semibold tracking-tight">${p.time}</span>
                      </th>`
                    )
                    .join('')}
                </tr>
              </thead>
              <tbody>
                ${homeDays
                  .map((day) => {
                    const cells = homePeriods
                      .map((p) => {
                        const slot = getScheduleSlot(state.schedule, day, p.num);
                        if (!slot) {
                          return `<td class="h-11 border border-zinc-500 px-0.5 py-1"></td>`;
                        }
                        const matched = matchesScheduleFilter(slot, homeScheduleFilter);
                        const highlightCls =
                          homeScheduleFilter === 'all'
                            ? ''
                            : matched
                              ? 'bg-[#F4ECF7] font-semibold ring-1 ring-inset ring-[#742B90]'
                              : 'opacity-30';
                        if (!slot.room.trim()) {
                          return `<td class="h-11 border border-zinc-500 px-0.5 py-1 align-middle font-bold text-black ${highlightCls}">${escapeHtml(slot.subjectCode)}</td>`;
                        }
                        return `<td class="h-11 border border-zinc-500 px-0.5 py-1 align-middle ${highlightCls}">
                          <div class="font-medium">${escapeHtml(slot.subjectCode)}</div>
                          <div>${escapeHtml(slot.classroom)}</div>
                          <div>${escapeHtml(slot.room)}</div>
                        </td>`;
                      })
                      .join('');
                    return `<tr>
                      <th scope="row" class="h-11 border border-zinc-500 px-1 py-1 font-semibold text-black whitespace-nowrap">${escapeHtml(day)}</th>
                      ${cells}
                    </tr>`;
                  })
                  .join('')}
              </tbody>
            </table>

            <p class="mt-1.5 text-[9px] leading-snug text-zinc-700">
              หมายเหตุ: ตารางเรียน ทดลองใช้งาน ระหว่างวันที่ 26 - 30 ตุลาคม 2569 (ปรับปรุงแก้ไข ณ วันที่ 24 ต.ค. 69)
            </p>
          </div>`;

    const supPercent = Math.round((SUPERVISION_EVALUATION.totalScore / SUPERVISION_EVALUATION.maxTotalScore) * 100);
    const pdfCompletionPercent = Math.min(100, Math.round((summary.totalPdfCount / 4) * 100));
    const workloadTargetPercent = Math.min(100, Math.round((summary.totalTeachingHours / 22) * 100));

    const kpiStripHtml = `<section id="home-kpi-strip" aria-label="ตัวชี้วัดสรุปผลจริงทั้งระบบ" class="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      <button type="button" data-nav="dashboard" class="group flex flex-col justify-between rounded-2xl border border-[#D5B9E1] bg-white p-4 text-left transition hover:border-[#742B90] hover:bg-[#FAF6FB]/50">
        <span class="flex w-full items-center justify-between gap-2 text-xs font-semibold text-zinc-600">
          <span class="truncate">ความครบถ้วนหลักฐานเชิงประจักษ์</span>
          ${iconSvg('check-circle-2', 'h-4 w-4 shrink-0 text-[#742B90]')}
        </span>
        <span class="mt-2 flex items-baseline gap-2">
          <span class="font-display text-2xl font-bold tracking-tight text-[#2A0F35] tabular-nums group-hover:text-[#742B90]">${summary.overallProgressPercent}%</span>
          <span class="text-xs font-semibold text-emerald-700 tabular-nums">${summary.completedEvidence}/${summary.totalEvidence} รายการ</span>
        </span>
        <span class="mt-2.5 block h-1.5 w-full overflow-hidden rounded-full bg-[#F1E8F6]">
          <span class="block h-full rounded-full bg-[#742B90]" style="width: ${summary.overallProgressPercent}%"></span>
        </span>
        <span class="mt-2 block text-[11px] font-medium text-zinc-500 tabular-nums">เสร็จสมบูรณ์ ${summary.completedModules}/${summary.totalModules} หมวด · กำลังดำเนินการ ${summary.inProgressModules} หมวด</span>
      </button>

      <button type="button" data-home-jump="home-section-schedule" class="group flex flex-col justify-between rounded-2xl border border-[#D5B9E1] bg-white p-4 text-left transition hover:border-[#742B90] hover:bg-[#FAF6FB]/50">
        <span class="flex w-full items-center justify-between gap-2 text-xs font-semibold text-zinc-600">
          <span class="truncate">ภาระงานและชั่วโมงสอนจริง</span>
          ${iconSvg('calendar', 'h-4 w-4 shrink-0 text-sky-600')}
        </span>
        <span class="mt-2 flex items-baseline gap-2">
          <span class="font-display text-2xl font-bold tracking-tight text-[#2A0F35] tabular-nums group-hover:text-[#742B90]">${summary.totalTeachingHours}</span>
          <span class="text-xs font-semibold text-sky-700 tabular-nums">ชม./สัปดาห์ · ${teachingPeriodCount} คาบสอน</span>
        </span>
        <span class="mt-2.5 block h-1.5 w-full overflow-hidden rounded-full bg-[#F1E8F6]">
          <span class="block h-full rounded-full bg-sky-600" style="width: ${workloadTargetPercent}%"></span>
        </span>
        <span class="mt-2 block text-[11px] font-medium text-zinc-500 tabular-nums">ส22107 (${s22Count} คาบ) · ส23105 (${s23Count} คาบ) · กิจกรรม/PLC ${otherSchCount}</span>
      </button>

      <button type="button" data-open-topic="d1-supervision" class="group flex flex-col justify-between rounded-2xl border border-[#D5B9E1] bg-white p-4 text-left transition hover:border-[#742B90] hover:bg-[#FAF6FB]/50">
        <span class="flex w-full items-center justify-between gap-2 text-xs font-semibold text-zinc-600">
          <span class="truncate">ผลประเมินและนิเทศแผนฯ</span>
          ${iconSvg('award', 'h-4 w-4 shrink-0 text-emerald-600')}
        </span>
        <span class="mt-2 flex items-baseline gap-2">
          <span class="font-display text-2xl font-bold tracking-tight text-[#2A0F35] tabular-nums group-hover:text-[#742B90]">${SUPERVISION_EVALUATION.totalScore}/${SUPERVISION_EVALUATION.maxTotalScore}</span>
          <span class="text-xs font-semibold text-emerald-700 tabular-nums">${supPercent}% · ระดับ${escapeHtml(SUPERVISION_EVALUATION.qualityLevel)}</span>
        </span>
        <span class="mt-2.5 block h-1.5 w-full overflow-hidden rounded-full bg-[#F1E8F6]">
          <span class="block h-full rounded-full bg-emerald-600" style="width: ${supPercent}%"></span>
        </span>
        <span class="mt-2 block text-[11px] font-medium text-zinc-500 tabular-nums">ค่าเฉลี่ย ${SUPERVISION_EVALUATION.averageScore.toFixed(2)} · ตรวจครบทั้ง ส22107 และ ส23105</span>
      </button>

      <button type="button" data-open-topic="d3-tsar" class="group flex flex-col justify-between rounded-2xl border border-[#D5B9E1] bg-white p-4 text-left transition hover:border-[#742B90] hover:bg-[#FAF6FB]/50">
        <span class="flex w-full items-center justify-between gap-2 text-xs font-semibold text-zinc-600">
          <span class="truncate">คลังเอกสารต้นฉบับและไฟล์แนบ</span>
          ${iconSvg('file-text', 'h-4 w-4 shrink-0 text-amber-600')}
        </span>
        <span class="mt-2 flex items-baseline gap-2">
          <span class="font-display text-2xl font-bold tracking-tight text-[#2A0F35] tabular-nums group-hover:text-[#742B90]">${summary.totalPdfCount} ฉบับ</span>
          <span class="text-xs font-semibold text-amber-700 tabular-nums">รวม ${summary.totalPdfPages} หน้า</span>
        </span>
        <span class="mt-2.5 block h-1.5 w-full overflow-hidden rounded-full bg-[#F1E8F6]">
          <span class="block h-full rounded-full bg-amber-500" style="width: ${pdfCompletionPercent}%"></span>
        </span>
        <span class="mt-2 block text-[11px] font-medium text-zinc-500 tabular-nums">ไฟล์แนบในแฟ้ม ${metrics.totalAttachments} รายการ · กิจกรรม Drive ${activityAlbums.length} อัลบั้ม</span>
      </button>
    </section>`;

    const filterDashboardModules = (filterVal) => {
      if (filterVal === 'ครบถ้วน') {
        return summary.modules.filter((m) => m.status === 'ครบถ้วน');
      }
      if (filterVal === 'pending') {
        return summary.modules.filter((m) => m.status !== 'ครบถ้วน');
      }
      return summary.modules;
    };

    const renderDashModulesRowsHtml = (filterVal) => {
      const list = filterDashboardModules(filterVal);
      if (list.length === 0) {
        return `<tr><td colspan="5" class="px-4 py-8 text-center text-xs text-zinc-500">ไม่มีหมวดงานในสถานะที่เลือก</td></tr>`;
      }
      return list
        .map((mod) => {
          const pct = mod.evidenceCount > 0 ? Math.round((mod.completedEvidenceCount / mod.evidenceCount) * 100) : 0;
          const stClass =
            mod.status === 'ครบถ้วน'
              ? 'text-emerald-700'
              : mod.status === 'กำลังดำเนินการ'
                ? 'text-amber-700'
                : 'text-zinc-500';
          return `<tr class="hover:bg-[#FAF6FB]/80 transition-colors">
            <td class="px-3.5 py-2.5 font-mono text-xs font-semibold text-zinc-500 tabular-nums">${String(mod.order).padStart(2, '0')}</td>
            <td class="px-3.5 py-2.5">
              <button type="button" data-open-topic="${escapeHtml(mod.topicId)}" class="group block text-left">
                <span class="block text-xs font-bold text-[#2A0F35] group-hover:text-[#742B90] group-hover:underline">${escapeHtml(mod.title)}</span>
                <span class="mt-0.5 block text-[11px] text-zinc-500 line-clamp-1">${escapeHtml(mod.subtitle)}</span>
              </button>
            </td>
            <td class="px-3.5 py-2.5 whitespace-nowrap">
              <span class="block text-xs font-semibold text-[#2A0F35] tabular-nums">${mod.completedEvidenceCount}/${mod.evidenceCount} <span class="text-[11px] font-normal text-zinc-500">(${pct}%)</span></span>
              <span class="mt-1 block h-1.5 w-20 overflow-hidden rounded-full bg-[#F1E8F6]">
                <span class="block h-full rounded-full" style="width: ${pct}%; background-color: ${escapeHtml(mod.badgeHex)}"></span>
              </span>
            </td>
            <td class="px-3.5 py-2.5 whitespace-nowrap text-xs font-semibold ${stClass}">${escapeHtml(mod.status)}</td>
            <td class="px-3.5 py-2.5 text-right whitespace-nowrap">
              <button type="button" data-open-topic="${escapeHtml(mod.topicId)}" class="inline-flex items-center gap-1 text-xs font-bold text-[#742B90] hover:underline whitespace-nowrap">
                <span>เปิด</span>
                ${iconSvg('arrow-right', 'h-3 w-3')}
              </button>
            </td>
          </tr>`;
        })
        .join('');
    };

    const dashModTabs = [
      { id: 'all', label: `ทั้งหมด (${summary.totalModules})` },
      { id: 'ครบถ้วน', label: `ครบถ้วน (${summary.completedModules})` },
      { id: 'pending', label: `กำลังดำเนินการ (${summary.inProgressModules + summary.pendingModules})` },
    ];

    const analyticsLeftHtml = `<section aria-label="ความพร้อมกรอบ PA และแฟ้มงาน 12 หมวด" class="km-card flex flex-col lg:col-span-7">
      <div class="km-card-head-soft">
        <div class="min-w-0">
          <h2 class="km-h2 flex items-center gap-2">
            ${iconSvg('layout-dashboard', 'h-4 w-4 shrink-0 text-[#742B90]')}
            <span>สรุปความพร้อมตามกรอบ PA และสถานะแฟ้มงาน 12 หมวด</span>
          </h2>
          <p class="mt-0.5 text-xs text-zinc-600">คำนวณแบบเรียลไทม์จากหลักฐานเชิงประจักษ์และแฟ้มงานทั้งหมดในระบบ</p>
        </div>
        <button type="button" data-nav="dashboard" class="km-btn-secondary shrink-0 whitespace-nowrap">
          <span>Dashboard บูรณาการ</span>
          ${iconSvg('arrow-right', 'h-3.5 w-3.5')}
        </button>
      </div>

      <div class="grid gap-4 border-b border-[#E7D8EF] bg-[#FAF6FB]/50 p-4 sm:grid-cols-12 sm:items-center">
        <div class="flex items-center gap-3.5 sm:col-span-5">
          <div class="relative flex shrink-0 items-center justify-center">
            ${renderHomeDonutSvg(summary.overallProgressPercent)}
            <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span class="font-display text-lg font-bold leading-none text-[#16A34A] tabular-nums">${summary.overallProgressPercent}%</span>
              <span class="mt-0.5 text-[10px] font-semibold text-zinc-500">หลักฐาน</span>
            </div>
          </div>
          <div class="min-w-0 space-y-1 text-xs tabular-nums">
            <div class="font-display text-sm font-bold text-[#2A0F35]">ครบ ${summary.completedModules}/${summary.totalModules} หมวด</div>
            <div class="flex items-center justify-between gap-2 text-[11px] text-zinc-600">
              <span>กำลังดำเนินการ</span>
              <span class="font-bold text-amber-700">${summary.inProgressModules} หมวด</span>
            </div>
            <div class="flex items-center justify-between gap-2 text-[11px] text-zinc-600">
              <span>หลักฐานครบถ้วน</span>
              <span class="font-bold text-[#742B90]">${summary.completedEvidence}/${summary.totalEvidence}</span>
            </div>
          </div>
        </div>

        <div class="space-y-2.5 sm:col-span-7 sm:border-l sm:border-[#E7D8EF] sm:pl-4">
          ${summary.paDimensions
            .map(
              (dim) => `<button type="button" data-open-topic="${escapeHtml(dim.firstTopicId)}" class="group block w-full text-left">
                <span class="flex items-center justify-between gap-2 text-xs">
                  <span class="truncate font-semibold text-[#2A0F35] group-hover:text-[#742B90]">${escapeHtml(dim.label)}</span>
                  <span class="shrink-0 font-mono text-[11px] font-bold text-[#2A0F35] tabular-nums">${dim.completedEvidence}/${dim.totalEvidence} · ${dim.percent}%</span>
                </span>
                <span class="mt-1 block h-2 w-full overflow-hidden rounded-full bg-white ring-1 ring-[#E7D8EF]">
                  <span class="block h-full rounded-full transition-opacity group-hover:opacity-85" style="width: ${dim.percent}%; background-color: ${escapeHtml(dim.barColorHex)}"></span>
                </span>
              </button>`
            )
            .join('')}
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7D8EF] bg-white px-4 py-3">
        <div class="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="ตัวกรองสถานะแฟ้มงาน 12 หมวด">
          ${dashModTabs
            .map((tab) => {
              const isAct = homeDashModuleFilter === tab.id;
              return `<button type="button" role="tab" aria-selected="${isAct ? 'true' : 'false'}" data-home-dash-filter="${escapeHtml(tab.id)}" class="whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                isAct
                  ? 'border-[#742B90] bg-[#742B90] text-white'
                  : 'border-[#D5B9E1] bg-[#FAF6FB] text-[#431853] hover:bg-[#F4ECF7]'
              }">${escapeHtml(tab.label)}</button>`;
            })
            .join('')}
        </div>
        <span id="home-dash-mod-count" class="text-xs font-semibold text-zinc-500 tabular-nums whitespace-nowrap">
          แสดง ${filterDashboardModules(homeDashModuleFilter).length} / ${summary.totalModules} หมวด
        </span>
      </div>

      <div class="overflow-x-auto">
        <table class="km-table min-w-[540px]">
          <caption class="sr-only">สรุปสถานะแฟ้มงานครูทั้ง 12 หมวดจากข้อมูลจริงในระบบ</caption>
          <thead>
            <tr>
              <th scope="col" class="w-10">#</th>
              <th scope="col">หมวดแฟ้มงาน (คลิกเปิดรายละเอียด)</th>
              <th scope="col">หลักฐาน</th>
              <th scope="col">สถานะ</th>
              <th scope="col" class="text-right">เปิดดู</th>
            </tr>
          </thead>
          <tbody id="home-dash-modules-tbody">
            ${renderDashModulesRowsHtml(homeDashModuleFilter)}
          </tbody>
        </table>
      </div>
    </section>`;

    const workloadDistributionHtml =
      workloadItems.length === 0
        ? `<div class="py-6 text-center text-xs text-zinc-500">ยังไม่มีข้อมูลภาระงานในขณะนี้</div>`
        : workloadItems
            .map((item) => {
              const hours = Number(item.hoursPerWeek) || 0;
              const sharePct = summary.totalTeachingHours > 0 ? Math.round((hours / summary.totalTeachingHours) * 100) : 0;
              return `<button
                type="button"
                data-nav="home-workload"
                class="group block w-full rounded-xl border border-[#E7D8EF] bg-[#FAF6FB]/65 px-3.5 py-2.5 text-left transition hover:border-[#742B90] hover:bg-white"
              >
                <span class="flex items-start justify-between gap-2">
                  <span class="min-w-0 flex-1">
                    <span class="block truncate text-[11px] font-semibold text-[#742B90]">${escapeHtml(item.category)}</span>
                    <span class="mt-0.5 block truncate text-xs font-bold text-[#2A0F35] group-hover:text-[#742B90]">${escapeHtml(item.taskTitle)}</span>
                  </span>
                  <span class="shrink-0 font-mono text-xs font-bold text-[#742B90] tabular-nums">${hours} ชม. <span class="text-[10px] font-normal text-zinc-500">(${sharePct}%)</span></span>
                </span>
                <span class="mt-2 block h-1.5 w-full overflow-hidden rounded-full bg-[#EFE6F5]">
                  <span class="block h-full rounded-full bg-[#742B90]" style="width: ${sharePct}%"></span>
                </span>
              </button>`;
            })
            .join('');

    const analyticsRightHtml = `<div class="flex flex-col gap-5 lg:col-span-5">
      <section aria-label="ผลการดำเนินงาน 5 ด้านและความครบถ้วนรายวิชา" class="km-card">
        <div class="km-card-head-soft">
          <h2 class="km-h2 flex items-center gap-2">
            ${iconSvg('bar-chart-3', 'h-4 w-4 shrink-0 text-[#742B90]')}
            <span>ระดับผลการดำเนินงาน 5 ด้าน</span>
          </h2>
          <span class="font-mono text-[11px] font-semibold text-[#742B90]">จากข้อมูลจริง</span>
        </div>
        <div class="space-y-4 p-4">
          <div class="grid grid-cols-5 items-end gap-2 pt-1">
            ${summary.performanceBars
              .map((bar) => {
                const barHeight = Math.max(20, Math.round((bar.percent / 100) * 80));
                return `<button type="button" data-open-topic="${escapeHtml(bar.targetTopicId)}" class="group flex flex-col items-center text-center">
                  <span class="mb-1 font-mono text-[11px] font-bold text-[#2A0F35] tabular-nums">${bar.percent}%</span>
                  <span class="flex h-20 w-full items-end justify-center rounded-lg bg-zinc-100 p-1">
                    <span class="block w-full rounded-md transition-opacity group-hover:opacity-85" style="height: ${barHeight}px; background-color: ${escapeHtml(bar.colorHex)}"></span>
                  </span>
                  <span class="mt-1.5 block text-[10.5px] font-semibold leading-tight text-zinc-700 group-hover:text-[#742B90]">${escapeHtml(bar.label)}</span>
                </button>`;
              })
              .join('')}
          </div>

          <div class="space-y-2.5 border-t border-[#E7D8EF] pt-3.5">
            ${summary.verifiedCurriculumBars
              .map(
                (item) => `<button type="button" data-open-topic="${escapeHtml(item.topicId)}" class="group block w-full text-left">
                  <span class="flex items-center justify-between gap-2 text-xs">
                    <span class="truncate font-semibold text-zinc-700 group-hover:text-[#742B90]">${escapeHtml(item.label)}</span>
                    <span class="shrink-0 font-mono text-[11px] font-bold text-[#2A0F35] tabular-nums">${escapeHtml(item.valueLabel)}</span>
                  </span>
                  <span class="mt-1 block h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                    <span class="block h-full rounded-full" style="width: ${item.percent}%; background-color: ${escapeHtml(item.colorHex)}"></span>
                  </span>
                </button>`
              )
              .join('')}
          </div>

          <div class="grid grid-cols-2 gap-2 border-t border-[#E7D8EF] pt-3 text-xs tabular-nums">
            <div class="rounded-lg bg-[#FAF6FB] px-3 py-2">
              <div class="text-[11px] text-zinc-500">โครงสร้างคะแนน K : P : A</div>
              <div class="mt-0.5 font-mono font-bold text-[#742B90]">60 : 20 : 20</div>
            </div>
            <div class="rounded-lg bg-[#FAF6FB] px-3 py-2">
              <div class="text-[11px] text-zinc-500">อัตราส่วนระหว่างเรียน : ปลายภาค</div>
              <div class="mt-0.5 font-mono font-bold text-[#2A0F35]">70 : 30</div>
            </div>
          </div>
        </div>
      </section>

      <section id="home-section-workload" aria-label="สัดส่วนภาระงานประจำสัปดาห์" class="km-card flex-1 scroll-mt-20">
        <div class="km-card-head-soft">
          <h2 class="km-h2 flex items-center gap-2">
            ${iconSvg('clipboard-list', 'h-4 w-4 shrink-0 text-[#742B90]')}
            <span>สัดส่วนภาระงานประจำสัปดาห์ (${summary.totalTeachingHours} ชม.)</span>
          </h2>
          <button type="button" data-nav="home-workload" class="km-btn-secondary shrink-0 whitespace-nowrap">ดูทั้งหมด</button>
        </div>
        <div class="space-y-2.5 p-4">
          ${workloadDistributionHtml}
        </div>
      </section>
    </div>`;

    const analyticsGridHtml = `<section id="home-section-analytics" aria-label="สรุปวิเคราะห์และสถานะแฟ้มงาน" class="grid gap-5 lg:grid-cols-12 scroll-mt-20">
      ${analyticsLeftHtml}
      ${analyticsRightHtml}
    </section>`;

    const rootDriveUrl =
      activityConfig2FolderUrl ||
      getDriveFolderUrl(state.sync.driveFolderId.trim() || ACTIVITY_ROOT_FOLDER_ID);
    const photosHtml = `<section id="home-section-photos" class="km-card scroll-mt-20">
      <div class="km-card-head">
        <h2 class="km-h2-white flex items-center gap-2">
          ${iconSvg('camera', 'h-4 w-4 text-[#FDE68A]')}
          <span>ภาพกิจกรรมและหลักฐานประกอบการเรียนรู้</span>
          <span id="home-albums-count-badge" class="rounded-md border border-white/30 bg-white/15 px-2 py-0.5 text-[11px] font-bold text-[#FDE68A] tabular-nums">
            ${activityAlbums.length > 0 ? `${activityAlbums.length} อัลบั้ม` : 'Google Drive'}
          </span>
        </h2>
        <div class="flex flex-wrap items-center gap-1.5">
          <button type="button" id="home-randomize-albums-btn" class="km-btn-hero-ghost whitespace-nowrap shrink-0">
            ${iconSvg('sparkles', 'h-3.5 w-3.5 text-[#FDE68A]')}
            <span>สุ่มหน้าปก</span>
          </button>
          <button type="button" id="home-sync-albums-btn" class="km-btn-hero-ghost whitespace-nowrap shrink-0">
            ${iconSvg('refresh-cw', `h-3.5 w-3.5 text-[#FDE68A] ${isSyncingAlbums ? 'animate-spin' : ''}`)}
            <span>ซิงค์ Drive</span>
          </button>
          <a id="home-open-drive-btn" href="${escapeHtml(rootDriveUrl)}" target="_blank" rel="noopener noreferrer" class="km-btn-hero-gold whitespace-nowrap shrink-0">
            <span>เปิด Google Drive</span>
            ${iconSvg('external-link', 'h-3.5 w-3.5')}
          </a>
        </div>
      </div>
      <div id="activityGalleryGrid" class="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 md:grid-cols-4"></div>
    </section>`;

    const heroBannerSrc = safeUrl(state.profile.bannerUrl || HOME_BANNER_URL, HOME_BANNER_URL);
    const allKmCatalog = buildHomeKmCatalogEntries(state.topics, 'all', '');

    const renderKmCardsHtml = () => {
      const entries = buildHomeKmCatalogEntries(state.topics, homeKmCategory, homeKmSearch);
      if (entries.length === 0) {
        return `<div class="col-span-full flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D5B9E1] bg-[#FAF6FB]/60 px-4 py-10 text-center">
          <p class="m-0 text-sm font-semibold text-[#2A0F35]">ไม่พบรายการความรู้หรือหลักฐานที่ตรงกับคำค้นหา</p>
          <p class="mt-1 text-xs text-zinc-600">ลองเปลี่ยนหมวดหมู่หรือล้างคำค้นหาเพื่อดูรายการทั้งหมด</p>
          <button type="button" id="home-km-reset-btn" class="km-btn-secondary mt-3">แสดงรายการทั้งหมด</button>
        </div>`;
      }
      return entries
        .map((entry) => {
          const catTone =
            entry.category === 'articles'
              ? 'text-[#742B90]'
              : entry.category === 'innovations'
                ? 'text-emerald-700'
                : 'text-amber-700';
          const submenuAttr = entry.subMenu ? ` data-open-submenu="${escapeHtml(entry.subMenu)}"` : '';
          return `<article class="group flex flex-col justify-between rounded-xl border border-[#D5B9E1]/85 bg-white p-4 transition hover:border-[#742B90] hover:bg-[#FAF6FB]/45">
            <div>
              <div class="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                <span class="${catTone}">${escapeHtml(entry.categoryLabel)}</span>
                <span aria-hidden="true" class="text-zinc-400">·</span>
                <span class="text-zinc-500">${escapeHtml(entry.kicker)}</span>
              </div>
              <h3 class="mt-1.5 font-display text-sm font-bold leading-snug text-[#2A0F35] group-hover:text-[#742B90]">
                ${escapeHtml(entry.title)}
              </h3>
              <p class="mt-1.5 text-xs leading-relaxed text-zinc-600 line-clamp-3">
                ${escapeHtml(entry.summary)}
              </p>
            </div>
            <div class="mt-4 flex items-center justify-between gap-2 border-t border-[#F1E8F6] pt-3">
              <span class="text-[11px] font-medium text-zinc-500 tabular-nums">
                ${entry.evidenceCount} หลักฐาน${entry.attachmentCount > 0 ? ` · ${entry.attachmentCount} ไฟล์แนบ` : ''}
              </span>
              <button
                type="button"
                data-open-topic="${escapeHtml(entry.topicId)}"${submenuAttr}
                class="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#742B90] hover:underline whitespace-nowrap"
              >
                <span>${escapeHtml(entry.actionLabel)}</span>
                ${iconSvg('arrow-right', 'h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5')}
              </button>
            </div>
          </article>`;
        })
        .join('');
    };

    const kmHubHtml = `<section id="home-km-hub" aria-label="คลังความรู้และหลักฐานผลงาน KM" class="km-card scroll-mt-20">
      <div class="km-card-head-soft">
        <div class="min-w-0">
          <h2 class="km-h2 flex items-center gap-2">
            ${iconSvg('book-open', 'h-4 w-4 shrink-0 text-[#742B90]')}
            <span>คลังความรู้และหลักฐานผลงาน KM</span>
          </h2>
          <p class="mt-0.5 text-xs text-zinc-600">จำแนกตาม 3 หมวดหลัก: บทความและองค์ความรู้ · นวัตกรรมการสอน · การประเมินผลงานและ PA</p>
        </div>
        <span id="home-km-count" class="text-xs font-semibold text-[#6B4A7A] tabular-nums whitespace-nowrap">
          แสดง ${allKmCatalog.length} / ${allKmCatalog.length} รายการ
        </span>
      </div>
      <div class="flex flex-col gap-3 border-b border-[#E7D8EF] bg-white px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
        <div class="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="ตัวกรองหมวดหมู่ KM">
          ${HOME_KM_PILLAR_TABS.map((tab) => {
            const count =
              tab.id === 'all'
                ? allKmCatalog.length
                : allKmCatalog.filter((it) => it.category === tab.id).length;
            const active = homeKmCategory === tab.id;
            return `<button
              type="button"
              role="tab"
              aria-selected="${active ? 'true' : 'false'}"
              data-home-km-tab="${escapeHtml(tab.id)}"
              class="whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'border-[#742B90] bg-[#742B90] text-white'
                  : 'border-[#D5B9E1] bg-[#FAF6FB] text-[#431853] hover:bg-[#F4ECF7]'
              }"
            >
              <span>${escapeHtml(tab.label)}</span>
              <span class="ml-1 tabular-nums opacity-85">(${count})</span>
            </button>`;
          }).join('')}
        </div>
        <div class="relative w-full lg:w-72 shrink-0">
          <label for="home-km-search" class="sr-only">ค้นหาบทความ นวัตกรรมการสอน หรือหลักฐานประเมินผลงาน</label>
          <span class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-400">
            ${iconSvg('search', 'h-3.5 w-3.5')}
          </span>
          <input
            id="home-km-search"
            type="search"
            value="${escapeHtml(homeKmSearch)}"
            placeholder="ค้นหาบทความ นวัตกรรม หรือผลประเมิน..."
            class="km-input !mt-0 pl-9 text-xs"
          />
        </div>
      </div>
      <div id="home-km-grid" class="grid gap-3.5 bg-[#FAF6FB]/45 p-4 sm:p-5 md:grid-cols-2 xl:grid-cols-3">
        ${renderKmCardsHtml()}
      </div>
    </section>`;

    const homeHeroHtml = `<section class="km-hero">
      <div class="relative aspect-[2170/725] w-full overflow-hidden bg-[#5B2072]">
        <img
          src="${escapeHtml(heroBannerSrc || '/assets/aistudio/Nakhonsawan_Teacher_Banner_29300ee6.png')}"
          alt="แบนเนอร์ระบบจัดการความรู้ Teacher KMS ${escapeHtml(state.profile.fullName)} โรงเรียนนครสวรรค์"
          referrerpolicy="no-referrer"
          class="h-full w-full object-cover object-center"
        />
      </div>
      <div class="flex flex-col justify-between gap-4 border-t border-[#E7D8EF] bg-white px-5 py-4 sm:px-6 sm:py-5 lg:flex-row lg:items-center">
        <div class="min-w-0 space-y-1.5">
          <p class="m-0 text-xs font-bold tracking-wide text-[#742B90]">
            ${escapeHtml(state.profile.schoolName)} · ${escapeHtml(subjectGroupShort)} · ภาคเรียนที่ 2/2569
          </p>
          <h1 class="m-0 font-display text-xl font-bold tracking-tight text-[#2A0F35] sm:text-2xl">
            ระบบจัดการความรู้ (KM) และคลังหลักฐานผลงานครู
          </h1>
          <p class="m-0 max-w-3xl text-sm leading-relaxed text-zinc-600">
            รวบรวมองค์ความรู้ทางการสอน นวัตกรรมการจัดการเรียนรู้ การประเมินผลผู้เรียน และหลักฐานประกอบการประเมิน PA ของ ${escapeHtml(state.profile.fullName)}
          </p>
        </div>
        <div class="flex shrink-0 flex-wrap items-center gap-2">
          <button type="button" data-home-jump="home-km-hub" class="km-btn-primary whitespace-nowrap shrink-0">
            ${iconSvg('book-open', 'h-3.5 w-3.5')}
            <span>สำรวจคลังความรู้ KM</span>
          </button>
          <button type="button" data-nav="dashboard" class="km-btn-secondary whitespace-nowrap shrink-0">
            ${iconSvg('layout-dashboard', 'h-3.5 w-3.5')}
            <span>Dashboard บูรณาการ</span>
          </button>
          <button type="button" data-home-jump="home-section-schedule" class="km-btn-secondary whitespace-nowrap shrink-0">
            ${iconSvg('calendar', 'h-3.5 w-3.5')}
            <span>ตารางสอน 2/2569</span>
          </button>
        </div>
      </div>
      <div class="km-hero-foot grid grid-cols-1 divide-y divide-[#E7D8EF] !p-0 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        <button type="button" data-nav="profile-personal" class="group flex items-center gap-3 px-4 py-3 text-left transition hover:bg-white/80">
          <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#742B90]/10 text-[#742B90] transition-colors group-hover:bg-[#742B90] group-hover:text-white">
            ${iconSvg('user', 'h-4 w-4')}
          </span>
          <span class="block min-w-0 flex-1">
            <span class="block truncate text-xs font-bold text-[#2A0F35]">${escapeHtml(state.profile.fullName)}</span>
            <span class="mt-0.5 block truncate text-[11px] font-medium text-zinc-600">ครูผู้สอน · ${escapeHtml(subjectGroupShort)}</span>
          </span>
        </button>

        <button type="button" data-nav="home-schedule" class="group flex items-center gap-3 px-4 py-3 text-left transition hover:bg-white/80">
          <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#742B90]/10 text-[#742B90] transition-colors group-hover:bg-[#742B90] group-hover:text-white">
            ${iconSvg('calendar', 'h-4 w-4')}
          </span>
          <span class="block min-w-0 flex-1">
            <span class="block truncate text-xs font-bold text-[#2A0F35] tabular-nums">ตารางสอน 2/2569 (${teachingPeriodCount} คาบ)</span>
            <span class="mt-0.5 block truncate text-[11px] font-medium text-zinc-600 tabular-nums">รวม ${state.schedule.length} รายการ · ${summary.totalTeachingHours} ชม./สัปดาห์</span>
          </span>
        </button>

        <button type="button" data-open-syllabus="S22107" class="group flex items-center gap-3 px-4 py-3 text-left transition hover:bg-white/80">
          <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#742B90]/10 text-[#742B90] transition-colors group-hover:bg-[#742B90] group-hover:text-white">
            ${iconSvg('book-open', 'h-4 w-4')}
          </span>
          <span class="block min-w-0 flex-1">
            <span class="block truncate text-xs font-bold text-[#2A0F35]">รายวิชา ส22107</span>
            <span class="mt-0.5 block truncate text-[11px] font-medium text-zinc-600 tabular-nums">เศรษฐศาสตร์ 2 (ม.2 · ${s22Count} คาบ)</span>
          </span>
        </button>

        <button type="button" data-open-syllabus="S23105" class="group flex items-center gap-3 px-4 py-3 text-left transition hover:bg-white/80">
          <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#742B90]/10 text-[#742B90] transition-colors group-hover:bg-[#742B90] group-hover:text-white">
            ${iconSvg('award', 'h-4 w-4')}
          </span>
          <span class="block min-w-0 flex-1">
            <span class="block truncate text-xs font-bold text-[#2A0F35]">รายวิชา ส23105</span>
            <span class="mt-0.5 block truncate text-[11px] font-medium text-zinc-600 tabular-nums">ศาสนา ศีลธรรมฯ 6 (ม.3 · ${s23Count} คาบ)</span>
          </span>
        </button>
      </div>
    </section>`;

    container.innerHTML = `<div class="km-page">
      ${homeHeroHtml}

      ${kpiStripHtml}

      ${analyticsGridHtml}

      ${kmHubHtml}

      <section id="home-section-schedule" class="km-card scroll-mt-20">
        <div class="km-card-head">
          <h2 class="km-h2-white flex items-center gap-2">
            ${iconSvg('calendar', 'h-4 w-4 text-[#FDE68A]')}
            <span>ตารางสอน ภาคเรียนที่ 2 ปีการศึกษา 2569 (${teachingPeriodCount} คาบสอน · ${summary.totalTeachingHours} ชม./สัปดาห์)</span>
          </h2>
          <button type="button" data-nav="home-schedule" class="km-btn-hero-ghost shrink-0 whitespace-nowrap">ดูและจัดการตารางสอน</button>
        </div>
        <div class="overflow-x-auto p-4">${briefScheduleHtml}</div>
      </section>

      ${pdfStripHtml}

      ${photosHtml}
    </div>`;

    const refreshHomeDashModulesTable = () => {
      const tbody = container.querySelector('#home-dash-modules-tbody');
      const countEl = container.querySelector('#home-dash-mod-count');
      const filteredList = filterDashboardModules(homeDashModuleFilter);
      if (tbody) {
        tbody.innerHTML = renderDashModulesRowsHtml(homeDashModuleFilter);
      }
      if (countEl) {
        countEl.textContent = `แสดง ${filteredList.length} / ${summary.totalModules} หมวด`;
      }
      container.querySelectorAll('[data-home-dash-filter]').forEach((tabBtn) => {
        const isAct = tabBtn.dataset.homeDashFilter === homeDashModuleFilter;
        tabBtn.setAttribute('aria-selected', isAct ? 'true' : 'false');
        tabBtn.className = `whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
          isAct
            ? 'border-[#742B90] bg-[#742B90] text-white'
            : 'border-[#D5B9E1] bg-[#FAF6FB] text-[#431853] hover:bg-[#F4ECF7]'
        }`;
      });
    };

    container.querySelectorAll('[data-home-dash-filter]').forEach((btn) => {
      btn.onclick = () => {
        homeDashModuleFilter = btn.dataset.homeDashFilter || 'all';
        refreshHomeDashModulesTable();
      };
    });

    const refreshHomeKmGrid = () => {
      const gridEl = container.querySelector('#home-km-grid');
      const countEl = container.querySelector('#home-km-count');
      if (gridEl) {
        gridEl.innerHTML = renderKmCardsHtml();
      }
      if (countEl) {
        const filteredLen = buildHomeKmCatalogEntries(state.topics, homeKmCategory, homeKmSearch).length;
        countEl.textContent = `แสดง ${filteredLen} / ${allKmCatalog.length} รายการ`;
      }
      container.querySelectorAll('[data-home-km-tab]').forEach((tabBtn) => {
        const isActive = tabBtn.dataset.homeKmTab === homeKmCategory;
        tabBtn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        tabBtn.className = `whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
          isActive
            ? 'border-[#742B90] bg-[#742B90] text-white'
            : 'border-[#D5B9E1] bg-[#FAF6FB] text-[#431853] hover:bg-[#F4ECF7]'
        }`;
      });
      const resetBtn = container.querySelector('#home-km-reset-btn');
      if (resetBtn) {
        resetBtn.onclick = () => {
          homeKmCategory = 'all';
          homeKmSearch = '';
          const searchInput = container.querySelector('#home-km-search');
          if (searchInput) searchInput.value = '';
          refreshHomeKmGrid();
        };
      }
    };

    container.querySelectorAll('[data-home-km-tab]').forEach((btn) => {
      btn.onclick = () => {
        homeKmCategory = btn.dataset.homeKmTab || 'all';
        refreshHomeKmGrid();
      };
    });

    const kmSearchInput = container.querySelector('#home-km-search');
    if (kmSearchInput) {
      kmSearchInput.oninput = () => {
        homeKmSearch = kmSearchInput.value || '';
        refreshHomeKmGrid();
      };
    }

    const resetBtnInit = container.querySelector('#home-km-reset-btn');
    if (resetBtnInit) {
      resetBtnInit.onclick = () => {
        homeKmCategory = 'all';
        homeKmSearch = '';
        if (kmSearchInput) kmSearchInput.value = '';
        refreshHomeKmGrid();
      };
    }

    container.querySelectorAll('[data-open-syllabus]').forEach((btn) => {
      btn.onclick = () => {
        const tab = btn.dataset.openSyllabus;
        if (tab === 'S22107' || tab === 'S23105') {
          setActiveSyllabusTab(tab);
          setActiveLessonSubMenu('syllabus');
          actions.openTopic('d1-lesson-plan', false);
        }
      };
    });

    container.querySelectorAll('[data-open-lesson-subject]').forEach((btn) => {
      btn.onclick = () => {
        const sub = btn.dataset.openLessonSubject;
        if (sub === 'S22107' || sub === 'S23105') {
          setActiveLessonSubject(sub);
          setActiveLessonSubMenu('plans');
          actions.openTopic('d1-lesson-plan', false);
        }
      };
    });

    container.querySelectorAll('[data-home-sch-filter]').forEach((btn) => {
      btn.onclick = () => {
        const next = btn.dataset.homeSchFilter;
        if (next) {
          homeScheduleFilter = next;
          render();
        }
      };
    });

    container.querySelectorAll('[data-home-jump]').forEach((btn) => {
      btn.onclick = () => {
        const targetId = btn.dataset.homeJump;
        if (!targetId) return;
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };
    });

    const syncBtnIcon = container.querySelector('#home-sync-albums-btn svg');
    if (syncBtnIcon) {
      syncBtnIcon.id = 'home-sync-albums-icon';
    }

    container.querySelector('#home-randomize-albums-btn')?.addEventListener('click', () => {
      randomizeActivityCovers();
    });

    container.querySelector('#home-sync-albums-btn')?.addEventListener('click', () => {
      void fetchActivityAlbumsFromCloud(true);
    });

    renderActivityAlbumsGrid();
  };

  render();
  startRealtimeAlbumSync();
  void fetchActivityAlbumsFromCloud(false);
}

export function mountScheduleView(container, actions) {
  let editingSlot = null;
  let detailFilter = 'all';

  const render = () => {
    const state = actions.getState();
    const getSlot = (day, period) => getScheduleSlot(state.schedule, day, period);

    const s22Count = state.schedule.filter((s) => s.subjectCode.includes('ส22107')).length;
    const s23Count = state.schedule.filter((s) => s.subjectCode.includes('ส23105')).length;
    const otherCount = state.schedule.length - s22Count - s23Count;

    const isEmbed = Boolean(actions?.isEmbedMode?.());

    const refImageHtml = state.scheduleReferenceUrl
      ? `<div class="rounded-xl border border-zinc-200 bg-white p-4">
          <div class="mb-3 flex items-center justify-between">
            <span class="text-sm font-semibold text-black">ภาพตารางสอนต้นฉบับ (ภาคเรียนที่ 2 ปีการศึกษา 2569)</span>
            ${
              isEmbed
                ? ''
                : '<button type="button" id="sch-remove-ref-img" class="text-xs font-medium text-red-600 hover:underline">นำภาพอ้างอิงออก</button>'
            }
          </div>
          <img src="${escapeHtml(safeUrl(state.scheduleReferenceUrl))}" alt="ตารางสอน ภาคเรียนที่ 2 ปีการศึกษา 2569 นางสาวพัชรา ทาเอื้อ" class="max-h-[460px] w-full rounded-lg border border-zinc-200 object-contain bg-zinc-50" />
        </div>`
      : '';

    const tableRowsHtml = SCHEDULE_DAYS.map((day) => {
      const cells = SCHEDULE_PERIODS.map((p) => {
        const slot = getSlot(day, p.num);
        const content = slot
          ? `<span class="block font-mono text-[11px] font-bold text-[#742B90] truncate">${escapeHtml(slot.subjectCode)}</span>
             <span class="block line-clamp-2 text-[11px] font-medium leading-snug text-black">${escapeHtml(slot.subjectName)}</span>
             <span class="flex items-center justify-between gap-1 text-[10px] text-zinc-600 tabular-nums">
               <span class="truncate">${escapeHtml(slot.classroom)}</span>
               <span class="shrink-0">${escapeHtml(slot.room)}</span>
             </span>`
          : `<span class="m-auto text-[11px]">+ เพิ่มคาบ</span>`;

        const isMatched = slot ? matchesScheduleFilter(slot, detailFilter) : true;
        const boxClass = slot
          ? detailFilter !== 'all'
            ? isMatched
              ? 'border-2 border-[#742B90] bg-[#F4ECF7] text-black shadow-xs'
              : 'border border-zinc-200 bg-zinc-50 text-zinc-400 opacity-35'
            : slot.isActivity
              ? 'border border-zinc-300 bg-zinc-100 text-black hover:border-[#742B90]'
              : 'border border-[#742B90]/25 bg-[#F7F1FA] text-black hover:border-[#742B90]'
          : 'border border-dashed border-zinc-200 bg-white text-zinc-400 hover:border-[#742B90] hover:text-[#742B90]';

        return `<td class="p-1.5 align-top">
          ${
            isEmbed
              ? `<div class="flex min-h-[86px] w-full flex-col justify-between rounded-lg p-2 text-left ${boxClass}">${
                  slot ? content : '<span class="m-auto text-[11px] text-zinc-300">—</span>'
                }</div>`
              : `<button
            type="button"
            data-sch-day="${escapeHtml(day)}"
            data-sch-period="${p.num}"
            data-sch-time="${escapeHtml(p.time)}"
            title="${slot ? escapeHtml(`${slot.subjectCode} ${slot.subjectName}`) : 'เพิ่มคาบเรียน'}"
            class="flex min-h-[86px] w-full flex-col justify-between rounded-lg p-2 text-left transition-colors ${boxClass}"
          >${content}</button>`
          }
        </td>`;
      }).join('');

      return `<tr class="divide-x divide-zinc-200">
        <th scope="row" class="bg-zinc-50 px-3 py-4 text-left font-bold text-black whitespace-nowrap">${escapeHtml(day)}</th>
        ${cells}
      </tr>`;
    }).join('');

    const modalHtml = editingSlot
      ? `<div class="fixed inset-0 z-50 flex items-center justify-center bg-[#2A0F35]/60 backdrop-blur-xs p-4" role="dialog" aria-modal="true" aria-labelledby="sch-modal-title">
          <form id="sch-cell-form" class="w-full max-w-md space-y-4 rounded-2xl border border-[#B98CCA] bg-white p-6 shadow-xl">
            <h2 id="sch-modal-title" class="km-h2">
              แก้ไขตารางสอน · วัน${escapeHtml(editingSlot.day)} คาบที่ ${editingSlot.period} (${escapeHtml(editingSlot.timeRange)})
            </h2>
            <div id="sch-cell-err" class="hidden rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700"></div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label for="sch-code" class="km-label">รหัสวิชา / กิจกรรม</label>
                <input id="sch-code" type="text" value="${escapeHtml(editingSlot.subjectCode)}" class="km-input" />
              </div>
              <div>
                <label for="sch-room" class="km-label">ห้องเรียน</label>
                <input id="sch-room" type="text" value="${escapeHtml(editingSlot.room)}" class="km-input" />
              </div>
            </div>
            <div>
              <label for="sch-name" class="km-label">ชื่อรายวิชา / กิจกรรม</label>
              <input id="sch-name" type="text" value="${escapeHtml(editingSlot.subjectName)}" class="km-input" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label for="sch-class" class="km-label">ชั้นเรียน</label>
                <input id="sch-class" type="text" value="${escapeHtml(editingSlot.classroom)}" class="km-input" />
              </div>
              <div class="flex items-end pb-2">
                <label for="sch-activity" class="flex items-center gap-2 text-xs font-semibold text-[#431853]">
                  <input id="sch-activity" type="checkbox" ${editingSlot.isActivity ? 'checked' : ''} class="h-4 w-4 accent-[#742B90]" />
                  คาบกิจกรรม / PLC
                </label>
              </div>
            </div>
            <div class="flex items-center justify-between pt-2">
              ${
                editingSlot.subjectCode
                  ? '<button type="button" id="sch-clear-cell" class="text-xs font-semibold text-red-600 hover:underline">ลบคาบนี้</button>'
                  : '<span></span>'
              }
              <div class="flex gap-2">
                <button type="button" id="sch-cancel-cell" class="km-btn-secondary">ยกเลิก</button>
                <button type="submit" class="km-btn-primary">บันทึก</button>
              </div>
            </div>
          </form>
        </div>`
      : '';

    const scheduleHeroHtml = renderPageHeroHeaderHtml({
      eyebrowHtml: `${iconSvg('calendar', 'h-3.5 w-3.5 text-[#FDE68A]')}<span>PROFILE · ตารางสอนภาคเรียนที่ 2 ปีการศึกษา 2569 · จำนวนคาบสอน 17 คาบ</span>`,
      titleHtml: `ตารางสอน ${escapeHtml(state.profile.fullName)}`,
      subtitleHtml: `<p class="m-0">${escapeHtml(state.profile.subjectGroup)}${
        isEmbed ? '' : ' · คลิกที่ช่องคาบเรียนใดก็ได้เพื่อเพิ่มหรือแก้ไขรายวิชา หรือแนบภาพต้นฉบับตารางสอน'
      }</p>`,
      actionsHtml: isEmbed
        ? ''
        : `<label for="sch-ref-upload" class="km-btn-hero-gold">
            ${iconSvg('upload', 'h-4 w-4')}
            <span>แนบไฟล์ภาพตารางสอน</span>
            <input id="sch-ref-upload" type="file" accept="image/*" class="sr-only" />
          </label>`,
    });

    container.innerHTML = `<div class="km-page">
      ${scheduleHeroHtml}

      ${refImageHtml}

      <section class="km-card">
        <div class="km-card-head-soft">
          <h2 class="km-h2">ตารางสอนรายคาบ (จันทร์ – ศุกร์)</h2>
          <div class="flex flex-wrap items-center gap-1.5 text-xs">
            <span class="font-semibold text-[#6B4A7A]">ตัวกรอง:</span>
            ${[
              { id: 'all', label: `ทั้งหมด (${state.schedule.length})` },
              { id: 'ส22107', label: `ส22107 ม.2 (${s22Count})` },
              { id: 'ส23105', label: `ส23105 ม.3 (${s23Count})` },
              { id: 'other', label: `ส20232 / กิจกรรม (${otherCount})` },
            ]
              .map(
                (f) => `<button type="button" data-detail-sch-filter="${f.id}" class="rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                  detailFilter === f.id
                    ? 'border-[#742B90] bg-[#742B90] text-white'
                    : 'border-[#D5B9E1] bg-white text-[#431853] hover:bg-[#F4ECF7]'
                }">${escapeHtml(f.label)}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="km-card-body space-y-3">
          <div class="km-table-wrap">
            <table class="km-table min-w-[1080px]">
              <caption class="sr-only">ตารางสอนรายคาบ ภาคเรียนที่ 2 ปีการศึกษา 2569</caption>
              <thead>
                <tr>
                  <th scope="col" class="w-24 border-r border-white/20 text-left whitespace-nowrap">วัน / คาบ</th>
                  ${SCHEDULE_PERIODS.map(
                    (p) => `<th scope="col" class="border-r border-white/20 px-2 py-2.5 text-center last:border-r-0">
                      <span class="block tabular-nums whitespace-nowrap">${p.num}</span>
                      <span class="mt-0.5 block font-mono text-[11px] font-normal text-white/85 tabular-nums whitespace-nowrap">${p.time}</span>
                    </th>`
                  ).join('')}
                </tr>
              </thead>
              <tbody>${tableRowsHtml}</tbody>
            </table>
          </div>
          <p class="text-xs text-zinc-600">หมายเหตุ: ตารางเรียน ทดลองใช้งาน ระหว่างวันที่ 26 - 30 ตุลาคม 2569 (ปรับปรุงแก้ไข ณ วันที่ 24 ต.ค. 69)</p>
        </div>
      </section>
      ${modalHtml}
    </div>`;

    container.querySelectorAll('[data-detail-sch-filter]').forEach((btn) => {
      btn.onclick = () => {
        const next = btn.dataset.detailSchFilter;
        if (next) {
          detailFilter = next;
          render();
        }
      };
    });

    const refUpload = container.querySelector('#sch-ref-upload');
    if (refUpload) {
      refUpload.onchange = async () => {
        const file = refUpload.files?.[0];
        if (!file) return;
        const dataUrl = await readFileAsDataUrl(file);
        actions.updateScheduleImage(dataUrl);
      };
    }

    const removeRefBtn = container.querySelector('#sch-remove-ref-img');
    if (removeRefBtn) {
      removeRefBtn.onclick = () => actions.updateScheduleImage('');
    }

    container.querySelectorAll('[data-sch-day]').forEach((btn) => {
      btn.onclick = () => {
        const day = btn.dataset.schDay;
        const period = Number(btn.dataset.schPeriod);
        const timeRange = btn.dataset.schTime || '';
        const existing = getSlot(day, period);
        editingSlot = existing
          ? { ...existing }
          : {
              id: `sc-${Date.now()}`,
              day,
              period,
              timeRange,
              subjectCode: '',
              subjectName: '',
              classroom: '',
              room: '',
              isActivity: false,
            };
        render();
      };
    });

    const cellForm = container.querySelector('#sch-cell-form');
    if (cellForm && editingSlot) {
      const currentEditing = editingSlot;
      cellForm.onsubmit = (e) => {
        e.preventDefault();
        const subjectCode = container.querySelector('#sch-code')?.value.trim() ?? '';
        const subjectName = container.querySelector('#sch-name')?.value.trim() ?? '';
        const classroom = container.querySelector('#sch-class')?.value.trim() ?? '';
        const room = container.querySelector('#sch-room')?.value.trim() ?? '';
        const isActivity = Boolean(container.querySelector('#sch-activity')?.checked);
        const errEl = container.querySelector('#sch-cell-err');

        if (!subjectCode || !subjectName) {
          if (errEl) {
            errEl.textContent = 'กรุณาระบุรหัสวิชาและชื่อวิชา';
            errEl.classList.remove('hidden');
          }
          return;
        }
        const filtered = state.schedule.filter(
          (s) => !(s.day === currentEditing.day && s.period === currentEditing.period)
        );
        const updated = {
          ...currentEditing,
          subjectCode,
          subjectName,
          classroom,
          room,
          isActivity,
        };
        editingSlot = null;
        actions.updateSchedule([...filtered, updated]);
      };

      const clearBtn = container.querySelector('#sch-clear-cell');
      if (clearBtn) {
        clearBtn.onclick = () => {
          const filtered = state.schedule.filter(
            (s) => !(s.day === currentEditing.day && s.period === currentEditing.period)
          );
          editingSlot = null;
          actions.updateSchedule(filtered);
        };
      }

      const cancelBtn = container.querySelector('#sch-cancel-cell');
      if (cancelBtn) {
        cancelBtn.onclick = () => {
          editingSlot = null;
          render();
        };
      }
    }
  };

  render();
}

export function mountWorkloadView(container, actions) {
  const render = () => {
    const isEmbed = Boolean(actions?.isEmbedMode?.());
    const workload = actions.getState().workload;
    const totalHours = workload.reduce((sum, item) => sum + item.hoursPerWeek, 0);

    const rowsHtml = workload
      .map(
        (item) => `<tr>
          <td class="font-semibold text-[#742B90]">${escapeHtml(item.category)}</td>
          <td class="font-bold text-[#2A0F35]">${escapeHtml(item.taskTitle)}</td>
          <td class="text-zinc-600">${escapeHtml(item.detail)}</td>
          <td class="text-right font-mono font-bold text-[#2A0F35] tabular-nums">${item.hoursPerWeek}</td>
          ${
            isEmbed
              ? ''
              : `<td class="text-right">
            <button type="button" data-wl-del="${escapeHtml(item.id)}" aria-label="ลบภาระงาน ${escapeHtml(item.taskTitle)}" class="rounded-lg p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600">
              ${iconSvg('trash-2', 'h-4 w-4')}
            </button>
          </td>`
          }
        </tr>`
      )
      .join('');

    const addFormHtml = isEmbed
      ? ''
      : `<section class="km-card">
      <div class="km-card-head-soft">
        <h2 class="km-h2">เพิ่มรายการภาระงาน</h2>
      </div>
      <form id="wl-add-form" class="km-card-body space-y-4">
        <div id="wl-err" class="hidden rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700"></div>
        <div class="grid gap-3 sm:grid-cols-4">
          <select id="wl-cat" aria-label="หมวดภาระงาน" class="km-input mt-0">
            <option value="1. งานสอนตามตารางสอน">1. งานสอนตามตารางสอน</option>
            <option value="2. งานส่งเสริมและสนับสนุนการจัดการเรียนรู้">2. งานส่งเสริมและสนับสนุนการจัดการเรียนรู้</option>
            <option value="3. งานพัฒนาตนเองและวิชาชีพ (PLC)">3. งานพัฒนาตนเองและวิชาชีพ (PLC)</option>
            <option value="4. งานตอบสนองนโยบายและจุดเน้นโรงเรียน">4. งานตอบสนองนโยบายและจุดเน้นโรงเรียน</option>
          </select>
          <input id="wl-title" type="text" aria-label="ชื่องานหรือรายวิชา" placeholder="ชื่องาน / รายวิชา" class="km-input mt-0" />
          <input id="wl-detail" type="text" aria-label="รายละเอียดเพิ่มเติม" placeholder="รายละเอียดเพิ่มเติม" class="km-input mt-0" />
          <div class="flex gap-2">
            <input id="wl-hours" type="number" min="0.5" step="0.5" value="2" aria-label="จำนวนชั่วโมงต่อสัปดาห์" class="km-input mt-0 w-24 tabular-nums" />
            <button type="submit" class="km-btn-primary flex-1">
              ${iconSvg('plus', 'h-4 w-4')}
              <span>เพิ่ม</span>
            </button>
          </div>
        </div>
      </form>
    </section>`;

    const workloadHeroHtml = renderPageHeroHeaderHtml({
      eyebrowHtml: `${iconSvg('clipboard-list', 'h-3.5 w-3.5 text-[#FDE68A]')}<span>PROFILE · ภาระงานครู</span>`,
      titleHtml: 'สรุปภาระงานตามมาตรฐานตำแหน่ง (ก.ค.ศ.)',
      subtitleHtml: '<p class="m-0">ชั่วโมงปฏิบัติงานสอนและงานสนับสนุนการจัดการเรียนรู้รายสัปดาห์</p>',
      actionsHtml: `<div class="km-btn-hero-gold cursor-default tabular-nums">
        ${iconSvg('clock', 'h-4 w-4')}
        <span>รวม ${totalHours} ชั่วโมง / สัปดาห์</span>
      </div>`,
    });

    container.innerHTML = `<div class="km-page">
      ${workloadHeroHtml}

      <section class="km-card">
        <div class="km-card-head-soft">
          <h2 class="km-h2">รายการภาระงานประจำสัปดาห์</h2>
          <span class="text-xs font-semibold text-[#742B90] tabular-nums">${workload.length} รายการ</span>
        </div>
        <div class="km-card-body">
          <div class="km-table-wrap">
            <table class="km-table">
              <caption class="sr-only">สรุปภาระงานครูประจำสัปดาห์ตามมาตรฐานตำแหน่ง ก.ค.ศ.</caption>
              <thead>
                <tr>
                  <th scope="col">หมวดภาระงาน</th>
                  <th scope="col">รายการปฏิบัติงาน</th>
                  <th scope="col">รายละเอียด</th>
                  <th scope="col" class="text-right">ชม./สัปดาห์</th>
                  ${isEmbed ? '' : '<th scope="col" class="text-right">ลบ</th>'}
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        </div>
      </section>
      ${addFormHtml}
    </div>`;

    const form = container.querySelector('#wl-add-form');
    if (form) {
      form.onsubmit = (e) => {
        e.preventDefault();
        const cat = container.querySelector('#wl-cat')?.value ?? '1. งานสอนตามตารางสอน';
        const title = container.querySelector('#wl-title')?.value.trim() ?? '';
        const detail = container.querySelector('#wl-detail')?.value.trim() ?? '';
        const hoursRaw = container.querySelector('#wl-hours')?.value ?? '0';
        const errEl = container.querySelector('#wl-err');

        if (!title) {
          if (errEl) {
            errEl.textContent = 'กรุณาระบุชื่องานในภาระงาน';
            errEl.classList.remove('hidden');
          }
          return;
        }
        const hrs = Number(hoursRaw);
        if (Number.isNaN(hrs) || hrs <= 0) {
          if (errEl) {
            errEl.textContent = 'กรุณาระบุจำนวนชั่วโมงต่อสัปดาห์ให้ถูกต้อง';
            errEl.classList.remove('hidden');
          }
          return;
        }
        const nextItem = {
          id: `wl-${Date.now()}`,
          category: cat,
          taskTitle: title,
          hoursPerWeek: hrs,
          detail: detail || '-',
        };
        actions.updateWorkload([...workload, nextItem]);
      };
    }

    container.querySelectorAll('[data-wl-del]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.wlDel;
        actions.updateWorkload(workload.filter((w) => w.id !== id));
      };
    });
  };

  render();
}
