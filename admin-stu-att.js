import { db, esc, fmt, toast, askConfirm, askInput } from "./fb.js";
import { doc, setDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

export function setupStuAttAndProm(st, ctx, stuNav, renderClassCards) {
  let dragIdx = null, promIds = [], promSingle = false;

  document.getElementById('promote-form').addEventListener('submit', async e => {
    e.preventDefault();
    const ids = promSingle ? promIds : [...document.querySelectorAll('.prom-stu-chk:checked')].map(c => c.value);
    if (!ids.length) { toast('অন্তত একজন শিক্ষার্থী নির্বাচন করুন', true); return; }
    const newDept = ctx.val('prom-dept'), newCls = ctx.val('prom-class'), newYr = ctx.val('prom-year'), newRoll = ctx.val('prom-roll');
    const markOld = document.getElementById('prom-mark-old').checked;
    await Promise.all(ids.map(id => {
      const upd = { deptName: newDept, className: newCls, academicYear: newYr };
      if (markOld) upd.studentType = 'পুরাতন ছাত্র';
      if (promSingle && newRoll) upd.roll = newRoll;
      return updateDoc(doc(db, 'students', id), upd);
    }));
    document.getElementById('promote-modal').classList.add('hidden');
    toast(`${fmt(ids.length)} জন শিক্ষার্থীকে প্রমোশন দেওয়া হয়েছে!`); ctx.loadAll();
  });

  function fillPromDepts() { document.getElementById('prom-dept').innerHTML = st.departments.map(d => `<option value="${esc(d.name)}">${esc(d.name)}</option>`).join(''); fillPromClasses(); }
  function fillPromClasses() { const d = st.departments.find(x => x.name === ctx.val('prom-dept')); document.getElementById('prom-class').innerHTML = (d?.classes || []).map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('') || `<option value="">জামাত নেই</option>`; }
  function fillAttDepts() { document.getElementById('att-dept').innerHTML = st.departments.map(d => `<option value="${esc(d.name)}">${esc(d.name)}</option>`).join(''); fillAttClasses(); }
  function fillAttClasses() { const d = st.departments.find(x => x.name === ctx.val('att-dept')); document.getElementById('att-class').innerHTML = (d?.classes || []).map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('') || `<option value="">জামাত নেই</option>`; }

  function loadAttSheet() {
    const dt = ctx.val('att-date'), dept = ctx.val('att-dept'), cls = ctx.val('att-class'), area = document.getElementById('att-sheet-area');
    const list = st.students.filter(s => s.deptName === dept && s.className === cls);
    if (!list.length) { area.innerHTML = `<p class="text-xs text-red-600">এই জামাতে কোনো শিক্ষার্থী নেই।</p>`; return; }
    const ex = st.attendance.find(a => a.date === dt && a.deptName === dept && a.className === cls);
    area.innerHTML = `<div class="flex justify-between items-center text-xs"><span class="font-bold">${esc(dept)} - ${esc(cls)} (${fmt(list.length)} জন)</span><button type="button" onclick="app.markAllPresent()" class="bg-blue-100 text-blue-800 px-3 py-1 rounded-lg font-bold">সবাই উপস্থিত</button></div>
      <div class="space-y-1.5 text-xs">${list.map(s => { const cur = ex?.records?.[s.id]?.status || 'উপস্থিত'; return `<div class="p-2.5 bg-slate-50 rounded-xl border flex flex-wrap justify-between items-center gap-2"><span><b>${esc(s.name)}</b> (ফরম: ${esc(s.dakhila)})</span><div class="flex gap-3 font-semibold"><label class="text-emerald-700"><input class="att-rad" type="radio" name="att-${s.id}" value="উপস্থিত" ${cur==='উপস্থিত'?'checked':''} /> উপস্থিত</label><label class="text-red-600"><input class="att-rad" type="radio" name="att-${s.id}" value="অনুপস্থিত" ${cur==='অনুপস্থিত'?'checked':''} /> অনুপস্থিত</label><label class="text-amber-600"><input class="att-rad" type="radio" name="att-${s.id}" value="ছুটি" ${cur==='ছুটি'?'checked':''} /> ছুটি</label></div></div>`; }).join('')}</div>
      <button onclick="app.saveAttendance()" class="bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-bold text-sm">হাজিরা সেভ করুন</button>`;
  }

  function renderAttHistory() { document.getElementById('att-history-body').innerHTML = st.attendance.slice(0, 10).map(a => `<div class="p-2 bg-slate-50 rounded-lg border flex justify-between"><span><b>${esc(a.date)}</b> — ${esc(a.deptName)} (${esc(a.className)})</span><span>উপস্থিত: <b class="text-emerald-700">${fmt(a.presentCount)}</b> | অনুপস্থিত: <b class="text-red-600">${fmt(a.absentCount)}</b></span></div>`).join('') || `<p class="text-slate-400">হাজিরার রেকর্ড নেই</p>`; }

  async function saveClassOrder(arr) {
    await updateDoc(doc(db, 'departments', stuNav.selDept.id), { classes: arr });
    toast('জামাতের স্তর আপডেট হয়েছে!'); await ctx.loadAll();
    stuNav.selDept = st.departments.find(d => d.id === stuNav.selDept.id); renderClassCards();
  }

  Object.assign(window.app, {
    fillAttClasses, loadAttSheet, fillPromClasses,
    markAllPresent: () => document.querySelectorAll('input.att-rad[value="উপস্থিত"]').forEach(r => r.checked = true),
    saveAttendance: async () => {
      const dt = ctx.val('att-date'), dept = ctx.val('att-dept'), cls = ctx.val('att-class'), list = st.students.filter(s => s.deptName === dept && s.className === cls);
      const records = {}; let p = 0, a = 0, l = 0;
      list.forEach(s => { const stVal = document.querySelector(`input[name="att-${s.id}"]:checked`)?.value || 'উপস্থিত'; records[s.id] = { name: s.name, dakhila: s.dakhila, status: stVal }; if (stVal === 'উপস্থিত') p++; else if (stVal === 'অনুপস্থিত') a++; else l++; });
      await setDoc(doc(db, 'attendance', `${dt}__${dept}__${cls}`.replace(/[\/ ]+/g, '_')), { date: dt, deptName: dept, className: cls, records, presentCount: p, absentCount: a, leaveCount: l, takenBy: ctx.myEmail(), createdAt: Date.now() });
      toast(`হাজিরা সেভ হয়েছে!`); ctx.loadAll();
    },
    dragCls: idx => { dragIdx = idx; },
    dropCls: async idx => { if (dragIdx === null || dragIdx === idx || !stuNav.selDept) return; const arr = [...(stuNav.selDept.classes || [])]; const [m] = arr.splice(dragIdx, 1); arr.splice(idx, 0, m); dragIdx = null; await saveClassOrder(arr); },
    moveClass: async (idx, dir) => { if (!stuNav.selDept) return; const arr = [...(stuNav.selDept.classes || [])], ni = idx + dir; if (ni < 0 || ni >= arr.length) return; [arr[idx], arr[ni]] = [arr[ni], arr[idx]]; await saveClassOrder(arr); },
    openPromote: id => {
      const s = st.students.find(x => x.id === id); if (!s) return;
      promIds = [id]; promSingle = true; fillPromDepts();
      document.getElementById('prom-roll-wrap').classList.remove('hidden'); document.getElementById('prom-roll').value = s.roll || '';
      document.getElementById('prom-checklist').innerHTML = `<p><b>${esc(s.name)}</b> (${esc(s.deptName)} - ${esc(s.className)})</p>`;
      document.getElementById('promote-modal').classList.remove('hidden');
    },
    openBulkPromote: () => {
      const list = st.students.filter(s => s.deptName === stuNav.selDept?.name && s.className === stuNav.selClass);
      if (!list.length) { toast('এই জামাতে কোনো শিক্ষার্থী নেই', true); return; }
      promIds = []; promSingle = false; fillPromDepts();
      document.getElementById('prom-roll-wrap').classList.add('hidden');
      document.getElementById('prom-checklist').innerHTML = list.map(s => `<label class="flex items-center gap-2"><input type="checkbox" class="prom-stu-chk" value="${s.id}" checked /> <span>${esc(s.name)} (${esc(s.dakhila)})</span></label>`).join('');
      document.getElementById('promote-modal').classList.remove('hidden');
    },
    editDept: async id => {
      if (!ctx.isSuper()) return;
      const d = st.departments.find(x => x.id === id); if (!d) return;
      const newName = await askInput('বিভাগের নতুন নাম লিখুন:', d.name);
      if (!newName || newName === d.name) return;
      await updateDoc(doc(db, 'departments', id), { name: newName });
      const jobs = [];
      st.students.filter(s => s.deptName === d.name).forEach(s => jobs.push(updateDoc(doc(db, 'students', s.id), { deptName: newName })));
      st.attendance.filter(a => a.deptName === d.name).forEach(a => jobs.push(updateDoc(doc(db, 'attendance', a.id), { deptName: newName })));
      st.results.filter(r => r.deptName === d.name).forEach(r => jobs.push(updateDoc(doc(db, 'results', r.id), { deptName: newName })));
      st.templates.filter(t => t.deptName === d.name).forEach(t => jobs.push(updateDoc(doc(db, 'exam_templates', t.id), { deptName: newName })));
      await Promise.all(jobs); toast('বিভাগের নাম পরিবর্তন হয়েছে!'); await ctx.loadAll();
    },
    editClass: async oldCls => {
      const sd = stuNav.selDept; if (!sd) return;
      const newCls = await askInput('জামাতের নতুন নাম লিখুন:', oldCls);
      if (!newCls || newCls === oldCls) return;
      await updateDoc(doc(db, 'departments', sd.id), { classes: (sd.classes || []).map(c => c === oldCls ? newCls : c) });
      const jobs = [];
      st.students.filter(s => s.deptName === sd.name && s.className === oldCls).forEach(s => jobs.push(updateDoc(doc(db, 'students', s.id), { className: newCls })));
      st.attendance.filter(a => a.deptName === sd.name && a.className === oldCls).forEach(a => jobs.push(updateDoc(doc(db, 'attendance', a.id), { className: newCls })));
      st.results.filter(r => r.deptName === sd.name && r.className === oldCls).forEach(r => jobs.push(updateDoc(doc(db, 'results', r.id), { className: newCls })));
      st.templates.filter(t => t.deptName === sd.name && t.className === oldCls).forEach(t => jobs.push(updateDoc(doc(db, 'exam_templates', t.id), { className: newCls })));
      await Promise.all(jobs); toast('জামাতের নাম পরিবর্তন হয়েছে!'); await ctx.loadAll();
      stuNav.selDept = st.departments.find(d => d.id === sd.id); renderClassCards();
    },
    delClass: async cls => {
      const sd = stuNav.selDept;
      if (!sd || !(await askConfirm(`আপনি কি নিশ্চিতভাবে "${cls}" জামাতটি মুছে ফেলতে চান?`))) return;
      await updateDoc(doc(db, 'departments', sd.id), { classes: (sd.classes || []).filter(c => c !== cls) });
      toast('জামাত মুছে ফেলা হয়েছে'); await ctx.loadAll();
      stuNav.selDept = st.departments.find(d => d.id === sd.id); renderClassCards();
    }
  });

  return { fillAttDepts, renderAttHistory };
}
