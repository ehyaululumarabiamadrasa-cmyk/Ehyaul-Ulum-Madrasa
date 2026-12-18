import { db, esc, fmt, today, toast, compressPhoto } from "./fb.js";
import { initGeoCascade } from "./bd-geo.js";
import { doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

export function setupStudentAndAtt(st, ctx) {
  let selDept = null, selClass = '', stuPhoto = '', editStuPhoto = '', dragIdx = null, promIds = [], promSingle = false;

  initGeoCascade('stu-flt-div', 'stu-flt-dist', 'stu-flt-thana', 'সব');
  initGeoCascade('stu-div', 'stu-dist', 'stu-thana');
  initGeoCascade('edit-stu-div', 'edit-stu-dist', 'edit-stu-thana');
  document.getElementById('stu-adm-date').value = today();
  document.getElementById('stu-flt-div').addEventListener('change', renderFilteredStudents);
  document.getElementById('stu-flt-dist').addEventListener('change', renderFilteredStudents);
  document.getElementById('stu-photo').addEventListener('change', async e => { if(e.target.files[0]) stuPhoto = await compressPhoto(e.target.files[0], 240); });
  document.getElementById('edit-stu-photo').addEventListener('change', async e => { if(e.target.files[0]) editStuPhoto = await compressPhoto(e.target.files[0], 240); });

  document.getElementById('add-dept-form').addEventListener('submit', async e => {
    e.preventDefault(); if (!ctx.isSuper()) return;
    await ctx.add('departments', { name: ctx.val('new-dept-name'), classes: [] }, e.target);
  });

  document.getElementById('add-class-form').addEventListener('submit', async e => {
    e.preventDefault(); if (!selDept) return;
    const updated = [...new Set([...(selDept.classes || []), ctx.val('new-class-name')])];
    await updateDoc(doc(db, 'departments', selDept.id), { classes: updated });
    e.target.reset(); toast('জামাত যুক্ত হয়েছে!'); await ctx.loadAll();
    selDept = st.departments.find(d => d.id === selDept.id); renderClassCards();
  });

  document.getElementById('student-form').addEventListener('submit', async e => {
    e.preventDefault();
    const sType = document.querySelector('input[name="stu-type"]:checked')?.value || 'নতুন ছাত্র';
    await ctx.add('students', {
      name: ctx.val('stu-name'), father: ctx.val('stu-father'), mother: ctx.val('stu-mother'),
      dakhila: ctx.val('stu-dakhila'), roll: ctx.val('stu-roll'), academicYear: ctx.val('stu-year') || '২০২৬',
      admissionDate: ctx.val('stu-adm-date') || today(), nidOrBirth: ctx.val('stu-nid'), phone: ctx.val('stu-phone'),
      residenceType: ctx.val('stu-res'), studentType: sType,
      geoDiv: ctx.val('stu-div'), geoDist: ctx.val('stu-dist'), geoThana: ctx.val('stu-thana'),
      postOffice: ctx.val('stu-po'), village: ctx.val('stu-vill'),
      permAddr: `${ctx.val('stu-vill')}, ${ctx.val('stu-po')}, ${ctx.val('stu-thana')}, ${ctx.val('stu-dist')}`,
      presAddr: `${ctx.val('stu-vill')}, ${ctx.val('stu-thana')}, ${ctx.val('stu-dist')}`,
      deptName: selDept?.name || '', className: selClass, photo: stuPhoto
    }, e.target);
    stuPhoto = ''; document.getElementById('stu-year').value = '২০২৬'; document.getElementById('stu-adm-date').value = today();
    initGeoCascade('stu-div', 'stu-dist', 'stu-thana');
  });

  document.getElementById('student-edit-form').addEventListener('submit', async e => {
    e.preventDefault();
    const upd = {
      name: ctx.val('edit-stu-name'), father: ctx.val('edit-stu-father'), mother: ctx.val('edit-stu-mother'),
      dakhila: ctx.val('edit-stu-dakhila'), roll: ctx.val('edit-stu-roll'), academicYear: ctx.val('edit-stu-year') || '২০২৬',
      admissionDate: ctx.val('edit-stu-adm-date'), nidOrBirth: ctx.val('edit-stu-nid'),
      deptName: ctx.val('edit-stu-dept'), className: ctx.val('edit-stu-class'), phone: ctx.val('edit-stu-phone'),
      geoDiv: ctx.val('edit-stu-div'), geoDist: ctx.val('edit-stu-dist'), geoThana: ctx.val('edit-stu-thana'),
      postOffice: ctx.val('edit-stu-po'), village: ctx.val('edit-stu-vill'),
      residenceType: ctx.val('edit-stu-res'), studentType: ctx.val('edit-stu-type'),
      presAddr: `${ctx.val('edit-stu-vill')}, ${ctx.val('edit-stu-thana')}, ${ctx.val('edit-stu-dist')}`
    };
    if (editStuPhoto) upd.photo = editStuPhoto;
    await updateDoc(doc(db, 'students', ctx.val('edit-stu-id')), upd);
    editStuPhoto = ''; document.getElementById('student-edit-modal').classList.add('hidden');
    toast('সংশোধিত হয়েছে!'); ctx.loadAll();
  });

  document.getElementById('promote-form').addEventListener('submit', async e => {
    e.preventDefault();
    const ids = promSingle ? promIds : [...document.querySelectorAll('.prom-stu-chk:checked')].map(c => c.value);
    if (!ids.length) { toast('অন্তত একজন শিক্ষার্থী নির্বাচন করুন', true); return; }
    const newDept = ctx.val('prom-dept'), newCls = ctx.val('prom-class'), newYr = ctx.val('prom-year'), newRoll = ctx.val('prom-roll');
    const markOld = document.getElementById('prom-mark-old').checked;
    const jobs = ids.map(id => {
      const upd = { deptName: newDept, className: newCls, academicYear: newYr };
      if (markOld) upd.studentType = 'পুরাতন ছাত্র';
      if (promSingle && newRoll) upd.roll = newRoll;
      return updateDoc(doc(db, 'students', id), upd);
    });
    await Promise.all(jobs);
    document.getElementById('promote-modal').classList.add('hidden');
    toast(`${fmt(ids.length)} জন শিক্ষার্থীকে প্রমোশন দেওয়া হয়েছে!`); ctx.loadAll();
  });

  function showDeptUI() { document.getElementById('stu-dept-view').classList.remove('hidden'); document.getElementById('stu-class-view').classList.add('hidden'); document.getElementById('stu-list-view').classList.add('hidden'); }
  function showClassListUI(id) { selDept = st.departments.find(d => d.id === id); if (!selDept) return; document.getElementById('stu-dept-view').classList.add('hidden'); document.getElementById('stu-class-view').classList.remove('hidden'); document.getElementById('stu-list-view').classList.add('hidden'); renderClassCards(); }
  function showClassStudentsUI(deptId, cls) { selDept = st.departments.find(d => d.id === deptId); if (!selDept) return; selClass = cls; document.getElementById('stu-dept-view').classList.add('hidden'); document.getElementById('stu-class-view').classList.add('hidden'); document.getElementById('stu-list-view').classList.remove('hidden'); document.getElementById('sel-class-title').innerText = `${selDept.name} ➔ ${cls}`; renderClassStudents(); }

  function renderDeptCards() {
    document.getElementById('dept-cards-grid').innerHTML = st.departments.map(d => {
      const cnt = st.students.filter(s => s.deptName === d.name).length;
      return `<div onclick="app.selectDept('${d.id}')" class="cursor-pointer p-4 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-2xl transition space-y-1">
        <div class="flex justify-between items-start gap-1"><h4 class="font-bold text-emerald-900">${esc(d.name)}</h4>${ctx.isSuper() ? `<div class="flex gap-1.5 text-xs"><button onclick="event.stopPropagation(); app.editDept('${d.id}')">✏️</button><button onclick="event.stopPropagation(); app.delItem('departments','${d.id}')" class="text-red-600">✕</button></div>` : ''}</div>
        <p class="text-xs text-slate-600">জামাত: ${(d.classes || []).length} টি | ছাত্র: ${fmt(cnt)} জন</p>
      </div>`;
    }).join('');
  }

  function renderClassCards() {
    if (!selDept) return;
    document.getElementById('sel-dept-title').innerText = selDept.name;
    const classes = selDept.classes || [];
    document.getElementById('class-cards-grid').innerHTML = classes.length ? classes.map((c, idx) => {
      const cnt = st.students.filter(s => s.deptName === selDept.name && s.className === c).length;
      return `<div draggable="true" ondragstart="app.dragCls(${idx})" ondragover="event.preventDefault()" ondrop="app.dropCls(${idx})" onclick="app.selectClass('${esc(c)}')" class="cursor-pointer p-3.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-2xl transition space-y-1.5">
        <div class="flex justify-between items-start gap-1"><h4 class="font-bold text-blue-900">${idx+1}. ${esc(c)}</h4>
        <div class="flex gap-1 text-xs">
          <button onclick="event.stopPropagation(); app.moveClass(${idx},-1)" class="bg-white px-1 rounded border" title="উপরে নিন">⬆️</button>
          <button onclick="event.stopPropagation(); app.moveClass(${idx},1)" class="bg-white px-1 rounded border" title="নিচে নিন">⬇️</button>
          <button onclick="event.stopPropagation(); app.editClass('${esc(c)}')" title="নাম পরিবর্তন">✏️</button>
          <button onclick="event.stopPropagation(); app.delClass('${esc(c)}')" class="text-red-600">✕</button>
        </div></div>
        <p class="text-xs text-slate-600">শিক্ষার্থী: ${fmt(cnt)} জন</p>
      </div>`;
    }).join('') : `<p class="col-span-full text-sm text-slate-500">এখনো কোনো জামাত যোগ করা হয়নি।</p>`;
  }

  function stuRowHTML(s) {
    return `<tr class="border-b"><td class="p-2 flex items-center gap-2">${s.photo ? `<img src="${s.photo}" class="w-10 h-11 object-cover rounded border" />` : ''}<div>ফরম: <b>${esc(s.dakhila)}</b><br>রোল: ${esc(s.roll || 'নেই')}</div></td>
      <td class="p-2"><b>${esc(s.name)}</b><br>পিতা: ${esc(s.father)}<br><span class="text-slate-500">মাতা: ${esc(s.mother || '-')}</span></td>
      <td class="p-2">${esc(s.deptName || '')} (${esc(s.className)})<br><span class="text-slate-600">${esc(s.village || '')}, ${esc(s.geoThana || '')}, ${esc(s.geoDist || '')}</span><br><span class="text-[11px] text-blue-700">বর্ষ: ${esc(s.academicYear || '২০২৬')} | ভর্তি: ${esc(s.admissionDate || '-')}</span></td>
      <td class="p-2">${esc(s.phone)}<br><span class="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800">${esc(s.residenceType || '')}</span> • ${esc(s.studentType || '')}</td>
      <td class="p-2 space-x-1 whitespace-nowrap"><button onclick="app.openPromote('${s.id}')" class="bg-purple-100 text-purple-800 px-2 py-1 rounded">প্রমোশন</button><button onclick="app.editStudent('${s.id}')" class="bg-blue-100 text-blue-800 px-2 py-1 rounded">এডিট</button><button onclick="app.delItem('students','${s.id}')" class="text-red-600 px-1">মুছুন</button></td></tr>`;
  }

  function renderClassStudents() {
    const list = st.students.filter(s => s.deptName === selDept?.name && s.className === selClass);
    document.getElementById('stu-list-body').innerHTML = list.length ? list.map(stuRowHTML).join('') : `<tr><td colspan="5" class="p-4 text-center text-slate-400">এই জামাতে কোনো শিক্ষার্থী নেই</td></tr>`;
  }

  function renderFilteredStudents() {
    const q = ctx.val('stu-search').toLowerCase(), yr = ctx.val('stu-flt-year'), d = ctx.val('stu-flt-div'), di = ctx.val('stu-flt-dist'), th = ctx.val('stu-flt-thana');
    const filtered = st.students.filter(s => (!q || String(s.name).toLowerCase().includes(q) || String(s.dakhila).includes(q)) && (!yr || String(s.academicYear || '').includes(yr)) && (!d || s.geoDiv === d) && (!di || s.geoDist === di) && (!th || s.geoThana === th));
    document.getElementById('stu-filter-count').innerText = `পাওয়া গেছে: ${fmt(filtered.length)} জন`;
    const box = document.getElementById('stu-global-results');
    if (!q && !yr && !d && !di && !th) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    box.innerHTML = filtered.length ? `<table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">ছবি/ফরম</th><th class="p-2">নাম ও পিতা-মাতা</th><th class="p-2">ঠিকানা ও বর্ষ</th><th class="p-2">মোবাইল ও ধরন</th><th class="p-2">অ্যাকশন</th></tr></thead><tbody>${filtered.map(stuRowHTML).join('')}</tbody></table>` : `<p class="text-xs text-red-600 py-2">কোনো শিক্ষার্থী পাওয়া যায়নি।</p>`;
  }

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
    await updateDoc(doc(db, 'departments', selDept.id), { classes: arr });
    toast('জামাতের স্তর আপডেট হয়েছে!'); await ctx.loadAll();
    selDept = st.departments.find(d => d.id === selDept.id); renderClassCards();
  }

  Object.assign(window.app, {
    renderFilteredStudents, fillAttClasses, loadAttSheet, fillPromClasses,
    markAllPresent: () => document.querySelectorAll('input.att-rad[value="উপস্থিত"]').forEach(r => r.checked = true),
    saveAttendance: async () => {
      const dt = ctx.val('att-date'), dept = ctx.val('att-dept'), cls = ctx.val('att-class'), list = st.students.filter(s => s.deptName === dept && s.className === cls);
      const records = {}; let p = 0, a = 0, l = 0;
      list.forEach(s => { const stVal = document.querySelector(`input[name="att-${s.id}"]:checked`)?.value || 'উপস্থিত'; records[s.id] = { name: s.name, dakhila: s.dakhila, status: stVal }; if (stVal === 'উপস্থিত') p++; else if (stVal === 'অনুপস্থিত') a++; else l++; });
      await setDoc(doc(db, 'attendance', `${dt}__${dept}__${cls}`.replace(/[\/ ]+/g, '_')), { date: dt, deptName: dept, className: cls, records, presentCount: p, absentCount: a, leaveCount: l, takenBy: ctx.myEmail(), createdAt: Date.now() });
      toast(`হাজিরা সেভ হয়েছে!`); ctx.loadAll();
    },
    _showDeptUI: id => showClassListUI(id), _showClassUI: (deptId, cls) => showClassStudentsUI(deptId, cls),
    showDeptList: () => { window.app.pushNav({ kind: 'adminTab', tab: 'students' }); showDeptUI(); },
    selectDept: id => { window.app.pushNav({ kind: 'dept', id }); showClassListUI(id); },
    backToClasses: () => { if (selDept) window.app.selectDept(selDept.id); else window.app.showDeptList(); },
    selectClass: cls => { if (!selDept) return; window.app.pushNav({ kind: 'class', deptId: selDept.id, cls }); showClassStudentsUI(selDept.id, cls); },
    dragCls: idx => { dragIdx = idx; },
    dropCls: async idx => { if (dragIdx === null || dragIdx === idx || !selDept) return; const arr = [...(selDept.classes || [])]; const [moved] = arr.splice(dragIdx, 1); arr.splice(idx, 0, moved); dragIdx = null; await saveClassOrder(arr); },
    moveClass: async (idx, dir) => { if (!selDept) return; const arr = [...(selDept.classes || [])], ni = idx + dir; if (ni < 0 || ni >= arr.length) return; [arr[idx], arr[ni]] = [arr[ni], arr[idx]]; await saveClassOrder(arr); },
    openPromote: id => {
      const s = st.students.find(x => x.id === id); if (!s) return;
      promIds = [id]; promSingle = true; fillPromDepts();
      document.getElementById('prom-roll-wrap').classList.remove('hidden');
      document.getElementById('prom-roll').value = s.roll || '';
      document.getElementById('prom-checklist').innerHTML = `<p><b>${esc(s.name)}</b> (বর্তমান: ${esc(s.deptName)} - ${esc(s.className)})</p>`;
      document.getElementById('promote-modal').classList.remove('hidden');
    },
    openBulkPromote: () => {
      const list = st.students.filter(s => s.deptName === selDept?.name && s.className === selClass);
      if (!list.length) { toast('এই জামাতে কোনো শিক্ষার্থী নেই', true); return; }
      promIds = []; promSingle = false; fillPromDepts();
      document.getElementById('prom-roll-wrap').classList.add('hidden');
      document.getElementById('prom-checklist').innerHTML = list.map(s => `<label class="flex items-center gap-2"><input type="checkbox" class="prom-stu-chk" value="${s.id}" checked /> <span>${esc(s.name)} (${esc(s.dakhila)})</span></label>`).join('');
      document.getElementById('promote-modal').classList.remove('hidden');
    },
    editDept: async id => {
      if (!ctx.isSuper()) return;
      const d = st.departments.find(x => x.id === id); if (!d) return;
      const newName = prompt('বিভাগের নতুন নাম লিখুন:', d.name)?.trim();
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
      if (!selDept) return;
      const newCls = prompt('জামাতের নতুন নাম লিখুন:', oldCls)?.trim();
      if (!newCls || newCls === oldCls) return;
      await updateDoc(doc(db, 'departments', selDept.id), { classes: (selDept.classes || []).map(c => c === oldCls ? newCls : c) });
      const jobs = [];
      st.students.filter(s => s.deptName === selDept.name && s.className === oldCls).forEach(s => jobs.push(updateDoc(doc(db, 'students', s.id), { className: newCls })));
      st.attendance.filter(a => a.deptName === selDept.name && a.className === oldCls).forEach(a => jobs.push(updateDoc(doc(db, 'attendan
