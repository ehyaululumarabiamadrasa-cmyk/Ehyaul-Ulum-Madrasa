import { esc, toast } from "./fb.js";
import { getPrincipalSign, getPublicSettings } from "./public-forms.js";

let qrLibPromise = null;

function ensureQrLib() {
  if (window.qrcode) return Promise.resolve();
  if (qrLibPromise) return qrLibPromise;
  qrLibPromise = new Promise(resolve => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js';
    s.onload = () => resolve();
    s.onerror = () => resolve();
    document.head.appendChild(s);
  });
  return qrLibPromise;
}

function injectPrintStyles() {
  if (document.getElementById('id-card-print-style')) return;
  const style = document.createElement('style');
  style.id = 'id-card-print-style';
  style.textContent = `
    .id-card-item {
      width: 76mm;
      min-height: 118mm;
      background: #ffffff;
      border: 2px solid #065f46;
      border-radius: 12px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.12);
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    @media print {
      @page { size: A4 portrait; margin: 8mm; }
      body.printing-id-cards > *:not(#id-card-print-root) { display: none !important; }
      body.printing-id-cards { background: #ffffff !important; margin: 0 !important; padding: 0 !important; }
      body.printing-id-cards #id-card-print-root {
        display: block !important;
        position: static !important;
        inset: auto !important;
        background: #ffffff !important;
        padding: 0 !important;
        margin: 0 !important;
        overflow: visible !important;
      }
      body.printing-id-cards .id-card-toolbar { display: none !important; }
      body.printing-id-cards .id-card-grid {
        display: grid !important;
        grid-template-columns: repeat(2, 76mm) !important;
        gap: 8mm !important;
        justify-content: center !important;
        padding: 0 !important;
      }
      body.printing-id-cards .id-card-item {
        box-shadow: none !important;
        break-inside: avoid !important;
        page-break-inside: avoid !important;
      }
    }
  `;
  document.head.appendChild(style);
}

function makeQrHtml(url) {
  if (window.qrcode) {
    try {
      const qr = window.qrcode(0, 'M');
      qr.addData(url);
      qr.make();
      return qr.createSvgTag({ cellSize: 2, margin: 1, scalable: true });
    } catch (e) {}
  }
  return `<img src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(url)}" alt="QR" class="w-full h-full object-contain" />`;
}

function buildSingleCardHTML(s, qrHtml, address, signImg) {
  const photoHTML = s.photo
    ? `<img src="${s.photo}" alt="${esc(s.name)}" class="w-full h-full object-cover" />`
    : `<svg class="w-12 h-12 text-slate-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/></svg>`;

  const signHTML = signImg
    ? `<img src="${signImg}" alt="প্রিন্সিপালের স্বাক্ষর" class="h-8 max-w-[110px] mx-auto object-contain mb-0.5" />`
    : `<div class="h-8"></div>`;

  const row = (lbl, val, extraClass = '') => `
    <div class="flex items-baseline text-[11px] leading-snug border-b border-slate-100 pb-0.5">
      <span class="font-semibold text-slate-600 w-[82px] shrink-0">${lbl}</span>
      <span class="mr-1.5 text-slate-500">:</span>
      <span class="font-bold text-slate-900 break-words ${extraClass}">${esc(val || '-')}</span>
    </div>
  `;

  return `
    <div class="id-card-item relative">
      <!-- Top Header: Logo Left | Names & Address Center | QR Right -->
      <div class="bg-gradient-to-r from-emerald-900 via-emerald-800 to-blue-950 text-white px-2.5 py-2.5 flex items-center justify-between gap-1.5">
        <img src="logo.jpg" onerror="this.onerror=null;this.src='Logo.jpg';" alt="লোগো" class="w-10 h-10 rounded-full bg-white p-0.5 object-contain border border-amber-300 shrink-0" />
        <div class="text-center flex-1 min-w-0 leading-tight">
          <p class="text-[11px] font-bold text-white truncate">এহয়াউল উলুম আরবিয়া মাদ্রাসা</p>
          <p class="text-[10px] text-amber-300 font-semibold mt-0.5">المدرسة العربية إحياء العلوم</p>
          <p class="text-[8.5px] text-emerald-100 mt-0.5 truncate">${esc(address)}</p>
        </div>
        <div class="w-10 h-10 bg-white p-0.5 rounded shrink-0 flex items-center justify-center overflow-hidden">
          ${qrHtml}
        </div>
      </div>

      <!-- Headline -->
      <div class="bg-amber-400 text-emerald-950 text-center py-1 text-[11px] font-bold tracking-wide border-y border-amber-500">
        স্টুডেন্ট আইডি কার্ড
      </div>

      <!-- Circular Student Photo -->
      <div class="pt-3 pb-2 flex justify-center">
        <div class="w-20 h-20 rounded-full overflow-hidden border-[3px] border-emerald-700 bg-slate-100 flex items-center justify-center shadow-sm">
          ${photoHTML}
        </div>
      </div>

      <!-- Student Details -->
      <div class="px-3.5 space-y-1 flex-1">
        ${row('শিক্ষার্থীর নাম', s.name, 'text-emerald-900')}
        ${row('পিতার নাম', s.father)}
        ${row('জামাতের নাম', s.className || s.deptName)}
        ${row('রোল নং', s.roll)}
        ${row('ফরম নং', s.dakhila)}
        ${row('মোবাইল নাম্বার', s.phone)}
        ${row('রক্তের গ্রুপ', s.bloodGroup || '-', 'text-red-700')}
        ${row('শিক্ষাবর্ষ', s.academicYear || '২০২৬')}
      </div>

      <!-- Bottom Right Principal Signature -->
      <div class="px-3.5 pb-2.5 pt-1 mt-auto flex justify-end">
        <div class="text-center min-w-[110px]">
          ${signHTML}
          <div class="border-t border-slate-700 pt-0.5 text-[9.5px] font-bold text-slate-800">
            প্রিন্সিপালের স্বাক্ষর
          </div>
        </div>
      </div>
    </div>
  `;
}

