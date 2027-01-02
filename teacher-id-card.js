import { esc, toast, safeMediaSrc } from "./fb.js";
import { getPrincipalSign, getPublicSettings } from "./public-forms.js";

let tCurList = [], tCurSide = 'both';

function ensureStyles() {
  if (document.getElementById('id-card-print-style')) return;
  const s = document.createElement('style'); s.id = 'id-card-print-style';
  s.textContent = `.id-card-item{width:76mm;min-height:118mm;background:#fff;border:2.5px solid #1e3a8a;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;position:relative;-webkit-print-color-adjust:exact;print-color-adjust:exact}@media print{@page{size:A4 portrait;margin:8mm}body.printing-id-cards>*:not(#id-card-print-root){display:none!important}body.printing-id-cards{background:#fff!important;margin:0;padding:0}body.printing-id-cards #id-card-print-root{display:block!important;position:static!important;background:#fff!important;padding:0!important}body.printing-id-cards .id-card-toolbar{display:none!important}body.printing-id-cards .id-card-grid{display:grid!important;grid-template-columns:repeat(2,76mm)!important;gap:8mm!important;justify-content:center!important}body.printing-id-cards .id-card-item{box-shadow:none!important;break-inside:avoid!important}}`;
  document.head.appendChild(s);
}

function buildTeacherFront(t, qrSrc, addr, signImg) {
  const row = (l, v, ex = '') => `<div class="flex items-baseline text-[10.5px] leading-snug border-b border-amber-200/70 pb-0.5"><span class="font-semibold text-slate-600 w-[78px] shrink-0">${l}</span><span class="mr-1.5 text-amber-700 font-bold">:</span><span class="font-bold text-slate-900 break-words ${ex}">${esc(v || '-')}</span></div>`;
  const safePh = safeMediaSrc(t.photo, 'image', '');
  const safeSign = safeMediaSrc(signImg, 'image', '');
  const photo = safePh ? `<img src="${esc(safePh)}" class="w-full h-full object-cover" />` : `<span class="text-2xl">👨‍🏫</span>`;
  const sign = safeSign ? `<img src="${esc(safeSign)}" class="h-8 max-w-[100px] mx-auto object-contain mb-0.5" />` : `<div class="h-7"></div>`;
  return `
    <div style="background:linear-gradient(180deg,#ffffff 0%,#f8fafc 55%,#eff6ff 100%);border-color:#1e3a8a;" class="id-card-item shadow-xl">
      <div class="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.06] pt-10"><img src="logo.jpg" onerror="this.onerror=null;this.src='Logo.jpg';" class="w-40 h-40 object-contain" /></div>
      <div style="background:linear-gradient(135deg,#0f172a,#1e3a8a,#065f46);" class="relative z-10 text-white px-2.5 py-2 flex items-center justify-between gap-1.5">
        <img src="logo.jpg" onerror="this.onerror=null;this.src='Logo.jpg';" class="w-10 h-10 rounded-full bg-white p-0.5 object-contain border border-amber-400 shrink-0" />
        <div class="text-center flex-1 min-w-0 leading-tight"><p class="text-[11px] font-bold">এহয়াউল উলুম আরবিয়া মাদ্রাসা</p><p class="text-[9.5px] text-amber-300 font-semibold">المدرسة العربية إحياء العلوم</p><p class="text-[8px] text-blue-100 mt-0.5">${esc(addr)}</p></div>
        <img src="${qrSrc}" class="w-10 h-10 bg-white p-0.5 rounded shrink-0" />
      </div>
      <div style="background:linear-gradient(90deg,#d97706,#facc15,#d97706);" class="relative z-10 text-slate-950 text-center py-1 text-[11px] font-extrabold tracking-wider border-y border-amber-600">★ ওস্তাদ / শিক্ষক আইডি কার্ড ★</div>
      <div class="relative z-10 pt-2.5 pb-1.5 flex justify-center">
        <div class="w-20 h-20 rounded-full overflow-hidden border-[3px] border-blue-900 ring-2 ring-amber-400 bg-white flex items-center justify-center shadow-lg">${photo}</div>
      </div>
      <div class="relative z-10 px-3.5 space-y-0.5 flex-1">
        ${row('শিক্ষকের নাম', t.name, 'text-blue-950')}${row('পিতার নাম', t.father)}${row('পদবি', t.role, 'text-emerald-900')}
        ${row('বিভাগ', t.deptName || 'সকল বিভাগ')}${row('আইডি নাম্বার', t.teacherIdNo || '-')}${row('মোবাইল নাম্বার', t.phone)}
        ${row('রক্তের গ্রুপ', t.bloodGroup || '-', 'text-red-700')}
      </div>
      <div class="relative z-10 mt-auto pt-1">
        <div class="px-3.5 flex justify-end mb-1"><div class="text-center min-w-[105px] bg-white/90 px-2 py-0.5 rounded border border-blue-200">${sign}<div class="border-t-2 border-blue-950 pt-0.5 text-[9.5px] font-bold text-blue-950">প্রিন্সিপালের স্বাক্ষর</div></div></div>
        <div style="background:linear-gradient(90deg,#0f172a,#1e3a8a);" class="h-8 text-white px-3 flex items-center justify-between text-[8px] font-bold">
          <span>কর্তৃপক্ষ কর্তৃক অনুমোদিত</span><span class="bg-amber-400 text-slate-950 px-2 py-0.5 rounded font-extrabold">শিক্ষক / ওস্তাদ</span>
        </div>
      </div>
    </div>`;
}

