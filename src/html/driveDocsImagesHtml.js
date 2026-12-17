import {
  DRIVE_FOLDERS_CONFIG,
  enrichPhotoFoldersWithSubfolders,
  extractDriveFolderIdFromUrl,
  findBestSyncedCategory,
  loadCachedDriveRegistry,
  pickFolderCoverPhoto,
  syncDriveRegistryData,
} from '../utils/driveAlbums.js';
import { escapeHtml, renderPageHeroHeaderHtml, safeUrl } from './dom.js';
import { iconSvg } from './icons.js';
import { safeStorageGet } from '../utils/safeStorage.js';

const API_URL = DRIVE_FOLDERS_CONFIG.apiUrl;
const DEFAULT_FOLDER_INDEX = 0;
const FOLDERS = DRIVE_FOLDERS_CONFIG.folders;
const TOPIC_TO_FOLDER_INDEX = DRIVE_FOLDERS_CONFIG.topicToFolderIndex;

const topicSelectedIndexMap = {};

function getActiveAppsScriptApiUrl(overrideApiUrl = '') {
  const cleanOverride = String(overrideApiUrl || '').trim();
  if (cleanOverride && cleanOverride.startsWith('https://script.google.com/')) {
    return cleanOverride;
  }
  const saved = safeStorageGet('km_apps_script_api_url');
  if (saved && saved.startsWith('https://script.google.com/')) {
    return saved;
  }
  return API_URL;
}

function renderDriveDocsImagesInnerHtml(
  initialFolder,
  selectedIndex,
  selectId,
  embedded
) {
  const headerSelectorHtml = embedded
    ? ''
    : renderPageHeroHeaderHtml({
        tag: 'header',
        eyebrowHtml: 'GOOGLE DRIVE · EVIDENCE REGISTRY',
        titleHtml: escapeHtml(initialFolder?.title || 'คลังเอกสารและภาพหลักฐาน'),
        titleAttrs: 'data-ddi-heading',
        subtitleHtml: 'แสดงรายการเอกสารและภาพหลักฐานของโฟลเดอร์ที่เลือก',
        mediaHtml: `<span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-[#FDE68A] ring-1 ring-white/25 shadow-sm">
          ${iconSvg('folder-open', 'h-6 w-6')}
        </span>`,
        actionsHtml: `<label for="${escapeHtml(selectId)}" class="text-xs font-semibold text-[#FDE68A]">เลือกโฟลเดอร์:</label>
          <select
            id="${escapeHtml(selectId)}"
            data-ddi-select
            class="km-input !mt-0 !w-auto !py-1.5 !text-xs font-semibold cursor-pointer"
          >
            ${FOLDERS.map(
              (item, idx) =>
                `<option value="${idx}" ${idx === selectedIndex ? 'selected' : ''}>${escapeHtml(item.title)}</option>`
            ).join('')}
          </select>`,
      });

  const innerContent = `${headerSelectorHtml}

    <div data-ddi-status class="km-card km-card-body py-10 text-center text-sm font-medium text-[#6B4A7A]">
      กำลังซิงค์ข้อมูลจากระบบทะเบียนเอกสารและคลังภาพหลักฐาน...
    </div>

    <div data-ddi-content-wrapper class="space-y-5 hidden">
      <section class="km-card">
        <div class="km-card-head">
          <div class="min-w-0">
            <h2 data-ddi-docs-title class="km-h2-white">
              📄 รายการเอกสาร (ใช้การซิงค์ข้อมูล)
            </h2>
            <p data-ddi-docs-meta class="mt-0.5 text-[11px] text-[#F3E8FF] truncate">
              เชื่อมต่อข้อมูลจากระบบทะเบียนเอกสารและคลังภาพหลักฐาน (Config1)
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" data-ddi-widget-sync class="km-btn-hero-ghost">
              <span data-ddi-widget-sync-icon class="inline-flex text-[#FDE68A]">${iconSvg('refresh-cw', 'h-3.5 w-3.5')}</span>
              <span>ซิงค์ข้อมูล</span>
            </button>
            <a data-ddi-open-doc-drive href="#" target="_blank" rel="noopener noreferrer" class="km-btn-hero-gold">
              <span>เปิดโฟลเดอร์เอกสารใน Drive ↗</span>
            </a>
          </div>
        </div>

        <div class="km-card-body bg-[#FAF6FB]/60">
          <div data-ddi-docs-empty class="hidden km-subcard bg-[#F4ECF7]/75 py-8 text-center text-sm font-medium text-[#431853]">
            ไม่พบรายการเอกสารในหมวดหมู่นี้
          </div>

          <div data-ddi-docs-panel class="hidden">
            <div data-ddi-docs-tbody class="space-y-2"></div>
          </div>
        </div>
      </section>

      <section class="km-card">
        <div class="km-card-head">
          <div class="flex items-center gap-2 min-w-0">
            ${iconSvg('camera', 'h-4 w-4 shrink-0 text-[#FDE68A]')}
            <div class="min-w-0">
              <h2 data-ddi-images-title class="km-h2-white">
                🖼️ ภาพหลักฐาน (ใช้การซิงค์ข้อมูล)
              </h2>
              <p data-ddi-images-meta class="mt-0.5 text-[11px] text-[#F3E8FF] truncate">
                เชื่อมต่อข้อมูลจากระบบทะเบียนเอกสารและคลังภาพหลักฐาน (Config2)
              </p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" data-ddi-randomize-cover class="km-btn-hero-ghost">
              ${iconSvg('sparkles', 'h-3.5 w-3.5 text-[#FDE68A]')}
              <span>สุ่มหน้าปก</span>
            </button>
            <button type="button" data-ddi-images-sync class="km-btn-hero-ghost">
              <span data-ddi-images-sync-icon class="inline-flex text-[#FDE68A]">${iconSvg('refresh-cw', 'h-3.5 w-3.5')}</span>
              <span>ซิงค์ Drive</span>
            </button>
            <button type="button" data-ddi-open-all-photos class="hidden km-btn-hero-ghost">
              ${iconSvg('images', 'h-3.5 w-3.5 text-[#FDE68A]')}
              <span data-ddi-open-all-label>ดูรูปทั้งหมด</span>
            </button>
            <a data-ddi-open-img-drive href="#" target="_blank" rel="noopener noreferrer" class="km-btn-hero-gold">
              <span>เปิดโฟลเดอร์รูปภาพใน Drive ↗</span>
            </a>
          </div>
        </div>

        <div class="km-card-body bg-[#FAF6FB]/60">
          <div data-ddi-images-empty class="hidden km-subcard bg-[#F4ECF7]/75 py-8 text-center text-sm font-medium text-[#431853]">
            ไม่พบรูปภาพในหมวดหมู่นี้
          </div>

          <div data-ddi-images-panel class="hidden"></div>
        </div>
      </section>
    </div>`;

  const modalTitleId = `ddi-w-modal-title-${escapeHtml(selectId || 'default')}`;
  const galleryModalHtml = `<div
    data-ddi-widget-gallery-modal
    class="fixed inset-0 z-40 hidden bg-[#2A0F35]/75 backdrop-blur-xs items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
    aria-labelledby="${modalTitleId}"
  >
    <div class="bg-white rounded-2xl border border-[#B98CCA] max-w-5xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
      <div class="px-5 py-4 border-b border-[#E7D8EF] flex items-center justify-between gap-3 bg-[#FAF6FB]">
        <div class="min-w-0">
          <h2 id="${modalTitleId}" data-ddi-widget-modal-title class="font-display text-base sm:text-lg font-bold text-[#431853] truncate">
            คลังภาพหลักฐาน
          </h2>
          <p data-ddi-widget-modal-subtitle class="text-xs text-[#6B4A7A] mt-0.5">
            จำนวนภาพทั้งหมด 0 รูป
          </p>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <a
            data-ddi-widget-modal-drive
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 rounded-xl bg-[#FBBF24] px-3 py-2 text-xs font-bold text-[#2A0F35] shadow-xs transition hover:bg-[#F59E0B]"
          >
            ${iconSvg('external-link', 'w-3.5 h-3.5')}
            <span>เปิดใน Drive</span>
          </a>
          <button
            type="button"
            data-ddi-widget-modal-close
            class="p-2 text-[#6B4A7A] hover:text-[#431853] hover:bg-[#E7D8EF] rounded-lg transition cursor-pointer"
            aria-label="ปิดหน้าต่าง"
          >
            ${iconSvg('x', 'w-5 h-5')}
          </button>
        </div>
      </div>
      <div data-ddi-widget-modal-photos class="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 bg-[#FAF6FB]/60 flex-1"></div>
    </div>
  </div>`;

  const lightboxHtml = `<div
    data-ddi-lightbox-modal
    class="hidden fixed inset-0 z-50 bg-black/90 flex-col justify-between p-4 select-none"
    role="dialog"
    aria-modal="true"
    aria-label="หน้าต่างขยายภาพหลักฐาน"
  >
    <div class="flex items-center justify-between px-2 py-2 text-white">
      <div class="min-w-0 pr-4">
        <p data-ddi-lightbox-title class="text-sm font-semibold truncate"></p>
        <p data-ddi-lightbox-counter class="text-xs text-[#FDE68A] tabular-nums"></p>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <a data-ddi-lightbox-link href="#" target="_blank" rel="noopener noreferrer" class="px-3.5 py-1.5 rounded-lg bg-[#1a73e8] text-xs font-semibold hover:bg-[#1557b0]">
          เปิดต้นฉบับ ↗
        </a>
        <button type="button" data-ddi-lightbox-close class="px-3.5 py-1.5 rounded-lg bg-white/20 text-xs font-semibold hover:bg-white/30 cursor-pointer">
          ปิด (ESC)
        </button>
      </div>
    </div>
    <div class="relative flex-1 flex items-center justify-center overflow-hidden">
      <button type="button" data-ddi-lightbox-prev class="hidden absolute left-2 sm:left-4 p-3 rounded-full bg-white/15 hover:bg-[#742B90] text-white transition z-10 cursor-pointer" aria-label="ภาพก่อนหน้า">
        ${iconSvg('chevron-left', 'w-6 h-6')}
      </button>
      <img data-ddi-lightbox-img src="" alt="ภาพขยาย" referrerpolicy="no-referrer" class="max-w-[90vw] max-h-[78vh] rounded-xl shadow-2xl object-contain" />
      <button type="button" data-ddi-lightbox-next class="hidden absolute right-2 sm:right-4 p-3 rounded-full bg-white/15 hover:bg-[#742B90] text-white transition z-10 cursor-pointer" aria-label="ภาพถัดไป">
        ${iconSvg('chevron-right', 'w-6 h-6')}
      </button>
    </div>
    <div class="text-center py-2 text-xs text-white/70">ใช้ปุ่มลูกศรซ้าย/ขวา เพื่อเลื่อนดูภาพ หรือกด ESC เพื่อปิด</div>
  </div>`;

  if (embedded) {
    return `${innerContent}${galleryModalHtml}${lightboxHtml}`;
  }

  return `<div class="km-page">
    ${innerContent}
  </div>
  ${galleryModalHtml}
  ${lightboxHtml}`;
}

