import JSZip from 'jszip';
import { escapeHtml, safeUrl } from '../html/dom.js';
import { INITIAL_KM_STATE } from '../data/seedData.js';
import {
  buildGoogleSitesStructureCatalog,
  generatePureHtmlMenuWidget,
} from './googleSitesCatalog.js';
import { generateAppsScriptCode } from './kmLogic.js';
import { generatePureHtmlGoogleSitesPage } from './pureHtmlExport.js';

export const DEFAULT_GOOGLE_SITES_ZIP_FILENAME = 'km-google-sites-package.zip';

function formatExportTimestamp(date = new Date()) {
  try {
    return date.toLocaleString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return date.toISOString();
  }
}

export function buildAppsScriptGuideText(state, options = {}) {
  const driveFolderId = String(
    options.driveFolderId ?? state?.sync?.driveFolderId ?? INITIAL_KM_STATE.sync.driveFolderId
  ).trim();
  const appsScriptUrl = String(options.appsScriptUrl ?? state?.sync?.appsScriptUrl ?? '').trim();

  return [
    '====================================================================',
    'คู่มือเสริม: การติดตั้ง Google Apps Script (Code.gs + Index.html)',
    'สำหรับเชื่อมอัลบั้มภาพและอัปโหลดไฟล์เข้า Google Drive โดยตรง',
    '====================================================================',
    '',
    `Drive Folder ID ที่ตั้งค่าไว้ในชุดไฟล์นี้: ${driveFolderId || '(ยังไม่ได้ระบุ)'}`,
    `Web App URL ปัจจุบัน: ${appsScriptUrl || '(ยังไม่ได้ระบุ — ตั้งค่าหลัง Deploy)'}`,
    '',
    'ขั้นตอนการติดตั้งบน Google Apps Script:',
    '1. เปิดเว็บไซต์ https://script.google.com แล้วคลิก "โครงการใหม่ (New project)"',
    '2. ในไฟล์ Code.gs ให้ลบโค้ดเดิมออกทั้งหมด แล้วคัดลอกเนื้อหาจากไฟล์ 04-Apps-Script-เสริม/Code.gs มาวางแทนที่',
    '3. กดปุ่มเครื่องหมาย + ข้างคำว่า "ไฟล์ (Files)" -> เลือก "HTML" -> ตั้งชื่อว่า Index (ตัว I ใหญ่, ระบบจะเติม .html ให้เป็น Index.html)',
    '4. ลบโค้ดเดิมใน Index.html ออกทั้งหมด แล้วคัดลอกเนื้อหาจากไฟล์ 04-Apps-Script-เสริม/Index.html มาวางแทนที่ แล้วกดบันทึก (Ctrl+S)',
    '5. กดปุ่ม "ทำให้ใช้งานได้ (Deploy)" -> "การทำให้ใช้งานได้รายการใหม่ (New deployment)"',
    '   - เลือกประเภท (Select type): เว็บแอป (Web app)',
    '   - ดำเนินการในฐานะ (Execute as): ฉัน (Me)',
    '   - ผู้ที่มีสิทธิ์เข้าถึง (Who has access): ทุกคน (Anyone)',
    '6. กด Authorize access เพื่ออนุญาตสิทธิ์เข้าถึง Google Drive ของคุณ แล้วคัดลอกลิงก์ Web App URL (/exec)',
    '7. นำ Web App URL ที่ได้ไปกรอกในหน้า "ส่งขึ้น Google Sites" ของระบบก่อนส่งออกไฟล์ ZIP รอบถัดไป หรือเปิดฝังผ่านลิงก์ /exec ใน Google Sites ได้ทันที',
    '   หมายเหตุ: ไฟล์ Code.gs ชุดนี้ตั้งค่า XFrameOptionsMode.ALLOWALL ไว้เรียบร้อยแล้ว เพื่อให้ฝังใน iframe ของ Google Sites ได้โดยไม่ถูกบล็อก',
    '',
  ].join('\n');
}

