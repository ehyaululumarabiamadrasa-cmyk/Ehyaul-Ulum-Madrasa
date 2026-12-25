import { db, esc, fmt, today, toast } from "./fb.js";
import { doc, setDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const normEn = s => String(s ?? '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).trim();
const toBn = n => String(n).replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const DAYS_BN = ['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'];
const MO_BN = ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];

export function setupAttendance(st, ctx) {
  document.getElementById('att-h-month').value = String(new Date().getMonth());
  document.getElementById('att-h-year').value = toBn(new Date().getFullYear());
  ['hol-from','hol-to'].forEach(id => { const el = document.getElementById(id); if (el) el.value = today(); });

  document.getElementById('holiday-form').addEventListener('submit', async e => {
    e.preventDefault();
    await ctx.add('holidays', { title: ctx.val('hol-title'), scope: ctx.val('hol-scope'), fromDate: ctx.val('hol-from'), toDate: ctx.val('hol-to') }, e.target);
    document.getElementById('hol-from').value = today(); document.getElementById('hol-to').value = today();
  });

  function getHolidayFor(dateStr, deptName) {
    if (!dateStr) return null;
    const d = new Date(dateStr + 'T00:00:00');
    if (!isNaN(d) && d.getDay() === 5) return { kind: 'friday', title: 'শুক্রবার (সাপ্তাহিক ছুটি)' };
    const h = st.holidays.find(x => x.fromDate <= dateStr && dateStr <= x.toDate && (x.scope === 'সব' || x.scope === deptName));
    return h ? { kind: 'holiday', title: h.title, scope: h.scope } : null;
  }

  function checkAttDayBanner() {
    const dt = ctx.val('att-date'), dept = ctx.val('att-dept'), ban = document.getElementById('att-holiday-banner'), area = document.getElementById('att-sheet-area');
    const hol = getHolidayFor(dt, dept);
    if (hol) {
      ban.className = `p-4 rounded-xl border-2 text-sm font-bold text-center ${hol.kind === 'friday' ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-amber-50 border-amber-300 text-amber-900'}`;
      ban.innerText = hol.kind === 'friday' ? '🕌 আজ শুক্রবার — সাপ্তাহিক ছুটি! এই দিনে হাজিরা নেওয়ার প্রয়োজন নেই।' : `🎉 আজ ছুটি চলছে: ${hol.title} (${hol.scope === 'সব' ? 'সম্পূর্ণ মাদ্রাসা' : hol.scope}) — হাজিরা ডাকার প্রয়োজন নেই।`;
      ban.classList.remove('hidden'); area.innerHTML = ''; return true;
    }
    ban.classList.add('hidden'); return false;
  }

  function fillAttDepts() {
    const depts = st.departments.filter(d => ctx.canAccessDept(d.name));
    const opts = depts.map(d => `<option value="${esc(d.name)}">${esc(d.name)}</option>`).join('');
    document.getElementById('att-dept').innerHTML = opts;
    document.getElementById('att-h-dept').innerHTML = opts;
    document.getElementById('hol-scope').innerHTML = (ctx.isSuper() ? `<option value="সব">সম্পূর্ণ মাদ্রাসা</option>` : '') + opts;
    fillAttClasses(); fillAttHistClasses();
  }
  function fillAttClasses() { const dept = ctx.val('att-dept'), d = st.departments.find(x => x.name === dept); const clss = (d?.classes || []).filter(c => ctx.canAccessClass(dept, c)); document.getElementById('att-class').innerHTML = clss.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('') || `<option value="">জামাত নেই</option>`; checkAttDayBanner(); }
  function fillAttHistClasses() { const dept = ctx.val('att-h-dept'), d = st.departments.find(x => x.name === dept); const clss = (d?.classes || []).filter(c => ctx.canAccessClass(dept, c)); document.getElementById('att-h-class').innerHTML = clss.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('') || `<option value="">জামাত নেই</option>`; renderAttMonthHistory(); }

  function loadAttSheet() {
    if (checkAttDayBanner()) return;
    const dt = ctx.val('att-date'), dept = ctx.val('att-dept'), cls = ctx.val('att-class'), area = document.getElementById('att-sheet-area');
    const list = st.students.filter(s => (!s.studentStatus || s.studentStatus === 'active') && s.deptName === dept && s.className === cls);
    if (!list.length) { area.innerHTML = `<p class="text-xs text-red-600">এই জামাতে কোনো অধ্যয়নরত শিক্ষার্থী নেই।</p>`; return; }
    const ex = st.attendance.find(a => a.date === dt && a.deptName === dept && a.className === cls);
    area.innerHTML = `<div class="flex justify-between items-center text-xs"><span class="font-bold">${esc(dept)} - ${esc(cls)} (${fmt(list.length)} জন)</span><button type="button" onclick="app.markAllPresent()" class="bg-blue-100 text-blue-800 px-3 py-1 rounded-lg font-bold">সবাই উপস্থিত</button></div>
      <div class="space-y-1.5 text-xs">${list.map(s => { const cur = ex?.records?.[s.id]?.status || 'উপস্থিত'; return `<div class="p-2.5 bg-slate-50 rounded-xl border flex flex-wrap justify-between items-center gap-2"><span><b>${esc(s.name)}</b> (ফরম: ${esc(s.dakhila)})</span><div class="flex gap-3 font-semibold"><label class="text-emerald-700"><input class="att-rad" type="radio" name="att-${s.id}" value="উপস্থিত" ${cur==='উপস্থিত'?'checked':''} /> উপস্থিত</label><label class="text-red-600"><input class="att-rad" type="radio" name="att-${s.id}" value="অনুপস্থিত" ${cur==='অনুপস্থিত'?'checked':''} /> অনুপস্থিত</label><label class="text-amber-600"><input class="att-rad" type="radio" name="att-${s.id}" value="ছুটি" ${cur==='ছুটি'?'checked':''} /> ছুটি</label></div></div>`; }).join('')}</div>
      <button onclick="app.saveAttendance()" class="bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-bold text-sm">হাজিরা সেভ করুন</button>`;
  }

  function renderAttMonthHistory() {
    const dept = ctx.val('att-h-dept'), cls = ctx.val('att-h-class'), mo = Number(ctx.val('att-h-month') || 0), yr = Number(normEn(ctx.val('att-h-year'))) || new Date().getFullYear();
    const grid = document.getElementById('att-month-grid'), det = document.getElementById('att-day-detail');
    det.classList.add('hidden');
    if (!dept || !cls) { grid.innerHTML = `<p class="text-slate-400">বিভাগ ও জামাত নির্বাচন করুন</p>`; return; }
    const days = new Date(yr, mo + 1, 0).getDate(); let html = '';
    for (let day = 1; day <= days; day++) {
      const dt = `${yr}-${String(mo + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`, dayName = DAYS_BN[new Date(dt + 'T00:00:00').getDay()];
      const hol = getHolidayFor(dt, dept), rec = st.attendance.find(a => a.date === dt && a.deptName === dept && a.className === cls);
      let right = `<span class="text-slate-400">হাজিরা নেওয়া হয়নি</span>`;
      if (hol) right = `<span class="px-2.5 py-1 rounded-full font-bold ${hol.kind==='friday'?'bg-emerald-100 text-emerald-800':'bg-amber-100 text-amber-800'}">${hol.kind==='friday'?'🕌':'🎉'} ${esc(hol.title)}</span>`;
      else if (rec) right = `<div class="flex flex-wrap gap-1.5"><button onclick="app.showAttList('${rec.id}','উপস্থিত')" class="bg-emerald-100 text-emerald-900 px-2.5 py-1 rounded-lg font-bold">🟢 উপস্থিত: ${fmt(rec.presentCount)}</button><button onclick="app.showAttList('${rec.id}','অনুপস্থিত')" class="bg-red-100 text-red-800 px-2.5 py-1 rounded-lg font-bold">🔴 অনুপস্থিত: ${fmt(rec.absentCount)}</button><button onclick="app.showAttList('${rec.id}','ছুটি')" class="bg-amber-100 text-amber-900 px-2.5 py-1 rounded-lg font-bold">🟡 ছুটি: ${fmt(rec.leaveCount)}</button></div>`;
      html += `<div class="p-2.5 bg-slate-50 rounded-xl border flex flex-wrap justify-between items-center gap-2"><span><b>${toBn(day)} ${MO_BN[mo]} ${toBn(yr)}</b> <span class="text-slate-500">(${dayName})</span></span>${right}</div>`;
    }
    grid.innerHTML = html;
  }

  function renderHolidays() { document.getElementById('hol-list-body').innerHTML = st.holidays.map(h => `<div class="p-2.5 bg-amber-50 rounded-xl border border-amber-200 flex justify-between items-center"><div><b>${esc(h.title)}</b> — <span class="text-emerald-800 font-semibold">${h.scope==='সব'?'সম্পূর্ণ মাদ্রাসা':esc(h.scope)}</span><br><span class="text-slate-600">${esc(h.fromDate)} হতে ${esc(h.toDate)}</span></div><button onclick="app.delItem('holidays','${h.id}')" class="text-red-600 font-bold">মুছুন</button></div>`).join('') || `<p class="text-slate-400">কোনো ছুটি ঘোষণা করা হয়নি</p>`; }

  Object.assign(window.app, {
    switchAttTab: t => { ['take','hist','hol'].forEach(k => { document.getElementById('att-panel-'+k).classList.toggle('hidden', k!==t); document.getElementById('att-btn-'+k).className = `px-3.5 py-2 rounded-xl font-bold ${k===t?'bg-emerald-700 text-white':'bg-slate-100 text-slate-700'}`; }); if (t==='hist') renderAttMonthHistory(); },
    checkAttDayBanner, fillAttClasses, fillAttHistClasses, loadAttSheet, renderAttMonthHistory,
    markAllPresent: () => document.querySelectorAll('input.att-rad[value="উপস্থিত"]').forEach(r => r.checked = true),
    saveAttendance: async () => {
      const dt = ctx.val('att-date'), dept = ctx.val('att-dept'), cls = ctx.val('att-class'); if (checkAttDayBanner()) return;
      const list = st.students.filter(s => (!s.studentStatus || s.studentStatus === 'active') && s.deptName === dept && s.className === cls);
      const records = {}; let p = 0, a = 0, l = 0;
      list.forEach(s => { const v = document.querySelector(`input[name="att-${s.id}"]:checked`)?.value || 'উপস্থিত'; records[s.id] = { name: s.name, dakhila: s.dakhila, status: v }; if (v==='উপস্থিত') p++; else if (v==='অনুপস্থিত') a++; else l++; });
      await setDoc(doc(db, 'attendance', `${dt}__${dept}__${cls}`.replace(/[\/ ]+/g, '_')), { date: dt, deptName: dept, className: cls, records, presentCount: p, absentCount: a, leaveCount: l, takenBy: ctx.myEmail(), createdAt: Date.now() });
      toast('হাজিরা সেভ হয়েছে!'); ctx.loadAll();
    },
    showAttList: (recId, status) => {
      const rec = st.attendance.find(a => a.id === recId), det = document.getElementById('att-day-detail'); if (!rec) return;
      const names = Object.values(rec.records || {}).filter(x => x.status === status);
      det.classList.remove('hidden');
      det.innerHTML = `<div class="flex justify-between items-center border-b border-blue-200 pb-1.5"><b>${esc(rec.date)} (${esc(rec.className)}) — ${esc(status)} তালিকা (${fmt(names.length)} জন)</b><button onclick="document.getElementById('att-day-detail').classList.add('hidden')" class="font-bold text-slate-600">✕</button></div>` + (names.length ? `<div class="flex flex-wrap gap-1.5 pt-1">${names.map(x => `<span class="bg-white px-2.5 py-1 rounded-lg border font-semibold">${esc(x.name)} (${esc(x.dakhila)})</span>`).join('')}</div>` : `<p class="text-slate-500">কেউ নেই</p>`);
      det.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  return { fillAttDepts, renderHolidays, renderAttMonthHistory };
}