function mountDriveDocsImagesWidget(host, initialIndex, onSelectChange, options = {}) {
  const hasMappedFolder = typeof initialIndex === 'number' && initialIndex >= 0 && Boolean(FOLDERS[initialIndex]);
  let selectedIndex = hasMappedFolder ? initialIndex : DEFAULT_FOLDER_INDEX;
  let loadGeneration = 0;
  const initialFolder = hasMappedFolder ? FOLDERS[selectedIndex] : null;
  const topicMenuTitle = String(options.menuTitle || initialFolder?.title || '').trim();

  host.innerHTML = renderDriveDocsImagesInnerHtml(
    initialFolder || { title: topicMenuTitle || 'คลังเอกสารและภาพหลักฐาน' },
    selectedIndex,
    options.selectId,
    options.embedded
  );

  const selectEl = host.querySelector('[data-ddi-select]');
  const headingEl = host.querySelector('[data-ddi-heading]');
  const openDocDriveBtn = host.querySelector('[data-ddi-open-doc-drive]');
  const openImgDriveBtn = host.querySelector('[data-ddi-open-img-drive]');
  const statusBox = host.querySelector('[data-ddi-status]');
  const contentWrapper = host.querySelector('[data-ddi-content-wrapper]');

  const docsTitle = host.querySelector('[data-ddi-docs-title]');
  const docsMeta = host.querySelector('[data-ddi-docs-meta]');
  const docsEmpty = host.querySelector('[data-ddi-docs-empty]');
  const docsPanel = host.querySelector('[data-ddi-docs-panel]');
  const docsTbody = host.querySelector('[data-ddi-docs-tbody]');

  const imagesTitle = host.querySelector('[data-ddi-images-title]');
  const imagesMeta = host.querySelector('[data-ddi-images-meta]');
  const imagesEmpty = host.querySelector('[data-ddi-images-empty]');
  const imagesPanel = host.querySelector('[data-ddi-images-panel]');
  const randomizeCoverBtn = host.querySelector('[data-ddi-randomize-cover]');
  const openAllPhotosBtn = host.querySelector('[data-ddi-open-all-photos]');
  const openAllLabel = host.querySelector('[data-ddi-open-all-label]');
  const widgetSyncBtn = host.querySelector('[data-ddi-widget-sync]');
  const widgetSyncIcon = host.querySelector('[data-ddi-widget-sync-icon]');
  const imagesSyncBtn = host.querySelector('[data-ddi-images-sync]');
  const imagesSyncIcon = host.querySelector('[data-ddi-images-sync-icon]');

  const galleryModal = host.querySelector('[data-ddi-widget-gallery-modal]');
  const galleryTitle = host.querySelector('[data-ddi-widget-modal-title]');
  const gallerySubtitle = host.querySelector('[data-ddi-widget-modal-subtitle]');
  const galleryDriveLink = host.querySelector('[data-ddi-widget-modal-drive]');
  const galleryCloseBtn = host.querySelector('[data-ddi-widget-modal-close]');
  const galleryPhotosGrid = host.querySelector('[data-ddi-widget-modal-photos]');

  const lightboxModal = host.querySelector('[data-ddi-lightbox-modal]');
  const lightboxImg = host.querySelector('[data-ddi-lightbox-img]');
  const lightboxTitle = host.querySelector('[data-ddi-lightbox-title]');
  const lightboxCounter = host.querySelector('[data-ddi-lightbox-counter]');
  const lightboxLink = host.querySelector('[data-ddi-lightbox-link]');
  const lightboxCloseBtn = host.querySelector('[data-ddi-lightbox-close]');
  const lightboxPrevBtn = host.querySelector('[data-ddi-lightbox-prev]');
  const lightboxNextBtn = host.querySelector('[data-ddi-lightbox-next]');

  let currentImages = [];
  let currentSubalbums = [];
  let currentModalPhotos = [];
  let currentLightboxPhotos = [];
  let currentCoverIndex = 0;
  let currentLightboxIndex = 0;
  let currentFolderTitle = topicMenuTitle || initialFolder?.title || '';
  let currentImgDriveUrl = '#';
  const subalbumCoverIndices = {};

  const updateLightboxSlide = () => {
    const activeList = currentLightboxPhotos.length > 0 ? currentLightboxPhotos : currentImages;
    if (!lightboxModal || !lightboxImg || !lightboxTitle || !lightboxLink || activeList.length === 0) return;
    const item = activeList[currentLightboxIndex] || activeList[0];
    if (!item) return;
    const lbCandidates = Array.from(
      new Set(
        [item.fullSrc, item.imgSrc, item.fallbackUrl]
          .map((u) => safeUrl(u || '', ''))
          .filter((u) => u && u !== '#')
      )
    );
    let lbStep = 0;
    lightboxImg.style.opacity = '0.5';
    lightboxImg.onload = () => {
      lightboxImg.style.opacity = '1';
    };
    lightboxImg.onerror = () => {
      lbStep += 1;
      if (lbStep < lbCandidates.length) {
        lightboxImg.src = lbCandidates[lbStep];
        return;
      }
      lightboxImg.style.opacity = '1';
    };
    lightboxImg.src = lbCandidates[0] || '#';
    lightboxTitle.textContent = item.name;
    if (lightboxCounter) {
      lightboxCounter.textContent = `ภาพที่ ${currentLightboxIndex + 1} จาก ${activeList.length}`;
    }
    lightboxLink.href = safeUrl(item.linkUrl, '#');
    if (lightboxPrevBtn) {
      lightboxPrevBtn.classList.toggle('hidden', activeList.length <= 1);
    }
    if (lightboxNextBtn) {
      lightboxNextBtn.classList.toggle('hidden', activeList.length <= 1);
    }
  };

  const openLightboxAt = (idx, customPhotos = null) => {
    currentLightboxPhotos = Array.isArray(customPhotos) && customPhotos.length > 0 ? customPhotos : currentImages;
    if (!lightboxModal || currentLightboxPhotos.length === 0) return;
    const parsedIdx = Number.isFinite(Number(idx)) ? Number(idx) : 0;
    currentLightboxIndex = Math.max(0, Math.min(parsedIdx, currentLightboxPhotos.length - 1));
    updateLightboxSlide();
    lightboxModal.classList.remove('hidden');
    lightboxModal.classList.add('flex');
  };

  const navigateLightbox = (step) => {
    const activeList = currentLightboxPhotos.length > 0 ? currentLightboxPhotos : currentImages;
    if (activeList.length <= 1) return;
    currentLightboxIndex = (currentLightboxIndex + step + activeList.length) % activeList.length;
    updateLightboxSlide();
  };

  const closeLightbox = () => {
    if (!lightboxModal) return;
    lightboxModal.classList.add('hidden');
    lightboxModal.classList.remove('flex');
  };

  const openGalleryModal = (customAlbum = null) => {
    const albumPhotos = customAlbum && Array.isArray(customAlbum.photos) ? customAlbum.photos : currentImages;
    if (!galleryModal || albumPhotos.length === 0) return;
    currentModalPhotos = albumPhotos;
    if (galleryTitle) {
      galleryTitle.textContent = customAlbum ? customAlbum.name : currentFolderTitle || 'คลังภาพหลักฐาน';
    }
    if (gallerySubtitle) {
      gallerySubtitle.textContent = customAlbum
        ? `อัลบั้ม: ${customAlbum.name} • จำนวน ${albumPhotos.length} รูป (คลิกที่ภาพเพื่อขยายเต็มจอ)`
        : `จำนวนภาพที่ซิงค์ทั้งหมด ${albumPhotos.length} รูป (คลิกที่ภาพเพื่อขยายเต็มจอ)`;
    }
    if (galleryDriveLink) {
      galleryDriveLink.href = safeUrl((customAlbum && customAlbum.url) || currentImgDriveUrl, '#');
    }
    if (galleryPhotosGrid) {
      galleryPhotosGrid.innerHTML = albumPhotos
        .map(
          (photo, idx) => `<button
            type="button"
            data-ddi-img-idx="${idx}"
            class="group relative aspect-square bg-white rounded-xl overflow-hidden border border-[#D5B9E1] shadow-2xs cursor-zoom-in text-left"
          >
            <img
              src="${escapeHtml(photo.imgSrc)}"
              alt="${escapeHtml(photo.name)}"
              referrerpolicy="no-referrer"
              loading="lazy"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <span class="block absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 text-white text-[11px] truncate opacity-90 group-hover:opacity-100">
              ${escapeHtml(photo.name)}
            </span>
          </button>`
        )
        .join('');
    }
    galleryModal.classList.remove('hidden');
    galleryModal.classList.add('flex');
  };

  const closeGalleryModal = () => {
    if (!galleryModal) return;
    galleryModal.classList.add('hidden');
    galleryModal.classList.remove('flex');
  };

  lightboxCloseBtn?.addEventListener('click', closeLightbox);
  lightboxPrevBtn?.addEventListener('click', () => navigateLightbox(-1));
  lightboxNextBtn?.addEventListener('click', () => navigateLightbox(1));
  lightboxModal?.addEventListener('click', (e) => {
    if (e.target === lightboxModal) closeLightbox();
  });

  galleryCloseBtn?.addEventListener('click', closeGalleryModal);
  galleryModal?.addEventListener('click', (e) => {
    if (e.target === galleryModal) closeGalleryModal();
  });
  galleryPhotosGrid?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ddi-img-idx]');
    if (!btn) return;
    openLightboxAt(Number(btn.dataset.ddiImgIdx), currentModalPhotos.length > 0 ? currentModalPhotos : currentImages);
  });
  openAllPhotosBtn?.addEventListener('click', () => openGalleryModal(null));

  const onRegistryUpdated = (e) => {
    if (!host.isConnected) {
      window.removeEventListener('km-drive-registry-updated', onRegistryUpdated);
      return;
    }
    if (e?.detail) {
      applyRegistryPayload(e.detail);
    }
  };
  window.addEventListener('km-drive-registry-updated', onRegistryUpdated);

  const onKeyDown = (e) => {
    if (!host.isConnected) {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('km-drive-registry-updated', onRegistryUpdated);
      return;
    }
    if (lightboxModal && !lightboxModal.classList.contains('hidden')) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') navigateLightbox(-1);
      if (e.key === 'ArrowRight') navigateLightbox(1);
    } else if (galleryModal && !galleryModal.classList.contains('hidden')) {
      if (e.key === 'Escape') closeGalleryModal();
    }
  };
  document.addEventListener('keydown', onKeyDown);

  const renderDocs = (files, driveUrl, metaLabel) => {
    if (docsTitle) {
      docsTitle.textContent = `📄 รายการเอกสาร (${files.length} รายการ)`;
    }
    if (docsMeta && metaLabel) {
      docsMeta.textContent = metaLabel;
    }
    if (!docsPanel || !docsEmpty || !docsTbody) return;

    if (files.length === 0) {
      docsPanel.classList.add('hidden');
      docsEmpty.classList.remove('hidden');
      return;
    }

    docsEmpty.classList.add('hidden');
    docsTbody.innerHTML = files
      .map((file, i) => {
        const href = safeUrl(file.url || driveUrl, driveUrl);
        return `<div class="group flex flex-col gap-2.5 rounded-xl border border-[#D5B9E1] bg-[#E7D8EF]/75 p-3 text-[#2A0F35] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] transition-all hover:border-[#B98CCA] hover:bg-[#F4ECF7] sm:flex-row sm:items-center sm:justify-between">
          <div class="flex min-w-0 flex-1 items-center gap-3">
            <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#B98CCA]/70 bg-gradient-to-br from-white to-[#F4ECF7] font-mono text-xs font-bold text-[#742B90] shadow-xs tabular-nums">
              ${i + 1}
            </span>
            <div class="min-w-0 flex-1">
              <div class="truncate text-sm font-bold text-[#2A0F35]" title="${escapeHtml(file.name)}">
                ${escapeHtml(file.name)}
              </div>
              <div class="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                <span class="rounded-md border border-[#D5B9E1] bg-white/95 px-2 py-0.5 font-bold text-[#431853]">
                  ${escapeHtml(file.type || 'FILE')}
                </span>
                <span class="rounded-md bg-[#9A5DAE] px-2 py-0.5 font-bold text-white tabular-nums">
                  ${escapeHtml(file.createdDate || '-')}
                </span>
                <span class="rounded-md bg-[#FBBF24]/90 px-2 py-0.5 font-bold text-[#2A0F35]">
                  ${escapeHtml(file.status || 'บันทึกแล้ว')}
                </span>
              </div>
            </div>
          </div>
          <a
            href="${escapeHtml(href)}"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex shrink-0 items-center justify-center gap-1 rounded-lg bg-[#814297] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#742B90]"
          >
            <span>เปิดไฟล์ ↗</span>
          </a>
        </div>`;
      })
      .join('');
    docsPanel.classList.remove('hidden');
  };

  const renderSelectedCoverCard = () => {
    if (!imagesPanel || currentImages.length === 0) return;
    const cover = currentImages[currentCoverIndex] ?? currentImages[0];
    if (!cover) return;

    const previewThumbs = currentImages.slice(0, 6);
    const thumbStripHtml =
      currentImages.length > 1
        ? `<div class="flex-1 space-y-2.5">
            <div class="flex items-center justify-between gap-2 text-xs font-bold text-[#431853]">
              <span>ภาพหลักฐานที่ซิงค์ในหมวดหมู่นี้ (${currentImages.length} รูป)</span>
              <button type="button" data-ddi-trigger-gallery class="inline-flex items-center gap-1 text-[#742B90] hover:underline cursor-pointer">
                <span>ดูทั้งหมด (${currentImages.length}) →</span>
              </button>
            </div>
            <div class="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 gap-2">
              ${previewThumbs
                .map(
                  (img, idx) => `<button
                    type="button"
                    data-ddi-img-idx="${idx}"
                    class="group/thumb relative aspect-[4/3] overflow-hidden rounded-lg border ${
                      idx === currentCoverIndex ? 'border-[#742B90] ring-2 ring-[#742B90]/30' : 'border-[#D5B9E1]'
                    } bg-[#2A0F35] cursor-pointer text-left"
                    title="${escapeHtml(img.name)}"
                  >
                    <img src="${escapeHtml(img.imgSrc)}" alt="${escapeHtml(img.name)}" loading="lazy" referrerpolicy="no-referrer" class="h-full w-full object-cover transition duration-200 group-hover/thumb:scale-105" />
                    <span class="block absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-1.5 py-1 text-[10px] text-white truncate">
                      ${escapeHtml(img.name)}
                    </span>
                  </button>`
                )
                .join('')}
            </div>
          </div>`
        : '';

    imagesPanel.innerHTML = `<div class="flex flex-col lg:flex-row gap-4 items-start">
      <article class="group w-full sm:w-1/2 lg:w-[30%] shrink-0 overflow-hidden rounded-xl border border-[#D5B9E1] bg-[#E7D8EF]/75 text-[#2A0F35] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] transition-all hover:border-[#B98CCA] hover:bg-[#F4ECF7]">
        <figure class="m-0">
          <button
            type="button"
            data-ddi-img-idx="${currentCoverIndex}"
            aria-label="ขยายภาพ ${escapeHtml(cover.name)}"
            class="relative block h-36 sm:h-44 w-full overflow-hidden bg-[#2A0F35] cursor-pointer text-left"
          >
            <img
              src="${escapeHtml(cover.imgSrc)}"
              alt="${escapeHtml(cover.name)}"
              loading="lazy"
              referrerpolicy="no-referrer"
              data-ddi-cover-img="true"
              class="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
            <span class="hidden h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#5B2072] via-[#742B90] to-[#4338CA] p-3 text-center text-white">
              ${iconSvg('image', 'mb-1.5 h-6 w-6 text-[#FDE68A]')}
              <span class="line-clamp-2 text-[11px] font-bold">${escapeHtml(cover.name)}</span>
            </span>
            <span class="absolute top-2 right-2 inline-flex items-center gap-1 rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-bold text-[#FDE68A] shadow backdrop-blur-xs tabular-nums">
              ${iconSvg('camera', 'h-3 w-3')}
              <span>สุ่ม 1/${currentImages.length} รูป</span>
            </span>
          </button>

          <figcaption class="space-y-2 border-t border-[#D5B9E1] bg-[#E7D8EF]/85 p-2.5">
          <div class="flex min-w-0 items-center gap-2">
            <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#B98CCA]/70 bg-gradient-to-br from-white to-[#F4ECF7] text-[#742B90] shadow-xs">
              ${iconSvg('image', 'h-3.5 w-3.5')}
            </span>
            <div class="min-w-0 flex-1">
              <div class="truncate text-xs font-bold text-[#2A0F35]" title="${escapeHtml(cover.name)}">
                ${escapeHtml(cover.name)}
              </div>
              <div class="truncate text-[10px] font-semibold text-[#431853]/85" title="${escapeHtml(currentFolderTitle)}">
                ${escapeHtml(currentFolderTitle)} · ${currentImages.length} รูป
              </div>
            </div>
          </div>
          <div class="flex items-center gap-1.5">
            <button
              type="button"
              data-ddi-img-idx="${currentCoverIndex}"
              class="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[#B98CCA] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#431853] shadow-xs transition hover:bg-[#FAF6FB] cursor-pointer"
            >
              ${iconSvg('maximize-2', 'h-3 w-3 text-[#742B90]')}
              <span>ขยายภาพ</span>
            </button>
            <a
              href="${escapeHtml(cover.linkUrl)}"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#814297] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-[#742B90]"
            >
              <span>เปิดไฟล์ ↗</span>
            </a>
          </div>
        </figcaption>
        </figure>
      </article>
      ${thumbStripHtml}
    </div>`;

    const imgEl = imagesPanel.querySelector('[data-ddi-cover-img]');
    if (imgEl) {
      const candidates = Array.from(
        new Set(
          [cover.imgSrc, cover.fullSrc, cover.fallbackUrl]
            .map((u) => String(u || '').trim())
            .filter((u) => u && u !== '#')
        )
      );
      let urlIdx = 0;
      let triedPhotoCount = 1;
      imgEl.addEventListener('error', () => {
        urlIdx += 1;
        if (urlIdx < candidates.length) {
          imgEl.src = candidates[urlIdx];
          return;
        }
        if (triedPhotoCount < currentImages.length) {
          triedPhotoCount += 1;
          currentCoverIndex = (currentCoverIndex + 1) % currentImages.length;
          renderSelectedCoverCard();
          return;
        }
        imgEl.style.display = 'none';
        const fallback = imgEl.nextElementSibling;
        if (fallback) {
          fallback.classList.remove('hidden');
          fallback.classList.add('flex');
        }
      });
    }

    imagesPanel.classList.remove('hidden');
  };

  const renderSubfolderAlbumsGrid = () => {
    if (!imagesPanel || currentSubalbums.length === 0) return;
    imagesPanel.innerHTML = `<div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D5B9E1] bg-white px-3.5 py-2 text-xs text-[#431853]">
        <span class="font-bold">พบโฟลเดอร์ย่อย (อัลบั้ม) ทั้งหมด ${currentSubalbums.length} อัลบั้ม</span>
        <span class="text-[11px] text-[#6B4A7A]">แสดงชื่ออัลบั้มพร้อมสุ่มภาพหน้าปกภายในแต่ละอัลบั้ม</span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        ${currentSubalbums
          .map((sub, sIdx) => {
            const subPhotos = sub.photos || [];
            const coverIdx = Math.max(0, Math.min(subalbumCoverIndices[sIdx] || 0, Math.max(0, subPhotos.length - 1)));
            const cover = subPhotos[coverIdx] || null;
            const subHref = safeUrl(sub.url || currentImgDriveUrl, '#');

            return `<article class="group overflow-hidden rounded-xl border border-[#D5B9E1] bg-white shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] flex flex-col justify-between transition hover:border-[#B98CCA] hover:shadow-[0_4px_16px_-2px_rgba(116,43,144,0.12)]">
              <figure class="m-0 relative aspect-[16/10] bg-[#2A0F35] overflow-hidden">
                ${
                  cover
                    ? `<button type="button" data-ddi-sub-lb="${sIdx}:${coverIdx}" aria-label="ขยายภาพอัลบั้ม ${escapeHtml(sub.name)}" class="block h-full w-full cursor-zoom-in text-left">
                        <img
                          data-ddi-sub-img="${sIdx}"
                          src="${escapeHtml(cover.imgSrc)}"
                          alt="${escapeHtml(sub.name)}"
                          loading="lazy"
                          referrerpolicy="no-referrer"
                          class="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                        <span class="hidden h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#5B2072] via-[#742B90] to-[#431853] p-3 text-center text-white">
                          <span class="mb-1.5 flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-[#FDE68A]">
                            ${iconSvg('folder-open', 'h-4 w-4')}
                          </span>
                          <span class="line-clamp-2 text-xs font-bold text-white">📁 ${escapeHtml(sub.name)}</span>
                          <span class="mt-0.5 text-[10px] text-[#FDE68A] truncate max-w-full">${escapeHtml(cover.name)}</span>
                        </span>
                      </button>
                      <span class="absolute top-2 right-2 inline-flex items-center gap-1 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-bold text-[#FDE68A] shadow backdrop-blur-xs pointer-events-none tabular-nums">
                        ${iconSvg('camera', 'h-3 w-3')}
                        <span>${sub.photoCount || subPhotos.length} รูป</span>
                      </span>
                      <figcaption class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-2.5 py-2 text-white pointer-events-none">
                        <span class="block truncate text-xs font-bold text-[#FDE68A]">📁 ${escapeHtml(sub.name)}</span>
                      </figcaption>`
                    : `<div class="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#5B2072] via-[#742B90] to-[#431853] p-4 text-center text-white">
                        <span class="mb-1.5 flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-[#FDE68A]">
                          ${iconSvg('folder-open', 'h-4 w-4')}
                        </span>
                        <div class="line-clamp-2 text-xs font-bold text-white">📁 ${escapeHtml(sub.name)}</div>
                        <div class="mt-1 text-[11px] text-[#F3E8FF]/85">ยังไม่มีรูปภาพในอัลบั้มนี้</div>
                      </div>`
                }
              </figure>

              <div class="p-3 bg-[#E7D8EF]/45 border-t border-[#D5B9E1] space-y-2.5">
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <h3 class="text-xs font-bold text-[#2A0F35] line-clamp-1" title="${escapeHtml(sub.name)}">
                      📁 ${escapeHtml(sub.name)}
                    </h3>
                    <p class="text-[11px] text-[#6B4A7A] mt-0.5 tabular-nums">
                      ${subPhotos.length > 0 ? `สุ่มหน้าปก 1/${subPhotos.length} รูป` : 'รอซิงค์ไฟล์ภาพ'}
                    </p>
                  </div>
                  ${
                    subHref !== '#'
                      ? `<a href="${escapeHtml(subHref)}" target="_blank" rel="noopener noreferrer" class="shrink-0 rounded-md bg-white px-2 py-1 text-[10px] font-bold text-[#742B90] border border-[#D5B9E1] hover:bg-[#FAF6FB]">Drive ↗</a>`
                      : ''
                  }
                </div>

                <div class="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    data-ddi-sub-shuffle="${sIdx}"
                    ${subPhotos.length <= 1 ? 'disabled' : ''}
                    class="inline-flex items-center justify-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${
                      subPhotos.length > 1
                        ? 'border-[#B98CCA] bg-white text-[#431853] hover:bg-[#FAF6FB] cursor-pointer shadow-2xs'
                        : 'border-[#E7D8EF] bg-[#F4ECF7]/60 text-[#6B4A7A]/50 cursor-not-allowed'
                    }"
                  >
                    <span>🔀 สุ่มหน้าปก</span>
                  </button>
                  ${
                    subPhotos.length > 0
                      ? `<button
                          type="button"
                          data-ddi-sub-gallery="${sIdx}"
                          class="inline-flex items-center justify-center gap-1 rounded-lg bg-[#814297] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-2xs transition hover:bg-[#742B90] cursor-pointer"
                        >
                          <span>🖼️ ดูรูป (${sub.photoCount || subPhotos.length})</span>
                        </button>`
                      : subHref !== '#'
                        ? `<a
                            href="${escapeHtml(subHref)}"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="inline-flex items-center justify-center gap-1 rounded-lg bg-[#814297] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-2xs transition hover:bg-[#742B90]"
                          >
                            <span>เปิดโฟลเดอร์ ↗</span>
                          </a>`
                        : `<button type="button" disabled class="inline-flex items-center justify-center rounded-lg bg-[#E7D8EF] px-2.5 py-1.5 text-[11px] font-bold text-[#6B4A7A]/60 cursor-not-allowed">0 รูป</button>`
                  }
                </div>
              </div>
            </article>`;
          })
          .join('')}
      </div>
    </div>`;

    imagesPanel.querySelectorAll('[data-ddi-sub-img]').forEach((imgEl) => {
      const sIdx = Number(imgEl.getAttribute('data-ddi-sub-img'));
      const sub = currentSubalbums[sIdx];
      const subPhotos = sub?.photos || [];
      let coverIdx = subalbumCoverIndices[sIdx] || 0;
      const getCandidates = (p) =>
        Array.from(
          new Set(
            [p?.imgSrc, p?.fullSrc, p?.fallbackUrl]
              .map((u) => String(u || '').trim())
              .filter((u) => u && u !== '#')
          )
        );
      let candidates = getCandidates(subPhotos[coverIdx]);
      let urlStep = 0;
      let triedCount = 1;

      imgEl.addEventListener('error', () => {
        urlStep += 1;
        if (urlStep < candidates.length) {
          imgEl.src = candidates[urlStep];
          return;
        }
        if (triedCount < subPhotos.length) {
          triedCount += 1;
          coverIdx = (coverIdx + 1) % subPhotos.length;
          subalbumCoverIndices[sIdx] = coverIdx;
          const nextPhoto = subPhotos[coverIdx];
          candidates = getCandidates(nextPhoto);
          urlStep = 0;
          if (candidates.length > 0) {
            imgEl.closest('[data-ddi-sub-lb]')?.setAttribute('data-ddi-sub-lb', `${sIdx}:${coverIdx}`);
            imgEl.src = candidates[0];
            return;
          }
        }
        imgEl.style.display = 'none';
        const fallback = imgEl.nextElementSibling;
        if (fallback) {
          fallback.classList.remove('hidden');
          fallback.classList.add('flex');
        }
      });
    });

    imagesPanel.classList.remove('hidden');
  };

  const mapRawPhotosList = (list, driveUrl) =>
    (Array.isArray(list) ? list : []).map((img) => ({
      imgSrc: safeUrl(img.thumbUrl || img.thumbnailUrl || img.fullUrl || img.url, driveUrl),
      fullSrc: safeUrl(img.fullUrl || img.url || img.thumbUrl || img.thumbnailUrl, driveUrl),
      fallbackUrl: img.fallbackUrl ? safeUrl(img.fallbackUrl, '') : '',
      name: img.name || 'ภาพหลักฐาน',
      linkUrl: safeUrl(img.driveUrl || img.fullUrl || img.url || driveUrl, driveUrl),
    }));

  const renderImages = (images, driveUrl, metaLabel, subfolders = []) => {
    currentImgDriveUrl = driveUrl;
    const rawSubs = Array.isArray(subfolders) ? subfolders : [];
    currentSubalbums = rawSubs.map((sub, sIdx) => {
      const subUrl = safeUrl(sub.url || driveUrl, driveUrl);
      const mappedSubPhotos = mapRawPhotosList(sub.photos || [], subUrl);
      if (
        mappedSubPhotos.length > 0 &&
        (subalbumCoverIndices[sIdx] === undefined || subalbumCoverIndices[sIdx] >= mappedSubPhotos.length)
      ) {
        subalbumCoverIndices[sIdx] = Math.floor(Math.random() * mappedSubPhotos.length);
      }
      return {
        id: sub.id || `sub-${sIdx}`,
        name: String(sub.name || 'อัลบั้มกิจกรรม'),
        url: subUrl,
        photoCount: Number(sub.photoCount ?? mappedSubPhotos.length),
        photos: mappedSubPhotos,
      };
    });

    if (imagesTitle) {
      imagesTitle.textContent =
        currentSubalbums.length > 0
          ? `🖼️ ภาพหลักฐาน (${currentSubalbums.length} อัลบั้ม · ${images.length} รูป)`
          : `🖼️ ภาพหลักฐาน (${images.length} รูป)`;
    }
    if (imagesMeta && metaLabel) {
      imagesMeta.textContent = metaLabel;
    }
    if (openAllPhotosBtn) {
      openAllPhotosBtn.classList.toggle('hidden', images.length === 0);
      if (openAllLabel) openAllLabel.textContent = `ดูรูปทั้งหมด (${images.length})`;
    }
    if (randomizeCoverBtn) {
      randomizeCoverBtn.classList.toggle('hidden', images.length === 0 && currentSubalbums.length === 0);
    }
    if (!imagesPanel || !imagesEmpty) return;

    currentImages = mapRawPhotosList(images, driveUrl);
    currentCoverIndex = currentImages.length > 0 ? Math.floor(Math.random() * currentImages.length) : 0;

    if (currentSubalbums.length > 0) {
      imagesEmpty.classList.add('hidden');
      renderSubfolderAlbumsGrid();
      return;
    }

    if (currentImages.length === 0) {
      imagesPanel.classList.add('hidden');
      imagesEmpty.innerHTML = `<div class="mx-auto max-w-md space-y-2 px-4">
        <div class="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#742B90] text-[#FDE68A] shadow-xs">
          ${iconSvg('folder-open', 'h-5 w-5')}
        </div>
        <p class="text-sm font-bold text-[#2A0F35]">📁 ${escapeHtml(currentFolderTitle || 'โฟลเดอร์ภาพหลักฐาน')}</p>
        <p class="text-xs text-[#6B4A7A]">ไม่พบรูปภาพในโฟลเดอร์นี้</p>
        ${
          driveUrl && driveUrl !== '#'
            ? `<a href="${escapeHtml(safeUrl(driveUrl, '#'))}" target="_blank" rel="noopener noreferrer" class="mt-1 inline-flex items-center gap-1 rounded-lg bg-[#814297] px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#742B90]">
                <span>เปิดโฟลเดอร์ใน Drive ↗</span>
              </a>`
            : ''
        }
      </div>`;
      imagesEmpty.classList.remove('hidden');
      return;
    }

    imagesEmpty.classList.add('hidden');
    renderSelectedCoverCard();
  };

  randomizeCoverBtn?.addEventListener('click', () => {
    if (currentSubalbums.length > 0) {
      currentSubalbums.forEach((sub, sIdx) => {
        const len = sub.photos.length;
        if (len <= 1) return;
        const curr = subalbumCoverIndices[sIdx] || 0;
        let next = curr;
        while (next === curr) {
          next = Math.floor(Math.random() * len);
        }
        subalbumCoverIndices[sIdx] = next;
      });
      renderSubfolderAlbumsGrid();
      return;
    }
    if (currentImages.length <= 1) {
      if (currentImages.length === 1) renderSelectedCoverCard();
      return;
    }
    let nextIdx = currentCoverIndex;
    while (nextIdx === currentCoverIndex) {
      nextIdx = Math.floor(Math.random() * currentImages.length);
    }
    currentCoverIndex = nextIdx;
    renderSelectedCoverCard();
  });

  imagesPanel?.addEventListener('click', (e) => {
    const subShuffleBtn = e.target.closest('[data-ddi-sub-shuffle]');
    if (subShuffleBtn) {
      const sIdx = Number(subShuffleBtn.getAttribute('data-ddi-sub-shuffle'));
      const sub = currentSubalbums[sIdx];
      if (!sub || sub.photos.length <= 1) return;
      const curr = subalbumCoverIndices[sIdx] || 0;
      let next = curr;
      while (next === curr) {
        next = Math.floor(Math.random() * sub.photos.length);
      }
      subalbumCoverIndices[sIdx] = next;
      renderSubfolderAlbumsGrid();
      return;
    }
    const subGalleryBtn = e.target.closest('[data-ddi-sub-gallery]');
    if (subGalleryBtn) {
      const sIdx = Number(subGalleryBtn.getAttribute('data-ddi-sub-gallery'));
      const sub = currentSubalbums[sIdx];
      if (sub) openGalleryModal(sub);
      return;
    }
    const subLbBtn = e.target.closest('[data-ddi-sub-lb]');
    if (subLbBtn) {
      const [sIdx, pIdx] = String(subLbBtn.getAttribute('data-ddi-sub-lb')).split(':').map(Number);
      const sub = currentSubalbums[sIdx];
      if (sub && sub.photos.length > 0) {
        openLightboxAt(pIdx, sub.photos);
      }
      return;
    }
    const galleryBtn = e.target.closest('[data-ddi-trigger-gallery]');
    if (galleryBtn) {
      openGalleryModal(null);
      return;
    }
    const btn = e.target.closest('[data-ddi-img-idx]');
    if (!btn) return;
    openLightboxAt(Number(btn.dataset.ddiImgIdx), currentImages);
  });

  const getCurrentFolderContext = () => {
    const folder = hasMappedFolder ? FOLDERS[selectedIndex] : null;
    const activeMenuTitle = options.embedded ? topicMenuTitle : (folder?.title || topicMenuTitle);
    const docDriveUrl = folder?.docFolderId
      ? `https://drive.google.com/drive/folders/${encodeURIComponent(folder.docFolderId)}`
      : '#';
    const imgDriveUrl = folder?.imgFolderId
      ? `https://drive.google.com/drive/folders/${encodeURIComponent(folder.imgFolderId)}`
      : '#';
    return {
      folder,
      activeMenuTitle,
      docDriveUrl,
      imgDriveUrl,
      fallbackIdx: hasMappedFolder ? selectedIndex : -1,
    };
  };

  function applyRegistryPayload(data) {
    if (!host.isConnected) return;
    const ctx = getCurrentFolderContext();
    const docCats = Array.isArray(data?.docCategories) ? data.docCategories : [];
    const photoFolds = Array.isArray(data?.photoFolders) ? data.photoFolders : [];
    const lastSyncText = data?.lastSync ? `ซิงค์ล่าสุด: ${data.lastSync}` : 'ซิงค์ข้อมูลจากระบบทะเบียนฯ';

    const docCat = findBestSyncedCategory(docCats, {
      menuTitle: ctx.activeMenuTitle,
      folderTitle: ctx.folder?.title || '',
      folderId: ctx.folder?.docFolderId || '',
      fallbackIndex: ctx.fallbackIdx,
    });
    const photoFolder = findBestSyncedCategory(photoFolds, {
      menuTitle: ctx.activeMenuTitle,
      folderTitle: ctx.folder?.title || '',
      folderId: ctx.folder?.imgFolderId || '',
      fallbackIndex: ctx.fallbackIdx,
    });

    const resolvedDocDriveUrl = safeUrl(docCat?.folderUrl || '', '') || ctx.docDriveUrl;
    const resolvedImgDriveUrl = safeUrl(photoFolder?.folderUrl || '', '') || ctx.imgDriveUrl;

    currentFolderTitle = photoFolder?.categoryName || docCat?.categoryName || ctx.activeMenuTitle || 'คลังเอกสาร';
    if (headingEl) headingEl.textContent = ctx.folder?.title || ctx.activeMenuTitle;
    if (openDocDriveBtn) {
      openDocDriveBtn.href = resolvedDocDriveUrl;
      openDocDriveBtn.classList.toggle('hidden', resolvedDocDriveUrl === '#');
    }
    if (openImgDriveBtn) {
      openImgDriveBtn.href = resolvedImgDriveUrl;
      openImgDriveBtn.classList.toggle('hidden', resolvedImgDriveUrl === '#');
    }

    const mappedDocs = (docCat?.files || []).map((f) => ({
      name: f.name || 'เอกสารไม่ระบุชื่อ',
      type: f.mimeType || f.type || 'FILE',
      createdDate: f.lastUpdated || f.createdDate || '-',
      status: f.size || 'บันทึกแล้ว',
      url: f.url || resolvedDocDriveUrl,
    }));

    const mappedImgs = (photoFolder?.photos || []).map((img) => ({
      name: img.name || 'ภาพหลักฐาน',
      thumbUrl: img.thumbUrl || img.thumbnailUrl || img.fullUrl || img.url,
      fullUrl: img.fullUrl || img.url || img.thumbUrl || img.thumbnailUrl,
      fallbackUrl: img.fallbackUrl || '',
      driveUrl: img.driveUrl || img.fullUrl || img.url || resolvedImgDriveUrl,
    }));

    const docMetaLabel = docCat
      ? `หมวดหมู่ที่ซิงค์: ${docCat.categoryName} • ${lastSyncText}`
      : `ไม่พบหมวดหมู่ข้อมูลที่ตรงกับ "${ctx.activeMenuTitle}" • ${lastSyncText}`;
    const imgMetaLabel = photoFolder
      ? `หมวดหมู่ที่ซิงค์: ${photoFolder.categoryName} • ${lastSyncText}`
      : `ไม่พบคลังภาพที่ตรงกับ "${ctx.activeMenuTitle}" • ${lastSyncText}`;

    renderDocs(mappedDocs, resolvedDocDriveUrl, docMetaLabel);
    renderImages(mappedImgs, resolvedImgDriveUrl, imgMetaLabel, photoFolder?.subfolders || []);
    statusBox?.classList.add('hidden');
    contentWrapper?.classList.remove('hidden');
  }

  const loadSelectedFolder = async (forceSync = false) => {
    const ctx = getCurrentFolderContext();
    const currentGen = ++loadGeneration;
    currentFolderTitle = ctx.activeMenuTitle;

    if (headingEl) headingEl.textContent = ctx.folder?.title || ctx.activeMenuTitle;
    if (openDocDriveBtn) openDocDriveBtn.href = ctx.docDriveUrl;
    if (openImgDriveBtn) openImgDriveBtn.href = ctx.imgDriveUrl;

    const cached = loadCachedDriveRegistry();
    if (cached && !forceSync) {
      applyRegistryPayload(cached);
    } else if (!cached) {
      contentWrapper?.classList.add('hidden');
      if (statusBox) {
        statusBox.classList.remove('hidden');
        statusBox.textContent = `กำลังซิงค์รายการเอกสารและภาพหลักฐานสำหรับ "${ctx.activeMenuTitle}"...`;
      }
    }

    if (widgetSyncBtn) widgetSyncBtn.disabled = true;
    if (imagesSyncBtn) imagesSyncBtn.disabled = true;
    widgetSyncIcon?.classList.add('animate-spin');
    imagesSyncIcon?.classList.add('animate-spin');

    try {
      const apiUrl = getActiveAppsScriptApiUrl(options?.overrideApiUrl);
      const data = await syncDriveRegistryData({ apiUrl, force: forceSync });
      if (currentGen !== loadGeneration || !host.isConnected) return;
      applyRegistryPayload(data);
      const matchedPhoto = findBestSyncedCategory(data.photoFolders, {
        menuTitle: ctx.activeMenuTitle,
        folderTitle: ctx.folder?.title || '',
        folderId: ctx.folder?.imgFolderId || '',
        fallbackIndex: ctx.fallbackIdx,
      });
      const priorityFolderId =
        extractDriveFolderIdFromUrl(matchedPhoto?.folderUrl) || ctx.folder?.imgFolderId || '';
      try {
        await enrichPhotoFoldersWithSubfolders(data.photoFolders, data.docCategories, {
          force: forceSync,
          priorityFolderId,
        });
      } catch {
        // Keep synced registry payload even if subfolder enrichment fails
      }
    } catch {
      if (currentGen !== loadGeneration || !host.isConnected) return;
      if (cached) {
        applyRegistryPayload(cached);
      } else {
        renderDocs([], ctx.docDriveUrl, `ซิงค์ข้อมูลไม่สำเร็จสำหรับ "${ctx.activeMenuTitle}"`);
        renderImages([], ctx.imgDriveUrl, `ซิงค์ภาพไม่สำเร็จสำหรับ "${ctx.activeMenuTitle}"`, []);
        statusBox?.classList.add('hidden');
        contentWrapper?.classList.remove('hidden');
      }
    } finally {
      if (host.isConnected) {
        if (widgetSyncBtn) widgetSyncBtn.disabled = false;
        if (imagesSyncBtn) imagesSyncBtn.disabled = false;
      }
      widgetSyncIcon?.classList.remove('animate-spin');
      imagesSyncIcon?.classList.remove('animate-spin');
    }
  };

  widgetSyncBtn?.addEventListener('click', () => {
    void loadSelectedFolder(true);
  });
  imagesSyncBtn?.addEventListener('click', () => {
    void loadSelectedFolder(true);
  });

  selectEl?.addEventListener('change', () => {
    const nextIdx = Number(selectEl.value);
    if (!Number.isNaN(nextIdx) && nextIdx >= 0 && nextIdx < FOLDERS.length) {
      selectedIndex = nextIdx;
      onSelectChange(nextIdx);
      void loadSelectedFolder(false);
    }
  });

  void loadSelectedFolder(false);
}