function buildTeacherBack(t, settings, addr, qrSrc) {
  const wa = settings.wa || settings.phone || 'সেটিংস থেকে যোগ করুন', fb = settings.fb || '-';
  return `
    <div style="border-color:#1e3a8a;" class="id-card-item shadow-xl bg-white">
      <div class="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.06] pt-8"><img src="logo.jpg" onerror="this.onerror=null;this.src='Logo.jpg';" class="w-40 h-40 object-contain" /></div>
      <div style="background:linear-gradient(135deg,#0f172a,#1e3a8a,#065f46);" class="relative z-10 text-white px-2.5 py-2 flex items-center justify-between gap-1.5">
        <img src="logo.jpg" onerror="this.onerror=null;this.src='Logo.jpg';" class="w-10 h-10 rounded-full bg-white p-0.5 object-contain border border-amber-400 shrink-0" />
        <div class="text-center flex-1 min-w-0 leading-tight"><p class="text-[11px] font-bold">এহয়াউল উলুম আরবিয়া মাদ্রাসা</p><p class="text-[9.5px] text-amber-300 font-semibold">المدرسة العربية إحياء العلوم</p><p class="text-[8px] text-blue-100 mt-0.5">${esc(addr)}</p></div>
        <img src="${qrSrc}" class="w-10 h-10 bg-white p-0.5 rounded shrink-0" />
      </div>
      <div style="background:linear-gradient(90deg,#d97706,#facc15,#d97706);" class="relative z-10 text-slate-950 text-center py-1 text-[11px] font-extrabold border-y border-amber-600">📌 পরিচয়পত্র সংক্রান্ত নির্দেশনা</div>
      <div class="relative z-10 p-3.5 space-y-2.5 flex-1 flex flex-col justify-between text-[10px]">
        <div class="bg-blue-50 border border-blue-200 rounded-xl p-2.5 space-y-1 text-center">
          <p class="font-bold text-blue-950">ওস্তাদ: ${esc(t.name)} (${esc(t.teacherIdNo || '-')})</p>
          <p class="text-slate-600">এই পরিচয়পত্রটি মাদ্রাসার সম্পত্তি। দায়িত্ব পালনকালে এটি সাথে রাখা আবশ্যক।</p>
        </div>
        <div class="bg-slate-50 border border-slate-300 rounded-xl p-2.5 space-y-1 text-slate-800">
          <p class="font-bold text-emerald-900 text-center">কার্ডটি হারিয়ে গেলে বা কেউ পেয়ে থাকলে অনুগ্রহপূর্বক নিচের ঠিকানায় যোগাযোগ করুন:</p>
          <p class="pt-1"><b>📍 ঠিকানা:</b> ${esc(addr)}</p>
          <p><b>💬 হোয়াটসঅ্যাপ:</b> ${esc(wa)}</p>
          <p class="break-all"><b>📘 ফেসবুক:</b> ${esc(fb)}</p>
        </div>
        <div class="text-center text-[9px] text-slate-500 font-semibold">এহয়াউল উলুম আরবিয়া মাদ্রাসা কর্তৃপক্ষ</div>
      </div>
      <div style="background:linear-gradient(90deg,#0f172a,#1e3a8a);" class="relative z-10 h-8 text-white px-3 flex items-center justify-between text-[8px] font-bold"><span>পরিচয়পত্রটি যত্নসহকারে রাখুন</span><span class="bg-amber-400 text-slate-950 px-2 py-0.5 rounded font-extrabold">ভেরিফাইড</span></div>
    </div>`;
}

