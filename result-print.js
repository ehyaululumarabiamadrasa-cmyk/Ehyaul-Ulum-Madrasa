import { esc, fmt, fetchCol, safeMediaSrc } from "./fb.js";
import { getEduDirectorSign, getPublicSettings } from "./public-forms.js";

const norm = s => String(s ?? '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).trim().toLowerCase();

function getPrintHeader(subTitle) {
  const addr = getPublicSettings().address || 'দক্ষিণ হালিশহর, ফকির মোঃ সওদাগর রোড, ই.পি.জেড, চট্টগ্রাম, বাংলাদেশ।';
  const siteUrl = 'https://ehyaululumarabiamadrasa-cmyk.github.io/Ehyaul-Ulum-Madrasa/';
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(siteUrl)}`;
  return `
    <div class="flex flex-col items-center text-center border-b-2 border-emerald-700 pb-4 mb-4 space-y-2">
      <div class="w-full flex items-center justify-between gap-3">
        <img src="logo.jpg" onerror="this.onerror=null;this.src='Logo.jpg';" class="w-16 h-16 object-contain rounded-full border border-emerald-600 p-0.5 bg-white shrink-0" />
        <div class="text-center flex-1"><h2 class="text-lg md:text-2xl font-bold text-emerald-900">এহয়াউল উলুম আরবিয়া মাদ্রাসা</h2><p class="text-xs font-semibold text-emerald-700">المدرسة العربية إحياء العلوم</p><p class="text-xs text-slate-600">${esc(addr)}</p></div>
        <div class="flex flex-col items-center shrink-0"><img src="${qrSrc}" alt="Website QR" class="w-16 h-16 border border-slate-300 rounded-lg p-0.5 bg-white" /><span class="text-[9px] text-slate-500 mt-0.5">ওয়েবসাইট QR</span></div>
      </div>
      <span class="inline-block px-4 py-1 rounded-full bg-emerald-800 text-white text-xs font-bold">${esc(subTitle)}</span>
    </div>`;
}

function getPrintFooter() {
  const eduSign = safeMediaSrc(getEduDirectorSign(), 'image', '');
  return `
    <div class="flex justify-between items-end pt-10 mt-6 border-t border-slate-300 text-xs md:text-sm">
      <div class="text-left text-slate-600"><p>প্রকাশের তারিখ: ${new Date().toLocaleDateString('bn-BD', { timeZone: 'Asia/Dhaka' })}</p></div>
      <div class="text-center">
        ${eduSign ? `<img src="${esc(eduSign)}" class="h-10 mx-auto object-contain mb-0.5" />` : `<div class="h-8"></div>`}
        <div class="w-48 border-t-2 border-slate-700 pt-1 font-bold text-slate-800">শিক্ষা পরিচালকের স্বাক্ষর</div>
        <p class="text-[11px] text-slate-500">এহয়াউল উলুম আরবিয়া মাদ্রাসা</p>
      </div>
    </div>`;
}

export async function searchResult() {
  const yr = norm(document.getElementById('res-s-year').value), typ = norm(document.getElementById('res-s-type').value);
  const cls = norm(document.getElementById('res-s-class').value), frm = norm(document.getElementById('res-s-form').value);
  const out = document.getElementById('result-output');
  if (!frm) { out.innerHTML = `<p class="text-sm text-red-600">দয়া করে ফরম নম্বর বা রোল লিখুন।</p>`; return; }
  out.innerHTML = `<p class="text-sm text-slate-500">ফলাফল খোঁজা হচ্ছে...</p>`;
  const all = await fetchCol('results');
  const matches = all.filter(r => r.published !== false && (norm(r.dakhila) === frm || norm(r.roll) === frm) && (!yr || norm(r.examYear || r.exam).includes(yr)) && (!typ || norm(r.examType || r.exam).includes(typ)) && (!cls || norm(r.className).includes(cls)));
  out.innerHTML = matches.length ? matches.map(r => `
    <div class="p-6 bg-white border-2 border-emerald-600 rounded-2xl space-y-4 text-sm mt-3 print:border-slate-800">
      ${getPrintHeader('একাডেমিক ফলাফল পত্র (মার্কশিট)')}
      <div class="flex flex-wrap justify-between items-start gap-2 bg-emerald-50/70 p-3.5 rounded-xl border border-emerald-200">
        <div class="space-y-0.5"><p class="text-xs font-bold text-emerald-700">${esc(r.examType || r.exam || '')} — ${esc(r.examYear || '')}</p><h4 class="text-lg font-bold text-slate-900">শিক্ষার্থীর নাম: ${esc(r.name)}</h4><p class="text-xs md:text-sm text-slate-700">ফরম/দাখিলা: <b>${esc(r.dakhila)}</b> | রোল: <b>${esc(r.roll || '-')}</b> | জামাত: <b>${esc(r.className)}</b></p></div>
        <button onclick="window.print()" class="no-print bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow">🖨️ মার্কশিট প্রিন্ট</button>
      </div>
      ${Array.isArray(r.subjects) && r.subjects.length ? `<table class="w-full text-xs md:text-sm bg-white border border-slate-300"><thead><tr class="bg-emerald-800 text-white text-left print:bg-slate-200 print:text-black"><th class="p-2.5 border-b">বিষয়ের নাম</th><th class="p-2.5 border-b">পূর্ণমান</th><th class="p-2.5 border-b">প্রাপ্ত নম্বর</th></tr></thead><tbody>${r.subjects.map(s => `<tr class="border-b"><td class="p-2.5 font-medium">${esc(s.name)}</td><td class="p-2.5">${fmt(s.full)}</td><td class="p-2.5 font-bold">${fmt(s.obtained)}</td></tr>`).join('')}</tbody></table>` : ''}
      <div class="grid grid-cols-2 md:grid-cols-5 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-300 text-xs md:text-sm"><p>মোট নম্বর: <b>${esc(r.marks)}</b></p><p>গড় নম্বর: <b>${esc(r.average || '-')}</b></p><p>মেধা স্থান: <b class="text-blue-700">${esc(r.meritRank || '-')}</b></p><p>বিভাগ/গ্রেড: <b>${esc(r.grade)}</b></p><p>ফলাফল: <b class="${r.status==='উত্তীর্ণ'?'text-emerald-700':'text-red-600'}">${esc(r.status)}</b></p></div>
      ${getPrintFooter()}
    </div>`).join('') : `<p class="text-sm text-red-600 p-3 bg-red-50 rounded-xl">কোনো ফলাফল পাওয়া যায়নি।</p>`;
}

export async function searchMadrasaResult() {
  const yr = norm(document.getElementById('res-m-year').value), typ = norm(document.getElementById('res-m-type').value);
  const cls = norm(document.getElementById('res-m-class').value), out = document.getElementById('madrasa-result-output');
  out.innerHTML = `<p class="text-sm text-slate-500">তালিকা তৈরি হচ্ছে...</p>`;
  const all = await fetchCol('results');
  const list = all.filter(r => r.published !== false && (!yr || norm(r.examYear || r.exam).includes(yr)) && (!typ || norm(r.examType || r.exam).includes(typ)) && (!cls || norm(r.className).includes(cls)))
    .sort((a, b) => (parseInt(norm(a.meritRank), 10) || 9999) - (parseInt(norm(b.meritRank), 10) || 9999) || (Number(b.obtainedTotal) || 0) - (Number(a.obtainedTotal) || 0));
  const passed = list.filter(r => r.status === 'উত্তীর্ণ').length;
  out.innerHTML = list.length ? `
    <div class="p-6 bg-white border-2 border-blue-700 rounded-2xl space-y-4 print:border-slate-800">
      ${getPrintHeader('মাদ্রাসা ভিত্তিক ফলাফল ও মেধা তালিকা')}
      <div class="flex flex-wrap justify-between items-center bg-blue-50 p-3 rounded-xl border border-blue-200 text-xs md:text-sm"><span>মোট পরীক্ষার্থী: <b>${fmt(list.length)} জন</b> | উত্তীর্ণ: <b class="text-emerald-700">${fmt(passed)} জন</b> | পাশের হার: <b>${Math.round((passed/list.length)*100)}%</b></span><button onclick="window.print()" class="no-print bg-blue-700 text-white px-4 py-1.5 rounded-lg text-xs font-bold">🖨️ তালিকা প্রিন্ট</button></div>
      <div class="overflow-x-auto"><table class="w-full text-xs md:text-sm text-left border border-slate-300"><thead class="bg-slate-100 border-b"><tr><th class="p-2">মেধা</th><th class="p-2">ফরম/রোল</th><th class="p-2">নাম</th><th class="p-2">জামাত</th><th class="p-2">মোট</th><th class="p-2">গড়</th><th class="p-2">গ্রেড</th><th class="p-2">অবস্থা</th></tr></thead>
      <tbody>${list.map(r => `<tr class="border-b"><td class="p-2 font-bold text-blue-700">${esc(r.meritRank || '-')}</td><td class="p-2">${esc(r.dakhila)}/${esc(r.roll || '-')}</td><td class="p-2 font-bold">${esc(r.name)}</td><td class="p-2">${esc(r.className)}</td><td class="p-2">${esc(r.marks)}</td><td class="p-2">${esc(r.average || '-')}</td><td class="p-2">${esc(r.grade)}</td><td class="p-2 font-bold ${r.status==='উত্তীর্ণ'?'text-emerald-700':'text-red-600'}">${esc(r.status)}</td></tr>`).join('')}</tbody></table></div>
      ${getPrintFooter()}
    </div>` : `<p class="text-sm text-red-600 p-3 bg-red-50 rounded-xl">এই তথ্য অনুযায়ী কোনো ফলাফল পাওয়া যায়নি।</p>`;
}