async function openIdCardModal(students, titleText) {
  if (!students.length) {
    toast('আইডি কার্ড তৈরির জন্য কোনো শিক্ষার্থী পাওয়া যায়নি!', true);
    return;
  }
  injectPrintStyles();
  await ensureQrLib();

  const settings = getPublicSettings();
  const address = settings.address || 'ইপিজেড, চট্টগ্রাম';
  const signImg = getPrincipalSign();
  const siteUrl = (window.location.origin && window.location.origin !== 'null')
    ? (window.location.origin + window.location.pathname)
    : 'https://asa-cmyk.github.io/';
  const qrHtml = makeQrHtml(siteUrl);

  let root = document.getElementById('id-card-print-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'id-card-print-root';
    document.body.appendChild(root);
  }

  const cardsHtml = students.map(s => buildSingleCardHTML(s, qrHtml, address, signImg)).join('');

  root.className = 'fixed inset-0 bg-black/70 z-50 overflow-y-auto p-3 md:p-6';
  root.innerHTML = `
    <div class="id-card-toolbar max-w-4xl mx-auto bg-white rounded-2xl p-4 mb-4 shadow-lg flex flex-wrap justify-between items-center gap-3">
      <div>
        <h3 class="font-bold text-emerald-900 text-base">${esc(titleText)}</h3>
        <p class="text-xs text-slate-500">মোট আইডি কার্ড: ${students.length} টি (A4 পেজে প্রতি পাতায় ৪টি করে সুন্দরভাবে প্রিন্ট হবে)</p>
      </div>
      <div class="flex gap-2">
        <button type="button" onclick="app.printIdCardsNow()" class="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded-xl text-xs font-bold shadow">🖨️ প্রিন্ট করুন / PDF সেভ</button>
        <button type="button" onclick="app.closeIdCardModal()" class="bg-slate-200 hover:bg-slate-300 text-slate-800 px-4 py-2 rounded-xl text-xs font-bold">বন্ধ করুন ✕</button>
      </div>
    </div>
    <div class="id-card-grid flex flex-wrap justify-center gap-6 pb-8">
      ${cardsHtml}
    </div>
  `;
  document.body.classList.add('printing-id-cards');
}

export function setupIdCard(st) {
  Object.assign(window.app, {
    openIdCard: id => {
      const stu = st.students.find(x => x.id === id);
      if (!stu) { toast('শিক্ষার্থী পাওয়া যায়নি!', true); return; }
      openIdCardModal([stu], `স্টুডেন্ট আইডি কার্ড — ${stu.name}`);
    },
    printClassIdCards: (deptName, className) => {
      const list = st.students
        .filter(s => (!deptName || s.deptName === deptName) && s.className === className)
        .sort((a, b) => (parseInt(a.roll, 10) || 99999) - (parseInt(b.roll, 10) || 99999));
      openIdCardModal(list, `${deptName ? deptName + ' — ' : ''}${className} (সকল শিক্ষার্থীর আইডি কার্ড)`);
    },
    printIdCardsNow: () => window.print(),
    closeIdCardModal: () => {
      document.body.classList.remove('printing-id-cards');
      const root = document.getElementById('id-card-print-root');
      if (root) root.remove();
    }
  });
}
