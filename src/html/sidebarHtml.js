import { DASHBOARD_MODULE_SPECS } from '../utils/dashboardMetrics.js';
import { buildAppUrl } from '../utils/urlParams.js';
import { escapeHtml, schoolLogoHtml } from './dom.js';
import { getCategoryIcon, getTopicEmoji, getTopicIcon, iconSvg } from './icons.js';
import { getActiveLessonSubMenu, setActiveLessonSubMenu } from './realContentViews.js';

export function renderHeaderHtml(
  state,
  activeSection,
  activeTopicId,
  mobileMenuOpen
) {
  const activeTopic = state.topics.find((t) => t.id === activeTopicId) ?? state.topics[0];
  const sortedCategories = [...state.categories].sort((a, b) => a.sortOrder - b.sortOrder).slice(0, 4);

  const catLinks = sortedCategories
    .map((cat, idx) => {
      const firstInCat = state.topics.find((t) => t.domainId === cat.id);
      const domainMatch = cat.title.match(/^(ด้านที่\s+\S+)/);
      const shortTitle =
        cat.id === 'cat-curriculum'
          ? 'เรียนรู้ & ผลลัพธ์'
          : cat.id === 'cat-learners'
            ? 'ส่งเสริมผู้เรียน'
            : cat.id === 'cat-professional'
              ? 'พัฒนาวิชาชีพ'
              : domainMatch
                ? domainMatch[1]
                : cat.title.split(/\s+/).slice(0, 2).join(' ') || `หมวด ${idx + 1}`;
      const isCatActive = activeSection === 'topic-view' && activeTopic?.domainId === cat.id;
      return `<li class="hidden xl:block"><button
        type="button"
        data-header-cat="${escapeHtml(cat.id)}"
        data-first-topic="${escapeHtml(firstInCat?.id ?? '')}"
        ${isCatActive ? 'aria-current="page"' : ''}
        class="whitespace-nowrap shrink-0 transition-colors hover:text-[#742B90] ${
          isCatActive ? 'font-bold text-[#742B90]' : ''
        }"
      >${escapeHtml(shortTitle)}</button></li>`;
    })
    .join('');

  return `<div class="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:gap-8 sm:px-6">
    <div class="flex min-w-0 items-center gap-2 sm:gap-3">
      <button
        type="button"
        id="mobile-menu-toggle"
        aria-label="${mobileMenuOpen ? 'ปิดเมนูนำทาง' : 'เปิดเมนูนำทาง'}"
        aria-expanded="${mobileMenuOpen}"
        aria-controls="mobile-drawer"
        class="rounded-lg p-2 text-black hover:bg-zinc-100 lg:hidden shrink-0"
      >
        ${mobileMenuOpen ? iconSvg('x', 'h-5 w-5') : iconSvg('menu', 'h-5 w-5')}
      </button>
      <button
        type="button"
        data-nav="home"
        class="flex min-w-0 items-center gap-2 text-left"
      >
        ${schoolLogoHtml('h-8 w-8 sm:h-9 sm:w-9 shrink-0')}
        <span class="font-display truncate text-sm font-bold tracking-tight text-[#742B90] sm:text-lg whitespace-nowrap">
          KM ครูพัชรา ทาเอื้อ โรงเรียนนครสวรรค์
        </span>
      </button>
    </div>

    <nav aria-label="เมนูหลัก" class="hidden lg:block">
      <ul class="m-0 flex list-none items-center gap-4 p-0 text-sm font-medium text-zinc-700 xl:gap-5">
        <li>
          <a
            href="?page=home"
            data-nav="home"
            ${activeSection === 'home' ? 'aria-current="page"' : ''}
            class="whitespace-nowrap shrink-0 no-underline transition-colors hover:text-[#742B90] ${
              activeSection === 'home' ? 'font-bold text-[#742B90]' : ''
            }"
          >หน้าแรก</a>
        </li>
        <li>
          <button
            type="button"
            data-nav="dashboard"
            ${activeSection === 'dashboard' ? 'aria-current="page"' : ''}
            class="whitespace-nowrap shrink-0 transition-colors hover:text-[#742B90] ${
              activeSection === 'dashboard' ? 'font-bold text-[#742B90]' : ''
            }"
          >Dashboard ผลงาน</button>
        </li>
        <li>
          <button
            type="button"
            data-nav="profile-personal"
            ${activeSection.startsWith('profile-') ? 'aria-current="page"' : ''}
            class="whitespace-nowrap shrink-0 transition-colors hover:text-[#742B90] ${
              activeSection.startsWith('profile-') ? 'font-bold text-[#742B90]' : ''
            }"
          >ประวัติครู</button>
        </li>
        <li>
          <button
            type="button"
            data-nav="home-schedule"
            ${activeSection === 'home-schedule' ? 'aria-current="page"' : ''}
            class="whitespace-nowrap shrink-0 transition-colors hover:text-[#742B90] ${
              activeSection === 'home-schedule' ? 'font-bold text-[#742B90]' : ''
            }"
          >ตารางสอน 2/2569</button>
        </li>
        ${catLinks}
      </ul>
    </nav>
  </div>`;
}