export function buildGoogleSitesInstallGuideText(state, catalog, options = {}) {
  const fullName = state?.profile?.fullName || 'นางสาวพัชรา ทาเอื้อ';
  const schoolName = state?.profile?.schoolName || 'โรงเรียนนครสวรรค์';
  const academicYear = state?.profile?.academicYear || '2569';
  const semester = state?.profile?.semester || 'ภาคเรียนที่ 2';
  const googleSitesBaseUrl = String(options.googleSitesBaseUrl ?? '').trim().replace(/\/+$/, '');
  const assetBaseUrl = String(options.assetBaseUrl ?? '').trim().replace(/\/+$/, '');
  const appsScriptUrl = String(options.appsScriptUrl ?? state?.sync?.appsScriptUrl ?? '').trim();
  const driveFolderId = String(
    options.driveFolderId ?? state?.sync?.driveFolderId ?? INITIAL_KM_STATE.sync.driveFolderId
  ).trim();
  const generatedAt = formatExportTimestamp(options.generatedAt);

  const pageRows = catalog.entries
    .map((entry) => {
      const targetUrl = googleSitesBaseUrl
        ? `${googleSitesBaseUrl}/${entry.suggestedSlug}`
        : `https://sites.google.com/view/[ชื่อเว็บไซต์ของคุณ]/${entry.suggestedSlug}`;
      return `${String(entry.index).padStart(2, '0')}. [${entry.groupBadge}] ${entry.title}\n` +
        `    - ชื่อหน้าใน Google Sites : ${entry.googleSitesPageName}\n` +
        `    - สลัก URL (Custom path) : /${entry.suggestedSlug}\n` +
        `    - ไฟล์ HTML สำหรับฝัง     : 02-เนื้อหาแยกหน้า/${entry.suggestedFileName}\n` +
        `    - ตัวอย่างลิงก์ปลายทาง   : ${targetUrl}`;
    })
    .join('\n\n');

  return [
    '====================================================================',
    `คู่มือการติดตั้งระบบจัดการความรู้ (KM) ขึ้น Google Sites แบบแยกหน้าเมนูและเนื้อหา`,
    `เจ้าของผลงาน: ${fullName} · ${schoolName}`,
    `ปีการศึกษา: ${semester} ปีการศึกษา ${academicYear}`,
    `สร้างชุดไฟล์เมื่อ: ${generatedAt}`,
    '====================================================================',
    '',
    '1. โครงสร้างไฟล์ภายในแพ็กเกจ ZIP นี้',
    '--------------------------------------------------------------------',
    '├── 00-คู่มือการติดตั้ง-Google-Sites.html     (คู่มือแบบภาพและตาราง เปิดดูในเบราว์เซอร์ได้ทันที)',
    '├── 00-วิธีการติดตั้ง-Google-Sites.txt          (คู่มือฉบับข้อความ)',
    '├── 01-เมนูนำทาง/',
    '│   ├── km-menu-horizontal.html             (แถบเมนูแนวนอน สำหรับวางส่วนหัวหน้าเว็บ)',
    '│   └── km-menu-vertical.html               (เมนูแนวตั้งกาง/พับหมวด สำหรับวางคอลัมน์ซ้าย)',
    `├── 02-เนื้อหาแยกหน้า/                       (ไฟล์ HTML เฉพาะหน้า ครบทั้ง ${catalog.entries.length} หน้า ไม่ต้องเขียนพารามิเตอร์เอง)`,
    '├── 03-แบบรวมทั้งระบบ/',
    '│   └── km-google-sites.html                (ไฟล์รวมทุกหน้าไว้ในไฟล์เดียว กรณีต้องการฝังหน้าเดียว)',
    '└── 04-Apps-Script-เสริม/',
    '    ├── Code.gs                             (โค้ด Apps Script เชื่อม Google Drive)',
    '    ├── Index.html                          (หน้าเว็บสำหรับ Deploy บน script.google.com)',
    '    └── README-Apps-Script.txt              (วิธีติดตั้ง Apps Script)',
    '',
    'ข้อมูลการตั้งค่าที่บันทึกมากับไฟล์ชุดนี้:',
    `- ลิงก์ Google Sites หลัก: ${googleSitesBaseUrl || '(ไม่ได้ระบุตอนส่งออก — ดูหมายเหตุข้อ 3 ด้านล่าง)'}`,
    `- โดเมนปลายทางไฟล์ภาพ/PDF (Asset Base URL): ${assetBaseUrl || '(ใช้เส้นทางอ้างอิงภายใน /assets/...)'}`,
    `- Google Drive Folder ID: ${driveFolderId || '(ค่าเริ่มต้นของระบบ)'}`,
    `- Apps Script Web App URL: ${appsScriptUrl || '(ไม่ได้ระบุ — ใช้งานข้อมูลหลักฐานและเอกสารในตัวได้เลย)'}`,
    '',
    '2. แนวคิดสำคัญของระบบแยกเมนูและเนื้อหา',
    '--------------------------------------------------------------------',
    '- ระบบแยกส่วนประกอบเป็น 2 ชิ้นที่ทำงานร่วมกันบน Google Sites:',
    '  (1) กล่อง "เมนูนำทาง" (01-เมนูนำทาง/*.html) ทำหน้าที่พาผู้ชมกระโดดข้ามไปยังหน้าต่างๆ ใน Google Sites',
    '  (2) กล่อง "เนื้อหาเฉพาะหน้า" (02-เนื้อหาแยกหน้า/*.html) แต่ละไฟล์ถูกล็อกหน้าเริ่มต้นมาให้เรียบร้อยแล้ว',
    '      เมื่อนำไปวางใน Google Sites จึงไม่ต้องใส่ ?page= หรือ ?topic= ท้ายโค้ดเอง',
    '',
    '3. ขั้นตอนการติดตั้งลง Google Sites อย่างละเอียด',
    '--------------------------------------------------------------------',
    'ขั้นตอนที่ 1: สร้างหน้าเว็บย่อยใน Google Sites ตามสารบัญ',
    '  1.1 เปิด https://sites.google.com และสร้างเว็บไซต์ใหม่ (หรือเปิดเว็บไซต์เดิม)',
    `  1.2 ไปที่แถบด้านขวา "หน้าเว็บ (Pages)" -> กดเครื่องหมาย + "หน้าใหม่ (New page)" สร้างหน้าให้ครบตามตาราง ${catalog.entries.length} หน้าด้านล่าง`,
    '  1.3 ที่จุดสามจุดหลังชื่อแต่ละหน้า -> เลือก "คุณสมบัติ (Properties)" -> "ขั้นสูง (Advanced)" -> กำหนด "เส้นทางที่กำหนดเอง (Custom path)"',
    '      ให้ตรงกับ "สลัก URL" ในตาราง (เช่น home, dashboard, d1-lesson-plan เป็นต้น)',
    '      *แนะนำ: ปิดการแสดงเมนูนำทางอัตโนมัติของ Google Sites หรือตั้งค่าหน้าย่อยเป็น "ซ่อนจากการนำทาง (Hide from navigation)"',
    '       หากคุณต้องการใช้แถบเมนูสวยๆ จากไฟล์ 01-เมนูนำทาง/*.html แทนเมนูมาตรฐานของ Google Sites',
    '',
    'ขั้นตอนที่ 2: เผยแพร่ (Publish) รอบแรกเพื่อรับลิงก์เว็บไซต์หลัก',
    '  2.1 กดปุ่ม "เผยแพร่ (Publish)" มุมขวาบน ตั้งชื่อที่อยู่เว็บ (เช่น patchara-km)',
    '  2.2 คัดลอก URL หน้าหลักของเว็บไซต์ เช่น https://sites.google.com/nssc.ac.th/patchara-km',
    '  2.3 หากตอนดาวน์โหลดไฟล์ ZIP นี้ยังไม่ได้กรอกลิงก์ Google Sites หลัก:',
    '      ให้นำ URL ดังกล่าวไปกรอกในช่อง "ลิงก์ Google Sites หลักของคุณ" ในระบบ แล้วกดดาวน์โหลด ZIP หรือโหลด km-menu อีกครั้ง',
    '      เพื่อให้ปุ่มทุกปุ่มในไฟล์ 01-เมนูนำทาง/km-menu-*.html กดเปลี่ยนหน้าข้ามไปยัง URL จริงได้ทันที',
    '',
    'ขั้นตอนที่ 3: ฝัง "เนื้อหาเฉพาะหน้า" ลงในแต่ละหน้าของ Google Sites',
    '  3.1 เปิดหน้าที่ต้องการแก้ไขใน Google Sites (ตามรายชื่อในข้อ 4)',
    '  3.2 เปิดไฟล์ .html ที่ตรงกันในโฟลเดอร์ "02-เนื้อหาแยกหน้า/" ด้วย Notepad / TextEdit / Chrome (คลิกขวา View Page Source) แล้วคัดลอกโค้ดทั้งหมด (Ctrl+A แล้ว Ctrl+C)',
    '  3.3 ใน Google Sites ไปที่แถบขวา "แทรก (Insert)" -> "ฝัง (Embed)" -> เลือกแท็บ "ฝังโค้ด (Embed code)"',
    '  3.4 วางโค้ดทั้งหมดลงไป -> กด "ถัดไป (Next)" -> กด "แทรก (Insert)"',
    '  3.5 ลากขยายความกว้างกล่องฝังให้เต็ม 12 คอลัมน์ และดึงความสูงลงให้พอดีกับเนื้อหา (แนะนำ 700-1,100 px ตามความยาวของแต่ละหน้า)',
    '',
    'ขั้นตอนที่ 4: ฝัง "แถบเมนูนำทาง" ไว้บนหัวหน้าหรือแถบข้าง',
    '  - แบบแนวนอน (แนะนำสำหรับวางด้านบนสุดของหน้า):',
    '    เปิดไฟล์ 01-เมนูนำทาง/km-menu-horizontal.html -> คัดลอกโค้ดทั้งหมด -> ใน Google Sites กด "แทรก -> ฝัง -> ฝังโค้ด"',
    '    วางโค้ดไว้เหนือกล่องเนื้อหา (ความกว้างเต็มหน้าจอ, ความสูงประมาณ 280-320 px)',
    '  - แบบแนวตั้ง (แนะนำสำหรับวางคอลัมน์ด้านซ้าย 3 คอลัมน์ + เนื้อหาด้านขวา 9 คอลัมน์):',
    '    เปิดไฟล์ 01-เมนูนำทาง/km-menu-vertical.html -> คัดลอกโค้ดทั้งหมด -> วางไว้ในคอลัมน์ด้านซ้าย (ความสูงประมาณ 460-600 px)',
    '  *เคล็ดลับ: เมื่อจัดวางเมนูและเนื้อหาเสร็จบนหน้าแรกแล้ว สามารถใช้คำสั่ง "ทำซ้ำหน้าเว็บ (Duplicate page)" เพื่อสร้างหน้าถัดไปโดยยังคงแถบเมนูด้านบนไว้ แล้วแก้เฉพาะกล่องเนื้อหาด้านล่างได้เร็วขึ้น',
    '',
    'ขั้นตอนที่ 5: ตรวจสอบไฟล์เอกสาร PDF และรูปภาพก่อนเผยแพร่จริง',
    '  - หากเว็บไซต์ระบบต้นทางเปิดอยู่บนโดเมนสาธารณะ (HTTPS) และกรอก Asset Base URL แล้ว ไฟล์ภาพ/PDF ใน /assets/... จะโหลดจากโดเมนนั้นอัตโนมัติ',
    '  - หากต้องการให้ระบบเปิดได้แม้ปิดเซิร์ฟเวอร์ต้นทาง แนะนำให้อัปโหลดไฟล์ PDF/รูปภาพขึ้น Google Drive หรือระบุลิงก์ HTTPS สาธารณะในเมนู "ตั้งค่าเพิ่มเติม" ก่อนส่งออก',
    '',
    'ขั้นตอนที่ 6: เผยแพร่ (Publish) และทดสอบการใช้งานจริง',
    '  6.1 กด "เผยแพร่ (Publish)" มุมขวาบนของ Google Sites แล้วกด "ดูเว็บไซต์ที่เผยแพร่ (View published site)"',
    '  6.2 ทดลองคลิกเมนูแต่ละหมวด ทั้งบนคอมพิวเตอร์และมือถือ เพื่อตรวจเช็กว่าสลัก URL และเนื้อหาตรงกันทุกหน้า',
    '',
    `4. สารบัญครบทั้ง ${catalog.entries.length} หน้า (ชื่อหน้า Google Sites · สลัก URL · ชื่อไฟล์ HTML)`,
    '--------------------------------------------------------------------',
    pageRows,
    '',
    '====================================================================',
    'สิ้นสุดคู่มือการติดตั้งระบบ KM สำหรับ Google Sites',
    '====================================================================',
    '',
  ].join('\n');
}

