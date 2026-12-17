# ระบบจัดการความรู้ (KM) และคลังหลักฐานผลงาน · โรงเรียนนครสวรรค์

ระบบจัดการความรู้ (KM) และคลังหลักฐานผลงาน นางสาวพัชรา ทาเอื้อ พัฒนาในรูปแบบ **HTML, JavaScript (ES Modules) และ CSS** เชื่อมต่อ Google Drive และรองรับการส่งออกเป็นไฟล์ HTML/JS/CSS แบบสแตนด์อโลนสำหรับ Google Sites

## โครงสร้างหลัก
- `index.html` — โครงสร้างหน้าเว็บหลัก (HTML5)
- `src/index.css` — สไตล์หลัก (CSS / Tailwind CSS)
- `src/main.js`, `src/html/*.js`, `src/data/*.js`, `src/utils/*.js` — โมดูล JavaScript ทั้งหมดของระบบ
- `server.js` — เซิร์ฟเวอร์ Node.js + Express สำหรับรันระบบและเชื่อมต่อ Google Drive
- `public/km-google-sites.html` & `public/assets/km-styles.css` — ไฟล์ HTML และ CSS แบบสแตนด์อโลน

## การรันในเครื่อง
1. `npm install`
2. `npm run dev`
3. สร้างไฟล์สำหรับใช้งานจริง: `npm run build`
