import { db, esc, fmt, toast, askInput } from "./fb.js";
import { doc, setDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const normEn = s => String(s ?? '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).trim().toLowerCase();
const toBn = n => String(n).replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const safeId = s => Array.from(String(s || '')).map(c => /[a-zA-Z0-9_-]/.test(c) ? c : c.charCodeAt(0).toString(16)).join('');
const bnOrd = r => r === 1 ? '১ম' : r === 2 ? '২য়' : r === 3 ? '৩য়' : r === 4 ? '৪র্থ' : r <= 10 ? toBn(r) + 'ম' : toBn(r) + 'তম';

export function setupResults(st, ctx) {
  let rbSubjects = [], sheetStudents = [];

  function fillRbDepts() {
    const depts = st.departments.filter(d => ctx.canAccessDept(d.name));
    document.getElementById('rb-dept').innerHTML = depts.map(d => `<option value="${esc(d.name)}">${esc(d.name)}</option>`).join('');
    fillRbClasses();
  }
  function fillRbClasses() {
    const dept = ctx.val('rb-dept'), d = st.departments.find(x => x.name === dept);
    const classes = (d?.classes || []).filter(c => ctx.canAccessClass(dept, c));
    document.getElementById('rb-class').innerHTML = classes.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('') || `<option value="">জামাত নেই</option>`;
    window.app.loadSubjectTemplate();
  }

  function renderRbSubjects() {
    document.getElementById('rb-subjects-chips').innerHTML = rbSubjects.map((s, i) => `<span class="bg-blue-100 text-blue-900 px-2.5 py-1 rounded-full flex items-center gap-1 font-semibold">${esc(s.name)} (${s.full}) <button type="button" onclick="app.removeRbSub(${i})" class="text-red-600 font-bold">×</button></span>`).join('');
    const sel = document.getElementById('rb-active-sub'), prev = sel.value;
    sel.innerHTML = `<option value="">-- বিষয় নির্বাচন করুন --</option>` + rbSubjects.map((s, i) => `<option value="${i}">${esc(s.name)} (পূর্ণমান: ${s.full})</option>`).join('');
    if (prev !== '' && rbSubjects[Number(prev)]) sel.value = prev; else if (rbSubjects.length) sel.value = '0';
    loadSubjectMarkSheet();
  }

  function findStuResult(yr, typ, cls, stu) {
    return st.results.find(r => normEn(r.examYear) === normEn(yr) && normEn(r.examType) === normEn(typ) && normEn(r.className) === normEn(cls) && normEn(r.dakhila) === normEn(stu.dakhila));
  }

  function fillMarksFromText(rawText, startIdx = 0) {
    const lines = String(rawText || '').split(/\r?\n/).map(x => normEn(x).replace(/[^0-9.]/g, '')).filter((_, i, a) => !(i === a.length - 1 && _ === ''));
    let cnt = 0;
    lines.forEach((val, idx) => {
      const targetStu = sheetStudents[startIdx + idx];
      if (!targetStu) return;
      const inp = document.getElementById(`mk-${targetStu.id}`);
      if (inp && val !== '') { inp.value = val; cnt++; }
    });
    if (cnt) toast(`✅ ${fmt(cnt)} জন ছাত্রের নম্বর সিরিয়াল অনুযায়ী বসে গেছে!`);
  }

  function loadSubjectMarkSheet() {
    const idxStr = ctx.val('rb-active-sub'), wrap = document.getElementById('rb-sheet-wrap');
    if (idxStr === '' || !rbSubjects[Number(idxStr)]) { wrap.innerHTML = `<p class="text-slate-400">ওপরে বিষয় যোগ করে একটি বিষয় বেছে নিন</p>`; sheetStudents = []; return; }
    const sub = rbSubjects[Number(idxStr)], yr = ctx.val('rb-year'), typ = ctx.val('rb-type'), dept = ctx.val('rb-dept'), cls = ctx.val('rb-class');
    sheetStudents = st.students.filter(s => (!s.studentStatus || s.studentStatus === 'active') && s.deptName === dept && s.className === cls)
      .sort((a, b) => (Number(a.serialOrder) || 99999) - (Number(b.serialOrder) || 99999) || (Number(normEn(a.roll)) || 99999) - (Number(normEn(b.roll)) || 99999));
    if (!sheetStudents.length) { wrap.innerHTML = `<p class="text-red-600">এই জামাতে কোনো অধ্যয়নরত শিক্ষার্থী নেই।</p>`; return; }

    wrap.innerHTML = `
      <div class="overflow-x-auto"><table class="w-full text-xs text-left border"><thead class="bg-emerald-800 text-white"><tr><th class="p-2">ক্রম</th><th class="p-2">ফরম / রোল</th><th class="p-2">শিক্ষার্থীর নাম</th><th class="p-2">${esc(sub.name)} (পূর্ণমান: ${sub.full})</th></tr></thead>
      <tbody>${sheetStudents.map((s, idx) => {
        const res = findStuResult(yr, typ, cls, s), existing = res?.subjects?.find(x => x.name === sub.name);
        return `<tr class="border-b"><td class="p-2 font-bold text-slate-500">#${fmt(idx+1)}</td><td class="p-2">ফরম: <b>${esc(s.dakhila)}</b><br>রোল: ${esc(s.roll || '-')}</td><td class="p-2 font-bold">${esc(s.name)}</td>
          <td class="p-2"><input id="mk-${s.id}" data-idx="${idx}" type="number" min="0" max="${sub.full}" value="${existing !== undefined ? existing.obtained : ''}" placeholder="নম্বর / পেস্ট" class="rb-mk-inp w-28 border border-emerald-400 rounded-lg px-2.5 py-1.5 bg-white font-bold" /></td></tr>`;
      }).join('')}</tbody></table></div>
      <button type="button" onclick="app.saveSubjectMarks()" class="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 rounded-xl shadow">💾 "${esc(sub.name)}" বিষয়ের সকল নম্বর সেভ করুন</button>`;

    wrap.querySelectorAll('.rb-mk-inp').forEach(inp => inp.addEventListener('paste', e => {
      const txt = e.clipboardData?.getData('text') || '';
      if (txt.includes('\n')) { e.preventDefault(); fillMarksFromText(txt, Number(inp.dataset.idx || 0)); }
    }));
  }

  async function saveSubjectMarks() {
    const idx = Number(ctx.val('rb-active-sub')), sub = rbSubjects[idx]; if (!sub) return;
    const yr = ctx.val('rb-year'), typ = ctx.val('rb-type'), dept = ctx.val('rb-dept'), cls = ctx.val('rb-class');
    const jobs = [];
    sheetStudents.forEach(s => {
      const raw = document.getElementById(`mk-${s.id}`)?.value;
      if (raw === '' || raw === undefined) return;
      const obtained = Number(raw), ex = findStuResult(yr, typ, cls, s);
      const docId = ex ? ex.id : `res_${safeId(yr)}_${safeId(typ)}_${safeId(cls)}_${safeId(s.dakhila)}`;
      const subs = ex && Array.isArray(ex.subjects) ? ex.subjects.map(x => ({ ...x })) : [];
      const found = subs.find(x => x.name === sub.name);
      if (found) { found.full = Number(sub.full); found.obtained = obtained; } else subs.push({ name: sub.name, full: Number(sub.full), obtained });
      const fullTotal = subs.reduce((a, b) => a + Number(b.full || 0), 0), obtainedTotal = subs.reduce((a, b) => a + Number(b.obtained || 0), 0);
      const avg = fullTotal ? ((obtainedTotal / fullTotal) * 100).toFixed(2) : '0';
      const hasFail = subs.some(x => (x.obtained / (x.full || 100)) * 100 < 33), pct = Number(avg);
      const grade = hasFail ? 'রাসিব (F)' : pct >= 80 ? 'মুমতায (A+)' : pct >= 70 ? 'জায়্যিদ জিদ্দান (A)' : pct >= 60 ? 'জায়্যিদ (B)' : pct >= 50 ? 'মাকবুল (C)' : 'সাধারণ (D)';
      jobs.push(setDoc(doc(db, 'results', docId), {
        examYear: yr, examType: typ, exam: `${typ} ${yr}`, deptName: dept, className: cls, dakhila: s.dakhila, roll: s.roll || '', name: s.name, meritRank: ex?.meritRank || '',
        subjects: subs, fullTotal, obtainedTotal, marks: `${obtainedTotal}/${fullTotal}`, average: `${avg}%`, grade, status: hasFail ? 'অনুত্তীর্ণ' : 'উত্তীর্ণ', createdAt: ex?.createdAt || Date.now()
      }, { merge: true }));
    });
    if (!jobs.length) { toast('অন্তত একজন ছাত্রের নম্বর দিন', true); return; }
    await Promise.all(jobs); toast(`"${sub.name}" বিষয়ের নম্বর সেভ হয়েছে!`); await ctx.loadAll();
  }

  async function autoCalcMeritRanks() {
    const yr = ctx.val('rb-year'), typ = ctx.val('rb-type'), cls = ctx.val('rb-class');
    const all = st.results.filter(r => normEn(r.examYear) === normEn(yr) && normEn(r.examType) === normEn(typ) && normEn(r.className) === normEn(cls));
    if (!all.length) { toast('এই পরীক্ষার কোনো ফলাফল পাওয়া যায়নি', true); return; }
    const passed = all.filter(r => r.status === 'উত্তীর্ণ').sort((a, b) => Number(b.obtainedTotal || 0) - Number(a.obtainedTotal || 0));
    const jobs = []; let rank = 0, lastScore = null;
    passed.forEach((r, idx) => { if (r.obtainedTotal !== lastScore) { rank = idx + 1; lastScore = r.obtainedTotal; } jobs.push(updateDoc(doc(db, 'results', r.id), { meritRank: bnOrd(rank) })); });
    all.filter(r => r.status !== 'উত্তীর্ণ').forEach(r => jobs.push(updateDoc(doc(db, 'results', r.id), { meritRank: '-' })));
    await Promise.all(jobs); toast('মেধা স্থান স্বয়ংক্রিয়ভাবে সেট হয়েছে!'); await ctx.loadAll();
  }

  function renderResults() {
    const list = st.results.filter(r => ctx.canAccessClass(r.deptName || '', r.className));
    document.getElementById('res-list-body').innerHTML = list.map(r => `<tr class="border-b"><td class="p-2">${esc(r.examYear||'')} ${esc(r.examType||r.exam)}<br>${esc(r.className)}</td><td class="p-2"><b>${esc(r.name)}</b><br>ফরম: ${esc(r.dakhila)} | রোল: ${esc(r.roll||'-')}<br><span class="text-[10px] text-slate-500">বিষয়: ${(r.subjects||[]).length} টি</span></td><td class="p-2">${esc(r.marks)} (${esc(r.average||'-')})</td><td class="p-2">মেধা: <b>${esc(r.meritRank||'-')}</b><br>${esc(r.grade)} (${esc(r.status)})</td><td class="p-2 space-x-1"><button onclick="app.editResultMerit('${r.id}')" class="bg-blue-100 text-blue-800 px-2 py-0.5 rounded">মেধা</button><button onclick="app.delItem('results','${r.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">ফলাফল নেই</td></tr>`;
  }

  Object.assign(window.app, {
    fillRbClasses, loadSubjectMarkSheet, saveSubjectMarks, autoCalcMeritRanks,
    applyExcelPaste: () => { if (!sheetStudents.length) { toast('আগে বিষয় ও ছাত্র তালিকা আনুন', true); return; } fillMarksFromText(document.getElementById('rb-excel-paste').value, 0); document.getElementById('rb-excel-box').classList.add('hidden'); },
    addResultSubject: () => { const name = ctx.val('rb-sub-name'), full = Number(ctx.val('rb-sub-full') || 100); if (!name) return; rbSubjects.push({ name, full }); document.getElementById('rb-sub-name').value = ''; renderRbSubjects(); },
    removeRbSub: i => { rbSubjects.splice(i, 1); renderRbSubjects(); },
    saveSubjectTemplate: async () => { const dept = ctx.val('rb-dept'), cls = ctx.val('rb-class'); if (!cls) return; await setDoc(doc(db, 'exam_templates', `tpl_${safeId(dept)}_${safeId(cls)}`), { deptName: dept, className: cls, subjects: rbSubjects, createdAt: Date.now() }); toast('বিষয়ের তালিকা সেভ হয়েছে!'); ctx.loadAll(); },
    loadSubjectTemplate: () => { const tpl = st.templates.find(t => t.deptName === ctx.val('rb-dept') && t.className === ctx.val('rb-class')); rbSubjects = tpl ? [...tpl.subjects] : []; renderRbSubjects(); },
    editResultMerit: async id => { const r = st.results.find(x => x.id === id); if (!r) return; const m = await askInput('মেধা স্থান লিখুন:', r.meritRank || ''); if (m === null) return; await updateDoc(doc(db, 'results', id), { meritRank: m }); toast('মেধা স্থান আপডেট হয়েছে!'); ctx.loadAll(); }
  });

  return { fillRbDepts, renderResults };
}
