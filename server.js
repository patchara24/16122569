import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '15mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

const NSSC_FALLBACK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="#742B90"/>
  <circle cx="32" cy="32" r="23" fill="none" stroke="#FFFFFF" stroke-width="2.5"/>
  <path d="M32 14 L38 24 L46 24 L40 31 L43 42 L32 36 L21 42 L24 31 L18 24 L26 24 Z" fill="#FFFFFF"/>
  <text x="32" y="53" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="700" font-family="sans-serif">นว</text>
</svg>`;

app.get('/api/school-logo', async (_req, res) => {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const upstream = await fetch('https://www.nssc.ac.th/main/logo-nw', {
      signal: controller.signal,
    });
    clearTimeout(timer);
    const contentType = upstream.headers.get('content-type') || '';
    if (upstream.ok && contentType.startsWith('image/')) {
      const buf = Buffer.from(await upstream.arrayBuffer());
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(buf);
      return;
    }
  } catch {
    // Fallback to local crest PNG or inline SVG
  }
  const localLogoPath = path.join(__dirname, 'public', 'assets', 'aistudio', 'image_f44e9004.png');
  if (fs.existsSync(localLogoPath)) {
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(localLogoPath);
    return;
  }
  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.send(NSSC_FALLBACK_SVG);
});

function decodeDriveHtmlEntities(raw) {
  return String(raw || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(Number(dec)));
}

const DRIVE_NON_IMAGE_EXT_RE = /\.(pdf|docx?|xlsx?|pptx?|txt|csv|zip|rar|7z|mp4|mov|avi|mp3|wav)$/i;

async function fetchDriveEmbeddedFolder(folderId) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(
      `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(folderId)}#grid`,
      {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        redirect: 'follow',
        signal: controller.signal,
      }
    );
    if (!res.ok) {
      return { subfolders: [], photos: [] };
    }
    const html = await res.text();

    const subfolders = [];
    const seenFolders = new Set();
    const folderRegex =
      /href="https:\/\/drive\.google\.com\/drive\/folders\/([a-zA-Z0-9_-]+)[^"]*"[\s\S]*?<div class="flip-entry-title">([^<]+)<\/div>/g;
    let folderMatch;
    while ((folderMatch = folderRegex.exec(html)) !== null) {
      const id = folderMatch[1];
      const name = decodeDriveHtmlEntities(folderMatch[2]).trim();
      if (id && name && id !== folderId && !seenFolders.has(id)) {
        seenFolders.add(id);
        subfolders.push({
          id,
          name,
          url: `https://drive.google.com/drive/folders/${encodeURIComponent(id)}`,
        });
      }
    }

    const photos = [];
    const seenPhotos = new Set();
    const fileRegex =
      /href="https:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)[^"]*"[\s\S]*?<div class="flip-entry-title">([^<]+)<\/div>/g;
    let fileMatch;
    while ((fileMatch = fileRegex.exec(html)) !== null) {
      const id = fileMatch[1];
      const name = decodeDriveHtmlEntities(fileMatch[2]).trim();
      if (!id || !name || seenPhotos.has(id) || DRIVE_NON_IMAGE_EXT_RE.test(name)) {
        continue;
      }
      seenPhotos.add(id);
      photos.push({
        id,
        name,
        thumbUrl: `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w800`,
        fullUrl: `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1600`,
        driveUrl: `https://drive.google.com/file/d/${encodeURIComponent(id)}/view`,
      });
    }

    return { subfolders, photos };
  } catch {
    return { subfolders: [], photos: [] };
  } finally {
    clearTimeout(timer);
  }
}

