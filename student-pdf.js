import { esc, fmt, safeMediaSrc } from "./fb.js";
import { getPrincipalSign, getEduDirectorSign, getPublicSettings } from "./public-forms.js";

export function showStudentPDF(s) {
  if (!s) return;
  const addr = getPublicSettings().address || 'দক্ষিণ হালিশহর, ফকির মোঃ সওদাগর রোড, ই.পি.জেড, চট্টগ্রাম, বাংলাদেশ।';
  const signImg = safeMediaSrc(getPrincipalSign(), 'image', '');
  const eduImg = safeMediaSrc(getEduDirectorSign(), 'image', '');
  const stuPhoto = safeMediaSrc(s.photo, 'image', 'logo.jpg');
  const siteUrl = 'https://ehyaululumarabiamadrasa-cmyk.github.io/Ehyaul-Ulum-Madrasa/';
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(siteUrl)}`;
  const ttl = document.getElementById('pdf-modal-title');
  if (ttl) ttl.innerText = '📄 শিক্ষার্থীর তথ্য পত্র (PDF প্রিভিউ)';

  document.getElementById('stu-pdf-content').innerHTML = `
    <div class="border-2 border-emerald-800 rounded-2xl p-5 md:p-6 space-y-5 bg-white text-slate-800">
      <div class="flex items-center justify-between gap-3 border-b-2 border-emerald-700 pb-4">
        <img src="logo.jpg" onerror="this.onerror=null;this.src='Logo.jpg';" class="w-16 h-16 md:w-20 md:h-20 object-contain rounded-full border border-emerald-600 p-0.5 bg-white shrink-0" />
        <div class="text-center flex-1"><h2 class="text-xl md:text-2xl font-bold text-emerald-900">এহয়াউল উলুম আরবিয়া মাদ্রাসা</h2><p class="text-sm font-semibold text-emerald-700">المدرسة العربية إحياء العلوم</p><p class="text-xs text-slate-600 mt-0.5">${esc(addr)}</p></div>
        <div class="flex flex-col items-center shrink-0"><img src="${qrSrc}" alt="QR" class="w-16 h-16 border border-slate-300 rounded-lg p-0.5 bg-white" /><span class="text-[9px] text-slate-500 mt-0.5">ওয়েবসাইট QR</span></div>
      </div>
      <div class="text-center"><span class="inline-block bg-emerald-800 text-white px-6 py-1.5 rounded-full font-bold text-sm tracking-wide">শিক্ষার্থীর তথ্য</span></div>
      <div class="flex flex-col-reverse sm:flex-row gap-4 items-start">
        <table class="flex-1 w-full text-xs md:text-sm border border-slate-300 border-collapse">
          <tbody>
            <tr class="border-b"><td class="p-2 bg-slate-50 font-semibold w-1/3">শিক্ষার্থীর নাম</td><td class="p-2 font-bold">${esc(s.name)}</td></tr>
            <tr class="border-b"><td class="p-2 bg-slate-50 font-semibold">পিতার নাম</td><td class="p-2">${esc(s.father)}</td></tr>
            <tr class="border-b"><td class="p-2 bg-slate-50 font-semibold">মাতার নাম</td><td class="p-2">${esc(s.mother || '-')}</td></tr>
            <tr class="border-b"><td class="p-2 bg-slate-50 font-semibold">জন্ম তারিখ ও রক্তের গ্রুপ</td><td class="p-2">${esc(s.dob || '-')} | রক্তের গ্রুপ: <b class="text-red-700">${esc(s.bloodGroup || '-')}</b></td></tr>
            <tr class="border-b"><td class="p-2 bg-slate-50 font-semibold">ফরম / দাখিলা নং</td><td class="p-2 font-bold">${esc(s.dakhila)} (রোল: ${esc(s.roll || 'নেই')})</td></tr>
            <tr class="border-b"><td class="p-2 bg-slate-50 font-semibold">বিভাগ ও জামাত</td><td class="p-2">${esc(s.deptName || '')} — <b>${esc(s.className || '')}</b></td></tr>
            <tr class="border-b"><td class="p-2 bg-slate-50 font-semibold">শিক্ষাবর্ষ ও ভর্তির তারিখ</td><td class="p-2">${esc(s.academicYear || '২০২৬')} (ভর্তি: ${esc(s.admissionDate || '-')})</td></tr>
            <tr class="border-b"><td class="p-2 bg-slate-50 font-semibold">নির্ধারিত মাসিক বেতন</td><td class="p-2 font-bold text-emerald-800">${esc(s.monthlyFee || 'নির্ধারিত নয়')}</td></tr>
            <tr class="border-b"><td class="p-2 bg-slate-50 font-semibold">অবস্থান ও ধরন</td><td class="p-2">${esc(s.residenceType || '-')} (${esc(s.studentType || '-')})</td></tr>
            <tr class="border-b"><td class="p-2 bg-slate-50 font-semibold">জন্ম নিবন্ধন / NID</td><td class="p-2">${esc(s.nidOrBirth || '-')}</td></tr>
            <tr class="border-b"><td class="p-2 bg-slate-50 font-semibold">অভিভাবকের মোবাইল</td><td class="p-2 font-bold">${esc(s.phone)}</td></tr>
            <tr><td class="p-2 bg-slate-50 font-semibold">ঠিকানা</td><td class="p-2">গ্রাম: ${esc(s.village || '-')}, পো: ${esc(s.postOffice || '-')}, থানা: ${esc(s.geoThana || '-')}, জেলা: ${esc(s.geoDist || '-')}, বিভাগ: ${esc(s.geoDiv || '-')}</td></tr>
          </tbody>
        </table>
        <div class="shrink-0 mx-auto sm:mx-0 text-center"><img src="${esc(stuPhoto)}" onerror="this.onerror=null;this.src='Logo.jpg';" class="w-28 h-36 object-cover rounded-xl border-2 border-emerald-700 bg-slate-50 shadow" /><p class="text-[10px] text-slate-500 mt-1">শিক্ষার্থীর ছবি</p></div>
      </div>
      <div class="pt-10 mt-6 border-t border-slate-200 flex justify-between items-end text-xs md:text-sm">
        <div class="text-center">${eduImg ? `<img src="${esc(eduImg)}" class="h-10 mx-auto object-contain mb-0.5" />` : `<div class="h-10"></div>`}<div class="w-40 md:w-48 border-t-2 border-slate-700 pt-1 font-bold text-slate-800">শিক্ষা পরিচালকের স্বাক্ষর</div></div>
        <div class="text-center">${signImg ? `<img src="${esc(signImg)}" class="h-10 mx-auto object-contain mb-0.5" />` : `<div class="h-10"></div>`}<div class="w-40 md:w-48 border-t-2 border-slate-700 pt-1 font-bold text-slate-800">প্রিন্সিপালের স্বাক্ষর</div></div>
      </div>
    </div>`;
  document.getElementById('student-pdf-modal').classList.remove('hidden');
}

export function showStudentListPrint(list, titleLabel) {
  const addr = getPublicSettings().address || 'দক্ষিণ হালিশহর, ফকির মোঃ সওদাগর রোড, ই.পি.জেড, চট্টগ্রাম, বাংলাদেশ।';
  const signImg = safeMediaSrc(getPrincipalSign(), 'image', '');
  const eduImg = safeMediaSrc(getEduDirectorSign(), 'image', '');
  const ttl = document.getElementById('pdf-modal-title');
  if (ttl) ttl.innerText = `🖨️ ${titleLabel}`;

  document.getElementById('stu-pdf-content').innerHTML = `
    <div class="no-print mb-2 p-2.5 bg-amber-50 border border-amber-300 rounded-xl flex flex-wrap items-center gap-2 text-xs">
      <span class="font-bold text-amber-900">✏️ প্রিন্টের আগে লিখুন:</span>
      <input oninput="document.getElementById('lp-extra-hdr').innerText = this.value || 'প্রয়োজনীয় তথ্য / মন্তব্য'" type="text" placeholder="ডানপাশের খালি কলামের নাম লিখুন..." class="border rounded-lg px-2.5 py-1 bg-white flex-1 min-w-[180px]" />
      <span class="text-slate-600">(খালি ঘরের ভেতরে ক্লিক করেই যেকোনো লেখা টাইপ করতে পারবেন)</span>
    </div>
    <div class="border-2 border-emerald-800 rounded-2xl p-5 space-y-4 bg-white text-slate-800 text-xs">
      <div class="flex items-center justify-center gap-3 border-b-2 border-emerald-700 pb-3 text-center">
        <img src="logo.jpg" onerror="this.onerror=null;this.src='Logo.jpg';" class="w-16 h-16 object-contain rounded-full border border-emerald-600 p-0.5 bg-white shrink-0" />
        <div><h2 class="text-xl font-bold text-emerald-900">এহয়াউল উলুম আরবিয়া মাদ্রাসা</h2><p class="text-xs font-semibold text-emerald-700">المدرسة العربية إحياء العلوم</p><p class="text-xs text-slate-600">${esc(addr)}</p></div>
      </div>
      <div class="flex justify-between items-center bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200 font-bold">
        <span>${esc(titleLabel)}</span><span>মোট শিক্ষার্থী: ${fmt(list.length)} জন</span>
      </div>
      <table class="w-full border border-slate-300 border-collapse text-left">
        <thead><tr class="bg-emerald-800 text-white print:bg-slate-200 print:text-black"><th class="p-2 border">নং</th><th class="p-2 border">ফরম/রোল</th><th class="p-2 border">শিক্ষার্থীর নাম</th><th class="p-2 border">পিতার নাম</th><th class="p-2 border">বিভাগ ও জামাত</th><th class="p-2 border">মোবাইল</th><th id="lp-extra-hdr" contenteditable="true" class="p-2 border w-32">প্রয়োজনীয় তথ্য / মন্তব্য</th></tr></thead>
        <tbody>
          ${list.map((s, i) => `<tr class="border-b"><td class="p-2 border">${fmt(i+1)}</td><td class="p-2 border">${esc(s.dakhila)} / ${esc(s.roll||'-')}</td><td class="p-2 border font-bold">${esc(s.name)}</td><td class="p-2 border">${esc(s.father)}</td><td class="p-2 border">${esc(s.deptName||'')} (${esc(s.className||'')})</td><td class="p-2 border">${esc(s.phone)}</td><td contenteditable="true" class="p-2 border focus:bg-yellow-50"></td></tr>`).join('')}
          <tr class="border-b h-9"><td contenteditable="true" class="p-2 border">&nbsp;</td><td contenteditable="true" class="p-2 border"></td><td contenteditable="true" class="p-2 border"></td><td contenteditable="true" class="p-2 border"></td><td contenteditable="true" class="p-2 border"></td><td contenteditable="true" class="p-2 border"></td><td contenteditable="true" class="p-2 border"></td></tr>
        </tbody>
      </table>
      <div class="pt-10 flex justify-between items-end">
        <div class="text-center">${eduImg ? `<img src="${esc(eduImg)}" class="h-8 mx-auto object-contain mb-0.5" />` : `<div class="h-8"></div>`}<div class="w-40 border-t-2 border-slate-700 pt-1 font-bold">শিক্ষা পরিচালকের স্বাক্ষর</div></div>
        <div class="text-center">${signImg ? `<img src="${esc(signImg)}" class="h-8 mx-auto object-contain mb-0.5" />` : `<div class="h-8"></div>`}<div class="w-40 border-t-2 border-slate-700 pt-1 font-bold">প্রিন্সিপালের স্বাক্ষর</div></div>
      </div>
    </div>`;
  document.getElementById('student-pdf-modal').classList.remove('hidden');
}

export function printStudentPDF() {
  document.body.classList.add('printing-sheet');
  window.print();
  setTimeout(() => document.body.classList.remove('printing-sheet'), 500);
}