export function renderFooterHtml(state) {
  return `<div class="mx-auto flex max-w-[1440px] flex-col justify-between gap-2 sm:flex-row sm:items-center">
    <p class="m-0">ระบบจัดการความรู้ (KM) · ${escapeHtml(state.profile.fullName)} · ${escapeHtml(state.profile.schoolName)}</p>
    <p class="m-0">พัฒนาเพื่อการประเมิน ว9/2564 (PA) · โรงเรียนนครสวรรค์</p>
  </div>`;
}

export function renderSidebarHtml(
  state,
  activeSection,
  activeTopicId,
  collapsedGroups,
  highlightedTopicIds = null
) {
  const highlightSet =
    highlightedTopicIds instanceof Set
      ? highlightedTopicIds
      : Array.isArray(highlightedTopicIds) && highlightedTopicIds.length > 0
        ? new Set(highlightedTopicIds)
        : null;
  const sortedCategories = [...state.categories].sort((a, b) => a.sortOrder - b.sortOrder);

  const toolItems = [
    {
      id: 'workspace-sync',
      label: 'Google Drive & Apps Script',
      icon: 'folder-sync',
      active: activeSection === 'workspace-sync',
      href: buildAppUrl({ page: 'workspace-sync' }),
      navSection: 'workspace-sync',
    },
    {
      id: 'drive-docs-images',
      label: 'Drive+เอกสาร/ภาพ',
      icon: 'folder-open',
      active: activeSection === 'drive-docs-images',
      href: buildAppUrl({ page: 'drive-docs-images' }),
      navSection: 'drive-docs-images',
    },
    {
      id: 'google-sites',
      label: 'ส่งขึ้น Google Sites (Pure HTML)',
      icon: 'globe',
      active: activeSection === 'google-sites',
      href: buildAppUrl({ page: 'google-sites' }),
      navSection: 'google-sites',
    },
  ];

  const moduleSpecByTopicId = new Map(
    DASHBOARD_MODULE_SPECS.map((spec) => [spec.topicId, spec])
  );
  const allCategoryTopics = sortedCategories.flatMap((dom) =>
    state.topics.filter((t) => t.domainId === dom.id)
  );
  const includedTopicIds = new Set(allCategoryTopics.map((t) => t.id));
  for (const t of state.topics) {
    if (!includedTopicIds.has(t.id)) {
      allCategoryTopics.push(t);
    }
  }
  const orderedCategoryTopics = [...allCategoryTopics].sort((a, b) => {
    const orderA = moduleSpecByTopicId.get(a.id)?.order ?? 9999;
    const orderB = moduleSpecByTopicId.get(b.id)?.order ?? 9999;
    return orderA - orderB;
  });

  const groups = [
    {
      id: 'group-home',
      title: 'HOME',
      icon: 'home',
      totalCount: 2,
      items: [
        {
          id: 'home',
          label: 'หน้าแรก',
          icon: 'home',
          active: activeSection === 'home',
          href: '?page=home',
          navSection: 'home',
        },
        {
          id: 'dashboard',
          label: 'Dashboard ผลงาน',
          icon: 'layout-dashboard',
          active: activeSection === 'dashboard',
          href: buildAppUrl({ page: 'dashboard' }),
          navSection: 'dashboard',
        },
      ],
    },
    {
      id: 'group-profile',
      title: 'ครูผู้สอน',
      icon: 'user',
      totalCount: 3,
      items: [
        {
          id: 'profile-personal',
          label: 'ประวัติส่วนตัว',
          icon: 'user',
          active: activeSection === 'profile-personal',
          href: buildAppUrl({ page: 'profile-personal' }),
          navSection: 'profile-personal',
        },
        {
          id: 'home-schedule',
          label: 'ตารางสอน',
          icon: 'calendar',
          active: activeSection === 'home-schedule',
          href: buildAppUrl({ page: 'home-schedule' }),
          navSection: 'home-schedule',
        },
        {
          id: 'home-workload',
          label: 'ภาระงาน',
          icon: 'clipboard-list',
          active: activeSection === 'home-workload',
          href: buildAppUrl({ page: 'home-workload' }),
          navSection: 'home-workload',
        },
      ],
    },
    {
      id: 'teacher-work-categories',
      title: 'หมวดงานครู',
      subtitle: `${orderedCategoryTopics.length} รายการ · 3 กลุ่มงานหลัก`,
      icon: getCategoryIcon(sortedCategories[0]?.id || 'cat-curriculum', 0),
      totalCount: orderedCategoryTopics.length,
      items: orderedCategoryTopics.map((topic) => {
        const spec = moduleSpecByTopicId.get(topic.id);
        return {
          id: topic.id,
          domainId: topic.domainId,
          order: spec?.order ?? 9999,
          label: spec ? `${spec.order}. ${spec.title}` : topic.menuTitle,
          icon: getTopicIcon(topic.id, topic.menuTitle),
          emoji: getTopicEmoji(topic.id, topic.menuTitle),
          active: activeSection === 'topic-view' && activeTopicId === topic.id,
          count: topic.evidenceRows.length,
          href: buildAppUrl({ topic: topic.id }),
          topicId: topic.id,
        };
      }),
    },
    {
      id: 'group-tools',
      title: 'เชื่อมต่อระบบ',
      icon: 'folder-sync',
      totalCount: toolItems.length,
      items: toolItems,
    },
  ];

  const groupsHtml = groups
    .map((group) => {
      const hasActiveChild = group.items.some((item) => item.active);
      const isCollapsed = Boolean(collapsedGroups[group.id]);
      const isDomainGroup = !group.id.startsWith('group-');
      const isTeacherWorkGroup = group.id === 'teacher-work-categories';
      const hasHighlightFilter = isTeacherWorkGroup && highlightSet !== null;

      const renderSidebarItem = (item) => {
        const isHighlighted = hasHighlightFilter && highlightSet.has(item.topicId || item.id);
        const classes = `flex w-full cursor-pointer items-center gap-2 rounded-lg border px-2 py-1.5 text-left no-underline transition-all ${
          item.active
            ? 'border-[#B98CCA] bg-[#814297] font-bold text-white shadow-sm'
            : hasHighlightFilter
              ? isHighlighted
                ? 'border-[#742B90] bg-[#FAF6FB] text-[#431853] ring-2 ring-[#742B90]/35 shadow-xs hover:border-[#531D69] hover:bg-[#F4ECF7]'
                : 'border-zinc-200 bg-white/60 text-zinc-400 opacity-45 hover:opacity-85'
              : 'border-[#D5B9E1] bg-[#E7D8EF]/85 text-[#2A0F35] hover:border-[#B98CCA] hover:bg-[#D5B9E1]/75'
        }`;

        const iconWrapperClass = item.active
          ? 'bg-white/20 text-[#FDE68A] ring-1 ring-white/30'
          : hasHighlightFilter && isHighlighted
            ? 'border border-[#742B90]/55 bg-gradient-to-br from-white to-[#EFE4F5] text-[#742B90] shadow-xs'
            : hasHighlightFilter
              ? 'border border-zinc-200 bg-zinc-50 text-zinc-400'
              : isDomainGroup
                ? 'border border-[#B98CCA]/70 bg-gradient-to-br from-white to-[#F4ECF7] text-[#742B90] shadow-xs'
                : 'border border-[#D5B9E1]/60 bg-white/85 text-[#742B90]';

        const countBadgeClass = item.active
          ? 'bg-[#FBBF24] text-[#2A0F35]'
          : hasHighlightFilter && isHighlighted
            ? 'bg-[#742B90] text-[#FDE68A]'
            : hasHighlightFilter
              ? 'bg-zinc-300 text-zinc-700'
              : 'bg-[#9A5DAE] text-white';

        const inner = `<span class="flex ${isDomainGroup ? 'h-7 w-7 rounded-lg text-sm' : 'h-6 w-6 rounded-md text-xs'} shrink-0 items-center justify-center leading-none ${iconWrapperClass}">
          ${item.emoji ? `<span aria-hidden="true">${item.emoji}</span>` : iconSvg(item.icon, isDomainGroup ? 'h-4 w-4' : 'h-3.5 w-3.5')}
        </span>
        <span class="min-w-0 flex-1 text-xs leading-tight ${
          item.active || isHighlighted ? 'font-bold' : 'font-semibold'
        }">${escapeHtml(item.label)}</span>
        ${
          typeof item.count === 'number'
            ? `<span class="shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${countBadgeClass}">${item.count}</span>`
            : ''
        }`;

        const dataAttrs = [
          item.navSection
            ? `data-sidebar-nav="${escapeHtml(item.navSection)}"`
            : item.topicId
              ? `data-sidebar-topic="${escapeHtml(item.topicId)}"`
              : '',
          hasHighlightFilter ? `data-sidebar-highlighted="${isHighlighted ? 'true' : 'false'}"` : '',
        ]
          .filter(Boolean)
          .join(' ');

        const currentLessonSub = getActiveLessonSubMenu();
        const lessonSubItemsHtml =
          item.topicId === 'd1-lesson-plan'
            ? `<ul class="mt-1 ml-3 space-y-1 border-l-2 border-[#D5B9E1] pl-2" aria-label="เมนูย่อยแผนการจัดการเรียนรู้">
                ${[
                  { id: 'syllabus', label: 'โครงการสอนและข้อมูลรายวิชา' },
                  { id: 'plans', label: 'แผนการจัดการเรียนรู้' },
                  { id: 'assessment', label: 'การวัดและประเมินผลการเรียนรู้' },
                ]
                  .map((sub) => {
                    const subActive = item.active && currentLessonSub === sub.id;
                    return `<li><a href="${escapeHtml(
                      buildAppUrl({ topic: 'd1-lesson-plan', submenu: sub.id })
                    )}" data-lesson-submenu="${sub.id}" ${
                      subActive ? 'aria-current="page"' : ''
                    } class="flex w-full items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] no-underline transition ${
                      subActive
                        ? 'border-[#742B90] bg-[#742B90] font-bold text-white shadow-xs'
                        : 'border-[#E7D8EF] bg-white/85 font-medium text-[#431853] hover:border-[#B98CCA] hover:bg-[#FAF6FB]'
                    }"><span class="h-1.5 w-1.5 shrink-0 rounded-full ${
                      subActive ? 'bg-[#FDE68A]' : 'bg-[#9A5DAE]'
                    }" aria-hidden="true"></span><span class="min-w-0 flex-1 leading-snug">${escapeHtml(
                      sub.label
                    )}</span></a></li>`;
                  })
                  .join('')}
              </ul>`
            : '';

        const currentAttr = item.active ? 'aria-current="page"' : '';
        if (item.href) {
          return `<li><a href="${escapeHtml(item.href)}" ${dataAttrs} ${currentAttr} class="${classes}">${inner}</a>${lessonSubItemsHtml}</li>`;
        }
        return `<li><button type="button" ${dataAttrs} ${currentAttr} class="${classes}">${inner}</button>${lessonSubItemsHtml}</li>`;
      };

      const renderGroupedTeacherWorkItems = () => {
        if (group.items.length === 0) {
          return `<li class="px-2 py-2 text-center text-[11px] text-zinc-500">ยังไม่มีเมนูย่อยในหมวดนี้</li>`;
        }
        const renderedIds = new Set();
        const chunks = [];
        for (const cat of sortedCategories) {
          const catItems = group.items.filter((it) => it.domainId === cat.id);
          if (catItems.length === 0) continue;
          chunks.push(
            `<li role="presentation" class="px-1.5 pt-2 pb-0.5 text-[11px] font-bold tracking-tight text-[#5B2072] first:pt-0.5">${escapeHtml(
              cat.title
            )}</li>`
          );
          for (const it of catItems) {
            renderedIds.add(it.id);
            chunks.push(renderSidebarItem(it));
          }
        }
        const extraItems = group.items.filter((it) => !renderedIds.has(it.id));
        if (extraItems.length > 0) {
          chunks.push(
            `<li role="presentation" class="px-1.5 pt-2 pb-0.5 text-[11px] font-bold tracking-tight text-[#5B2072]">หัวข้อเพิ่มเติม</li>`
          );
          for (const it of extraItems) {
            chunks.push(renderSidebarItem(it));
          }
        }
        return chunks.join('');
      };

      const itemsHtml = isTeacherWorkGroup
        ? renderGroupedTeacherWorkItems()
        : group.items.length === 0
          ? `<li class="px-2 py-2 text-center text-[11px] text-zinc-500">ยังไม่มีเมนูย่อยในหมวดนี้</li>`
          : group.items.map((item) => renderSidebarItem(item)).join('');

      const listId = `sidebar-group-list-${escapeHtml(group.id)}`;

      return `<div class="overflow-hidden rounded-xl border shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] transition-colors ${
        hasActiveChild || hasHighlightFilter
          ? 'border-[#742B90]/60 bg-[#F4ECF7]'
          : 'border-[#D5B9E1] bg-[#F4ECF7]/75'
      }">
        <button
          type="button"
          data-sidebar-group-toggle="${escapeHtml(group.id)}"
          aria-expanded="${!isCollapsed}"
          aria-controls="${listId}"
          class="flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-2 text-left transition ${
            hasActiveChild || hasHighlightFilter
              ? 'bg-[#814297] text-white'
              : 'bg-[#9A5DAE] text-white hover:bg-[#814297]'
          }"
        >
          <span class="flex min-w-0 items-center gap-2">
            ${
              isDomainGroup
                ? `<span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 text-[#FDE68A] ring-1 ring-white/25">${iconSvg(group.icon, 'h-4 w-4')}</span>`
                : iconSvg(group.icon, 'h-4 w-4 shrink-0 text-[#FDE68A]')
            }
            <span class="block min-w-0">
              <span class="block text-xs font-bold leading-tight">${escapeHtml(group.title)}</span>
              ${
                group.subtitle
                  ? `<span class="block text-[10px] font-medium text-white/85">${escapeHtml(group.subtitle)}</span>`
                  : ''
              }
            </span>
          </span>
          <span class="flex shrink-0 items-center gap-1">
            <span class="rounded-md border border-[#D5B9E1] bg-white/95 px-1.5 py-0.5 text-[11px] font-bold text-[#431853] tabular-nums">
              ${hasHighlightFilter ? `${group.items.filter((it) => highlightSet.has(it.topicId || it.id)).length}/${group.totalCount}` : group.totalCount}
            </span>
            ${iconSvg(
              'chevron-down',
              'h-4 w-4 text-[#FDE68A] transition-transform duration-200',
              `transform: ${isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)'}`
            )}
          </span>
        </button>
        <ul
          id="${listId}"
          data-sidebar-group-body="${escapeHtml(group.id)}"
          ${hasHighlightFilter ? 'data-sidebar-highlight-active="true"' : ''}
          class="${isCollapsed ? 'hidden' : 'block'} m-0 list-none space-y-1 border-t p-1.5 transition-colors ${
            hasHighlightFilter
              ? 'border-[#742B90]/40 bg-[#EFE4F5]/95 ring-1 ring-inset ring-[#742B90]/25'
              : 'border-[#D5B9E1] bg-[#F4ECF7]/85'
          }"
        >
          ${itemsHtml}
        </ul>
      </div>`;
    })
    .join('');

  return `<div class="h-full space-y-3.5 overflow-y-auto bg-[#FAF6FB] p-3 text-sm">
    <nav aria-label="เมนูหลักและหมวดงานครู" class="overflow-hidden rounded-2xl border-[1.5px] border-[#B98CCA] bg-white shadow-[0_4px_20px_-2px_rgba(116,43,144,0.08)]">
      <div class="flex min-h-[50px] items-center justify-between bg-gradient-to-r from-[#742B90] via-[#8D4AA2] to-[#A56AB7] px-3.5 py-2.5 text-white">
        <h2 class="m-0 flex items-center gap-2 font-display text-sm font-bold sm:text-base">
          ${iconSvg('list', 'h-4 w-4 shrink-0 text-[#FDE68A]')}
          <span>เมนูหลัก</span>
        </h2>
        <button
          type="button"
          data-sidebar-nav="home"
          title="กลับหน้าแรก"
          aria-label="กลับหน้าแรก"
          class="cursor-pointer rounded-xl bg-white/15 p-1.5 text-white transition hover:bg-white/30"
        >
          ${iconSvg('home', 'h-4 w-4')}
        </button>
      </div>
      <div class="space-y-2.5 bg-[#FAF6FB]/80 p-2.5">
        ${groupsHtml}
      </div>
    </nav>

    <p class="m-0 px-1 pb-2 text-center text-[11px] text-zinc-500">
      โรงเรียนนครสวรรค์ · สพม.นว.
    </p>
  </div>`;
}

export function bindSidebarEvents(
  container,
  actions,
  _collapsedGroups,
  onToggleGroup
) {
  container.onclick = (e) => {
    const target = e.target;
    const toggleBtn = target.closest('[data-sidebar-group-toggle]');
    if (toggleBtn) {
      const groupId = toggleBtn.dataset.sidebarGroupToggle;
      if (groupId) {
        onToggleGroup(groupId);
      }
      return;
    }

    const isModifierClick = e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;

    const navEl = target.closest('[data-sidebar-nav]');
    if (navEl) {
      if (isModifierClick && navEl.tagName === 'A') return;
      e.preventDefault();
      const sec = navEl.dataset.sidebarNav;
      if (sec) actions.navigateToSection(sec);
      return;
    }

    const subMenuEl = target.closest('[data-lesson-submenu]');
    if (subMenuEl) {
      if (isModifierClick && subMenuEl.tagName === 'A') return;
      e.preventDefault();
      const sub = subMenuEl.dataset.lessonSubmenu;
      if (sub) {
        setActiveLessonSubMenu(sub);
        actions.openTopic('d1-lesson-plan', false);
      }
      return;
    }

    const topicEl = target.closest('[data-sidebar-topic]');
    if (topicEl) {
      if (isModifierClick && topicEl.tagName === 'A') return;
      e.preventDefault();
      const tid = topicEl.dataset.sidebarTopic;
      if (tid) actions.openTopic(tid, false);
    }
  };
}
