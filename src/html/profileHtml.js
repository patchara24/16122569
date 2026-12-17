import { escapeHtml, readFileAsDataUrl, renderPageHeroHeaderHtml, safeUrl } from './dom.js';
import { iconSvg } from './icons.js';

export function mountProfileView(container, mode, actions) {
  let editingPersonal = false;
  let editingCareerId = null;
  let editingSubjectId = null;
  let savedNotice = '';
  let noticeTimer = null;

  const render = () => {
    const isEmbed = Boolean(actions?.isEmbedMode?.());
    const profile = actions.getState().profile;

    if (mode === 'personal') {
      const rightPanelHtml = editingPersonal && !isEmbed
        ? `<form id="prof-edit-form" class="space-y-4">
              <h2 class="km-h2 border-b border-[#E7D8EF] pb-2.5">แก้ไขข้อมูลส่วนตัวครูผู้สอน</h2>
              <div class="grid gap-4 sm:grid-cols-2">
                <div>
                  <label for="prof-fullName" class="km-label">ชื่อ-นามสกุล</label>
                  <input id="prof-fullName" type="text" value="${escapeHtml(profile.fullName)}" class="km-input" required />
                </div>
                <div>
                  <label for="prof-position" class="km-label">ตำแหน่ง</label>
                  <input id="prof-position" type="text" value="${escapeHtml(profile.position)}" class="km-input" />
                </div>
                <div>
                  <label for="prof-academicStanding" class="km-label">วิทยฐานะ</label>
                  <input id="prof-academicStanding" type="text" value="${escapeHtml(profile.academicStanding)}" class="km-input" />
                </div>
                <div>
                  <label for="prof-subjectGroup" class="km-label">กลุ่มสาระการเรียนรู้</label>
                  <input id="prof-subjectGroup" type="text" value="${escapeHtml(profile.subjectGroup)}" class="km-input" />
                </div>
                <div>
                  <label for="prof-schoolName" class="km-label">สถานศึกษา</label>
                  <input id="prof-schoolName" type="text" value="${escapeHtml(profile.schoolName)}" class="km-input" />
                </div>
                <div>
                  <label for="prof-affiliation" class="km-label">สังกัด</label>
                  <input id="prof-affiliation" type="text" value="${escapeHtml(profile.affiliation)}" class="km-input" />
                </div>
                <div>
                  <label for="prof-email" class="km-label">อีเมลติดต่อ</label>
                  <input id="prof-email" type="email" value="${escapeHtml(profile.email)}" class="km-input" />
                </div>
                <div>
                  <label for="prof-phone" class="km-label">เบอร์โทรศัพท์</label>
                  <input id="prof-phone" type="text" value="${escapeHtml(profile.phone)}" class="km-input tabular-nums" />
                </div>
              </div>
              <div>
                <label for="prof-education" class="km-label">วุฒิการศึกษา (บรรทัดละ 1 รายการ)</label>
                <textarea id="prof-education" rows="3" class="km-input">${escapeHtml(profile.education.join('\n'))}</textarea>
              </div>
              <div>
                <label for="prof-motto" class="km-label">คติประจำใจในการสอน</label>
                <textarea id="prof-motto" rows="2" class="km-input">${escapeHtml(profile.motto)}</textarea>
              </div>
              <div class="flex justify-end gap-2 pt-2">
                <button type="button" id="prof-cancel-edit" class="km-btn-secondary">ยกเลิก</button>
                <button type="submit" class="km-btn-primary">บันทึกข้อมูล</button>
              </div>
            </form>`
        : `<div class="space-y-5">
              <div>
                <h2 class="km-h2">ข้อมูลตำแหน่งและสังกัด</h2>
                <dl class="mt-3 grid gap-3 sm:grid-cols-2">
                  <div class="km-subcard">
                    <dt class="km-meta-label">สถานศึกษา</dt>
                    <dd class="km-meta-value">${escapeHtml(profile.schoolName)}</dd>
                  </div>
                  <div class="km-subcard">
                    <dt class="km-meta-label">สังกัด</dt>
                    <dd class="km-meta-value">${escapeHtml(profile.affiliation)}</dd>
                  </div>
                  <div class="km-subcard">
                    <dt class="km-meta-label">ตำแหน่ง</dt>
                    <dd class="km-meta-value">${escapeHtml(profile.academicStanding ? `${profile.position} · ${profile.academicStanding}` : profile.position)}</dd>
                  </div>
                  <div class="km-subcard">
                    <dt class="km-meta-label">กลุ่มสาระการเรียนรู้</dt>
                    <dd class="km-meta-value">${escapeHtml(profile.subjectGroup)}</dd>
                  </div>
                </dl>
              </div>
              <div>
                <h2 class="km-h2">ประวัติการศึกษา</h2>
                ${
                  profile.education.length > 0
                    ? `<ul class="km-prose mt-2.5 list-disc space-y-1.5 pl-5">
                        ${profile.education.map((edu) => `<li>${escapeHtml(edu)}</li>`).join('')}
                      </ul>`
                    : `<p class="km-prose mt-2 text-zinc-500">ยังไม่ระบุข้อมูลวุฒิการศึกษา (สามารถเพิ่มได้ในโหมดแก้ไข)</p>`
                }
              </div>
              <div class="km-subcard border-[#D5B9E1] bg-[#F4ECF7]/60">
                <h2 class="km-h3">อุดมการณ์และคติประจำใจในการจัดการเรียนรู้</h2>
                <p class="km-prose mt-1.5 font-medium text-[#2A0F35]">“${escapeHtml(profile.motto)}”</p>
              </div>
            </div>`;

      const heroHtml = renderPageHeroHeaderHtml({
        eyebrowHtml: `${iconSvg('user', 'h-3.5 w-3.5 text-[#FDE68A]')}<span>PROFILE · ประวัติส่วนตัวครูผู้สอน</span>`,
        titleHtml: escapeHtml(profile.fullName),
        subtitleHtml: `<p class="m-0">${escapeHtml(profile.academicStanding || profile.position)} · ${escapeHtml(profile.schoolName)} · ${escapeHtml(profile.subjectGroup)}</p>`,
        actionsHtml: isEmbed
          ? ''
          : `<button type="button" id="prof-toggle-edit" class="km-btn-hero-gold">
              ${iconSvg('edit-3', 'h-4 w-4')}
              <span>${editingPersonal ? 'ยกเลิกการแก้ไข' : 'แก้ไขประวัติส่วนตัว'}</span>
            </button>`,
      });

      container.innerHTML = `<div class="km-page">
        ${heroHtml}

        ${
          savedNotice
            ? `<div role="status" class="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                ${iconSvg('check', 'h-4 w-4')}
                <span>${escapeHtml(savedNotice)}</span>
              </div>`
            : ''
        }

        <div class="grid gap-5 lg:grid-cols-3">
          <section class="km-card">
            <div class="km-card-head-soft">
              <h2 class="km-h2">ข้อมูลติดต่อและรูปประจำตัว</h2>
            </div>
            <div class="km-card-body text-center">
              <img src="${escapeHtml(safeUrl(profile.avatarUrl))}" alt="${escapeHtml(profile.fullName)}" referrerpolicy="no-referrer" class="mx-auto h-44 w-44 rounded-xl border border-[#D5B9E1] object-cover object-top shadow-xs" />
              ${
                isEmbed
                  ? ''
                  : `<label for="prof-avatar-upload" class="km-btn-secondary mt-4 inline-flex">
                ${iconSvg('upload', 'h-3.5 w-3.5')}
                <span>อัปโหลดรูปโปรไฟล์ใหม่</span>
                <input id="prof-avatar-upload" type="file" accept="image/*" class="sr-only" />
              </label>`
              }
              <h3 class="km-h3 mt-4 text-base">${escapeHtml(profile.fullName)}</h3>
              <p class="mt-0.5 text-sm font-semibold text-[#742B90]">${escapeHtml(profile.academicStanding || profile.position)}</p>
              <p class="mt-1 text-xs text-zinc-600">${escapeHtml(profile.subjectGroup)}</p>
              <div class="mt-5 space-y-2 border-t border-[#E7D8EF] pt-4 text-left text-xs text-zinc-700">
                ${profile.email ? `<div class="flex items-center gap-2">${iconSvg('mail', 'h-3.5 w-3.5 text-[#742B90]')} <span>${escapeHtml(profile.email)}</span></div>` : ''}
                ${profile.phone ? `<div class="flex items-center gap-2">${iconSvg('phone', 'h-3.5 w-3.5 text-[#742B90]')} <span class="tabular-nums">${escapeHtml(profile.phone)}</span></div>` : ''}
              </div>
            </div>
          </section>
          <section class="km-card lg:col-span-2">
            <div class="km-card-head-soft">
              <h2 class="km-h2">รายละเอียดประวัติส่วนตัวและอุดมการณ์</h2>
            </div>
            <div class="km-card-body">${rightPanelHtml}</div>
          </section>
        </div>
      </div>`;

      const toggleBtn = container.querySelector('#prof-toggle-edit');
      if (toggleBtn) {
        toggleBtn.onclick = () => {
          editingPersonal = !editingPersonal;
          render();
        };
      }

      const avatarInput = container.querySelector('#prof-avatar-upload');
      if (avatarInput) {
        avatarInput.onchange = async () => {
          const file = avatarInput.files?.[0];
          if (!file) return;
          const dataUrl = await readFileAsDataUrl(file);
          actions.updateProfile({ ...profile, avatarUrl: dataUrl });
        };
      }

      const form = container.querySelector('#prof-edit-form');
      if (form) {
        form.onsubmit = (e) => {
          e.preventDefault();
          const fullName = container.querySelector('#prof-fullName')?.value.trim() ?? '';
          if (!fullName) return;
          const position = container.querySelector('#prof-position')?.value.trim() || profile.position;
          const academicStanding = (container.querySelector('#prof-academicStanding')?.value ?? profile.academicStanding).trim();
          const subjectGroup = (container.querySelector('#prof-subjectGroup')?.value ?? profile.subjectGroup).trim();
          const schoolName = container.querySelector('#prof-schoolName')?.value.trim() || profile.schoolName;
          const email = (container.querySelector('#prof-email')?.value ?? profile.email).trim();
          const phone = container.querySelector('#prof-phone')?.value.trim() || profile.phone;
          const affiliation = (container.querySelector('#prof-affiliation')?.value ?? profile.affiliation).trim();
          const educationRaw = container.querySelector('#prof-education')?.value ?? '';
          const motto = (container.querySelector('#prof-motto')?.value ?? profile.motto).trim();

          editingPersonal = false;
          savedNotice = 'บันทึกข้อมูลส่วนตัวเรียบร้อยแล้ว';
          if (noticeTimer) {
            window.clearTimeout(noticeTimer);
            noticeTimer = null;
          }
          actions.updateProfile({
            ...profile,
            fullName,
            position,
            academicStanding,
            subjectGroup,
            schoolName,
            email,
            phone,
            affiliation,
            education: educationRaw.split('\n').map((s) => s.trim()).filter(Boolean),
            motto,
          });
          noticeTimer = window.setTimeout(() => {
            noticeTimer = null;
            savedNotice = '';
            if (!container.isConnected) return;
            const banner = container.querySelector('.bg-emerald-50');
            if (banner) banner.remove();
          }, 3000);
        };
        const cancelBtn = container.querySelector('#prof-cancel-edit');
        if (cancelBtn) {
          cancelBtn.onclick = () => {
            editingPersonal = false;
            render();
          };
        }
      }
      return;
    }

    if (mode === 'career') {
      const editingCareerItem = editingCareerId
        ? profile.careerHistory.find((c) => c.id === editingCareerId) ?? null
        : null;

      const itemsHtml = profile.careerHistory
        .map(
          (item) => `<article class="flex items-start justify-between gap-4 rounded-xl border ${
            editingCareerId === item.id ? 'border-[#742B90] bg-[#FAF6FB]' : 'border-[#E7D8EF] bg-white'
          } p-4 sm:p-5">
            <div class="flex items-start gap-4">
              <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4ECF7] text-[#742B90]">
                ${iconSvg('briefcase', 'h-5 w-5')}
              </div>
              <div>
                <div class="text-xs font-bold text-[#742B90] tabular-nums">${escapeHtml(item.period)}</div>
                <h3 class="km-h3 mt-0.5 text-base">${escapeHtml(item.position)}</h3>
                <p class="km-prose mt-1 text-zinc-600">${escapeHtml(item.department)} · ${escapeHtml(item.school)}</p>
              </div>
            </div>
            ${
              isEmbed
                ? ''
                : `<div class="flex items-center gap-1 shrink-0">
              <button type="button" data-edit-career="${escapeHtml(item.id)}" aria-label="แก้ไขประวัติ ${escapeHtml(item.position)}" class="rounded-lg p-1.5 text-zinc-500 hover:bg-[#FAF6FB] hover:text-[#742B90]">
                ${iconSvg('pencil', 'h-4 w-4')}
              </button>
              <button type="button" data-del-career="${escapeHtml(item.id)}" aria-label="ลบประวัติ ${escapeHtml(item.position)}" class="rounded-lg p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600">
                ${iconSvg('trash-2', 'h-4 w-4')}
              </button>
            </div>`
            }
          </article>`
        )
        .join('');

      const careerHero = renderPageHeroHeaderHtml({
        eyebrowHtml: `${iconSvg('briefcase', 'h-3.5 w-3.5 text-[#FDE68A]')}<span>PROFILE · ประวัติการทำงาน</span>`,
        titleHtml: `ประวัติการปฏิบัติงานและรับราชการ · ${escapeHtml(profile.fullName)}`,
        subtitleHtml: `<p class="m-0">${escapeHtml(profile.subjectGroup)} · ${escapeHtml(profile.schoolName)}</p>`,
      });

      container.innerHTML = `<div class="km-page">
        ${careerHero}
        <section class="km-card">
          <div class="km-card-head-soft">
            <h2 class="km-h2">ลำดับประวัติการปฏิบัติราชการและการสอน</h2>
            <span class="text-xs font-semibold text-[#742B90] tabular-nums">${profile.careerHistory.length} รายการ</span>
          </div>
          <div class="km-card-body space-y-3">${itemsHtml}</div>
        </section>
        ${
          isEmbed
            ? ''
            : `<section class="km-card">
          <div class="km-card-head-soft">
            <h2 class="km-h2">${
              editingCareerItem ? `แก้ไขประวัติการทำงาน: ${escapeHtml(editingCareerItem.position)}` : 'เพิ่มประวัติการทำงาน'
            }</h2>
            ${
              editingCareerItem
                ? `<button type="button" id="car-cancel-edit" class="text-xs font-semibold text-[#742B90] hover:underline">ยกเลิกการแก้ไข</button>`
                : ''
            }
          </div>
          <form id="career-add-form" class="km-card-body">
            <div class="grid gap-3 sm:grid-cols-4">
              <input id="car-period" type="text" aria-label="ช่วงปีที่ปฏิบัติงาน" value="${escapeHtml(editingCareerItem?.period ?? '')}" placeholder="ช่วงปี (เช่น พ.ศ. 2566–ปัจจุบัน)" class="km-input mt-0" required />
              <input id="car-pos" type="text" aria-label="ตำแหน่งหรือวิทยฐานะ" value="${escapeHtml(editingCareerItem?.position ?? '')}" placeholder="ตำแหน่ง / วิทยฐานะ" class="km-input mt-0" required />
              <input id="car-dept" type="text" aria-label="กลุ่มสาระการเรียนรู้หรือฝ่ายงาน" value="${escapeHtml(editingCareerItem?.department ?? '')}" placeholder="กลุ่มสาระฯ / ฝ่ายงาน" class="km-input mt-0" />
              <div class="flex gap-2">
                <input id="car-school" type="text" aria-label="สถานศึกษา" value="${escapeHtml(editingCareerItem?.school ?? profile.schoolName)}" placeholder="สถานศึกษา" class="km-input mt-0 flex-1" />
                <button type="submit" class="km-btn-primary shrink-0">
                  ${editingCareerItem ? iconSvg('save', 'h-4 w-4') : iconSvg('plus', 'h-4 w-4')}
                  <span>${editingCareerItem ? 'บันทึก' : 'เพิ่ม'}</span>
                </button>
              </div>
            </div>
          </form>
        </section>`
        }
      </div>`;

      const form = container.querySelector('#career-add-form');
      if (form) {
        form.onsubmit = (e) => {
          e.preventDefault();
          const period = container.querySelector('#car-period')?.value.trim() ?? '';
          const pos = container.querySelector('#car-pos')?.value.trim() ?? '';
          const dept = container.querySelector('#car-dept')?.value.trim() ?? '';
          const school = container.querySelector('#car-school')?.value.trim() ?? '';
          if (!period || !pos) return;
          if (editingCareerId) {
            const targetId = editingCareerId;
            editingCareerId = null;
            actions.updateProfile({
              ...profile,
              careerHistory: profile.careerHistory.map((item) =>
                item.id === targetId
                  ? {
                      ...item,
                      period,
                      position: pos,
                      department: dept || profile.subjectGroup,
                      school: school || profile.schoolName,
                    }
                  : item
              ),
            });
          } else {
            const nextItem = {
              id: `car-${Date.now()}`,
              period,
              position: pos,
              department: dept || profile.subjectGroup,
              school: school || profile.schoolName,
            };
            actions.updateProfile({
              ...profile,
              careerHistory: [nextItem, ...profile.careerHistory],
            });
          }
        };
      }

      container.querySelector('#car-cancel-edit')?.addEventListener('click', () => {
        editingCareerId = null;
        render();
      });

      container.querySelectorAll('[data-edit-career]').forEach((btn) => {
        btn.onclick = () => {
          editingCareerId = btn.dataset.editCareer ?? null;
          render();
        };
      });

      container.querySelectorAll('[data-del-career]').forEach((btn) => {
        btn.onclick = () => {
          const id = btn.dataset.delCareer;
          const target = profile.careerHistory.find((c) => c.id === id);
          if (!target) return;
          actions.openConfirm({
            title: 'ยืนยันการลบประวัติการทำงาน',
            description: `ต้องการลบรายการ "${target.position}" หรือไม่?`,
            onConfirm: () => {
              if (editingCareerId === target.id) editingCareerId = null;
              actions.updateProfile({
                ...profile,
                careerHistory: profile.careerHistory.filter((c) => c.id !== target.id),
              });
            },
          });
        };
      });
      return;
    }

    const editingSubjectItem = editingSubjectId
      ? profile.taughtSubjects.find((s) => s.id === editingSubjectId) ?? null
      : null;

    const subRowsHtml = profile.taughtSubjects
      .map(
        (sub) => `<tr class="${editingSubjectId === sub.id ? 'bg-[#F4ECF7]/60' : ''}">
          <td class="font-mono font-bold text-[#742B90]">${escapeHtml(sub.code)}</td>
          <td class="font-semibold text-[#2A0F35]">
            <span class="inline-flex items-center gap-2">
              ${iconSvg('book-open', 'h-4 w-4 text-[#742B90]/60')}
              <span>${escapeHtml(sub.name)}</span>
            </span>
          </td>
          <td>${escapeHtml(sub.gradeLevel)}</td>
          <td class="text-right font-mono tabular-nums">${sub.credits.toFixed(1)}</td>
          <td class="text-right font-mono tabular-nums">${sub.hoursPerWeek}</td>
          <td class="text-xs text-zinc-600">${escapeHtml(sub.semester)}</td>
          ${
            isEmbed
              ? ''
              : `<td class="text-right whitespace-nowrap">
            <button type="button" data-edit-sub="${escapeHtml(sub.id)}" aria-label="แก้ไขรายวิชา ${escapeHtml(sub.name)}" class="mr-1 rounded-lg p-1.5 text-zinc-500 hover:bg-[#FAF6FB] hover:text-[#742B90]">
              ${iconSvg('pencil', 'h-4 w-4')}
            </button>
            <button type="button" data-del-sub="${escapeHtml(sub.id)}" aria-label="ลบรายวิชา ${escapeHtml(sub.name)}" class="rounded-lg p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600">
              ${iconSvg('trash-2', 'h-4 w-4')}
            </button>
          </td>`
          }
        </tr>`
      )
      .join('');

    const subjectsHero = renderPageHeroHeaderHtml({
      eyebrowHtml: `${iconSvg('book-open', 'h-3.5 w-3.5 text-[#FDE68A]')}<span>PROFILE · รายวิชาที่สอน</span>`,
      titleHtml: `รายวิชาที่รับผิดชอบการสอน · ${escapeHtml(profile.fullName)}`,
      subtitleHtml: `<p class="m-0">${escapeHtml(profile.subjectGroup)} · ${escapeHtml(profile.schoolName)}</p>`,
    });

    container.innerHTML = `<div class="km-page">
      ${subjectsHero}
      <section class="km-card">
        <div class="km-card-head-soft">
          <h2 class="km-h2">ตารางรายวิชาที่ปฏิบัติการสอน</h2>
          <span class="text-xs font-semibold text-[#742B90] tabular-nums">${profile.taughtSubjects.length} รายวิชา</span>
        </div>
        <div class="km-card-body">
          <div class="km-table-wrap">
            <table class="km-table">
              <caption class="sr-only">รายวิชาที่รับผิดชอบการสอน</caption>
              <thead>
                <tr>
                  <th scope="col">รหัสวิชา</th>
                  <th scope="col">ชื่อรายวิชา</th>
                  <th scope="col">ระดับชั้น</th>
                  <th scope="col" class="text-right">หน่วยกิต</th>
                  <th scope="col" class="text-right">ชม./สัปดาห์</th>
                  <th scope="col">ภาคเรียน</th>
                  ${isEmbed ? '' : '<th scope="col" class="text-right">จัดการ</th>'}
                </tr>
              </thead>
              <tbody>${subRowsHtml}</tbody>
            </table>
          </div>
        </div>
      </section>
      ${
        isEmbed
          ? ''
          : `<section class="km-card">
        <div class="km-card-head-soft">
          <h2 class="km-h2">${
            editingSubjectItem
              ? `แก้ไขรายวิชา: ${escapeHtml(editingSubjectItem.code)} ${escapeHtml(editingSubjectItem.name)}`
              : 'เพิ่มรายวิชาที่สอน'
          }</h2>
          ${
            editingSubjectItem
              ? `<button type="button" id="sub-cancel-edit" class="text-xs font-semibold text-[#742B90] hover:underline">ยกเลิกการแก้ไข</button>`
              : ''
          }
        </div>
        <form id="sub-add-form" class="km-card-body">
          <div class="grid gap-3 sm:grid-cols-6">
            <input id="sub-code" type="text" aria-label="รหัสวิชา" value="${escapeHtml(editingSubjectItem?.code ?? '')}" placeholder="รหัสวิชา (เช่น ส22107)" class="km-input mt-0" required />
            <input id="sub-name" type="text" aria-label="ชื่อรายวิชา" value="${escapeHtml(editingSubjectItem?.name ?? '')}" placeholder="ชื่อรายวิชา" class="km-input mt-0 sm:col-span-2" required />
            <input id="sub-grade" type="text" aria-label="ระดับชั้นที่สอน" value="${escapeHtml(editingSubjectItem?.gradeLevel ?? '')}" placeholder="ระดับชั้น (เช่น ม.2/1–2/12)" class="km-input mt-0" />
            <input id="sub-semester" type="text" aria-label="ภาคเรียนและปีการศึกษา" value="${escapeHtml(editingSubjectItem?.semester ?? 'ภาคเรียนที่ 2 / 2569')}" placeholder="ภาคเรียน" class="km-input mt-0" />
            <div class="flex gap-2">
              <input id="sub-credits" type="number" step="0.5" min="0.5" value="${escapeHtml(editingSubjectItem?.credits ?? 1.0)}" aria-label="หน่วยกิต" class="km-input mt-0 w-16 px-2 tabular-nums" />
              <input id="sub-hours" type="number" min="1" value="${escapeHtml(editingSubjectItem?.hoursPerWeek ?? 2)}" aria-label="ชั่วโมงต่อสัปดาห์" class="km-input mt-0 w-16 px-2 tabular-nums" />
              <button type="submit" aria-label="${editingSubjectItem ? 'บันทึกการแก้ไขรายวิชา' : 'เพิ่มรายวิชา'}" class="km-btn-primary flex-1">
                ${editingSubjectItem ? iconSvg('save', 'h-4 w-4') : iconSvg('plus', 'h-4 w-4')}
                <span>${editingSubjectItem ? 'บันทึก' : 'เพิ่ม'}</span>
              </button>
            </div>
          </div>
        </form>
      </section>`
      }
    </div>`;

    const subForm = container.querySelector('#sub-add-form');
    if (subForm) {
      subForm.onsubmit = (e) => {
        e.preventDefault();
        const code = container.querySelector('#sub-code')?.value.trim() ?? '';
        const name = container.querySelector('#sub-name')?.value.trim() ?? '';
        const grade = container.querySelector('#sub-grade')?.value.trim() ?? '';
        const semester = container.querySelector('#sub-semester')?.value.trim() ?? '';
        const credits = Number(container.querySelector('#sub-credits')?.value) || 1.0;
        const hours = Number(container.querySelector('#sub-hours')?.value) || 2;
        if (!code || !name) return;
        if (editingSubjectId) {
          const targetId = editingSubjectId;
          editingSubjectId = null;
          actions.updateProfile({
            ...profile,
            taughtSubjects: profile.taughtSubjects.map((sub) =>
              sub.id === targetId
                ? {
                    ...sub,
                    code,
                    name,
                    gradeLevel: grade || 'ม.2',
                    credits,
                    hoursPerWeek: hours,
                    semester: semester || 'ภาคเรียนที่ 2 / 2569',
                  }
                : sub
            ),
          });
        } else {
          const nextSub = {
            id: `sub-${Date.now()}`,
            code,
            name,
            gradeLevel: grade || 'ม.2',
            credits,
            hoursPerWeek: hours,
            semester: semester || 'ภาคเรียนที่ 2 / 2569',
          };
          actions.updateProfile({
            ...profile,
            taughtSubjects: [...profile.taughtSubjects, nextSub],
          });
        }
      };
    }

    container.querySelector('#sub-cancel-edit')?.addEventListener('click', () => {
      editingSubjectId = null;
      render();
    });

    container.querySelectorAll('[data-edit-sub]').forEach((btn) => {
      btn.onclick = () => {
        editingSubjectId = btn.dataset.editSub ?? null;
        render();
      };
    });

    container.querySelectorAll('[data-del-sub]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.delSub;
        const target = profile.taughtSubjects.find((s) => s.id === id);
        if (!target) return;
        actions.openConfirm({
          title: 'ยืนยันการลบรายวิชา',
          description: `ต้องการลบรายวิชา "${target.code} ${target.name}" หรือไม่?`,
          onConfirm: () => {
            if (editingSubjectId === target.id) editingSubjectId = null;
            actions.updateProfile({
              ...profile,
              taughtSubjects: profile.taughtSubjects.filter((s) => s.id !== target.id),
            });
          },
        });
      };
    });
  };

  render();
}