export function mountDriveDocsImagesView(host, actions) {
  const urlMeta = actions?.getUrlParams?.() || {};
  let activeTab = urlMeta.driveTab === 'part2' ? 'part2' : 'part1';
  const initialQuery = String(urlMeta.searchQuery || '');
  const overrideApiUrl = String(urlMeta.apiUrl || '');
  let pendingFolderIndex =
    typeof urlMeta.folderIndex === 'number' && !Number.isNaN(urlMeta.folderIndex)
      ? urlMeta.folderIndex
      : null;
  let pendingFolderId = String(urlMeta.folderId || '');
  let allDocCategories = [];
  let flattenedDocs = [];
  let allPhotoFolders = [];
  let syncErrorNotice = '';
  const currentRandomIndices = {};
  let autoSyncTimer = null;
  let isSyncing = false;
  let lightboxPhotos = [];
  let lightboxCurrentIndex = 0;

  const heroFooterTabsHtml = `<div class="km-hero-foot flex flex-wrap gap-2">
    <button type="button" data-ddi-tab="part1" class="km-btn-primary">
      ${iconSvg('file-spreadsheet', 'h-4 w-4')}
      <span>ส่วนที่ 1: ทะเบียนรายการไฟล์เอกสาร (Config1)</span>
    </button>
    <button type="button" data-ddi-tab="part2" class="km-btn-secondary">
      ${iconSvg('images', 'h-4 w-4')}
      <span>ส่วนที่ 2: คลังภาพหลักฐานตามโฟลเดอร์ (Config2)</span>
    </button>
  </div>`;

  host.innerHTML = `<div class="km-page">
    ${renderPageHeroHeaderHtml({
      tag: 'header',
      eyebrowHtml: 'GOOGLE DRIVE · REAL-TIME SYNC REGISTRY',
      titleHtml: 'ระบบทะเบียนเอกสารและคลังภาพหลักฐาน',
      subtitleHtml: `<span class="inline-flex items-center gap-1.5">
        <span class="inline-flex items-center gap-1 font-semibold text-[#FDE68A]">
          <span class="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
          Real-time Sync
        </span>
        <span aria-hidden="true">•</span>
        <span data-ddi-last-sync>รอการเชื่อมต่อฐานข้อมูล...</span>
      </span>`,
      mediaHtml: `<span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-[#FDE68A] ring-1 ring-white/25 shadow-sm">
        ${iconSvg('folder-sync', 'h-6 w-6')}
      </span>`,
      actionsHtml: `<label class="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/15 px-3 py-1.5 cursor-pointer select-none">
          <span class="relative inline-flex items-center">
            <input type="checkbox" data-ddi-auto-sync aria-label="เปิดหรือปิดการอัปเดตอัตโนมัติทุก 60 วินาที" class="sr-only peer" checked />
            <span class="w-9 h-5 bg-white/30 rounded-full peer peer-checked:bg-[#FBBF24] transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full"></span>
          </span>
          <span class="text-xs font-semibold text-white">อัปเดตอัตโนมัติ (ทุก 60 วิ)</span>
        </label>
        <button type="button" data-ddi-manual-sync class="km-btn-hero-gold">
          <span data-ddi-sync-icon class="inline-flex">${iconSvg('refresh-cw', 'h-3.5 w-3.5')}</span>
          <span>ซิงค์ทันที</span>
        </button>`,
      footerStripHtml: heroFooterTabsHtml,
    })}

    <!-- ==================== PART 1: DOCUMENTS TABLE ==================== -->
    <section data-ddi-panel="part1" class="km-card">
      <div class="km-card-head">
        <div>
          <h2 class="km-h2-white">
            📄 ส่วนที่ 1: ทะเบียนรายการไฟล์เอกสาร (Config1)
          </h2>
          <p class="text-[11px] text-[#F3E8FF]">ซิงค์รายชื่อไฟล์จริงจากโฟลเดอร์ Google Drive อัตโนมัติ</p>
        </div>
        <div class="ml-auto flex flex-wrap items-center gap-2">
          <span class="rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-bold text-[#FDE68A]">
            Google Drive Documents
          </span>
          <button type="button" data-ddi-manual-sync class="km-btn-hero-ghost">
            <span data-ddi-sync-icon class="inline-flex text-[#FDE68A]">${iconSvg('refresh-cw', 'h-3.5 w-3.5')}</span>
            <span>ซิงค์ทันที</span>
          </button>
        </div>
      </div>

      <div class="km-card-body space-y-4">
        <div class="km-subcard flex flex-col sm:flex-row gap-2.5 justify-between items-center">
          <div class="relative w-full sm:w-80">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#814297]">
              ${iconSvg('search', 'h-4 w-4')}
            </span>
            <input
              type="text"
              data-ddi-doc-search
              aria-label="ค้นหาชื่อไฟล์เอกสาร"
              placeholder="ค้นหาชื่อไฟล์เอกสาร..."
              class="km-input !mt-0 !pl-9 !text-xs sm:!text-sm"
            />
          </div>
          <div class="flex items-center gap-2 w-full sm:w-auto">
            <select
              data-ddi-doc-cat
              aria-label="เลือกหมวดหมู่เอกสาร"
              class="km-input !mt-0 w-full sm:!w-64 !text-xs sm:!text-sm font-semibold cursor-pointer"
            >
              <option value="ALL">แสดงทุกหมวดหมู่</option>
            </select>
            <span
              data-ddi-doc-total
              class="whitespace-nowrap rounded-lg border border-[#D5B9E1] bg-white px-3 py-2 text-xs font-bold text-[#431853] tabular-nums"
            >
              0 รายการ
            </span>
          </div>
        </div>

        <div class="km-table-wrap">
          <table class="km-table">
            <caption class="sr-only">ส่วนที่ 1: ทะเบียนรายการไฟล์เอกสาร (Config1)</caption>
            <thead>
              <tr>
                <th scope="col" class="w-14 text-center">ลำดับ</th>
                <th scope="col" class="w-1/4">หมวดหมู่ข้อมูล (Config1)</th>
                <th scope="col">ชื่อไฟล์เอกสาร</th>
                <th scope="col" class="w-36">ประเภท / ขนาด</th>
                <th scope="col" class="w-40">วันที่แก้ไขล่าสุด</th>
                <th scope="col" class="w-32 text-center">เปิดดูเอกสาร</th>
              </tr>
            </thead>
            <tbody data-ddi-doc-tbody>
              <tr>
                <td colspan="6" class="py-12 text-center text-sm font-medium text-[#6B4A7A]">
                  กำลังดึงข้อมูลไฟล์เอกสารจริงจาก Google Drive...
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- ==================== PART 2: PHOTO GALLERY BY FOLDER ==================== -->
    <section data-ddi-panel="part2" class="hidden km-card">
      <div class="km-card-head">
        <div>
          <h2 class="km-h2-white">
            🖼️ ส่วนที่ 2: คลังภาพหลักฐานตามโฟลเดอร์ (Config2)
          </h2>
          <p class="text-[11px] text-[#F3E8FF]">แสดงอัลบั้มและภาพหลักฐานจริงจาก Google Drive</p>
        </div>
        <div class="ml-auto flex flex-wrap items-center gap-2">
          <span data-ddi-photo-count class="rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-bold text-[#FDE68A] tabular-nums">
            0 หมวดหมู่
          </span>
        </div>
      </div>

      <div class="km-card-body space-y-4">
        <div class="km-subcard flex flex-col lg:flex-row gap-2.5 justify-between items-stretch lg:items-center">
          <div class="flex flex-col sm:flex-row gap-2.5 flex-1">
            <div class="relative flex-1 sm:max-w-xs">
              <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#814297]">
                ${iconSvg('search', 'h-4 w-4')}
              </span>
              <input
                type="text"
                data-ddi-photo-search
                aria-label="ค้นหาชื่อหมวดหมู่หรืออัลบั้มภาพ"
                placeholder="ค้นหาชื่อหมวดหมู่หรืออัลบั้มภาพ..."
                class="km-input !mt-0 !pl-9 !text-xs sm:!text-sm"
              />
            </div>
            <select
              data-ddi-photo-cat
              aria-label="เลือกหมวดหมู่ภาพหลักฐาน"
              class="km-input !mt-0 w-full sm:!w-64 !text-xs sm:!text-sm font-semibold cursor-pointer"
            >
              <option value="ALL">แสดงทุกหมวดหมู่</option>
            </select>
          </div>
          <div class="flex flex-wrap items-center justify-between sm:justify-end gap-2 shrink-0">
            <button type="button" data-ddi-part2-randomize class="km-btn-secondary">
              ${iconSvg('sparkles', 'h-3.5 w-3.5 text-[#742B90]')}
              <span>สุ่มหน้าปก</span>
            </button>
            <button type="button" data-ddi-manual-sync class="km-btn-primary">
              <span data-ddi-sync-icon class="inline-flex text-[#FDE68A]">${iconSvg('refresh-cw', 'h-3.5 w-3.5')}</span>
              <span>ซิงค์ Drive</span>
            </button>
          </div>
        </div>

        <div data-ddi-photo-grid class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div class="col-span-full py-12 text-center text-sm font-medium text-[#6B4A7A] km-subcard">
            กำลังดึงข้อมูลรูปภาพจริงจากโฟลเดอร์ Google Drive...
          </div>
        </div>
      </div>
    </section>
  </div>

  <!-- ==================== MODAL: VIEW ALL PHOTOS IN FOLDER ==================== -->
  <div
    data-ddi-gallery-modal
    class="fixed inset-0 z-40 hidden bg-[#2A0F35]/75 backdrop-blur-xs items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
    aria-labelledby="ddi-v2-modal-title"
  >
    <div class="bg-white rounded-2xl border border-[#B98CCA] max-w-5xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
      <div class="px-5 py-4 border-b border-[#E7D8EF] flex items-center justify-between gap-3 bg-[#FAF6FB]">
        <div class="min-w-0">
          <h2 id="ddi-v2-modal-title" data-ddi-modal-title class="font-display text-base sm:text-lg font-bold text-[#431853] truncate">
            ชื่อโฟลเดอร์
          </h2>
          <p data-ddi-modal-subtitle class="text-xs text-[#6B4A7A] mt-0.5">
            จำนวนภาพทั้งหมด 0 รูป
          </p>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <a
            data-ddi-modal-drive
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 rounded-xl bg-[#FBBF24] px-3 py-2 text-xs font-bold text-[#2A0F35] shadow-xs transition hover:bg-[#F59E0B]"
          >
            ${iconSvg('external-link', 'w-3.5 h-3.5')}
            <span>เปิดใน Drive</span>
          </a>
          <button
            type="button"
            data-ddi-modal-close
            class="p-2 text-[#6B4A7A] hover:text-[#431853] hover:bg-[#E7D8EF] rounded-lg transition cursor-pointer"
            aria-label="ปิดหน้าต่าง"
          >
            ${iconSvg('x', 'w-5 h-5')}
          </button>
        </div>
      </div>
      <div data-ddi-modal-photos class="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 bg-[#FAF6FB]/60 flex-1"></div>
    </div>
  </div>

  <!-- ==================== FULLSCREEN LIGHTBOX ==================== -->
  <div
    data-ddi-v2-lightbox
    class="fixed inset-0 z-50 hidden bg-black/95 flex-col justify-between select-none"
    role="dialog"
    aria-modal="true"
    aria-label="หน้าต่างขยายภาพหลักฐานเต็มจอ"
  >
    <div class="flex items-center justify-between px-5 py-4 text-white bg-gradient-to-b from-black/70 to-transparent z-10">
      <div class="min-w-0 pr-4">
        <p data-ddi-lb-title class="text-sm font-semibold truncate">ชื่อรูปภาพ</p>
        <p data-ddi-lb-counter class="text-xs text-[#FDE68A] tabular-nums">1 / 1</p>
      </div>
      <div class="flex items-center gap-2.5 shrink-0">
        <a
          data-ddi-lb-drive
          href="#"
          target="_blank"
          rel="noopener noreferrer"
          class="p-2 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition"
          title="เปิดไฟล์ต้นฉบับใน Google Drive"
        >
          ${iconSvg('external-link', 'w-5 h-5')}
        </a>
        <button
          type="button"
          data-ddi-lb-close
          class="p-2 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition cursor-pointer"
          title="ปิดเต็มจอ (Esc)"
        >
          ${iconSvg('x', 'w-6 h-6')}
        </button>
      </div>
    </div>

    <div class="relative flex-1 flex items-center justify-center p-4 overflow-hidden">
      <button
        type="button"
        data-ddi-lb-prev
        class="absolute left-4 p-3 rounded-full bg-white/15 hover:bg-[#742B90] text-white transition backdrop-blur-xs z-10 cursor-pointer"
        aria-label="ภาพก่อนหน้า"
      >
        ${iconSvg('chevron-left', 'w-7 h-7')}
      </button>

      <img
        data-ddi-lb-img
        src=""
        alt="Preview"
        referrerpolicy="no-referrer"
        class="max-h-[80vh] max-w-[90vw] object-contain rounded-xl shadow-2xl transition-opacity duration-200"
      />

      <button
        type="button"
        data-ddi-lb-next
        class="absolute right-4 p-3 rounded-full bg-white/15 hover:bg-[#742B90] text-white transition backdrop-blur-xs z-10 cursor-pointer"
        aria-label="ภาพถัดไป"
      >
        ${iconSvg('chevron-right', 'w-7 h-7')}
      </button>
    </div>

    <div class="text-center py-3 px-4 text-xs text-white/70 bg-gradient-to-t from-black/70 to-transparent">
      ใช้ปุ่มลูกศรซ้าย/ขวา บนคีย์บอร์ดเพื่อเลื่อนดูภาพ หรือกด ESC เพื่อออก
    </div>
  </div>`;

  const lastSyncEl = host.querySelector('[data-ddi-last-sync]');
  const autoSyncToggle = host.querySelector('[data-ddi-auto-sync]');
  const manualSyncBtns = host.querySelectorAll('[data-ddi-manual-sync]');
  const syncIconEls = host.querySelectorAll('[data-ddi-sync-icon]');
  const tabBtns = host.querySelectorAll('[data-ddi-tab]');
  const panelPart1 = host.querySelector('[data-ddi-panel="part1"]');
  const panelPart2 = host.querySelector('[data-ddi-panel="part2"]');

  const docSearchInput = host.querySelector('[data-ddi-doc-search]');
  const docCatSelect = host.querySelector('[data-ddi-doc-cat]');
  const docTotalBadge = host.querySelector('[data-ddi-doc-total]');
  const docTbody = host.querySelector('[data-ddi-doc-tbody]');

  const photoSearchInput = host.querySelector('[data-ddi-photo-search]');
  const photoCatSelect = host.querySelector('[data-ddi-photo-cat]');
  const photoCountBadge = host.querySelector('[data-ddi-photo-count]');
  const photoRandomizeAllBtn = host.querySelector('[data-ddi-part2-randomize]');
  const photoGrid = host.querySelector('[data-ddi-photo-grid]');

  const galleryModal = host.querySelector('[data-ddi-gallery-modal]');
  const modalTitle = host.querySelector('[data-ddi-modal-title]');
  const modalSubtitle = host.querySelector('[data-ddi-modal-subtitle]');
  const modalDriveLink = host.querySelector('[data-ddi-modal-drive]');
  const modalCloseBtn = host.querySelector('[data-ddi-modal-close]');
  const modalPhotosGrid = host.querySelector('[data-ddi-modal-photos]');

  const lightboxModal = host.querySelector('[data-ddi-v2-lightbox]');
  const lbTitle = host.querySelector('[data-ddi-lb-title]');
  const lbCounter = host.querySelector('[data-ddi-lb-counter]');
  const lbDriveLink = host.querySelector('[data-ddi-lb-drive]');
  const lbCloseBtn = host.querySelector('[data-ddi-lb-close]');
  const lbPrevBtn = host.querySelector('[data-ddi-lb-prev]');
  const lbNextBtn = host.querySelector('[data-ddi-lb-next]');
  const lbImg = host.querySelector('[data-ddi-lb-img]');

  const switchTab = (tabName) => {
    activeTab = tabName === 'part2' ? 'part2' : 'part1';
    tabBtns.forEach((btn) => {
      const isSelected = btn.getAttribute('data-ddi-tab') === activeTab;
      btn.className = isSelected ? 'km-btn-primary' : 'km-btn-secondary';
    });
    if (activeTab === 'part1') {
      panelPart1?.classList.remove('hidden');
      panelPart2?.classList.add('hidden');
    } else {
      panelPart2?.classList.remove('hidden');
      panelPart1?.classList.add('hidden');
    }
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      switchTab(btn.getAttribute('data-ddi-tab'));
    });
  });

  const populateCategoryDropdown = () => {
    if (docCatSelect) {
      const currentVal = docCatSelect.value || 'ALL';
      docCatSelect.innerHTML = `<option value="ALL">แสดงทุกหมวดหมู่ข้อมูล (${allDocCategories.length} หมวด)</option>`;
      allDocCategories.forEach((cat, idx) => {
        const opt = document.createElement('option');
        opt.value = String(idx);
        opt.textContent = `${cat.categoryName} (${cat.fileCount} ไฟล์)`;
        docCatSelect.appendChild(opt);
      });
      if (currentVal !== 'ALL' && allDocCategories[Number(currentVal)]) {
        docCatSelect.value = currentVal;
      }
    }
    if (photoCatSelect) {
      const currentPhotoVal = photoCatSelect.value || 'ALL';
      photoCatSelect.innerHTML = `<option value="ALL">แสดงทุกหมวดหมู่ (${allPhotoFolders.length} หมวด)</option>`;
      allPhotoFolders.forEach((folder, idx) => {
        const subCount = Array.isArray(folder.subfolders) ? folder.subfolders.length : 0;
        const opt = document.createElement('option');
        opt.value = String(idx);
        opt.textContent = subCount > 0
          ? `${folder.categoryName} (${subCount} อัลบั้ม · ${folder.photoCount} รูป)`
          : `${folder.categoryName} (${folder.photoCount} รูป)`;
        photoCatSelect.appendChild(opt);
      });
      if (currentPhotoVal !== 'ALL' && allPhotoFolders[Number(currentPhotoVal)]) {
        photoCatSelect.value = currentPhotoVal;
      }
    }
  };

  const prepareFlattenedDocs = () => {
    flattenedDocs = [];
    allDocCategories.forEach((cat, catIdx) => {
      if (cat.files && cat.files.length > 0) {
        cat.files.forEach((file) => {
          flattenedDocs.push({
            catIdx,
            categoryName: cat.categoryName,
            folderName: cat.folderName,
            folderUrl: cat.folderUrl,
            fileName: file.name,
            mimeType: file.mimeType || 'FILE',
            size: file.size || '-',
            lastUpdated: file.lastUpdated || '-',
            fileUrl: safeUrl(file.url || cat.folderUrl, cat.folderUrl || '#'),
          });
        });
      }
    });
  };

  const renderDocumentsTable = (rows) => {
    if (!docTbody) return;
    if (rows.length === 0) {
      const emptyMsg =
        flattenedDocs.length === 0
          ? syncErrorNotice || 'ยังไม่มีไฟล์เอกสารในโฟลเดอร์ที่ซิงค์'
          : 'ไม่พบรายการไฟล์เอกสารที่ตรงกับเงื่อนไขการค้นหา';
      docTbody.innerHTML = `<tr>
        <td colspan="6" class="py-10 text-center text-sm font-medium text-[#6B4A7A]">
          ${escapeHtml(emptyMsg)}
        </td>
      </tr>`;
      return;
    }

    docTbody.innerHTML = rows
      .map(
        (row, index) => `<tr class="hover:bg-[#FAF6FB] transition-colors">
        <td class="py-3.5 px-3.5 text-center font-mono text-xs font-bold text-[#742B90] tabular-nums">${index + 1}</td>
        <td class="py-3.5 px-3.5">
          <div class="font-bold text-[#2A0F35]">${escapeHtml(row.categoryName)}</div>
          <div class="text-xs text-[#6B4A7A] truncate max-w-[200px]" title="${escapeHtml(row.folderName)}">
            โฟลเดอร์: ${escapeHtml(row.folderName)}
          </div>
        </td>
        <td class="py-3.5 px-3.5">
          <a href="${escapeHtml(row.fileUrl)}" target="_blank" rel="noopener noreferrer" class="font-semibold text-[#742B90] hover:text-[#431853] hover:underline flex items-center gap-2">
            <span class="shrink-0 text-[#814297]">${iconSvg('file-check-2', 'w-4 h-4')}</span>
            <span class="line-clamp-2">${escapeHtml(row.fileName)}</span>
          </a>
        </td>
        <td class="py-3.5 px-3.5">
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F4ECF7] text-[#431853] border border-[#D5B9E1]">
            ${escapeHtml(row.mimeType)}
          </span>
          <div class="text-[11px] text-[#6B4A7A] mt-0.5">${escapeHtml(row.size)}</div>
        </td>
        <td class="py-3.5 px-3.5 text-[#431853] text-xs whitespace-nowrap tabular-nums">
          ${escapeHtml(row.lastUpdated)}
        </td>
        <td class="py-3.5 px-3.5 text-center">
          <a href="${escapeHtml(row.fileUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 rounded-lg bg-[#814297] hover:bg-[#742B90] text-white text-xs font-bold px-3 py-1.5 transition shadow-xs">
            <span>เปิดเอกสาร</span>
            ${iconSvg('external-link', 'w-3 h-3')}
          </a>
        </td>
      </tr>`
      )
      .join('');
  };

  const filterDocumentsTable = () => {
    const keyword = (docSearchInput?.value || '').toLowerCase().trim();
    const catFilter = docCatSelect?.value || 'ALL';

    const filtered = flattenedDocs.filter((item) => {
      const matchCat = catFilter === 'ALL' || String(item.catIdx) === catFilter;
      const matchKey =
        !keyword ||
        item.fileName.toLowerCase().includes(keyword) ||
        item.categoryName.toLowerCase().includes(keyword) ||
        item.mimeType.toLowerCase().includes(keyword);
      return matchCat && matchKey;
    });

    if (docTotalBadge) {
      docTotalBadge.textContent = `${filtered.length} รายการ`;
    }
    renderDocumentsTable(filtered);
  };

  const resolvePhotoTarget = (keyStr) => {
    const parts = String(keyStr || '').split(':');
    const catIdx = Number(parts[0]);
    const cat = allPhotoFolders[catIdx];
    if (!cat) return null;
    if (parts.length > 1) {
      const subIdx = Number(parts[1]);
      const sub = cat.subfolders?.[subIdx];
      if (!sub) return null;
      return {
        key: `${catIdx}:${subIdx}`,
        categoryName: cat.categoryName,
        folderName: sub.name,
        folderUrl: sub.url || cat.folderUrl,
        photos: Array.isArray(sub.photos) ? sub.photos : [],
        photoCount: Number(sub.photoCount ?? (sub.photos ? sub.photos.length : 0)),
        status: 'ปกติ',
      };
    }
    return {
      key: String(catIdx),
      categoryName: cat.categoryName,
      folderName: cat.folderName && cat.folderName !== '-' ? cat.folderName : cat.categoryName,
      folderUrl: cat.folderUrl,
      photos: Array.isArray(cat.photos) ? cat.photos : [],
      photoCount: Number(cat.photoCount ?? (cat.photos ? cat.photos.length : 0)),
      status: cat.status || 'ปกติ',
    };
  };

  const cardCoverStates = {};

  const renderSinglePhotoCard = (cardKey, headerTitle, subtitleLabel, folderData, isAlbumCard = false) => {
    const photos = Array.isArray(folderData.photos) ? folderData.photos : [];
    const hasPhotos = photos.length > 0;
    const randIdx = hasPhotos
      ? Math.max(0, Math.min(currentRandomIndices[cardKey] || 0, photos.length - 1))
      : 0;
    const coverPick = hasPhotos ? pickFolderCoverPhoto(folderData, randIdx) : null;
    const activePhoto = coverPick ? coverPick.coverPhoto : null;
    const displayFolderName = folderData.folderName || headerTitle || 'โฟลเดอร์หลักฐาน';
    const safeFolderHref = safeUrl(folderData.folderUrl, '#');
    const photoCount = Number(folderData.photoCount ?? photos.length);
    const emptyLabel =
      folderData.status === 'ปกติ' || !folderData.status
        ? 'ยังไม่มีไฟล์รูปภาพในโฟลเดอร์นี้'
        : folderData.status;

    const cardHeadingTag = isAlbumCard ? 'h3' : 'h2';
    return `<article class="km-card flex flex-col justify-between transition hover:border-[#B98CCA]">
      <div class="km-card-head items-start">
        <div class="min-w-0">
          <${cardHeadingTag} class="${isAlbumCard ? 'km-h3 text-white' : 'km-h2-white'} line-clamp-1" title="${escapeHtml(headerTitle)}">
            ${isAlbumCard ? `📁 ${escapeHtml(headerTitle)}` : escapeHtml(headerTitle)}
          </${cardHeadingTag}>
          <p class="text-xs text-[#F3E8FF] truncate mt-0.5" title="${escapeHtml(subtitleLabel)}">
            ${isAlbumCard ? `หมวดหมู่: ${escapeHtml(subtitleLabel)}` : `📁 ${escapeHtml(subtitleLabel)}`}
          </p>
        </div>
        <span class="shrink-0 inline-flex items-center gap-1 bg-white/15 border border-white/25 text-[#FDE68A] text-[11px] font-bold px-2.5 py-0.5 rounded-full tabular-nums">
          📷 ${photoCount} รูป
        </span>
      </div>

      <figure class="m-0 relative aspect-[16/10] bg-[#2A0F35] flex items-center justify-center overflow-hidden group">
        ${
          hasPhotos && coverPick && activePhoto
            ? `<button
                type="button"
                data-ddi-open-lb="${cardKey}|${coverPick.coverIndex}"
                aria-label="ขยายภาพ ${escapeHtml(activePhoto.name)}"
                class="relative block h-full w-full cursor-zoom-in text-left"
              >
                <img
                  data-ddi-card-img="${cardKey}"
                  src="${escapeHtml(safeUrl(coverPick.candidateUrls[0] || activePhoto.thumbUrl, '#'))}"
                  alt="${escapeHtml(activePhoto.name)}"
                  referrerpolicy="no-referrer"
                  loading="lazy"
                  class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span class="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-bold text-[#FDE68A] shadow backdrop-blur-xs pointer-events-none tabular-nums">
                  ${iconSvg('image', 'w-3 h-3')}
                  <span>หน้าปก 1/${photos.length} รูป</span>
                </span>
                <span class="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors pointer-events-none flex items-center justify-center">
                  <span class="opacity-0 group-hover:opacity-100 bg-black/75 text-[#FDE68A] text-xs font-semibold px-3 py-1.5 rounded-full backdrop-blur-xs transition-opacity flex items-center gap-1.5">
                    ${iconSvg('maximize-2', 'w-3.5 h-3.5')}
                    <span>คลิกเพื่อขยายเต็มจอ</span>
                  </span>
                </span>
              </button>
              <div data-ddi-card-fallback="${cardKey}" class="hidden h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#5B2072] via-[#742B90] to-[#431853] p-4 text-center text-white">
                <span class="mb-1.5 flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-[#FDE68A]">
                  ${iconSvg('folder-open', 'h-5 w-5')}
                </span>
                <span class="line-clamp-2 text-xs sm:text-sm font-bold text-white">📁 ${escapeHtml(displayFolderName)}</span>
                <span data-ddi-card-fb-name="${cardKey}" class="mt-1 line-clamp-1 text-[11px] text-[#FDE68A]">${escapeHtml(activePhoto.name)}</span>
                ${
                  safeFolderHref !== '#'
                    ? `<a href="${escapeHtml(safeFolderHref)}" target="_blank" rel="noopener noreferrer" class="mt-2 inline-flex items-center gap-1 rounded-lg bg-[#FBBF24] px-2.5 py-1 text-[11px] font-bold text-[#2A0F35] shadow-xs transition hover:bg-[#F59E0B]">
                        <span>เปิดโฟลเดอร์ใน Drive ↗</span>
                      </a>`
                    : ''
                }
              </div>
              <figcaption data-ddi-card-caption="${cardKey}" class="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-3 py-2 text-white pointer-events-none">
                <span class="block text-[10px] font-bold text-[#FDE68A] truncate">📁 ${escapeHtml(displayFolderName)}</span>
                <span class="block text-xs truncate">${escapeHtml(activePhoto.name)}</span>
              </figcaption>`
            : `<div class="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#5B2072] via-[#742B90] to-[#431853] p-4 text-center text-white">
              <span class="mb-1.5 flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-[#FDE68A]">
                ${iconSvg('folder-open', 'h-5 w-5')}
              </span>
              <p class="line-clamp-2 text-xs sm:text-sm font-bold text-white" title="${escapeHtml(displayFolderName)}">
                📁 ${escapeHtml(displayFolderName)}
              </p>
              <p class="mt-1 text-[11px] text-[#F3E8FF]/85">${escapeHtml(emptyLabel)}</p>
              ${
                safeFolderHref !== '#'
                  ? `<a href="${escapeHtml(safeFolderHref)}" target="_blank" rel="noopener noreferrer" class="mt-2.5 inline-flex items-center gap-1 rounded-lg bg-[#FBBF24] px-3 py-1 text-[11px] font-bold text-[#2A0F35] shadow-xs transition hover:bg-[#F59E0B]">
                      <span>เปิดโฟลเดอร์ใน Drive ↗</span>
                    </a>`
                  : ''
              }
            </div>`
        }
      </figure>

      <div class="p-3 bg-[#FAF6FB] border-t border-[#E7D8EF] grid grid-cols-2 gap-2">
        <button
          type="button"
          data-ddi-shuffle="${cardKey}"
          ${!hasPhotos || photos.length <= 1 ? 'disabled' : ''}
          class="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
            hasPhotos && photos.length > 1
              ? 'bg-white hover:bg-[#F4ECF7] text-[#431853] border-[#B98CCA] cursor-pointer shadow-2xs'
              : 'bg-[#F4ECF7]/60 text-[#6B4A7A]/50 border-[#E7D8EF] cursor-not-allowed'
          }"
        >
          <span>🔀 สุ่มหน้าปก</span>
        </button>

        ${
          hasPhotos
            ? `<button
                type="button"
                data-ddi-gallery="${cardKey}"
                class="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all bg-[#814297] hover:bg-[#742B90] text-white cursor-pointer shadow-2xs"
              >
                <span>🖼️ ดูรูปทั้งหมด (${photoCount})</span>
              </button>`
            : safeFolderHref !== '#'
              ? `<a
                  href="${escapeHtml(safeFolderHref)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all bg-[#814297] hover:bg-[#742B90] text-white shadow-2xs"
                >
                  <span>📁 เปิดโฟลเดอร์ ↗</span>
                </a>`
              : `<button
                  type="button"
                  disabled
                  class="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all bg-[#E7D8EF] text-[#6B4A7A]/60 cursor-not-allowed"
                >
                  <span>🖼️ ดูรูปทั้งหมด (0)</span>
                </button>`
        }
      </div>
    </article>`;
  };

  const renderPhotoCards = (folders, keyword = '') => {
    if (!photoGrid) return;
    if (folders.length === 0) {
      const emptyMsg =
        allPhotoFolders.length === 0
          ? syncErrorNotice || 'ยังไม่มีโฟลเดอร์ภาพหลักฐานที่ซิงค์'
          : 'ไม่พบโฟลเดอร์รูปภาพที่ค้นหา';
      photoGrid.innerHTML = `<div class="col-span-full py-10 text-center text-sm font-medium text-[#6B4A7A] bg-[#FAF6FB] rounded-2xl border border-[#D5B9E1]">
        ${escapeHtml(emptyMsg)}
      </div>`;
      return;
    }

    photoGrid.innerHTML = folders
      .map((folder) => {
        const idx = folder.originalIdx;
        const subfolders = Array.isArray(folder.subfolders) ? folder.subfolders : [];
        const displayFolderName =
          folder.folderName && folder.folderName !== '-'
            ? folder.folderName
            : folder.categoryName || 'โฟลเดอร์หลักฐาน';
        const safeFolderHref = safeUrl(folder.folderUrl, '#');

        if (subfolders.length > 0) {
          const catMatched =
            !keyword ||
            folder.categoryName.toLowerCase().includes(keyword) ||
            folder.folderName.toLowerCase().includes(keyword);
          const visibleSubfolders = subfolders
            .map((sub, subIdx) => ({ ...sub, subIdx }))
            .filter((sub) => catMatched || sub.name.toLowerCase().includes(keyword));

          return `<div class="col-span-full km-card">
            <div class="km-card-head">
              <div class="min-w-0">
                <h2 class="km-h2-white line-clamp-1">
                  ${escapeHtml(folder.categoryName)}
                </h2>
                <p class="text-xs text-[#F3E8FF] truncate mt-0.5">
                  📁 โฟลเดอร์หลัก: ${escapeHtml(displayFolderName)} • พบ ${subfolders.length} อัลบั้มย่อย • 📷 ${folder.photoCount} รูป
                </p>
              </div>
              <div class="flex flex-wrap items-center gap-2 shrink-0">
                ${
                  folder.photos && folder.photos.length > 0
                    ? `<button type="button" data-ddi-gallery="${idx}" class="km-btn-hero-ghost">
                        <span>🖼️ ดูรวมทั้งหมวด (${folder.photoCount})</span>
                      </button>`
                    : ''
                }
                ${
                  safeFolderHref !== '#'
                    ? `<a href="${escapeHtml(safeFolderHref)}" target="_blank" rel="noopener noreferrer" class="km-btn-hero-gold">
                        <span>เปิดโฟลเดอร์ใน Drive ↗</span>
                      </a>`
                    : ''
                }
              </div>
            </div>
            <div class="km-card-body bg-[#FAF6FB]/60 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              ${visibleSubfolders
                .map((sub) =>
                  renderSinglePhotoCard(
                    `${idx}:${sub.subIdx}`,
                    sub.name,
                    folder.categoryName,
                    {
                      folderName: sub.name,
                      folderUrl: sub.url || folder.folderUrl,
                      photos: sub.photos || [],
                      photoCount: sub.photoCount ?? (sub.photos ? sub.photos.length : 0),
                      status: 'ปกติ',
                    },
                    true
                  )
                )
                .join('')}
            </div>
          </div>`;
        }

        return renderSinglePhotoCard(
          String(idx),
          folder.categoryName,
          displayFolderName,
          folder,
          false
        );
      })
      .join('');

    Object.keys(cardCoverStates).forEach((k) => delete cardCoverStates[k]);
    photoGrid.querySelectorAll('[data-ddi-card-img]').forEach((imgEl) => {
      const cardKey = String(imgEl.getAttribute('data-ddi-card-img') || '');
      const target = resolvePhotoTarget(cardKey);
      const initPhotoIdx = currentRandomIndices[cardKey] || 0;
      const initCoverPick = target ? pickFolderCoverPhoto(target, initPhotoIdx) : null;
      cardCoverStates[cardKey] = {
        target,
        currentPhotoIdx: initPhotoIdx,
        candidateUrls: initCoverPick ? initCoverPick.candidateUrls : [],
        urlStep: 0,
        triedPhotoCount: 1,
      };

      imgEl.addEventListener('error', () => {
        const st = cardCoverStates[cardKey];
        if (!st) return;
        st.urlStep += 1;
        if (st.urlStep < st.candidateUrls.length) {
          imgEl.src = safeUrl(st.candidateUrls[st.urlStep], '#');
          return;
        }
        if (st.target && st.target.photos && st.triedPhotoCount < st.target.photos.length) {
          st.triedPhotoCount += 1;
          st.currentPhotoIdx = (st.currentPhotoIdx + 1) % st.target.photos.length;
          currentRandomIndices[cardKey] = st.currentPhotoIdx;
          const nextPick = pickFolderCoverPhoto(st.target, st.currentPhotoIdx);
          st.candidateUrls = nextPick ? nextPick.candidateUrls : [];
          st.urlStep = 0;
          if (nextPick && st.candidateUrls.length > 0) {
            const lbBtn = imgEl.closest('button[data-ddi-open-lb]');
            if (lbBtn) {
              lbBtn.setAttribute('data-ddi-open-lb', `${cardKey}|${st.currentPhotoIdx}`);
              lbBtn.setAttribute('aria-label', `ขยายภาพ ${nextPick.coverPhoto.name}`);
            }
            imgEl.alt = nextPick.coverPhoto.name;
            const capEl = host.querySelector(`[data-ddi-card-caption="${cardKey}"]`);
            if (capEl) {
              capEl.innerHTML = `<span class="block text-[10px] font-bold text-[#FDE68A] truncate">📁 ${escapeHtml(st.target.folderName)}</span><span class="block text-xs truncate">${escapeHtml(nextPick.coverPhoto.name)}</span>`;
            }
            const fbNameEl = host.querySelector(`[data-ddi-card-fb-name="${cardKey}"]`);
            if (fbNameEl) fbNameEl.textContent = nextPick.coverPhoto.name;
            imgEl.src = safeUrl(st.candidateUrls[0], '#');
            return;
          }
        }
        imgEl.style.opacity = '1';
        const lbBtn = imgEl.closest('button[data-ddi-open-lb]');
        if (lbBtn) lbBtn.style.display = 'none';
        const fallback = host.querySelector(`[data-ddi-card-fallback="${cardKey}"]`);
        if (fallback) {
          fallback.classList.remove('hidden');
          fallback.classList.add('flex');
        }
      });
    });
  };

  const filterPhotoFolders = () => {
    const keyword = (photoSearchInput?.value || '').toLowerCase().trim();
    const catFilter = photoCatSelect?.value || 'ALL';
    const filtered = allPhotoFolders
      .map((folder, originalIdx) => ({ ...folder, originalIdx }))
      .filter((f) => {
        if (catFilter !== 'ALL' && String(f.originalIdx) !== catFilter) return false;
        if (!keyword) return true;
        const matchFolder =
          f.categoryName.toLowerCase().includes(keyword) ||
          f.folderName.toLowerCase().includes(keyword);
        const matchSub =
          Array.isArray(f.subfolders) &&
          f.subfolders.some((sub) => String(sub.name || '').toLowerCase().includes(keyword));
        return matchFolder || matchSub;
      });

    const totalSubalbums = filtered.reduce(
      (sum, f) => sum + (Array.isArray(f.subfolders) ? f.subfolders.length : 0),
      0
    );
    if (photoCountBadge) {
      photoCountBadge.textContent =
        totalSubalbums > 0
          ? `${filtered.length} หมวดหมู่ • ${totalSubalbums} อัลบั้ม`
          : `${filtered.length} โฟลเดอร์`;
    }
    renderPhotoCards(filtered, keyword);
  };

  const shuffleFolderPhoto = (keyStr) => {
    const target = resolvePhotoTarget(keyStr);
    if (!target || !target.photos || target.photos.length <= 1) return;

    const currentIdx = currentRandomIndices[target.key] || 0;
    let nextIdx = currentIdx;
    while (nextIdx === currentIdx) {
      nextIdx = Math.floor(Math.random() * target.photos.length);
    }
    currentRandomIndices[target.key] = nextIdx;

    const coverPick = pickFolderCoverPhoto(target, nextIdx);
    const newPhoto = coverPick ? coverPick.coverPhoto : target.photos[nextIdx];
    const nextCandidates = coverPick ? coverPick.candidateUrls : [];
    cardCoverStates[target.key] = {
      target,
      currentPhotoIdx: nextIdx,
      candidateUrls: nextCandidates,
      urlStep: 0,
      triedPhotoCount: 1,
    };

    const imgEl = host.querySelector(`[data-ddi-card-img="${target.key}"]`);
    const capEl = host.querySelector(`[data-ddi-card-caption="${target.key}"]`);
    const fbNameEl = host.querySelector(`[data-ddi-card-fb-name="${target.key}"]`);

    if (imgEl && newPhoto) {
      const lbBtn = imgEl.closest('button[data-ddi-open-lb]');
      if (lbBtn) {
        lbBtn.style.display = '';
        lbBtn.setAttribute('data-ddi-open-lb', `${target.key}|${nextIdx}`);
        lbBtn.setAttribute('aria-label', `ขยายภาพ ${newPhoto.name}`);
      }
      const fallback = host.querySelector(`[data-ddi-card-fallback="${target.key}"]`);
      if (fallback) {
        fallback.classList.add('hidden');
        fallback.classList.remove('flex');
      }
      imgEl.style.opacity = '0.4';
      imgEl.onload = () => {
        imgEl.style.opacity = '1';
      };
      imgEl.src = safeUrl(nextCandidates[0] || newPhoto.thumbUrl, '#');
      imgEl.alt = newPhoto.name;
    }
    if (capEl && newPhoto) {
      capEl.innerHTML = `<span class="block text-[10px] font-bold text-[#FDE68A] truncate">📁 ${escapeHtml(target.folderName)}</span><span class="block text-xs truncate">${escapeHtml(newPhoto.name)}</span>`;
    }
    if (fbNameEl && newPhoto) {
      fbNameEl.textContent = newPhoto.name;
    }
  };

  const randomizeAllPart2Covers = () => {
    allPhotoFolders.forEach((folder, idx) => {
      if (folder.photos && folder.photos.length > 1) {
        const curr = currentRandomIndices[String(idx)] || 0;
        let next = curr;
        while (next === curr) {
          next = Math.floor(Math.random() * folder.photos.length);
        }
        currentRandomIndices[String(idx)] = next;
      }
      (folder.subfolders || []).forEach((sub, sIdx) => {
        const key = `${idx}:${sIdx}`;
        if (sub.photos && sub.photos.length > 1) {
          const curr = currentRandomIndices[key] || 0;
          let next = curr;
          while (next === curr) {
            next = Math.floor(Math.random() * sub.photos.length);
          }
          currentRandomIndices[key] = next;
        }
      });
    });
    filterPhotoFolders();
  };

  const updateLightboxView = () => {
    if (!lightboxPhotos.length) return;
    const photo = lightboxPhotos[lightboxCurrentIndex];
    if (!photo) return;
    if (lbImg) {
      const lbCandidates = Array.from(
        new Set(
          [photo.fullUrl, photo.thumbUrl, photo.fallbackUrl]
            .map((u) => safeUrl(u || '', ''))
            .filter((u) => u && u !== '#')
        )
      );
      let lbStep = 0;
      lbImg.style.opacity = '0.5';
      lbImg.onload = () => {
        lbImg.style.opacity = '1';
      };
      lbImg.onerror = () => {
        lbStep += 1;
        if (lbStep < lbCandidates.length) {
          lbImg.src = lbCandidates[lbStep];
          return;
        }
        lbImg.style.opacity = '1';
      };
      lbImg.src = lbCandidates[0] || '#';
    }
    if (lbTitle) lbTitle.textContent = photo.name;
    if (lbCounter) lbCounter.textContent = `ภาพที่ ${lightboxCurrentIndex + 1} จาก ${lightboxPhotos.length}`;
    if (lbDriveLink) lbDriveLink.href = safeUrl(photo.driveUrl || photo.fullUrl, '#');
    if (lbPrevBtn) lbPrevBtn.style.display = lightboxPhotos.length > 1 ? 'block' : 'none';
    if (lbNextBtn) lbNextBtn.style.display = lightboxPhotos.length > 1 ? 'block' : 'none';
  };

  const openLightboxFromFolder = (keyStr, photoIdx) => {
    const target = resolvePhotoTarget(keyStr);
    if (!target || !target.photos || target.photos.length === 0) return;
    lightboxPhotos = target.photos;
    const parsedIdx = Number.isFinite(Number(photoIdx)) ? Number(photoIdx) : 0;
    lightboxCurrentIndex = Math.max(0, Math.min(parsedIdx, target.photos.length - 1));
    updateLightboxView();
    lightboxModal?.classList.remove('hidden');
    lightboxModal?.classList.add('flex');
  };

  const navigateLightbox = (step) => {
    if (lightboxPhotos.length <= 1) return;
    lightboxCurrentIndex = (lightboxCurrentIndex + step + lightboxPhotos.length) % lightboxPhotos.length;
    updateLightboxView();
  };

  const closeLightbox = () => {
    lightboxModal?.classList.add('hidden');
    lightboxModal?.classList.remove('flex');
    if (lbImg) lbImg.src = '';
  };

  const openFolderGalleryModal = (keyStr) => {
    const target = resolvePhotoTarget(keyStr);
    if (!target || !target.photos || target.photos.length === 0) return;
    if (modalTitle) modalTitle.textContent = target.folderName || target.categoryName;
    if (modalSubtitle) {
      modalSubtitle.textContent = `${target.categoryName} • โฟลเดอร์: ${target.folderName} • จำนวนทั้งหมด ${target.photoCount} รูป (คลิกที่ภาพเพื่อขยายเต็มจอ)`;
    }
    if (modalDriveLink) modalDriveLink.href = safeUrl(target.folderUrl, '#');
    if (modalPhotosGrid) {
      modalPhotosGrid.innerHTML = target.photos
        .map(
          (photo, pIdx) => `<button
          type="button"
          data-ddi-open-lb="${target.key}|${pIdx}"
          class="group relative aspect-square bg-white rounded-xl overflow-hidden border border-[#D5B9E1] shadow-2xs cursor-zoom-in text-left"
        >
          <img
            src="${escapeHtml(photo.thumbUrl)}"
            alt="${escapeHtml(photo.name)}"
            referrerpolicy="no-referrer"
            loading="lazy"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <span class="block absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 text-white text-[11px] truncate opacity-90 group-hover:opacity-100">
            ${escapeHtml(photo.name)}
          </span>
        </button>`
        )
        .join('');
    }
    galleryModal?.classList.remove('hidden');
    galleryModal?.classList.add('flex');
  };

  const closeFolderModal = () => {
    galleryModal?.classList.add('hidden');
    galleryModal?.classList.remove('flex');
  };

  docSearchInput?.addEventListener('input', filterDocumentsTable);
  docCatSelect?.addEventListener('change', filterDocumentsTable);
  photoSearchInput?.addEventListener('input', filterPhotoFolders);
  photoCatSelect?.addEventListener('change', filterPhotoFolders);
  photoRandomizeAllBtn?.addEventListener('click', randomizeAllPart2Covers);

  photoGrid?.addEventListener('click', (e) => {
    const shuffleBtn = e.target.closest('[data-ddi-shuffle]');
    if (shuffleBtn) {
      shuffleFolderPhoto(shuffleBtn.getAttribute('data-ddi-shuffle'));
      return;
    }
    const galleryBtn = e.target.closest('[data-ddi-gallery]');
    if (galleryBtn) {
      openFolderGalleryModal(galleryBtn.getAttribute('data-ddi-gallery'));
      return;
    }
    const lbTarget = e.target.closest('[data-ddi-open-lb]');
    if (lbTarget) {
      const [keyStr, pIdxStr] = String(lbTarget.getAttribute('data-ddi-open-lb')).split('|');
      openLightboxFromFolder(keyStr, Number(pIdxStr));
    }
  });

  modalPhotosGrid?.addEventListener('click', (e) => {
    const lbTarget = e.target.closest('[data-ddi-open-lb]');
    if (!lbTarget) return;
    const [keyStr, pIdxStr] = String(lbTarget.getAttribute('data-ddi-open-lb')).split('|');
    openLightboxFromFolder(keyStr, Number(pIdxStr));
  });

  modalCloseBtn?.addEventListener('click', closeFolderModal);
  galleryModal?.addEventListener('click', (e) => {
    if (e.target === galleryModal) closeFolderModal();
  });

  lbCloseBtn?.addEventListener('click', closeLightbox);
  lbPrevBtn?.addEventListener('click', () => navigateLightbox(-1));
  lbNextBtn?.addEventListener('click', () => navigateLightbox(1));
  lightboxModal?.addEventListener('click', (e) => {
    if (e.target === lightboxModal) closeLightbox();
  });

  const onRegistryUpdated = (e) => {
    if (!host.isConnected) {
      window.removeEventListener('km-drive-registry-updated', onRegistryUpdated);
      return;
    }
    if (e?.detail) {
      applySyncedData(
        e.detail.docCategories || [],
        e.detail.photoFolders || [],
        `อัปเดตข้อมูลจริงล่าสุด: ${e.detail.lastSync || '-'}`
      );
    }
  };
  window.addEventListener('km-drive-registry-updated', onRegistryUpdated);

  const onKeyDown = (e) => {
    if (!host.isConnected) {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('km-drive-registry-updated', onRegistryUpdated);
      if (autoSyncTimer !== null) {
        window.clearInterval(autoSyncTimer);
        autoSyncTimer = null;
      }
      return;
    }
    if (lightboxModal && !lightboxModal.classList.contains('hidden')) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') navigateLightbox(-1);
      if (e.key === 'ArrowRight') navigateLightbox(1);
    } else if (galleryModal && !galleryModal.classList.contains('hidden')) {
      if (e.key === 'Escape') closeFolderModal();
    }
  };
  document.addEventListener('keydown', onKeyDown);

  const applySyncedData = (docCategories, photoFolders, syncLabel) => {
    if (!host.isConnected) return;
    allDocCategories = docCategories;
    allPhotoFolders = photoFolders;

    allPhotoFolders.forEach((folder, idx) => {
      const catKey = String(idx);
      if (folder.photos && folder.photos.length > 0) {
        if (currentRandomIndices[catKey] === undefined || currentRandomIndices[catKey] >= folder.photos.length) {
          currentRandomIndices[catKey] = Math.floor(Math.random() * folder.photos.length);
        }
      }
      (folder.subfolders || []).forEach((sub, sIdx) => {
        const subKey = `${idx}:${sIdx}`;
        if (sub.photos && sub.photos.length > 0) {
          if (currentRandomIndices[subKey] === undefined || currentRandomIndices[subKey] >= sub.photos.length) {
            currentRandomIndices[subKey] = Math.floor(Math.random() * sub.photos.length);
          }
        }
      });
    });

    if (lastSyncEl) lastSyncEl.textContent = syncLabel;
    populateCategoryDropdown();

    if (
      (pendingFolderIndex !== null || pendingFolderId) &&
      (allDocCategories.length > 0 || allPhotoFolders.length > 0)
    ) {
      const folderCfg =
        pendingFolderIndex !== null && FOLDERS[pendingFolderIndex]
          ? FOLDERS[pendingFolderIndex]
          : null;
      const targetDocId = folderCfg?.docFolderId || pendingFolderId;
      const targetImgId = folderCfg?.imgFolderId || pendingFolderId;

      if (docCatSelect && allDocCategories.length > 0) {
        let matchedDocIdx = targetDocId
          ? allDocCategories.findIndex((c) => c.folderUrl && c.folderUrl.includes(targetDocId))
          : -1;
        if (matchedDocIdx < 0 && pendingFolderIndex !== null && allDocCategories[pendingFolderIndex]) {
          matchedDocIdx = pendingFolderIndex;
        }
        if (matchedDocIdx >= 0) {
          docCatSelect.value = String(matchedDocIdx);
        }
      }

      if (photoCatSelect && allPhotoFolders.length > 0) {
        let matchedPhotoIdx = targetImgId
          ? allPhotoFolders.findIndex((p) => p.folderUrl && p.folderUrl.includes(targetImgId))
          : -1;
        if (matchedPhotoIdx < 0 && pendingFolderIndex !== null && allPhotoFolders[pendingFolderIndex]) {
          matchedPhotoIdx = pendingFolderIndex;
        }
        if (matchedPhotoIdx >= 0) {
          photoCatSelect.value = String(matchedPhotoIdx);
        }
      }

      pendingFolderIndex = null;
      pendingFolderId = '';
    }

    prepareFlattenedDocs();
    filterDocumentsTable();
    filterPhotoFolders();
  };

  const syncAllData = async () => {
    if (isSyncing || !host.isConnected) return;
    isSyncing = true;
    syncErrorNotice = '';
    syncIconEls.forEach((el) => el.classList.add('animate-spin'));
    manualSyncBtns.forEach((btn) => {
      btn.disabled = true;
      btn.classList.add('opacity-75');
    });

    const activeApiUrl = getActiveAppsScriptApiUrl(overrideApiUrl);

    try {
      const synced = await syncDriveRegistryData({ apiUrl: activeApiUrl, force: true });
      if (!host.isConnected) return;
      applySyncedData(
        synced.docCategories,
        synced.photoFolders,
        `อัปเดตข้อมูลจริงล่าสุด: ${synced.lastSync || '-'}`
      );
      try {
        await enrichPhotoFoldersWithSubfolders(synced.photoFolders, synced.docCategories, { force: true });
      } catch {
        // Keep already-synced categories if subfolder enrichment fails
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถดึงข้อมูลได้';
      syncErrorNotice = `ไม่สามารถดึงข้อมูลได้: ${msg}`;
      if (allDocCategories.length === 0 && allPhotoFolders.length === 0) {
        applySyncedData([], [], 'เกิดข้อผิดพลาดในการซิงค์ข้อมูล');
      } else if (lastSyncEl) {
        lastSyncEl.textContent = 'ไม่สามารถซิงค์ล่าสุดได้ (แสดงข้อมูลจากแคช)';
      }
    } finally {
      isSyncing = false;
      syncIconEls.forEach((el) => el.classList.remove('animate-spin'));
      manualSyncBtns.forEach((btn) => {
        btn.disabled = false;
        btn.classList.remove('opacity-75');
      });
    }
  };

  const startAutoSync = () => {
    if (autoSyncTimer !== null) {
      window.clearInterval(autoSyncTimer);
      autoSyncTimer = null;
    }
    autoSyncTimer = window.setInterval(() => {
      if (!host.isConnected) {
        if (autoSyncTimer !== null) {
          window.clearInterval(autoSyncTimer);
          autoSyncTimer = null;
        }
        return;
      }
      if (autoSyncToggle?.checked && !isSyncing) {
        void syncAllData();
      }
    }, 60000);
  };

  autoSyncToggle?.addEventListener('change', () => {
    if (autoSyncToggle.checked) {
      startAutoSync();
    } else if (autoSyncTimer !== null) {
      window.clearInterval(autoSyncTimer);
      autoSyncTimer = null;
    }
  });

  manualSyncBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      void syncAllData();
    });
  });

  if (initialQuery) {
    if (docSearchInput) docSearchInput.value = initialQuery;
    if (photoSearchInput) photoSearchInput.value = initialQuery;
  }

  switchTab(activeTab);
  const cachedRegistry = loadCachedDriveRegistry();
  if (cachedRegistry) {
    applySyncedData(
      cachedRegistry.docCategories,
      cachedRegistry.photoFolders,
      `ข้อมูลจากแคชล่าสุด: ${cachedRegistry.lastSync || '-'}`
    );
  }
  void syncAllData();
  startAutoSync();
}

export function mountDriveDocsImagesSection(sectionHost, topicOrId, actions) {
  const topicId = typeof topicOrId === 'string' ? topicOrId : topicOrId?.topicId || topicOrId?.id || '';
  const menuTitle = typeof topicOrId === 'object' ? topicOrId?.menuTitle || '' : '';
  const mappedDefault = TOPIC_TO_FOLDER_INDEX[topicId];
  const initialIdx =
    typeof topicSelectedIndexMap[topicId] === 'number'
      ? topicSelectedIndexMap[topicId]
      : typeof mappedDefault === 'number'
        ? mappedDefault
        : -1;

  mountDriveDocsImagesWidget(
    sectionHost,
    initialIdx,
    (nextIndex) => {
      topicSelectedIndexMap[topicId] = nextIndex;
    },
    {
      embedded: true,
      topicId,
      menuTitle,
      selectId: `ddi-folder-select-${topicId}`,
      overrideApiUrl: actions?.getUrlParams?.()?.apiUrl || '',
    }
  );
}
