import { esc, fmt, fetchCol } from "./fb.js";

const norm = s => String(s ?? '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).trim().toLowerCase();

export function switchResultMode(mode) {
  document.getElementById('res-mode-individual').classList.toggle('hidden', mode !== 'individual');
  document.getElementById('res-mode-madrasa').classList.toggle('hidden', mode !== 'madrasa');
  document.getElementById('btn-res-ind').className = `px-4 py-2 rounded-xl text-xs font-bold ${mode === 'individual' ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700'}`;
  document.getElementById('btn-res-mad').className = `px-4 py-2 rounded-xl text-xs font-bold ${mode === 'madrasa' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700'}`;
}

export async function searchResult() {
  const yr = norm(document.getElementById('res-s-year').value), typ = norm(document.getElementById('res-s-type').value);
  const cls = norm(document.getElementById('res-s-class').value), frm = norm(document.getElementById('res-s-form').value);
  const out = document.getElementById('result-output');
  if (!frm) { out.innerHTML = `<p class="text-sm text-red-600">দয়া করে ফরম নম্বর বা রোল লিখুন।</p>`; return; }
  out.innerHTML = `<p class="text-sm text-slate-500">ফলাফল খোঁজা হচ্ছে...</p>`;
  const all = await fetchCol('results');
  const matches = all.filter(r => (norm(r.dakhila) === frm || norm(r.roll) === frm) && (!yr || norm(r.examYear || r.exam).includes(yr)) && (!typ || norm(r.examType || r.exam).includes(typ)) && (!cls || norm(r.className).includes(cls)));
  out.innerHTML = matches.length ? matches.map(r => `
    <div class="p-5 bg-emerald-50/60 border-2 border-emerald-500 rounded-2xl space-y-3 text-sm mt-3">
      <div class="flex flex-wrap justify-between items-start gap-2 border-b border-emerald-200 pb-3">
        <div><p class="text-xs font-bold text-emerald-700">${esc(r.examType || r.exam || '')} — ${esc(r.examYear || '')}</p><h4 class="text-xl font-bold">${esc(r.name)}</h4><p class="text-xs text-slate-600">ফরম/দাখিলা: <b>${esc(r.dakhila)}</b> | রোল: <b>${esc(r.roll)}</b> | জামাত: <b>${esc(r.className)}</b></p></div>
        <button onclick="window.print()" class="no-print bg-emerald-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold">মার্কশিট প্রিন্ট</button>
      </div>
      ${Array.isArray(r.subjects) && r.subjects.length ? `<table class="w-full text-xs md:text-sm bg-white rounded-xl overflow-hidden border"><thead><tr class="bg-emerald-800 text-white text-left"><th class="p-2">বিষয়ের নাম</th><th class="p-2">পূর্ণমান</th><th class="p-2">প্রাপ্ত নম্বর</th></tr></thead><tbody>${r.subjects.map(s => `<tr class="border-b"><td class="p-2 font-medium">${esc(s.name)}</td><td class="p-2">${fmt(s.full)}</td><td class="p-2 font-bold">${fmt(s.obtained)}</td></tr>`).join('')}</tbody></table>` : ''}
      <div class="grid grid-cols-2 md:grid-cols-5 gap-2 bg-white p-3 rounded-xl border text-xs md:text-sm">
        <p>মোট: <b>${esc(r.marks)}</b></p><p>গড়: <b>${esc(r.average || '-')}</b></p><p>মেধা স্থান: <b class="text-blue-700">${esc(r.meritRank || '-')}</b></p><p>গ্রেড: <b>${esc(r.grade)}</b></p><p>ফলাফল: <b class="${r.status==='উত্তীর্ণ'?'text-emerald-700':'text-red-600'}">${esc(r.status)}</b></p>
      </div>
    </div>`).join('') : `<p class="text-sm text-red-600 p-3 bg-red-50 rounded-xl">কোনো ফলাফল পাওয়া যায়নি।</p>`;
}

export async function searchMadrasaResult() {
  const yr = norm(document.getElementById('res-m-year').value), typ = norm(document.getElementById('res-m-type').value);
  const cls = norm(document.getElementById('res-m-class').value), out = document.getElementById('madrasa-result-output');
  out.innerHTML = `<p class="text-sm text-slate-500">তালিকা তৈরি হচ্ছে...</p>`;
  const all = await fetchCol('results');
  const list = all.filter(r => (!yr || norm(r.examYear || r.exam).includes(yr)) && (!typ || norm(r.examType || r.exam).includes(typ)) && (!cls || norm(r.className).includes(cls)))
    .sort((a, b) => (Number(norm(a.meritRank)) || 9999) - (Number(norm(b.meritRank)) || 9999) || (Number(b.obtainedTotal) || 0) - (Number(a.obtainedTotal) || 0));
  const passed = list.filter(r => r.status === 'উত্তীর্ণ').length;
  out.innerHTML = list.length ? `
    <div class="space-y-3">
      <div class="flex flex-wrap justify-between items-center bg-blue-50 p-3 rounded-xl border border-blue-200 text-xs md:text-sm"><span>মোট: <b>${fmt(list.length)} জন</b> | উত্তীর্ণ: <b class="text-emerald-700">${fmt(passed)} জন</b> | পাশ: <b>${Math.round((passed/list.length)*100)}%</b></span><button onclick="window.print()" class="no-print bg-blue-700 text-white px-3 py-1 rounded-lg text-xs font-bold">তালিকা প্রিন্ট</button></div>
      <div class="overflow-x-auto"><table class="w-full text-xs md:text-sm text-left border"><thead class="bg-slate-100 border-b"><tr><th class="p-2">মেধা</th><th class="p-2">ফরম/রোল</th><th class="p-2">নাম</th><th class="p-2">জামাত</th><th class="p-2">মোট</th><th class="p-2">গড়</th><th class="p-2">গ্রেড</th><th class="p-2">অবস্থা</th></tr></thead>
      <tbody>${list.map(r => `<tr class="border-b"><td class="p-2 font-bold text-blue-700">${esc(r.meritRank || '-')}</td><td class="p-2">${esc(r.dakhila)} / ${esc(r.roll)}</td><td class="p-2 font-bold">${esc(r.name)}</td><td class="p-2">${esc(r.className)}</td><td class="p-2">${esc(r.marks)}</td><td class="p-2">${esc(r.average || '-')}</td><td class="p-2">${esc(r.grade)}</td><td class="p-2 font-bold ${r.status==='উত্তীর্ণ'?'text-emerald-700':'text-red-600'}">${esc(r.status)}</td></tr>`).join('')}</tbody></table></div>
    </div>` : `<p class="text-sm text-red-600 p-3 bg-red-50 rounded-xl">কোনো ফলাফল পাওয়া যায়নি।</p>`;
    }
