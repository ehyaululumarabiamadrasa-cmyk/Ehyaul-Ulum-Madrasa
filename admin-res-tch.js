import { db, esc, fmt, today, toast, compressPhoto, openPhotoCropper, askInput, openPhoneActions } from "./fb.js";
import { initGeoCascade } from "./bd-geo.js";
import { doc, setDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { setupResults } from "./admin-res.js";

export function setupTeacherAndResults(st, ctx) {
  let tchPhoto = '', editTchPhoto = '', activeTdId = '';
  const resMod = setupResults(st, ctx);
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v ?? ''; };

  initGeoCascade('tch-div', 'tch-dist', 'tch-thana');
  initGeoCascade('edit-tch-div', 'edit-tch-dist', 'edit-tch-thana');
  document.getElementById('tch-photo').addEventListener('change', async e => { if(e.target.files[0]) tchPhoto = await compressPhoto(e.target.files[0], 240); });
  document.getElementById('edit-tch-photo')?.addEventListener('change', e => {
    if (e.target.files[0]) openPhotoCropper(e.target.files[0], url => { editTchPhoto = url; const p = document.getElementById('edit-tch-photo-prev'); if (p) { p.src = url; p.classList.remove('hidden'); } toast('ছবি ক্রপ হয়েছে!'); });
  });

  document.getElementById('teacher-form').addEventListener('submit', async e => {
    e.preventDefault();
    await ctx.add('teachers', {
      name: ctx.val('tch-name'), role: ctx.val('tch-role'), father: ctx.val('tch-father'), mother: ctx.val('tch-mother'),
      phone: ctx.val('tch-phone'), nidOrBirth: ctx.val('tch-nid'), residenceType: ctx.val('tch-res'), salary: Number(ctx.val('tch-salary')),
      geoDiv: ctx.val('tch-div'), geoDist: ctx.val('tch-dist'), geoThana: ctx.val('tch-thana'), postOffice: ctx.val('tch-po'), village: ctx.val('tch-vill'),
      email: ctx.val('tch-email').toLowerCase(), photo: tchPhoto
    }, e.target);
    tchPhoto = ''; initGeoCascade('tch-div', 'tch-dist', 'tch-thana');
  });

  document.getElementById('teacher-edit-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const upd = {
      name: ctx.val('edit-tch-name'), role: ctx.val('edit-tch-role'), father: ctx.val('edit-tch-father'), mother: ctx.val('edit-tch-mother'),
      phone: ctx.val('edit-tch-phone'), nidOrBirth: ctx.val('edit-tch-nid'), residenceType: ctx.val('edit-tch-res'), salary: Number(ctx.val('edit-tch-salary') || 0),
      geoDiv: ctx.val('edit-tch-div'), geoDist: ctx.val('edit-tch-dist'), geoThana: ctx.val('edit-tch-thana'),
      postOffice: ctx.val('edit-tch-po'), village: ctx.val('edit-tch-vill'), email: ctx.val('edit-tch-email').toLowerCase()
    };
    if (editTchPhoto) upd.photo = editTchPhoto;
    await updateDoc(doc(db, 'teachers', ctx.val('edit-tch-id')), upd);
    editTchPhoto = ''; document.getElementById('teacher-edit-modal').classList.add('hidden');
    toast('শিক্ষকের তথ্য সংশোধিত হয়েছে!'); ctx.loadAll();
  });

  document.getElementById('td-sched-form').addEventListener('submit', async e => {
    e.preventDefault(); if (!ctx.isSuper()) return;
    const t = st.teachers.find(x => x.id === ctx.val('td-sc-tid'));
    await ctx.add('teacher_schedules', { teacherId: ctx.val('td-sc-tid'), teacherEmail: ctx.val('td-sc-email'), teacherName: t?.name || '', period: ctx.val('td-sc-period'), time: ctx.val('td-sc-time'), className: ctx.val('td-sc-cls'), subject: ctx.val('td-sc-sub'), superNote: '' }, e.target);
  });

  document.getElementById('my-sched-form').addEventListener('submit', async e => {
    e.preventDefault(); const em = ctx.myEmail(), t = st.teachers.find(x => x.email === em);
    await ctx.add('teacher_schedules', { teacherId: t?.id || '', teacherEmail: em, teacherName: t?.name || em, period: ctx.val('my-sc-period'), time: ctx.val('my-sc-time'), className: ctx.val('my-sc-cls'), subject: ctx.val('my-sc-sub'), superNote: '' }, e.target);
  });

  document.getElementById('my-leave-form').addEventListener('submit', async e => {
    e.preventDefault(); const em = ctx.myEmail();
    await setDoc(doc(db, 'teacher_leaves', em), { email: em, name: st.teachers.find(t => t.email === em)?.name || em, active: false, leaveType: ctx.val('lv-type'), note: ctx.val('lv-note'), from: ctx.val('lv-from'), to: ctx.val('lv-to'), updatedAt: Date.now() });
    toast('আপনার অ্যাক্টিভিটি বন্ধ করা হয়েছে!'); ctx.loadAll();
  });

  function renderTdSchedList() {
    const t = st.teachers.find(x => x.id === activeTdId); if (!t) return;
    const list = st.schedules.filter(s => (s.teacherId && s.teacherId === t.id) || (t.email && s.teacherEmail === t.email.toLowerCase()));
    document.getElementById('td-sched-list').innerHTML = list.length ? list.map(s => `<div class="p-2.5 bg-slate-50 rounded-xl border flex flex-wrap justify-between items-center gap-2"><div><b>${esc(s.period)}</b> (${esc(s.time)}) — ${esc(s.className)} : <b class="text-emerald-800">${esc(s.subject)}</b>${s.superNote ? `<p class="text-[11px] text-amber-800 bg-amber-50 px-2 py-0.5 rounded mt-1 border border-amber-200">📝 নোট: ${esc(s.superNote)}</p>` : ''}</div><div class="flex gap-1.5">${ctx.isSuper() ? `<button onclick="app.editSchedNote('${s.id}')" class="bg-amber-100 text-amber-900 px-2 py-1 rounded">নোট</button>` : ''}<button onclick="app.delItem('teacher_schedules','${s.id}')" class="text-red-600">মুছুন</button></div></div>`).join('') : `<p class="text-slate-400">কোনো রুটিন যোগ করা হয়নি।</p>`;
  }

  function renderTeachers() {
    document.getElementById('tch-list-body').innerHTML = st.teachers.map(t => {
      const lv = t.email ? st.leaves.find(l => l.email === t.email) : null;
      return `<tr class="border-b hover:bg-slate-50"><td class="p-2"><div class="flex items-center gap-2 min-w-[140px]">${t.photo ? `<img src="${t.photo}" class="w-10 h-11 object-cover rounded border shrink-0" />` : ''}<div><button onclick="app.openTeacherDetail('${t.id}')" class="text-left font-bold text-blue-800 hover:underline">${esc(t.name)}</button> ${lv && lv.active===false ? `<span class="text-[10px] bg-red-100 text-red-700 px-1.5 rounded">ছুটিতে</span>` : ''}<br><span class="text-slate-500">পিতা: ${esc(t.father || '-')}</span></div></div></td>
        <td class="p-2"><b>${esc(t.role)}</b><br>${esc(t.residenceType || '')} • ৳${fmt(t.salary)}</td>
        <td class="p-2">${esc(t.village || '')}, ${esc(t.geoThana || '')}, ${esc(t.geoDist || '')}</td>
        <td class="p-2">${esc(t.phone)}<br><span class="text-slate-500">NID: ${esc(t.nidOrBirth || '-')}</span></td>
        <td class="p-2 text-center align-top"><button onclick="app.openTchMenu('${t.id}')" class="w-9 h-9 rounded-xl bg-slate-100 hover:bg-emerald-100 text-slate-800 font-bold text-lg border border-slate-300 shadow-sm">⋮</button></td></tr>`;
    }).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">কোনো শিক্ষক নেই</td></tr>`;
    document.getElementById('tch-leaves-list').innerHTML = st.leaves.map(l => `<div class="p-2.5 rounded-xl border ${l.active===false?'bg-red-50 border-red-200':'bg-emerald-50 border-emerald-200'}"><b>${esc(l.name || l.email)}</b> — ${l.active===false ? `<span class="text-red-700 font-bold">🔴 ছুটিতে (${esc(l.leaveType)}: ${esc(l.note)}, ${esc(l.from)} হতে ${esc(l.to)})</span>` : `<span class="text-emerald-700 font-bold">🟢 সক্রিয়</span>`}</div>`).join('') || `<p class="text-slate-400">কোনো ছুটির তথ্য নেই</p>`;
    if (activeTdId && !document.getElementById('teacher-detail-modal').classList.contains('hidden')) renderTdSchedList();
  }

  function renderMySched() { const em = ctx.myEmail(), list = st.schedules.filter(s => s.teacherEmail === em); document.getElementById('my-sched-list').innerHTML = list.map(s => `<div class="p-2.5 bg-slate-50 rounded-xl border flex justify-between items-center gap-2"><div><b>${esc(s.period)}</b> (${esc(s.time)}) — ${esc(s.className)} : <b>${esc(s.subject)}</b>${s.superNote ? `<p class="text-[11px] text-amber-800 mt-0.5">📝 নোট: ${esc(s.superNote)}</p>` : ''}</div><button onclick="app.delItem('teacher_schedules','${s.id}')" class="text-red-600">মুছুন</button></div>`).join('') || `<p class="text-slate-400">কোনো রুটিন যুক্ত করা হয়নি।</p>`; }
  function renderMyAttStatus() { const dt = today(), em = ctx.myEmail(), rec = st.tchAtt.find(a => a.date === dt && a.teacherEmail === em); document.getElementById('my-att-status').innerText = rec ? `আজকের (${dt}) হাজিরা: ${rec.status} (${rec.time || '-'})` : `আজ (${dt}) এখনো হাজিরা দেওয়া হয়নি।`; }
  function renderTchAttBoard() {
    const dt = ctx.val('tch-att-date') || today();
    document.getElementById('tch-att-board').innerHTML = st.teachers.map(t => {
      const rec = st.tchAtt.find(a => a.date === dt && ((a.teacherId && a.teacherId === t.id) || (t.email && a.teacherEmail === t.email.toLowerCase())));
      return `<div class="p-2.5 bg-slate-50 rounded-xl border flex flex-wrap justify-between items-center gap-2"><div><b>${esc(t.name)}</b> (${esc(t.role)}) — ${rec ? `<b class="${rec.status==='উপস্থিত'?'text-emerald-700':'text-red-600'}">${esc(rec.status)}</b> (${esc(rec.time||'')})` : `<span class="text-slate-400">হাজিরা নেই</span>`}</div><div class="flex gap-1"><button onclick="app.markTchAttAdmin('${t.id}','${esc(t.email||'')}','${esc(t.name)}','উপস্থিত')" class="bg-emerald-600 text-white px-2 py-1 rounded">উপস্থিত</button><button onclick="app.markTchAttAdmin('${t.id}','${esc(t.email||'')}','${esc(t.name)}','অনুপস্থিত')" class="bg-red-600 text-white px-2 py-1 rounded">অনুপস্থিত</button><button onclick="app.markTchAttAdmin('${t.id}','${esc(t.email||'')}','${esc(t.name)}','ছুটি')" class="bg-amber-400 px-2 py-1 rounded">ছুটি</button></div></div>`;
    }).join('') || `<p class="text-slate-400">কোনো শিক্ষক নেই</p>`;
  }
  function fillTchIndDropdown() { document.getElementById('tch-ind-sel').innerHTML = `<option value="">একজন শিক্ষকের হিসাব...</option>` + st.teachers.map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join(''); }
  function renderTchIndAtt() {
    const tid = ctx.val('tch-ind-sel'), out = document.getElementById('tch-ind-out'); if (!tid) { out.classList.add('hidden'); return; }
    const t = st.teachers.find(x => x.id === tid), list = st.tchAtt.filter(a => a.teacherId === tid || (t?.email && a.teacherEmail === t.email.toLowerCase()));
    out.classList.remove('hidden');
    out.innerHTML = `<p class="font-bold text-blue-900">${esc(t?.name)}: উপস্থিত ${fmt(list.filter(x=>x.status==='উপস্থিত').length)} দিন | অনুপস্থিত ${fmt(list.filter(x=>x.status==='অনুপস্থিত').length)} দিন</p>` + (list.map(x => `<div class="flex justify-between p-1.5 bg-slate-50 border rounded"><span>${esc(x.date)}</span><span><b>${esc(x.status)}</b> (${esc(x.time||'-')})</span></div>`).join('') || `<p class="text-slate-400">রেকর্ড নেই</p>`);
  }
  function renderMyLeaveStatus() { const lv = st.leaves.find(l => l.email === ctx.myEmail()), isOff = lv && lv.active === false; document.getElementById('admin-my-status').innerText = isOff ? '🔴 ছুটিতে' : '🟢 সক্রিয়'; document.getElementById('admin-my-status').className = `ml-1 text-xs px-2 py-0.5 rounded-full ${isOff ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'}`; document.getElementById('my-leave-status-box').innerText = isOff ? `ছুটিতে আছেন (${lv.leaveType}: ${lv.note})` : 'আপনার অ্যাক্টিভিটি সক্রিয় রয়েছে।'; }

  Object.assign(window.app, {
    openTchMenu: id => {
      const t = st.teachers.find(x => x.id === id); if (!t) return;
      const wrap = document.createElement('div');
      wrap.className = 'fixed inset-0 bg-black/60 z-[70] flex items-center justify-center p-4 no-print';
      wrap.innerHTML = `<div class="bg-white w-full max-w-xs rounded-2xl p-4 shadow-2xl space-y-2 text-xs font-bold">
        <div class="flex justify-between items-center border-b pb-2 mb-1"><div><p class="text-sm text-emerald-900">${esc(t.name)}</p><p class="text-[11px] font-normal text-slate-500">${esc(t.role || '')} | ${esc(t.phone || '')}</p></div><button id="tm-x" class="bg-slate-100 px-2.5 py-1 rounded-lg text-slate-600">✕</button></div>
        <button data-act="det" class="w-full text-left px-3.5 py-2.5 rounded-xl bg-emerald-50 text-emerald-900">📋 বিস্তারিত ও পাঠদান রুটিন</button>
        <button data-act="edit" class="w-full text-left px-3.5 py-2.5 rounded-xl bg-amber-50 text-amber-900">✏️ শিক্ষকের তথ্য এডিট</button>
        <button data-act="call" class="w-full text-left px-3.5 py-2.5 rounded-xl bg-slate-100 text-slate-800">📞 কল / কপি / শেয়ার</button>
        ${ctx.isSuper() ? `<button data-act="adm" class="w-full text-left px-3.5 py-2.5 rounded-xl bg-blue-50 text-blue-900">🔑 সহকারী এডমিন বানান</button>` : ''}
        <button data-act="del" class="w-full text-left px-3.5 py-2.5 rounded-xl bg-red-50 text-red-700">🗑️ শিক্ষক মুছুন</button>
      </div>`;
      document.body.appendChild(wrap);
      const close = () => wrap.remove();
      wrap.querySelector('#tm-x').onclick = close; wrap.onclick = e => { if (e.target === wrap) close(); };
      wrap.querySelectorAll('button[data-act]').forEach(b => b.onclick = () => {
        const a = b.dataset.act; close();
        if (a==='det') window.app.openTeacherDetail(id); else if (a==='edit') window.app.editTeacher(id);
        else if (a==='call') openPhoneActions(t.phone, t.name); else if (a==='adm') window.app.makeTeacherAdmin(id);
        else if (a==='del') window.app.delItem('teachers', id);
      });
    },
    editTeacher: id => {
      const t = st.teachers.find(x => x.id === id); if (!t) return; editTchPhoto = '';
      ['id','name','role','father','mother','phone','salary','email'].forEach(k => setVal('edit-tch-'+k, t[k] || ''));
      setVal('edit-tch-nid', t.nidOrBirth || ''); setVal('edit-tch-res', t.residenceType || 'আবাসিক');
      setVal('edit-tch-po', t.postOffice || ''); setVal('edit-tch-vill', t.village || '');
      const p = document.getElementById('edit-tch-photo-prev'); if (p) { if (t.photo) { p.src = t.photo; p.classList.remove('hidden'); } else p.classList.add('hidden'); }
      initGeoCascade('edit-tch-div', 'edit-tch-dist', 'edit-tch-thana');
      const dE = document.getElementById('edit-tch-div'), diE = document.getElementById('edit-tch-dist'), thE = document.getElementById('edit-tch-thana');
      if (dE && t.geoDiv) { dE.value = t.geoDiv; dE.onchange(); } if (diE && t.geoDist) { diE.value = t.geoDist; diE.onchange(); } if (thE && t.geoThana) thE.value = t.geoThana;
      document.getElementById('teacher-edit-modal').classList.remove('hidden');
    },
    openTeacherDetail: id => {
      const t = st.teachers.find(x => x.id === id); if (!t) return; activeTdId = id;
      document.getElementById('td-photo').src = t.photo || 'logo.jpg'; document.getElementById('td-name').innerText = t.name; document.getElementById('td-role').innerText = `${t.role} • ${t.residenceType || ''}`;
      document.getElementById('td-info').innerHTML = `<p><b>পিতা:</b> ${esc(t.father)}</p><p><b>মাতা:</b> ${esc(t.mother)}</p><p><b>মোবাইল:</b> ${esc(t.phone)}</p><p><b>NID:</b> ${esc(t.nidOrBirth)}</p><p><b>বেতন:</b> ৳${fmt(t.salary)}</p><p><b>ইমেইল:</b> ${esc(t.email || '-')}</p><p class="sm:col-span-2"><b>ঠিকানা:</b> ${esc(t.village)}, ${esc(t.postOffice)}, ${esc(t.geoThana)}, ${esc(t.geoDist)}, ${esc(t.geoDiv)}</p>`;
      document.getElementById('td-sc-tid').value = t.id; document.getElementById('td-sc-email').value = t.email || '';
      document.getElementById('td-sched-form').classList.toggle('hidden', !ctx.isSuper());
      renderTdSchedList(); window.app.switchTdTab('info'); document.getElementById('teacher-detail-modal').classList.remove('hidden');
    },
    switchTdTab: tab => { document.getElementById('td-sec-info').classList.toggle('hidden', tab !== 'info'); document.getElementById('td-sec-sched').classList.toggle('hidden', tab !== 'sched'); document.getElementById('td-btn-info').className = `px-3 py-1.5 rounded-lg font-bold ${tab==='info'?'bg-emerald-700 text-white':'bg-slate-100 text-slate-700'}`; document.getElementById('td-btn-sched').className = `px-3 py-1.5 rounded-lg font-bold ${tab==='sched'?'bg-blue-700 text-white':'bg-blue-50 text-blue-900'}`; },
    editSchedNote: async id => { const s = st.schedules.find(x => x.id === id); const note = await askInput('সুপার এডমিন নোট লিখুন:', s?.superNote || ''); if (note === null) return; await updateDoc(doc(db, 'teacher_schedules', id), { superNote: note }); toast('নোট সেভ হয়েছে!'); ctx.loadAll(); },
    markMyTchAtt: async status => { const dt = today(), em = ctx.myEmail(), t = st.teachers.find(x => x.email === em); await setDoc(doc(db, 'teacher_attendance', `${dt}__${em.replace(/[^a-z0-9]/g,'_')}`), { date: dt, teacherId: t?.id || '', teacherEmail: em, teacherName: t?.name || em, status, time: new Date().toLocaleTimeString('bn-BD'), markedBy: em, createdAt: Date.now() }); toast(`হাজিরা (${status}) সেভ হয়েছে!`); ctx.loadAll(); },
    markTchAttAdmin: async (tid, email, name, status) => { const dt = ctx.val('tch-att-date') || today(), key = (email || tid).toLowerCase().replace(/[^a-z0-9]/g,'_'); await setDoc(doc(db, 'teacher_attendance', `${dt}__${key}`), { date: dt, teacherId: tid, teacherEmail: email.toLowerCase(), teacherName: name, status, time: new Date().toLocaleTimeString('bn-BD'), markedBy: ctx.myEmail(), createdAt: Date.now() }); toast(`${name}: ${status}`); ctx.loadAll(); },
    renderTchAttBoard, renderTchIndAtt,
    makeTeacherAdmin: id => { const t = st.teachers.find(x => x.id === id); if (!t) return; window.app.openAdminTab('admins'); document.getElementById('ast-name').value = t.name || ''; document.getElementById('ast-email').value = t.email || ''; toast('নাম ও ইমেইল বসানো হয়েছে!'); },
    returnFromLeave: async () => { await setDoc(doc(db, 'teacher_leaves', ctx.myEmail()), { email: ctx.myEmail(), active: true, updatedAt: Date.now() }); toast('পুনরায় সক্রিয় হয়েছেন!'); ctx.loadAll(); }
  });

  return { renderTeachers, renderMyLeaveStatus, ...resMod, renderTchAttBoard, fillTchIndDropdown, renderMySched, renderMyAttStatus };
}