app.get('/api/drive-folder-photos', async (req, res) => {
  const rawFolderId =
    typeof req.query?.folderId === 'string'
      ? req.query.folderId.trim()
      : '1NkaasNsllImra6G4wGQfewpKmbolPP1C';

  if (!/^[a-zA-Z0-9_-]{10,120}$/.test(rawFolderId)) {
    res.status(400).json({ ok: false, error: 'รหัสโฟลเดอร์ Google Drive ไม่ถูกต้อง' });
    return;
  }

  const includeSubfolders = req.query?.includeSubfolders !== '0';

  try {
    const rootData = await fetchDriveEmbeddedFolder(rawFolderId);
    const allPhotos = [...rootData.photos];
    const seenPhotoIds = new Set(allPhotos.map((p) => p.id));
    const albums = [];

    if (includeSubfolders && rootData.subfolders.length > 0) {
      const targetSubfolders = rootData.subfolders.slice(0, 24);
      const subResults = await Promise.all(
        targetSubfolders.map(async (sub) => {
          const subContent = await fetchDriveEmbeddedFolder(sub.id);
          return { sub, photos: subContent.photos };
        })
      );

      for (const { sub, photos } of subResults) {
        for (const photo of photos) {
          if (!seenPhotoIds.has(photo.id)) {
            seenPhotoIds.add(photo.id);
            allPhotos.push(photo);
          }
        }
        const cover =
          photos.length > 0 ? photos[Math.floor(Math.random() * photos.length)].id : '';
        albums.push({
          id: sub.id,
          name: sub.name,
          url: sub.url,
          images: photos.map((p) => p.id),
          photos,
          count: photos.length,
          cover,
        });
      }
    }

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      folderId: rawFolderId,
      albums,
      photos: allPhotos,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'ไม่สามารถอ่านข้อมูลโฟลเดอร์ Google Drive ได้';
    res.status(502).json({ ok: false, error: message });
  }
});

const ALLOWED_APPS_SCRIPT_ACTIONS = new Set([
  'ping',
  'listDriveFiles',
  'getAlbums',
  'uploadDriveFile',
  'deleteDriveFile',
  'createKmDoc',
]);

function validateAppsScriptEndpoint(rawUrl) {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return null;
    if (parsed.hostname !== 'script.google.com') return null;
    if (
      !parsed.pathname.startsWith('/macros/') ||
      (!parsed.pathname.endsWith('/exec') && !parsed.pathname.endsWith('/dev'))
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

// Proxy requests to user's Google Apps Script Web App with URL and action validation
app.post('/api/apps-script', async (req, res) => {
  const scriptUrl = typeof req.body?.scriptUrl === 'string' ? req.body.scriptUrl : '';
  const action = typeof req.body?.action === 'string' ? req.body.action : '';
  const payload = req.body?.payload ?? {};

  const parsedUrl = validateAppsScriptEndpoint(scriptUrl);
  if (!parsedUrl) {
    res.status(400).json({
      error:
        'Web App URL ของ Google Apps Script ไม่ถูกต้อง (ต้องเป็น https://script.google.com/macros/.../exec)',
    });
    return;
  }

  if (!ALLOWED_APPS_SCRIPT_ACTIONS.has(action)) {
    res.status(400).json({ error: 'คำสั่ง Apps Script ไม่ถูกต้อง' });
    return;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    const upstream = await fetch(parsedUrl.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({ action, payload }),
      redirect: 'follow',
      signal: controller.signal,
    });
    clearTimeout(timer);

    const contentType = upstream.headers.get('content-type') || '';
    const textBody = await upstream.text();
    const trimmedBody = textBody.trim();
    if (!upstream.ok || contentType.includes('text/html') || trimmedBody.startsWith('<')) {
      res.status(403).json({
        error:
          'ไม่สามารถเชื่อมต่อ Google Apps Script ได้ กรุณาตรวจสอบว่า Deploy เป็น Web App (/exec) และตั้งค่า Who has access เป็น Anyone (ทุกคน)',
      });
      return;
    }

    let parsed;
    try {
      parsed = JSON.parse(trimmedBody);
    } catch {
      res.status(502).json({
        error: 'การตอบกลับจาก Google Apps Script ไม่ใช่รูปแบบ JSON ที่ถูกต้อง',
      });
      return;
    }

    if (parsed.ok === false) {
      res.status(400).json({
        error: parsed.error || 'Google Apps Script แจ้งข้อผิดพลาดในการดำเนินการ',
      });
      return;
    }

    res.json(parsed);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'ไม่สามารถเชื่อมต่อ Google Apps Script ได้';
    res.status(502).json({ error: message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT || 3000);

  if (!isProd) {
    let viteMiddleware = null;
    const viteReady = import('vite').then(({ createServer: createViteServer }) =>
      createViteServer({
        server: { middlewareMode: true, hmr: false, ws: false, allowedHosts: true },
        appType: 'spa',
      }).then((vite) => {
        viteMiddleware = vite.middlewares;
        return vite;
      })
    );

    app.use(async (req, res, next) => {
      try {
        if (!viteMiddleware) {
          await viteReady;
        }
        if (viteMiddleware) {
          viteMiddleware(req, res, next);
          return;
        }
        next();
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*path}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`NSSC KM server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start NSSC KM server:', err);
  process.exit(1);
});