function openTchCardModal(list) {
  if (!list.length) { toast('কোনো শিক্ষক পাওয়া যায়নি!', true); return; }
  tCurList = list; ensureStyles();
  const settings = getPublicSettings(), addr = settings.address || 'দক্ষিণ হালিশহর, ফকির মোঃ সওদাগর রোড, ই.পি.জেড, চট্টগ্রাম, বাংলাদেশ।';
  const signImg = getPrincipalSign(), siteUrl = 'https://ehyaululumarabiamadrasa-cmyk.github.io/Ehyaul-Ulum-Madrasa/';
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=130x130&data=${encodeURIComponent(siteUrl)}`;
  let root = document.getElementById('id-card-print-root');
  if (!root) { root = document.createElement('div'); root.id = 'id-card-print-root'; document.body.appendChild(root); }
  const html = list.map(t => {
    const f = buildTeacherFront(t, qrSrc, addr, signImg), b = buildTeacherBack(t, settings, addr, qrSrc);
    return tCurSide === 'front' ? f : tCurSide === 'back' ? b : (f + b);
  }).join('');
  root.className = 'fixed inset-0 bg-black/70 z-50 overflow-y-auto p-3 md:p-6';
  root.innerHTML = `<div class="id-card-toolbar max-w-4xl mx-auto bg-white rounded-2xl p-4 mb-4 shadow-lg flex flex-wrap justify-between items-center gap-3">
    <div><h3 class="font-bold text-blue-950 text-base">🪪 শিক্ষক আইডি কার্ড (${list.length} জন)</h3></div>
    <div class="flex flex-wrap gap-1.5 text-xs font-bold">
      <button onclick="app.setTchCardSide('front')" class="px-3 py-1.5 rounded-lg ${tCurSide==='front'?'bg-blue-700 text-white':'bg-slate-100'}">সামনের পার্ট</button>
      <button onclick="app.setTchCardSide('back')" class="px-3 py-1.5 rounded-lg ${tCurSide==='back'?'bg-blue-700 text-white':'bg-slate-100'}">পিছনের পার্ট</button>
      <button onclick="app.setTchCardSide('both')" class="px-3 py-1.5 rounded-lg ${tCurSide==='both'?'bg-blue-700 text-white':'bg-slate-100'}">উভয় পার্ট</button>
      <button onclick="window.print()" class="bg-emerald-700 text-white px-4 py-1.5 rounded-xl">🖨️ প্রিন্ট / PDF</button>
      <button onclick="app.closeIdCardModal()" class="bg-slate-200 px-3 py-1.5 rounded-xl">বন্ধ ✕</button>
    </div>
  </div><div class="id-card-grid flex flex-wrap justify-center gap-6 pb-8">${html}</div>`;
  document.body.classList.add('printing-id-cards');
}

export function setupTeacherIdCard(st) {
  Object.assign(window.app, {
    setTchCardSide: s => { tCurSide = s; openTchCardModal(tCurList); },
    openTchIdCard: id => { const t = st.teachers.find(x => x.id === id); if (t) openTchCardModal([t]); },
    printAllTchIdCards: () => { const list = [...st.teachers].sort((a,b)=>(Number(a.serialOrder)||99999)-(Number(b.serialOrder)||99999)); openTchCardModal(list); }
  });
}
