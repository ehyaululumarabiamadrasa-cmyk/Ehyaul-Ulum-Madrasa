import { db, esc, jsArg, fmt, toast, openPhotoCropper, askInput, openPhoneActions, safeMediaSrc } from "./fb.js";
import { initGeoCascade } from "./bd-geo.js";
import { doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { setupResults } from "./admin-res.js";
import { setupTeacherIdCard } from "./teacher-id-card.js";
import { setupTchAttAndLeave } from "./admin-tch-att.js";

const normS = s => String(s ?? '').trim().toLowerCase();

export function setupTeacherAndResults(st, ctx) {
  let tchPhoto = '', editTchPhoto = '', activeTdId = '';
  const resMod = setupResults(st, ctx);
  const tchAttMod = setupTchAttAndLeave(st, ctx);
  setupTeacherIdCard(st);
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v ?? ''; };

  initGeoCascade('tch-div', 'tch-dist', 'tch-thana');
  initGeoCascade('edit-tch-div', 'edit-tch-dist', 'edit-tch-thana');
  document.getElementById('tch-photo').addEventListener('change', e => { if (e.target.files[0]) openPhotoCropper(e.target.files[0], url => { tchPhoto = url; const p = document.getElementById('tch-photo-prev'); if (p) { p.src = url; p.classList.remove('hidden'); } toast('ছবি ক্রপ হয়েছে!'); }); });
  document.getElementById('edit-tch-photo')?.addEventListener('change', e => { if (e.target.files[0]) openPhotoCropper(e.target.files[0], url => { editTchPhoto = url; const p = document.getElementById('edit-tch-photo-prev'); if (p) { p.src = url; p.classList.remove('hidden'); } toast('ছবি ক্রপ হয়েছে!'); }); });

  document.getElementById('teacher-form').addEventListener('submit', async e => {
    e.preventDefault();
    await ctx.add('teachers', {
      name: ctx.val('tch-name'), role: ctx.val('tch-role'), deptName: ctx.val('tch-dept'), teacherIdNo: ctx.val('tch-idno'),
      bloodGroup: ctx.val('tch-blood'), serialOrder: Number(ctx.val('tch-serial') || (st.teachers.length + 1)),
      father: ctx.val('tch-father'), mother: ctx.val('tch-mother'), phone: ctx.val('tch-phone'), nidOrBirth: ctx.val('tch-nid'),
      residenceType: ctx.val('tch-res'), salary: Number(ctx.val('tch-salary')),
      geoDiv: ctx.val('tch-div'), geoDist: ctx.val('tch-dist'), geoThana: ctx.val('tch-thana'), postOffice: ctx.val('tch-po'), village: ctx.val('tch-vill'),
      email: ctx.val('tch-email').toLowerCase(), photo: tchPhoto
    }, e.target);
    tchPhoto = ''; document.getElementById('tch-photo-prev')?.classList.add('hidden'); initGeoCascade('tch-div', 'tch-dist', 'tch-thana');
  });

  document.getElementById('teacher-edit-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const upd = {
      name: ctx.val('edit-tch-name'), role: ctx.val('edit-tch-role'), deptName: ctx.val('edit-tch-dept'), teacherIdNo: ctx.val('edit-tch-idno'),
      bloodGroup: ctx.val('edit-tch-blood'), serialOrder: Number(ctx.val('edit-tch-serial') || 999),
      father: ctx.val('edit-tch-father'), mother: ctx.val('edit-tch-mother'), phone: ctx.val('edit-tch-phone'), nidOrBirth: ctx.val('edit-tch-nid'),
      residenceType: ctx.val('edit-tch-res'), salary: Number(ctx.val('edit-tch-salary') || 0),
      geoDiv: ctx.val('edit-tch-div'), geoDist: ctx.val('edit-tch-dist'), geoThana: ctx.val('edit-tch-thana'),
      postOffice: ctx.val('edit-tch-po'), village: ctx.val('edit-tch-vill'), email: ctx.val('edit-tch-email').toLowerCase()
    };
    if (editTchPhoto) upd.photo = editTchPhoto;
    await updateDoc(doc(db, 'teachers', ctx.val('edit-tch-id')), upd);
    editTchPhoto = ''; document.getElementById('teacher-edit-modal').classList.add('hidden'); toast('সংশোধিত হয়েছে!'); ctx.loadAll();
  });

  document.getElementById('td-sched-form').addEventListener('submit', async e => {
    e.preventDefault(); if (!ctx.isSuper()) return;
    const t = st.teachers.find(x => x.id === ctx.val('td-sc-tid'));
    await ctx.add('teacher_schedules', { teacherId: ctx.val('td-sc-tid'), teacherEmail: ctx.val('td-sc-email'), teacherName: t?.name || '', period: ctx.val('td-sc-period'), time: ctx.val('td-sc-time'), className: ctx.val('td-sc-cls'), subject: ctx.val('td-sc-sub'), superNote: '' }, e.target);
  });

  document.getElementById('my-sched-form').addEventListener('submit', async e => {
    e.preventDefault(); const em = ctx.myEmail(), t = st.teachers.find(x => normS(x.email) === em);
    const adm = st.admins.find(x => normS(x.email) === em);
    await ctx.add('teacher_schedules', { teacherId: t?.id || '', teacherEmail: em, teacherName: t?.name || adm?.name || em, period: ctx.val('my-sc-period'), time: ctx.val('my-sc-time'), className: ctx.val('my-sc-cls'), subject: ctx.val('my-sc-sub'), superNote: '' }, e.target);
  });

  const sortedTeachers = () => [...st.teachers].sort((a, b) => (Number(a.serialOrder) || 99999) - (Number(b.serialOrder) || 99999) || (a.createdAt || 0) - (b.createdAt || 0));

  function renderTdSchedList() {
    const t = st.teachers.find(x => x.id === activeTdId); if (!t) return;
    const list = st.schedules.filter(s => (s.teacherId && s.teacherId === t.id) || (t.email && normS(s.teacherEmail) === normS(t.email)) || normS(s.teacherName) === normS(t.name));
    document.getElementById('td-sched-list').innerHTML = list.length ? list.map(s => `<div class="p-2.5 bg-slate-50 rounded-xl border flex flex-wrap justify-between items-center gap-2"><div><b>${esc(s.period)}</b> (${esc(s.time)}) — ${esc(s.className)} : <b class="text-emerald-800">${esc(s.subject)}</b>${s.superNote ? `<p class="text-[11px] text-amber-800 bg-amber-50 px-2 py-0.5 rounded mt-1 border border-amber-200">📝 নোট: ${esc(s.superNote)}</p>` : ''}</div><div class="flex gap-1.5">${ctx.isSuper() ? `<button onclick="app.editSchedNote('${jsArg(s.id)}')" class="bg-amber-100 text-amber-900 px-2 py-1 rounded">নোট</button>` : ''}<button onclick="app.delItem('teacher_schedules','${jsArg(s.id)}')" class="text-red-600">মুছুন</button></div></div>`).join('') : `<p class="text-slate-400">কোনো রুটিন যোগ করা হয়নি।</p>`;
  }

  function renderAllTchScheds() {
    const flt = ctx.val('tch-sch-flt');
    const names = [...new Set(st.schedules.map(s => s.teacherName || s.teacherEmail).filter(Boolean))];
    const sel = document.getElementById('tch-sch-flt');
    if (sel) { sel.innerHTML = `<option value="">সকল শিক্ষক দেখুন</option>` + names.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join(''); sel.value = flt; }
    const list = st.schedules.filter(s => !flt || (s.teacherName || s.teacherEmail) === flt);
    const box = document.getElementById('tch-all-sched-list');
    if (box) box.innerHTML = list.length ? list.map(s => `<div class="p-2.5 bg-slate-50 rounded-xl border flex flex-wrap justify-between items-center gap-2"><div><b class="text-blue-900">${esc(s.teacherName || s.teacherEmail)}</b> — <b>${esc(s.period)}</b> (${esc(s.time)}) | ${esc(s.className)} : <b class="text-emerald-800">${esc(s.subject)}</b>${s.superNote ? `<p class="text-[11px] text-amber-800 mt-0.5">📝 নোট: ${esc(s.superNote)}</p>` : ''}</div><div class="flex gap-1.5">${ctx.isSuper() ? `<button onclick="app.editSchedNote('${jsArg(s.id)}')" class="bg-amber-100 text-amber-900 px-2 py-1 rounded">নোট লিখুন</button>` : ''}<button onclick="app.delItem('teacher_schedules','${jsArg(s.id)}')" class="text-red-600">মুছুন</button></div></div>`).join('') : `<p class="text-slate-400">কোনো ক্লাস রুটিন এখনো যুক্ত করা হয়নি</p>`;
  }

  function renderTeachers() {
    const list = sortedTeachers();
    document.getElementById('tch-list-body').innerHTML = list.map((t, i) => {
      const lv = t.email ? st.leaves.find(l => l.email === t.email) : null;
      const ph = safeMediaSrc(t.photo, 'image', '');
      return `<tr class="border-b hover:bg-slate-50"><td class="p-2"><div class="flex items-center gap-2 min-w-[150px]"><span class="text-[11px] font-bold bg-slate-100 px-1.5 py-0.5 rounded">#${fmt(i+1)}</span>${ph ? `<img src="${esc(ph)}" class="w-10 h-11 object-cover rounded border shrink-0" />` : ''}<div><button onclick="app.openTeacherDetail('${jsArg(t.id)}')" class="text-left font-bold text-blue-800 hover:underline">${esc(t.name)}</button> ${lv && lv.active===false ? `<span class="text-[10px] bg-red-100 text-red-700 px-1.5 rounded">ছুটিতে</span>` : ''}<br><span class="text-slate-500">পিতা: ${esc(t.father || '-')}</span></div></div></td>
        <td class="p-2"><b>${esc(t.role)}</b><br><span class="text-emerald-800">${esc(t.deptName || '-')}</span> • ৳${fmt(t.salary)}</td>
        <td class="p-2">${esc(t.village || '')}, ${esc(t.geoThana || '')}, ${esc(t.geoDist || '')}</td>
        <td class="p-2"><button onclick="app.openPhoneActions('${jsArg(t.phone)}','${jsArg(t.name)}')" class="text-blue-700 font-bold underline">📞 ${esc(t.phone)}</button><br><span class="text-slate-500">ID: ${esc(t.teacherIdNo || '-')} ${t.bloodGroup ? `• <b class="text-red-700">${esc(t.bloodGroup)}</b>` : ''}</span></td>
        <td class="p-2 text-center align-top"><button onclick="app.openTchMenu('${jsArg(t.id)}')" class="w-9 h-9 rounded-xl bg-slate-100 hover:bg-emerald-100 text-slate-800 font-bold text-lg border border-slate-300 shadow-sm">⋮</button></td></tr>`;
    }).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">কোনো শিক্ষক নেই</td></tr>`;
    document.getElementById('tch-leaves-list').innerHTML = st.leaves.map(l => `<div class="p-2.5 rounded-xl border ${l.active===false?'bg-red-50 border-red-200':'bg-emerald-50 border-emerald-200'}"><b>${esc(l.name || l.email)}</b> — ${l.active===false ? `<span class="text-red-700 font-bold">🔴 ছুটিতে (${esc(l.leaveType)}: ${esc(l.note)})</span>` : `<span class="text-emerald-700 font-bold">🟢 সক্রিয়</span>`}</div>`).join('') || `<p class="text-slate-400">কোনো ছুটির তথ্য নেই</p>`;
    renderAllTchScheds();
    if (activeTdId && !document.getElementById('teacher-detail-modal').classList.contains('hidden')) renderTdSchedList();
  }

  function renderMySched() { const em = ctx.myEmail(), list = st.schedules.filter(s => normS(s.teacherEmail) === em); document.getElementById('my-sched-list').innerHTML = list.map(s => `<div class="p-2.5 bg-slate-50 rounded-xl border flex justify-between items-center gap-2"><div><b>${esc(s.period)}</b> (${esc(s.time)}) — ${esc(s.className)} : <b>${esc(s.subject)}</b>${s.superNote ? `<p class="text-[11px] text-amber-800 mt-0.5">📝 নোট: ${esc(s.superNote)}</p>` : ''}</div><button onclick="app.delItem('teacher_schedules','${jsArg(s.id)}')" class="text-red-600">মুছুন</button></div>`).join('') || `<p class="text-slate-400">কোনো রুটিন যুক্ত করা হয়নি।</p>`; }

  Object.assign(window.app, {
    openPhoneActions, renderAllTchScheds,
    openTchMenu: id => {
      const t = st.teachers.find(x => x.id === id); if (!t) return;
      const wrap = document.createElement('div');
      wrap.className = 'fixed inset-0 bg-black/60 z-[70] flex items-center justify-center p-4 no-print';
      wrap.innerHTML = `<div class="bg-white w-full max-w-xs rounded-2xl p-4 shadow-2xl space-y-2 text-xs font-bold">
        <div class="flex justify-between items-center border-b pb-2 mb-1"><div><p class="text-sm text-emerald-900">${esc(t.name)}</p><p class="text-[11px] font-normal text-slate-500">${esc(t.role || '')} | ${esc(t.phone || '')}</p></div><button id="tm-x" class="bg-slate-100 px-2.5 py-1 rounded-lg text-slate-600">✕</button></div>
        <button data-act="id" class="w-full text-left px-3.5 py-2.5 rounded-xl bg-blue-50 text-blue-900">🪪 শিক্ষক ID কার্ড</button>
        <button data-act="det" class="w-full text-left px-3.5 py-2.5 rounded-xl bg-emerald-50 text-emerald-900">📋 বিস্তারিত ও পাঠদান রুটিন</button>
        <button data-act="ser" class="w-full text-left px-3.5 py-2.5 rounded-xl bg-purple-50 text-purple-900">🔢 সিরিয়াল / অবস্থান পরিবর্তন</button>
        <button data-act="edit" class="w-full text-left px-3.5 py-2.5 rounded-xl bg-amber-50 text-amber-900">✏️ শিক্ষকের তথ্য এডিট</button>
        <button data-act="call" class="w-full text-left px-3.5 py-2.5 rounded-xl bg-slate-100 text-slate-800">📞 কল / কপি / শেয়ার</button>
        ${ctx.isSuper() ? `<button data-act="adm" class="w-full text-left px-3.5 py-2.5 rounded-xl bg-indigo-50 text-indigo-900">🔑 সহকারী এডমিন বানান</button>` : ''}
        <button data-act="del" class="w-full text-left px-3.5 py-2.5 rounded-xl bg-red-50 text-red-700">🗑️ শিক্ষক মুছুন</button>
      </div>`;
      document.body.appendChild(wrap);
      const close = () => wrap.remove();
      wrap.querySelector('#tm-x').onclick = close; wrap.onclick = e => { if (e.target === wrap) close(); };
      wrap.querySelectorAll('button[data-act]').forEach(b => b.onclick = async () => {
        const a = b.dataset.act; close();
        if (a==='id') window.app.openTchIdCard(id); else if (a==='det') window.app.openTeacherDetail(id);
        else if (a==='ser') { const pos = await askInput(`${t.name}-কে কত নম্বরে রাখতে চান? (যেমন: 1, 2, 3...)`, String(t.serialOrder || '1')); if (pos !== null && pos !== '') { const n = Math.max(1, Number(pos) || 1); const arr = sortedTeachers().filter(x => x.id !== id); arr.splice(n - 1, 0, t); await Promise.all(arr.map((x, idx) => updateDoc(doc(db, 'teachers', x.id), { serialOrder: idx + 1 }))); toast('সিরিয়াল পরিবর্তন হয়েছে!'); ctx.loadAll(); } }
        else if (a==='edit') window.app.editTeacher(id); else if (a==='call') openPhoneActions(t.phone, t.name);
        else if (a==='adm') window.app.makeTeacherAdmin(id); else if (a==='del') window.app.delItem('teachers', id);
      });
    },
    editTeacher: id => {
      const t = st.teachers.find(x => x.id === id); if (!t) return; editTchPhoto = '';
      ['id','name','role','father','mother','phone','salary','email'].forEach(k => setVal('edit-tch-'+k, t[k] || ''));
      setVal('edit-tch-dept', t.deptName || ''); setVal('edit-tch-idno', t.teacherIdNo || ''); setVal('edit-tch-blood', t.bloodGroup || ''); setVal('edit-tch-serial', t.serialOrder || '');
      setVal('edit-tch-nid', t.nidOrBirth || ''); setVal('edit-tch-res', t.residenceType || 'আবাসিক'); setVal('edit-tch-po', t.postOffice || ''); setVal('edit-tch-vill', t.village || '');
      const p = document.getElementById('edit-tch-photo-prev');
      const safePh = safeMediaSrc(t.photo, 'image', '');
      if (p) { if (safePh) { p.src = safePh; p.classList.remove('hidden'); } else p.classList.add('hidden'); }
      initGeoCascade('edit-tch-div', 'edit-tch-dist', 'edit-tch-thana');
      const dE = document.getElementById('edit-tch-div'), diE = document.getElementById('edit-tch-dist'), thE = document.getElementById('edit-tch-thana');
      if (dE && t.geoDiv) { dE.value = t.geoDiv; dE.onchange(); } if (diE && t.geoDist) { diE.value = t.geoDist; diE.onchange(); } if (thE && t.geoThana) thE.value = t.geoThana;
      document.getElementById('teacher-edit-modal').classList.remove('hidden');
    },
    openTeacherDetail: id => {
      const t = st.teachers.find(x => x.id === id); if (!t) return; activeTdId = id;
      document.getElementById('td-photo').src = safeMediaSrc(t.photo, 'image', 'logo.jpg'); document.getElementById('td-name').innerText = t.name; document.getElementById('td-role').innerText = `${t.role} • ${t.deptName || ''} • ${t.residenceType || ''}`;
      document.getElementById('td-info').innerHTML = `<p><b>পিতা:</b> ${esc(t.father)}</p><p><b>মাতা:</b> ${esc(t.mother)}</p><p><b>আইডি:</b> ${esc(t.teacherIdNo||'-')} | <b>রক্ত:</b> ${esc(t.bloodGroup||'-')}</p><p><b>মোবাইল:</b> ${esc(t.phone)}</p><p><b>NID:</b> ${esc(t.nidOrBirth)}</p><p><b>বেতন:</b> ৳${fmt(t.salary)}</p><p class="sm:col-span-2"><b>ঠিকানা:</b> ${esc(t.village)}, ${esc(t.postOffice)}, ${esc(t.geoThana)}, ${esc(t.geoDist)}, ${esc(t.geoDiv)}</p>`;
      document.getElementById('td-sc-tid').value = t.id; document.getElementById('td-sc-email').value = t.email || '';
      document.getElementById('td-sched-form').classList.toggle('hidden', !ctx.isSuper());
      renderTdSchedList(); window.app.switchTdTab('info'); document.getElementById('teacher-detail-modal').classList.remove('hidden');
    },
    switchTdTab: tab => { document.getElementById('td-sec-info').classList.toggle('hidden', tab !== 'info'); document.getElementById('td-sec-sched').classList.toggle('hidden', tab !== 'sched'); document.getElementById('td-btn-info').className = `px-3 py-1.5 rounded-lg font-bold ${tab==='info'?'bg-emerald-700 text-white':'bg-slate-100 text-slate-700'}`; document.getElementById('td-btn-sched').className = `px-3 py-1.5 rounded-lg font-bold ${tab==='sched'?'bg-blue-700 text-white':'bg-blue-50 text-blue-900'}`; },
    editSchedNote: async id => { const s = st.schedules.find(x => x.id === id); const note = await askInput('সুপার এডমিন নোট লিখুন:', s?.superNote || ''); if (note === null) return; await updateDoc(doc(db, 'teacher_schedules', id), { superNote: note }); toast('নোট সেভ হয়েছে!'); ctx.loadAll(); },
    makeTeacherAdmin: id => { const t = st.teachers.find(x => x.id === id); if (!t) return; window.app.openAdminTab('admins'); document.getElementById('ast-name').value = t.name || ''; document.getElementById('ast-email').value = t.email || ''; toast('নাম ও ইমেইল বসানো হয়েছে!'); }
  });

  return { renderTeachers, renderMySched, ...tchAttMod, ...resMod };
}