export function buildGoogleSitesInstallGuideHtml(state, catalog, options = {}) {
  const fullName = state?.profile?.fullName || 'นางสาวพัชรา ทาเอื้อ';
  const schoolName = state?.profile?.schoolName || 'โรงเรียนนครสวรรค์';
  const academicYear = state?.profile?.academicYear || '2569';
  const semester = state?.profile?.semester || 'ภาคเรียนที่ 2';
  const googleSitesBaseUrl = String(options.googleSitesBaseUrl ?? '').trim().replace(/\/+$/, '');
  const assetBaseUrl = String(options.assetBaseUrl ?? '').trim().replace(/\/+$/, '');
  const appsScriptUrl = String(options.appsScriptUrl ?? state?.sync?.appsScriptUrl ?? '').trim();
  const driveFolderId = String(
    options.driveFolderId ?? state?.sync?.driveFolderId ?? INITIAL_KM_STATE.sync.driveFolderId
  ).trim();
  const safeBaseUrl = googleSitesBaseUrl ? safeUrl(googleSitesBaseUrl, '') : '';
  const generatedAt = formatExportTimestamp(options.generatedAt);

  const tableRowsHtml = catalog.entries
    .map((entry) => {
      const targetHref = safeBaseUrl ? `${safeBaseUrl}/${encodeURIComponent(entry.suggestedSlug)}` : '';
      return `<tr>
        <td class="num">${entry.index}</td>
        <td>
          <span class="badge">${escapeHtml(entry.groupBadge)}</span>
          <div class="sub">${escapeHtml(entry.groupTitle)}</div>
        </td>
        <td>
          <div class="title">${escapeHtml(entry.title)}</div>
          <div class="sub">${escapeHtml(entry.subtitle)}</div>
        </td>
        <td><strong>${escapeHtml(entry.googleSitesPageName)}</strong></td>
        <td class="mono">/${escapeHtml(entry.suggestedSlug)}</td>
        <td class="mono">02-เนื้อหาแยกหน้า/${escapeHtml(entry.suggestedFileName)}</td>
        <td class="mono">${
          targetHref
            ? `<a href="${escapeHtml(targetHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(targetHref)}</a>`
            : `<span class="muted">[Base URL]/${escapeHtml(entry.suggestedSlug)}</span>`
        }</td>
      </tr>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>คู่มือการติดตั้งระบบ KM ขึ้น Google Sites · ${escapeHtml(fullName)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Prompt:wght@500;600;700&family=Sarabun:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px 16px 48px;
      background: #FAF6FB;
      color: #1F2937;
      font-family: 'Sarabun', -apple-system, BlinkMacSystemFont, sans-serif;
      line-height: 1.65;
    }
    .container {
      max-width: 1120px;
      margin: 0 auto;
    }
    .hero {
      background: linear-gradient(95deg, #431853 0%, #672482 52%, #814297 100%);
      color: #FFFFFF;
      border: 1.5px solid #B98CCA;
      border-radius: 16px;
      padding: 24px 28px;
      box-shadow: 0 4px 20px -2px rgba(116, 43, 144, 0.12);
    }
    .hero-eyebrow {
      font-family: 'Prompt', 'Sarabun', sans-serif;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
      color: #FDE68A;
      text-transform: uppercase;
    }
    .hero h1 {
      font-family: 'Prompt', 'Sarabun', sans-serif;
      font-size: 24px;
      margin: 6px 0 8px;
      line-height: 1.3;
    }
    .hero p {
      margin: 0;
      font-size: 14.5px;
      color: #F3E8FF;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 12px;
      margin-top: 18px;
    }
    .meta-card {
      background: rgba(255, 255, 255, 0.12);
      border: 1px solid rgba(255, 255, 255, 0.22);
      border-radius: 12px;
      padding: 10px 14px;
      font-size: 13px;
    }
    .meta-label {
      font-size: 11px;
      color: #FDE68A;
      font-weight: 700;
    }
    .card {
      background: #FFFFFF;
      border: 1px solid #D5B9E1;
      border-radius: 16px;
      padding: 20px 24px;
      margin-top: 20px;
      box-shadow: 0 1px 3px rgba(67, 24, 83, 0.06);
    }
    .card h2 {
      font-family: 'Prompt', 'Sarabun', sans-serif;
      font-size: 16px;
      font-weight: 700;
      color: #431853;
      margin: 0 0 14px;
      padding-bottom: 10px;
      border-bottom: 1px solid #E7D8EF;
    }
    .tree {
      background: #18181B;
      color: #F4F4F5;
      padding: 16px 18px;
      border-radius: 12px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 12.5px;
      overflow-x: auto;
      line-height: 1.55;
      margin: 0;
    }
    .steps {
      display: grid;
      gap: 14px;
    }
    .step {
      border: 1px solid #E7D8EF;
      border-left: 4px solid #742B90;
      border-radius: 12px;
      padding: 14px 18px;
      background: #FAF6FB;
    }
    .step-title {
      font-family: 'Prompt', 'Sarabun', sans-serif;
      font-size: 15px;
      font-weight: 700;
      color: #431853;
      margin: 0 0 6px;
    }
    .step ul, .step ol {
      margin: 6px 0 0;
      padding-left: 20px;
    }
    .step li { margin-bottom: 4px; }
    .callout {
      margin-top: 10px;
      padding: 10px 14px;
      border-radius: 10px;
      background: #ECFDF5;
      border: 1px solid #A7F3D0;
      color: #065F46;
      font-size: 13.5px;
    }
    .warn {
      margin-top: 10px;
      padding: 10px 14px;
      border-radius: 10px;
      background: #FFFBEB;
      border: 1px solid #FDE68A;
      color: #92400E;
      font-size: 13.5px;
    }
    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      background: #F3E8FF;
      color: #531D69;
      padding: 1px 6px;
      border-radius: 5px;
      font-size: 0.9em;
    }
    .table-wrap {
      overflow-x: auto;
      border: 1px solid #D5B9E1;
      border-radius: 12px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
      background: #FFFFFF;
    }
    caption {
      text-align: left;
      font-weight: 700;
      padding: 10px 14px;
      background: #FAF6FB;
      color: #431853;
      border-bottom: 1px solid #E7D8EF;
    }
    th, td {
      padding: 10px 12px;
      border-bottom: 1px solid #E7D8EF;
      text-align: left;
      vertical-align: top;
    }
    thead tr {
      background: linear-gradient(90deg, #5B2072 0%, #742B90 60%, #814297 100%);
      color: #FFFFFF;
    }
    thead th {
      font-family: 'Prompt', 'Sarabun', sans-serif;
      background: transparent;
      color: #FFFFFF;
      font-size: 12px;
      font-weight: 700;
      white-space: nowrap;
      border-bottom: 0;
    }
    tbody tr:hover { background: #FAF6FB; }
    td.num { text-align: center; font-weight: 700; color: #742B90; font-family: monospace; }
    td.mono, .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; word-break: break-all; }
    .badge {
      display: inline-block;
      background: #F4F4F5;
      color: #3F3F46;
      border-radius: 6px;
      padding: 2px 7px;
      font-size: 11px;
      font-weight: 700;
    }
    .title { font-weight: 700; color: #111827; }
    .sub { font-size: 12px; color: #52525B; margin-top: 2px; }
    .muted { color: #71717A; }
    a { color: #742B90; }
    @media print {
      body { background: #FFFFFF; padding: 0; }
      .card, .hero { box-shadow: none; break-inside: avoid-page; }
    }
  </style>
</head>
<body>
  <main class="container">
    <header class="hero">
      <div class="hero-eyebrow">GOOGLE SITES DEPLOYMENT GUIDE · แพ็กเกจแยกหน้าเมนูและเนื้อหา</div>
      <h1>คู่มือการติดตั้งระบบจัดการความรู้ (KM) ขึ้น Google Sites</h1>
      <p>เจ้าของผลงาน: <strong>${escapeHtml(fullName)}</strong> · ${escapeHtml(schoolName)} (${escapeHtml(semester)} ปีการศึกษา ${escapeHtml(academicYear)})</p>
      <div class="meta-grid">
        <div class="meta-card">
          <div class="meta-label">จำนวนหน้าเนื้อหาแยกไฟล์</div>
          <div>${catalog.entries.length} หน้า (ฝังได้ทันทีไม่ต้องใส่พารามิเตอร์)</div>
        </div>
        <div class="meta-card">
          <div class="meta-label">ลิงก์ Google Sites ที่ตั้งไว้</div>
          <div class="mono">${escapeHtml(safeBaseUrl || 'ยังไม่ได้ระบุ (สามารถสร้างเมนูใหม่หลัง Publish ได้)')}</div>
        </div>
        <div class="meta-card">
          <div class="meta-label">โดเมนภาพ/เอกสาร (Asset Base URL)</div>
          <div class="mono">${escapeHtml(assetBaseUrl || 'ใช้เส้นทางสัมพัทธ์ /assets/...')}</div>
        </div>
        <div class="meta-card">
          <div class="meta-label">สร้างชุดไฟล์เมื่อ</div>
          <div>${escapeHtml(generatedAt)}</div>
        </div>
      </div>
    </header>

    <section class="card">
      <h2>1. โครงสร้างไฟล์ภายในแพ็กเกจ ZIP</h2>
      <pre class="tree">km-google-sites-package/
├── 00-คู่มือการติดตั้ง-Google-Sites.html     (ไฟล์คู่มือนี้ เปิดอ่านหรือสั่งพิมพ์ได้ทันที)
├── 00-วิธีการติดตั้ง-Google-Sites.txt          (คู่มือฉบับข้อความ)
├── 01-เมนูนำทาง/
│   ├── km-menu-horizontal.html             (แถบเมนูแนวนอน สำหรับวางส่วนบนของหน้า)
│   └── km-menu-vertical.html               (เมนูแนวตั้งกาง/พับหมวด สำหรับวางแถบข้างซ้าย)
├── 02-เนื้อหาแยกหน้า/                       (ไฟล์ HTML ครบทั้ง ${catalog.entries.length} หน้า ล็อกหน้าอัตโนมัติ)
├── 03-แบบรวมทั้งระบบ/
│   └── km-google-sites.html                (ไฟล์รวมทั้งระบบในหน้าเดียว)
└── 04-Apps-Script-เสริม/
    ├── Code.gs                             (Google Apps Script เชื่อม Drive Folder: ${escapeHtml(driveFolderId)})
    ├── Index.html                          (หน้าเว็บสำหรับ Deploy บน script.google.com)
    └── README-Apps-Script.txt              (ขั้นตอนตั้งค่า Apps Script)</pre>
      ${
        appsScriptUrl
          ? `<div class="callout">ไฟล์ชุดนี้ฝังค่า Apps Script Web App URL: <span class="mono">${escapeHtml(appsScriptUrl)}</span> ไว้ให้เรียบร้อยแล้ว</div>`
          : `<div class="warn">หมายเหตุ: หากต้องการให้อัลบั้มภาพ Google Drive โหลดอัตโนมัติแบบเรียลไทม์ สามารถทำตามขั้นตอนใน <code>04-Apps-Script-เสริม/README-Apps-Script.txt</code> เพิ่มเติมได้</div>`
      }
    </section>

    <section class="card">
      <h2>2. ขั้นตอนการติดตั้งลง Google Sites อย่างละเอียด</h2>
      <div class="steps">
        <article class="step">
          <h3 class="step-title">ขั้นตอนที่ 1: แตกไฟล์ ZIP และเตรียมเว็บไซต์ Google Sites</h3>
          <ol>
            <li>แตกไฟล์ <code>km-google-sites-package.zip</code> ลงในเครื่องคอมพิวเตอร์ของคุณ (คลิกขวา &rarr; Extract All)</li>
            <li>เข้าสู่ <a href="https://sites.google.com" target="_blank" rel="noopener noreferrer">https://sites.google.com</a> แล้วสร้างเว็บไซต์ใหม่ หรือเปิดเว็บไซต์เดิมที่ต้องการติดตั้ง</li>
          </ol>
        </article>

        <article class="step">
          <h3 class="step-title">ขั้นตอนที่ 2: สร้างหน้าเว็บย่อยทั้ง ${catalog.entries.length} หน้า พร้อมตั้งค่า Custom Path</h3>
          <ol>
            <li>ใน Google Sites ไปที่แถบขวามือ <strong>หน้าเว็บ (Pages)</strong> &rarr; กดเครื่องหมาย <strong>+ หน้าใหม่ (New page)</strong></li>
            <li>สร้างหน้าย่อยให้ครบตามตารางสารบัญด้านล่าง และที่ไอคอนจุดสามจุดหลังชื่อแต่ละหน้า เลือก <strong>คุณสมบัติ (Properties)</strong> &rarr; <strong>ขั้นสูง (Advanced)</strong></li>
            <li>ช่อง <strong>เส้นทางที่กำหนดเอง (Custom path)</strong> ให้ใส่ตามคอลัมน์ <strong>สลัก URL</strong> เช่น <code>home</code>, <code>dashboard</code>, <code>d1-lesson-plan</code></li>
            <li>หากใช้แถบเมนูจาก <code>01-เมนูนำทาง/</code> แทนเมนูมาตรฐานของ Google Sites แนะนำให้เลือก <strong>ซ่อนจากการนำทาง (Hide from navigation)</strong> บนหน้าย่อยเพื่อไม่ให้เมนูซ้ำซ้อน</li>
          </ol>
        </article>

        <article class="step">
          <h3 class="step-title">ขั้นตอนที่ 3: เผยแพร่ (Publish) รอบแรกเพื่อกำหนดลิงก์เว็บไซต์จริง</h3>
          <ol>
            <li>กดปุ่ม <strong>เผยแพร่ (Publish)</strong> มุมขวาบน และตั้งชื่อที่อยู่เว็บไซต์ (เช่น <code>patchara-km</code>)</li>
            <li>คัดลอก URL หลักของเว็บไซต์ (เช่น <code>https://sites.google.com/nssc.ac.th/patchara-km</code>)</li>
            <li>${
              safeBaseUrl
                ? `ชุดไฟล์นี้ตั้งค่าลิงก์หลักเป็น <code>${escapeHtml(safeBaseUrl)}</code> แล้ว ปุ่มในเมนูจะชี้ไปที่สลัก URL ของทุกหน้าโดยตรง`
                : `หากตอนดาวน์โหลดไฟล์ ZIP นี้คุณยังไม่ได้ระบุ URL หลัก ให้นำ URL ที่ได้ไปกรอกในระบบหน้า <strong>ส่งขึ้น Google Sites</strong> แล้วโหลดไฟล์ <code>km-menu-widget.html</code> หรือแพ็กเกจ ZIP ใหม่อีกครั้งเพื่อให้ปุ่มเมนูเปิดข้ามหน้าได้อัตโนมัติ`
            }</li>
          </ol>
        </article>

        <article class="step">
          <h3 class="step-title">ขั้นตอนที่ 4: ฝัง "แถบเมนูนำทาง" (เลือกแบบแนวนอน หรือ แบบแนวตั้ง)</h3>
          <ul>
            <li><strong>แบบแนวนอน (วางด้านบนสุดของหน้า):</strong> เปิดไฟล์ <code>01-เมนูนำทาง/km-menu-horizontal.html</code> ด้วยโปรแกรม Notepad/TextEdit หรือเปิดในเบราว์เซอร์แล้วกด <code>Ctrl+U</code> &rarr; <code>Ctrl+A</code> &rarr; <code>Ctrl+C</code></li>
            <li><strong>แบบแนวตั้ง (วางคอลัมน์ซ้าย):</strong> เปิดไฟล์ <code>01-เมนูนำทาง/km-menu-vertical.html</code> แล้วคัดลอกโค้ดทั้งหมดเช่นเดียวกัน</li>
            <li>ใน Google Sites กด <strong>แทรก (Insert) &rarr; ฝัง (Embed) &rarr; ฝังโค้ด (Embed code)</strong> วางโค้ดที่คัดลอกไว้ แล้วกด <strong>ถัดไป &rarr; แทรก</strong></li>
            <li>ปรับขนาดกล่องเมนูให้พอดี (แนวนอน: กว้างเต็ม 12 คอลัมน์ สูง ~290 px / แนวตั้ง: กว้าง 3 คอลัมน์ สูง ~500 px)</li>
          </ul>
          <div class="callout">เคล็ดลับ: เมื่อวางแถบเมนูบนหน้าแรกเสร็จแล้ว สามารถกด <strong>ทำซ้ำหน้าเว็บ (Duplicate page)</strong> เพื่อคัดลอกโครงสร้างแถบเมนูไปยังหน้าอื่น แล้วเปลี่ยนเฉพาะกล่องเนื้อหาด้านล่างได้รวดเร็ว</div>
        </article>

        <article class="step">
          <h3 class="step-title">ขั้นตอนที่ 5: ฝัง "เนื้อหาเฉพาะหน้า" ลงในแต่ละหน้าของ Google Sites</h3>
          <ol>
            <li>เปิดแต่ละหน้าใน Google Sites ตามตารางด้านล่าง</li>
            <li>เปิดไฟล์ <code>.html</code> ที่ตรงกันในโฟลเดอร์ <code>02-เนื้อหาแยกหน้า/</code> แล้วคัดลอกโค้ดทั้งหมด</li>
            <li>กด <strong>แทรก (Insert) &rarr; ฝัง (Embed) &rarr; ฝังโค้ด (Embed code)</strong> แล้ววางโค้ดลงไป</li>
            <li>ลากกรอบฝังให้กว้างเต็มพื้นที่เนื้อหา และดึงความสูงประมาณ <code>750–1,100 px</code> เพื่อให้แสดงตารางและเอกสารได้เต็มตา</li>
          </ol>
          <div class="callout">ทุกไฟล์ใน <code>02-เนื้อหาแยกหน้า/</code> ถูกล็อกเนื้อหาประจำหน้านั้นไว้ภายในโค้ดแล้ว ไม่ต้องเขียนพารามิเตอร์ <code>?page=</code> หรือ <code>?topic=</code> เพิ่มเติม</div>
        </article>

        <article class="step">
          <h3 class="step-title">ขั้นตอนที่ 6: เผยแพร่ (Publish) และตรวจสอบความเรียบร้อย</h3>
          <ol>
            <li>กดปุ่ม <strong>เผยแพร่ (Publish)</strong> มุมขวาบน แล้วคลิก <strong>ดูเว็บไซต์ที่เผยแพร่ (View published site)</strong></li>
            <li>ทดสอบคลิกเมนูทุกหมวดและตรวจเช็กหน้าเนื้อหาทั้งบนคอมพิวเตอร์และสมาร์ตโฟน</li>
          </ol>
        </article>
      </div>
    </section>

    <section class="card">
      <h2>3. ตารางจับคู่หน้า Google Sites · สลัก URL · ไฟล์ HTML ทั้ง ${catalog.entries.length} หน้า</h2>
      <div class="table-wrap">
        <table>
          <caption>สารบัญการจับคู่หน้า Google Sites และไฟล์ HTML ในโฟลเดอร์ 02-เนื้อหาแยกหน้า/</caption>
          <thead>
            <tr>
              <th scope="col">ที่</th>
              <th scope="col">หมวดหมู่</th>
              <th scope="col">ชื่อเมนูและคำอธิบาย</th>
              <th scope="col">ชื่อหน้าใน Google Sites</th>
              <th scope="col">สลัก URL (Custom Path)</th>
              <th scope="col">ไฟล์ใน 02-เนื้อหาแยกหน้า/</th>
              <th scope="col">URL ปลายทาง</th>
            </tr>
          </thead>
          <tbody>
            ${tableRowsHtml}
          </tbody>
        </table>
      </div>
    </section>
  </main>
</body>
</html>`;
}

export const DEFAULT_GOOGLE_SITES_FULLPAGES_ZIP_FILENAME = 'km-google-sites-fullpages-package.zip';

export function collectGoogleSitesZipManifest(state, options = {}) {
  const catalog = buildGoogleSitesStructureCatalog(state);
  const googleSitesBaseUrl = String(options.googleSitesBaseUrl ?? '').trim();
  const internalAppBaseUrl = String(options.internalAppBaseUrl ?? '').trim();
  const htmlFilesBaseUrl = String(options.htmlFilesBaseUrl ?? '').trim();
  const linkMode =
    options.linkMode === 'internal' || options.linkMode === 'google-sites'
      ? options.linkMode
      : 'auto';
  const fullPageLinkMode =
    options.fullPageLinkMode === 'google-sites' || options.fullPageLinkMode === 'html-files'
      ? options.fullPageLinkMode
      : 'in-app';
  const zipScope = options.zipScope === 'full-pages' ? 'full-pages' : 'separated';
  const includeFullPages = Boolean(options.includeFullPages);
  const assetBaseUrl = String(options.assetBaseUrl ?? '').trim();
  const appsScriptUrl = String(options.appsScriptUrl ?? state?.sync?.appsScriptUrl ?? '').trim();
  const driveFolderId = String(
    options.driveFolderId ?? state?.sync?.driveFolderId ?? INITIAL_KM_STATE.sync.driveFolderId
  ).trim();
  const bannerUrlOverride = String(options.bannerUrlOverride ?? '').trim() || undefined;
  const avatarUrlOverride = String(options.avatarUrlOverride ?? '').trim() || undefined;

  const baseExportOptions = {
    assetBaseUrl,
    appsScriptUrl,
    bannerUrlOverride,
    avatarUrlOverride,
  };

  const fullPageSharedOptions = {
    ...baseExportOptions,
    embedMode: 'google-sites',
    fullPageLinkMode,
    googleSitesBaseUrl,
    htmlFilesBaseUrl,
  };

  const guideOptions = {
    googleSitesBaseUrl,
    assetBaseUrl,
    appsScriptUrl,
    driveFolderId,
    generatedAt: options.generatedAt,
  };

  if (zipScope === 'full-pages') {
    const files = [
      {
        path: '00-คู่มือการติดตั้ง-Google-Sites.html',
        content: buildGoogleSitesInstallGuideHtml(state, catalog, guideOptions),
      },
      {
        path: '00-วิธีการติดตั้ง-Google-Sites.txt',
        content: buildGoogleSitesInstallGuideText(state, catalog, guideOptions),
      },
      ...catalog.entries.map((entry) => ({
        path: `01-ทั้งหน้าแยกไฟล์/${entry.fullPageFileName}`,
        content: generatePureHtmlGoogleSitesPage(state, {
          ...fullPageSharedOptions,
          ...entry.fullPageExportOptions,
        }),
      })),
      {
        path: '02-แบบรวมทั้งระบบ/km-google-sites.html',
        content: generatePureHtmlGoogleSitesPage(state, {
          ...fullPageSharedOptions,
          contentOnly: false,
        }),
      },
      {
        path: '03-Apps-Script-เสริม/Code.gs',
        content: generateAppsScriptCode(driveFolderId),
      },
      {
        path: '03-Apps-Script-เสริม/Index.html',
        content: generatePureHtmlGoogleSitesPage(state, {
          ...baseExportOptions,
          embedMode: 'apps-script',
          contentOnly: false,
        }),
      },
      {
        path: '03-Apps-Script-เสริม/README-Apps-Script.txt',
        content: buildAppsScriptGuideText(state, guideOptions),
      },
    ];
    return { catalog, files };
  }

  const files = [
    {
      path: '00-คู่มือการติดตั้ง-Google-Sites.html',
      content: buildGoogleSitesInstallGuideHtml(state, catalog, guideOptions),
    },
    {
      path: '00-วิธีการติดตั้ง-Google-Sites.txt',
      content: buildGoogleSitesInstallGuideText(state, catalog, guideOptions),
    },
    {
      path: '01-เมนูนำทาง/km-menu-horizontal.html',
      content: generatePureHtmlMenuWidget(state, {
        layout: 'horizontal',
        googleSitesBaseUrl,
        internalAppBaseUrl,
        linkMode,
      }),
    },
    {
      path: '01-เมนูนำทาง/km-menu-vertical.html',
      content: generatePureHtmlMenuWidget(state, {
        layout: 'vertical',
        googleSitesBaseUrl,
        internalAppBaseUrl,
        linkMode,
      }),
    },
    ...catalog.entries.map((entry) => ({
      path: `02-เนื้อหาแยกหน้า/${entry.suggestedFileName}`,
      content: generatePureHtmlGoogleSitesPage(state, {
        ...baseExportOptions,
        embedMode: 'google-sites',
        ...entry.exportOptions,
      }),
    })),
    ...(includeFullPages
      ? catalog.entries.map((entry) => ({
          path: `05-ทั้งหน้าแยกไฟล์/${entry.fullPageFileName}`,
          content: generatePureHtmlGoogleSitesPage(state, {
            ...fullPageSharedOptions,
            ...entry.fullPageExportOptions,
          }),
        }))
      : []),
    {
      path: '03-แบบรวมทั้งระบบ/km-google-sites.html',
      content: generatePureHtmlGoogleSitesPage(state, {
        ...baseExportOptions,
        embedMode: 'google-sites',
        contentOnly: false,
      }),
    },
    {
      path: '04-Apps-Script-เสริม/Code.gs',
      content: generateAppsScriptCode(driveFolderId),
    },
    {
      path: '04-Apps-Script-เสริม/Index.html',
      content: generatePureHtmlGoogleSitesPage(state, {
        ...baseExportOptions,
        embedMode: 'apps-script',
        contentOnly: false,
      }),
    },
    {
      path: '04-Apps-Script-เสริม/README-Apps-Script.txt',
      content: buildAppsScriptGuideText(state, guideOptions),
    },
  ];

  return { catalog, files };
}

export async function buildGoogleSitesZipBlob(state, options = {}) {
  const { catalog, files } = collectGoogleSitesZipManifest(state, options);
  const zip = new JSZip();

  for (const file of files) {
    zip.file(file.path, file.content);
  }

  const outputType = options.outputType || 'blob';
  const archive = await zip.generateAsync({
    type: outputType,
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  const fileName =
    options.zipScope === 'full-pages'
      ? DEFAULT_GOOGLE_SITES_FULLPAGES_ZIP_FILENAME
      : DEFAULT_GOOGLE_SITES_ZIP_FILENAME;

  return {
    archive,
    fileName,
    fileCount: files.length,
    pageCount: catalog.entries.length,
    files: files.map((f) => f.path),
  };
}
