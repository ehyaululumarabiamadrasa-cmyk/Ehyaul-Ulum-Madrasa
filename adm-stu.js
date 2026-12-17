import { db, esc, fmt, today, toast, compressPhoto } from "./fb.js";
import { initGeoCascade } from "./bd-geo.js";
import { doc, addDoc, setDoc, updateDoc, collection } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

export function initStuAndAtt(ctx) {
  const { st, val } = ctx;
  let selDept = null, selClass = '', stuPhoto = '', editStuPhoto = '';

  initGeoCascade('stu-flt-div', 'stu-flt-dist', 'stu-flt-thana', 'সব');
  initGeoCascade('stu-div', 'stu-dist', 'stu-thana');
  initGeoCascade('tch-div', 'tch-dist', 'tch-thana');
  initGeoCascade('edit-stu-div', 'edit-stu-dist', 'edit-stu-thana');
  document.getElementById('stu-flt-div').addEventListener('change', renderFilteredStudents);
  document.getElementById('stu-flt-dist').addEventListener('change', renderFilteredStudents);
  document.getElementById('stu-photo').addEventListener('change', async e => { if(e.target.files[0]) stuPhoto = await compressPhoto(e.target.files[0], 240); });
  document.getElementById('edit-stu-photo').addEventListener('change', async e => { if(e.target.files[0]) editStuPhoto = await compressPhoto(e.target.files[0], 240); });

  document.getElementById('add-dept-form').addEventListener('submit', async e => {
    e.preventDefault(); if (!ctx.isSuper()) return;
    await ctx.add('departments', { name: val('new-dept-name'), classes: [] }, e.target);
  });

  document.getElementById('add-class-form').addEventListener('submit', async e => {
    e.preventDefault(); if (!selDept) return;
    const updated = [...new Set([...(selDept.classes || []), val('new-class-name')])];
    await updateDoc(doc(db, 'departments', selDept.id), { classes: updated });
    e.target.reset(); toast('জামাত যুক্ত হয়েছে!'); await ctx.reloadAll();
    selDept = st.departments.find(d => d.id === selDept.id); renderClassCards();
  });

  document.getElementById('student-form').addEventListener('submit', async e => {
    e.preventDefault();
    const sType = document.querySelector('input[name="stu-type"]:checked')?.value || 'নতুন ছাত্র';
    await ctx.add('students', {
      name: val('stu-name'), father: val('stu-father'), mother: val('stu-mother'), dakhila: val('stu-dakhila'), roll: val('stu-roll'),
      nidOrBirth: val('stu-nid'), phone: val('stu-phone'), residenceType: val('stu-res'), studentType: sType,
      geoDiv: val('stu-div'), geoDist: val('stu-dist'), geoThana: val('stu-thana'), postOffice: val('stu-po'), village: val('stu-vill'),
      permAddr: `${val('stu-vill')}, ${val('stu-po')}, ${val('stu-thana')}, ${val('stu-dist')}`,
      presAddr: `${val('stu-vill')}, ${val('stu-thana')}, ${val('stu-dist')}`,
      deptName: selDept?.name || '', className: selClass, photo: stuPhoto
    }, e.target);
    stuPhoto = ''; initGeoCascade('stu-div', 'stu-dist', 'stu-thana'); renderClassStudents();
  });

  document.getElementById('student-edit-form').addEventListener('submit', async e => {
    e.preventDefault();
    const upd = {
      name: val('edit-stu-name'), father: val('edit-stu-father'), mother: val('edit-stu-mother'), dakhila: val('edit-stu-dakhila'), roll: val('edit-stu-roll'),
      nidOrBirth: val('edit-stu-nid'), deptName: val('edit-stu-dept'), className: val('edit-stu-class'), phone: val('edit-stu-phone'),
      geoDiv: val('edit-stu-div'), geoDist: val('edit-stu-dist'), geoThana: val('edit-stu-thana'), postOffice: val('edit-stu-po'), village: val('edit-stu-vill'),
      residenceType: val('edit-stu-res'), studentType: val('edit-stu-type'), presAddr: `${val('edit-stu-vill')}, ${val('edit-stu-thana')}, ${val('edit-stu-dist')}`
    };
    if (editStuPhoto) upd.photo = editStuPhoto;
    await updateDoc(doc(db, 'students', val('edit-stu-id')), upd);
    editStuPhoto = ''; document.getElementById('student-edit-modal').classList.add('hidden');
    toast('সংশোধিত হয়েছে!'); ctx.reloadAll();
  });

  function renderDeptCards() {
    document.getElementById('dept-cards-grid').innerHTML = st.departments.map(d => {
      const cnt = st.students.filter(s => s.deptName === d.name).length;
      return `<div onclick="app.selectDept('${d.id}')" class="cursor-pointer p-4 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-2xl space-y-1"><div class="flex justify-between"><h4 class="font-bold text-emerald-900">${esc(d.name)}</h4>${ctx.isSuper() ? `<button onclick="event.stopPropagation(); app.delItem('departments','${d.id}')" class="text-xs text-red-600">✕</button>` : ''}</div><p class="text-xs text-slate-600">জামাত: ${(d.classes || []).length} টি | ছাত্র: ${fmt(cnt)} জন</p></div>`;
    }).join('');
  }

  function renderClassCards() {
    document.getElementById('sel-dept-title').innerText = selDept.name;
    const cls = selDept.classes || [];
    document.getElementById('class-cards-grid').innerHTML = cls.length ? cls.map(c => `<div onclick="app.selectClass('${esc(c)}')" class="cursor-pointer p-4 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-2xl"><h4 class="font-bold text-blue-900">${esc(c)}</h4><p class="text-xs text-slate-600">ছাত্র: ${fmt(st.students.filter(s => s.deptName === selDept.name && s.className === c).length)} জন</p></div>`).join('') : `<p class="col-span-full text-sm text-slate-500">ওপরের ঘর থেকে জামাত যোগ করুন।</p>`;
  }

  const stuRow = s => `<tr class="border-b"><td class="p-2 flex items-center gap-2">${s.photo ? `<img src="${s.photo}" class="w-10 h-11 object-cover rounded border" />` : ''}<div>ফরম: <b>${esc(s.dakhila)}</b><br>রোল: ${esc(s.roll)}</div></td><td class="p-2"><b>${esc(s.name)}</b><br>পিতা: ${esc(s.father)}<br><span class="text-slate-500">মাতা: ${esc(s.mother||'-')}</span></td><td class="p-2">${esc(s.deptName||'')} (${esc(s.className)})<br><span class="text-slate-600">${esc(s.village||'')}, ${esc(s.geoThana||'')}, ${esc(s.geoDist||'')}</span></td><td class="p-2">${esc(s.phone)}<br>${esc(s.residenceType||'')} • ${esc(s.studentType||'')}</td><td class="p-2 space-x-1"><button onclick="app.editStudent('${s.id}')" class="bg-blue-100 text-blue-800 px-2 py-1 rounded">সংশোধন</button><button onclick="app.delItem('students','${s.id}')" class="text-red-600 px-1">মুছুন</button></td></tr>`;
  function renderClassStudents() {
    const list = st.students.filter(s => s.deptName === selDept?.name && s.className === selClass);
    document.getElementById('stu-list-body').innerHTML = list.length ? list.map(stuRow).join('') : `<tr><td colspan="5" class="p-4 text-center text-slate-400">এই জামাতে ছাত্র নেই</td></tr>`;
  }
  function renderFilteredStudents() {
    const q = val('stu-search').toLowerCase(), d = val('stu-flt-div'), di = val('stu-flt-dist'), th = val('stu-flt-thana');
    const flt = st.students.filter(s => (!q || String(s.name).toLowerCase().includes(q) || String(s.dakhila).includes(q)) && (!d || s.geoDiv === d) && (!di || s.geoDist === di) && (!th || s.geoThana === th));
    document.getElementById('stu-filter-count').innerText = `পাওয়া গেছে: ${fmt(flt.length)} জন`;
    const box = document.getElementById('stu-global-results');
    if (!q && !d && !di && !th) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    box.innerHTML = flt.length ? `<table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">ছবি/ফরম</th><th class="p-2">নাম</th><th class="p-2">ঠিকানা</th><th class="p-2">মোবাইল</th><th class="p-2">অ্যাকশন</th></tr></thead><tbody>${flt.map(stuRow).join('')}</tbody></table>` : `<p class="text-xs text-red-600 py-2">কোনো শিক্ষার্থী পাওয়া যায়নি।</p>`;
  }

  function fillAttDepts() { document.getElementById('att-dept').innerHTML = st.departments.map(d => `<option value="${esc(d.name)}">${esc(d.name)}</option>`).join(''); fillAttClasses(); }
  function fillAttClasses() { const d = st.departments.find(x => x.name === val('att-dept')); document.getElementById('att-class').innerHTML = (d?.classes || []).map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('') || `<option value="">জামাত নেই</option>`; }
  function renderAttHistory() { document.getElementById('att-history-body').innerHTML = st.attendance.slice(0, 10).map(a => `<div class="p-2 bg-slate-50 rounded-lg border flex justify-between"><span><b>${esc(a.date)}</b> — ${esc(a.deptName)} (${esc(a.className)})</span><span>উপস্থিত: <b class="text-emerald-700">${fmt(a.presentCount)}</b> | অনুপস্থিত: <b class="text-red-600">${fmt(a.absentCount)}</b></span></div>`).join('') || `<p class="text-slate-400">রেকর্ড নেই</p>`; }

  Object.assign(window.app, {
    renderFilteredStudents, fillAttClasses,
    showDeptList: () => { ['stu-dept-view','stu-class-view','stu-list-view'].forEach((id,i) => document.getElementById(id).classList.toggle('hidden', i!==0)); },
    selectDept: id => { selDept = st.departments.find(d => d.id === id); if (!selDept) return; ['stu-dept-view','stu-class-view','stu-list-view'].forEach((x,i) => document.getElementById(x).classList.toggle('hidden', i!==1)); renderClassCards(); },
    backToClasses: () => { ['stu-dept-view','stu-class-view','stu-list-view'].forEach((x,i) => document.getElementById(x).classList.toggle('hidden', i!==1)); },
    selectClass: cls => { selClass = cls; ['stu-dept-view','stu-class-view','stu-list-view'].forEach((x,i) => document.getElementById(x).classList.toggle('hidden', i!==2)); document.getElementById('sel-class-title').innerText = `${selDept.name} ➔ ${cls}`; renderClassStudents(); },
    editStudent: id => {
      const s = st.students.find(x => x.id === id); if (!s) return;
      ['id','name','father','mother','dakhila','roll','phone'].forEach(k => document.getElementById('edit-stu-'+k).value = s[k] || '');
      document.getElementById('edit-stu-nid').value = s.nidOrBirth || ''; document.getElementById('edit-stu-dept').value = s.deptName || '';
      document.getElementById('edit-stu-class').value = s.className || ''; document.getElementById('edit-stu-po').value = s.postOffice || '';
      document.getElementById('edit-stu-vill').value = s.village || ''; document.getElementById('edit-stu-res').value = s.residenceType || 'আবাসিক';
      document.getElementById('edit-stu-type').value = s.studentType || 'নতুন ছাত্র';
      initGeoCascade('edit-stu-div', 'edit-stu-dist', 'edit-stu-thana');
      const dEl = document.getElementById('edit-stu-div'), diEl = document.getElementById('edit-stu-dist'), thEl = document.getElementById('edit-stu-thana');
      if (s.geoDiv) { dEl.value = s.geoDiv; dEl.onchange(); } if (s.geoDist) { diEl.value = s.geoDist; diEl.onchange(); } if (s.geoThana) thEl.value = s.geoThana;
      document.getElementById('student-edit-modal').classList.remove('hidden');
    },
    editByDakhila: dak => { const s = st.students.find(x => String(x.dakhila).trim() === String(dak).trim()); if (!s) toast('ছাত্র তালিকায় নেই!', true); else window.app.editStudent(s.id); },
    loadAttSheet: () => {
      const dt = val('att-date'), dept = val('att-dept'), cls = val('att-class'), area = document.getElementById('att-sheet-area');
      const list = st.students.filter(s => s.deptName === dept && s.className === cls);
      if (!list.length) { area.innerHTML = `<p class="text-xs text-red-600">এই জামাতে কোনো শিক্ষার্থী নেই।</p>`; return; }
      const ex = st.attendance.find(a => a.date === dt && a.deptName === dept && a.className === cls);
      area.innerHTML = `<div class="flex justify-between text-xs"><b>${esc(dept)} - ${esc(cls)} (${fmt(list.length)} জন)</b><button type="button" onclick="app.markAllPresent()" class="bg-blue-100 text-blue-800 px-3 py-1 rounded-lg font-bold">সবাই উপস্থিত</button></div><div class="space-y-1.5 text-xs">${list.map(s => { const c = ex?.records?.[s.id]?.status || 'উপস্থিত'; return `<div class="p-2.5 bg-slate-50 rounded-xl border flex flex-wrap justify-between gap-2"><span><b>${esc(s.name)}</b> (${esc(s.dakhila)}/${esc(s.roll)})</span><div class="flex gap-3 font-semibold"><label class="text-emerald-700"><input class="att-rad" type="radio" name="att-${s.id}" value="উপস্থিত" ${c==='উপস্থিত'?'checked':''} /> উপস্থিত</label><label class="text-red-600"><input class="att-rad" type="radio" name="att-${s.id}" value="অনুপস্থিত" ${c==='অনুপস্থিত'?'checked':''} /> অনুপস্থিত</label><label class="text-amber-600"><input class="att-rad" type="radio" name="att-${s.id}" value="ছুটি" ${c==='ছুটি'?'checked':''} /> ছুটি</label></div></div>`; }).join('')}</div><button onclick="app.saveAttendance()" class="bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-bold text-sm">হাজিরা সেভ করুন</button>`;
    },
    markAllPresent: () => document.querySelectorAll('input.att-rad[value="উপস্থিত"]').forEach(r => r.checked = true),
    saveAttendance: async () => {
      const dt = val('att-date'), dept = val('att-dept'), cls = val('att-class'), list = st.students.filter(s => s.deptName === dept && s.className === cls);
      const records = {}; let p = 0, a = 0, l = 0;
      list.forEach(s => { const status = document.querySelector(`input[name="att-${s.id}"]:checked`)?.value || 'উপস্থিত'; records[s.id] = { name: s.name, dakhila: s.dakhila, status }; if (status === 'উপস্থিত') p++; else if (status === 'অনুপস্থিত') a++; else l++; });
      await setDoc(doc(db, 'attendance', `${dt}__${dept}__${cls}`.replace(/[\/ ]+/g, '_')), { date: dt, deptName: dept, className: cls, records, presentCount: p, absentCount: a, leaveCount: l, takenBy: ctx.getEmail(), createdAt: Date.now() });
      toast(`হাজিরা সেভ হয়েছে! (উপস্থিত: ${p}, অনুপস্থিত: ${a})`); ctx.reloadAll();
    }
  });

  return { renderDeptCards, renderFilteredStudents, fillAttDepts, renderAttHistory };
                                                             }
