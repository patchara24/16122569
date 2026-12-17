import { parseJsonTextSafe } from './driveAlbums.js';
import { validateAppsScriptUrl } from './kmLogic.js';

function callViaJsonp(url) {
  return new Promise((resolve, reject) => {
    if (typeof document === 'undefined' || typeof window === 'undefined') {
      reject(new Error('JSONP unavailable outside browser'));
      return;
    }
    const cbName = `__kmGasCb_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const script = document.createElement('script');
    let settled = false;
    const cleanup = () => {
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
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('Apps Script JSONP timeout'));
    }, 10000);

    window[cbName] = (data) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve(data);
    };

    const sep = url.includes('?') ? '&' : '?';
    script.src = `${url}${sep}callback=${encodeURIComponent(cbName)}&_t=${Date.now()}`;
    script.async = true;
    script.onerror = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      reject(new Error('Apps Script JSONP failed'));
    };
    document.head.appendChild(script);
  });
}

async function callAppsScript(scriptUrl, action, payload) {
  const check = validateAppsScriptUrl(scriptUrl);
  if (!check.valid) {
    throw new Error(check.error || 'กรุณาระบุ Web App URL ของ Google Apps Script');
  }

  // 1. Direct client-side POST to Google Apps Script (/exec) with text/plain (CORS-friendly, zero backend required)
  try {
    const directRes = await fetch(check.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({ action, payload }),
      redirect: 'follow',
    });
    const directData = parseJsonTextSafe(await directRes.text());
    if (directRes.ok && directData) {
      if (directData.ok === false) {
        throw new Error(directData.error || 'Google Apps Script แจ้งข้อผิดพลาดในการดำเนินการ');
      }
      return directData;
    }
  } catch (err) {
    if (err instanceof Error && err.message && !/fetch|network|cors|failed/i.test(err.message)) {
      throw err;
    }
  }

  // 2. JSONP GET fallback for ping / getAlbums in Google Sites or strict CORS environments
  if (action === 'ping' || action === 'getAlbums') {
    try {
      const folderPart = payload?.driveFolderId || payload?.folderId || '';
      const sep = check.url.includes('?') ? '&' : '?';
      const getUrl = `${check.url}${sep}action=${encodeURIComponent(action)}${
        folderPart ? `&folderId=${encodeURIComponent(String(folderPart))}` : ''
      }`;
      const jsonpData = await callViaJsonp(getUrl);
      if (jsonpData && typeof jsonpData === 'object') {
        if (jsonpData.ok === false) {
          throw new Error(jsonpData.error || 'Google Apps Script แจ้งข้อผิดพลาดในการดำเนินการ');
        }
        return jsonpData;
      }
    } catch {
      // Fall through to optional same-origin proxy
    }
  }

  // 3. Optional same-origin server proxy fallback (/api/apps-script when Express server is present)
  try {
    const res = await fetch('/api/apps-script', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        scriptUrl: check.url,
        action,
        payload,
      }),
    });

    const textBody = await res.text();
    const data = parseJsonTextSafe(textBody);
    if (data) {
      if (!res.ok) {
        throw new Error(data.error || 'ไม่สามารถติดต่อ Google Apps Script ได้');
      }
      return data;
    }
  } catch (err) {
    if (err instanceof Error && err.message && !/fetch|network|json/i.test(err.message)) {
      throw err;
    }
  }

  throw new Error(
    'ไม่สามารถเชื่อมต่อ Google Apps Script ได้ กรุณาตรวจสอบว่า Deploy เป็น Web App (/exec) และตั้งค่า Who has access เป็น Anyone (ทุกคน)'
  );
}

export async function testAppsScriptConnection(scriptUrl, driveFolderId) {
  return callAppsScript(scriptUrl, 'ping', {
    driveFolderId: driveFolderId?.trim() || undefined,
  });
}

export async function listDriveKmFiles(scriptUrl, folderId) {
  const res = await callAppsScript(scriptUrl, 'listDriveFiles', {
    folderId: folderId?.trim() || '',
  });
  return res.files ?? [];
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์ที่เลือกได้'));
    reader.readAsDataURL(file);
  });
}

export async function uploadFileToDrive(scriptUrl, file, folderId) {
  const base64Data = await fileToBase64(file);
  const res = await callAppsScript(scriptUrl, 'uploadDriveFile', {
    fileName: file.name,
    mimeType: file.type || 'application/octet-stream',
    base64Data,
    folderId: folderId?.trim() || '',
  });
  return res.file;
}

export async function deleteDriveFile(scriptUrl, fileId) {
  await callAppsScript(scriptUrl, 'deleteDriveFile', {
    fileId: fileId.trim(),
  });
}

export async function createKmGoogleDoc(scriptUrl, topic, teacherName, folderId) {
  const bodyText = [
    `${topic.domainTitle} (${topic.indicatorCode})`,
    `หัวข้อ: ${topic.menuTitle}`,
    `ผู้จัดทำ: ${teacherName} · โรงเรียนนครสวรรค์`,
    `ปีการศึกษา ${topic.academicYear} · ปีงบประมาณ ${topic.fiscalYear}`,
    '',
    '1. คำอธิบายและวัตถุประสงค์',
    topic.description,
    ...topic.objectives.map((o, idx) => `   ${idx + 1}. ${o}`),
    '',
    '2. สรุปรายการหลักฐาน',
    ...topic.evidenceRows.map(
      (ev, idx) => `   ${idx + 1}. ${ev.title} (${ev.fileType}) - ${ev.status}`
    ),
    '',
    '3. ผลลัพธ์ที่เกิดกับนักเรียน',
    topic.studentOutcomes,
    '',
    '4. การสะท้อนผลและแนวทางพัฒนาต่อยอด',
    `จุดเด่นและความสำเร็จ: ${topic.reflection}`,
    ...(topic.improvementNotes
      ? [`สิ่งที่ควรปรับปรุงพัฒนา: ${topic.improvementNotes}`]
      : []),
    `แนวทางพัฒนาต่อยอด: ${topic.nextSteps}`,
  ].join('\n');

  const res = await callAppsScript(scriptUrl, 'createKmDoc', {
    title: `KM_${topic.menuTitle}_${teacherName}_${topic.academicYear}`,
    bodyText,
    folderId: folderId?.trim() || '',
  });

  return {
    documentId: res.documentId,
    documentUrl: res.documentUrl,
  };
}
