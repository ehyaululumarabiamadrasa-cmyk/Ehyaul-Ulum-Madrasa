import { db, esc, jsArg, fmt, today, toast, openPhotoCropper, openPhoneActions, askInput, safeMediaSrc } from "./fb.js";
import { initGeoCascade } from "./bd-geo.js";
import { doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { setupStuAttAndProm } from "./admin-stu-att.js";
import { setupStudentEdit } from "./admin-stu-edit.js";
import { setupStuStatus } from "./admin-stu-status.js";
import { showStudentPDF, showStudentListPrint, printStudentPDF } from "./student-pdf.js";

export function setupStudentAndAtt(st, ctx) {
  const stuNav = { selDept: null, selClass: '' };
  let stuPhoto = '';
  const isAct = s => !s.studentStatus || s.studentStatus === 'active';
  const sortStus = arr => [...arr].sort((a, b) => (Number(a.serialOrder) || 99999) - (Number(b.serialOrder) || 99999) || (a.createdAt || 0) - (b.createdAt || 0));

  initGeoCascade('stu-flt-div', 'stu-flt-dist', 'stu-flt-thana', 'সব');
  initGeoCascade('stu-div', 'stu-dist', 'stu-thana');
  document.getElementById('stu-adm-date').value = today();
  document.getElementById('stu-flt-div').addEventListener('change', renderFilteredStudents);
  document.getElementById('stu-flt-dist').addEventListener('change', renderFilteredStudents);
  document.getElementById('stu-photo').addEventListener('change', e => {
    if (e.target.files[0]) openPhotoCropper(e.target.files[0], url => { stuPhoto = url; const p = document.getElementById('stu-photo-prev'); p.src = url; p.classList.remove('hidden'); toast('ছবি ক্রপ হয়েছে!'); });
  });

  document.getElementById('add-dept-form').addEventListener('submit', async e => { e.preventDefault(); if (!ctx.isSuper()) return; await ctx.add('departments', { name: ctx.val('new-dept-name'), classes: [] }, e.target); });
  document.getElementById('add-class-form').addEventListener('submit', async e => {
    e.preventDefault(); if (!stuNav.selDept) return;
    await updateDoc(doc(db, 'departments', stuNav.selDept.id), { classes: [...new Set([...(stuNav.selDept.classes || []), ctx.val('new-class-name')])] });
    e.target.reset(); toast('জামাত যুক্ত হয়েছে!'); await ctx.loadAll();
    stuNav.selDept = st.departments.find(d => d.id === stuNav.selDept.id); renderClassCards();
  });

  document.getElementById('student-form').addEventListener('submit', async e => {
    e.preventDefault();
    const sType = document.querySelector('input[name="stu-type"]:checked')?.value || 'নতুন ছাত্র';
    const clsCnt = st.students.filter(s => isAct(s) && s.deptName === stuNav.selDept?.name && s.className === stuNav.selClass).length;
    await ctx.add('students', {
      name: ctx.val('stu-name'), father: ctx.val('stu-father'), mother: ctx.val('stu-mother'), dob: ctx.val('stu-dob'),
      dakhila: ctx.val('stu-dakhila'), roll: ctx.val('stu-roll'), serialOrder: Number(ctx.val('stu-serial') || (clsCnt + 1)),
      academicYear: ctx.val('stu-year') || '২০২৬-২৭', admissionDate: ctx.val('stu-adm-date') || today(),
      monthlyFee: ctx.val('stu-fee'), bloodGroup: ctx.val('stu-blood'), nidOrBirth: ctx.val('stu-nid'), phone: ctx.val('stu-phone'),
      residenceType: ctx.val('stu-res'), studentType: sType, studentStatus: 'active', gatePassTime: ctx.val('stu-gate-pass'),
      geoDiv: ctx.val('stu-div'), geoDist: ctx.val('stu-dist'), geoThana: ctx.val('stu-thana'), postOffice: ctx.val('stu-po'), village: ctx.val('stu-vill'),
      permAddr: `${ctx.val('stu-vill')}, ${ctx.val('stu-po')}, ${ctx.val('stu-thana')}, ${ctx.val('stu-dist')}`,
      presAddr: `${ctx.val('stu-vill')}, ${ctx.val('stu-thana')}, ${ctx.val('stu-dist')}`,
      deptName: stuNav.selDept?.name || '', className: stuNav.selClass, photo: stuPhoto
    }, e.target);
    stuPhoto = ''; document.getElementById('stu-photo-prev').classList.add('hidden');
    document.getElementById('stu-year').value = '২০২৬-২৭'; document.getElementById('stu-adm-date').value = today();
    initGeoCascade('stu-div', 'stu-dist', 'stu-thana');
  });

  function showDeptUI() { document.getElementById('stu-dept-view').classList.remove('hidden'); document.getElementById('stu-class-view').classList.add('hidden'); document.getElementById('stu-list-view').classList.add('hidden'); }
  function showClassListUI(id) { stuNav.selDept = st.departments.find(d => d.id === id); if (!stuNav.selDept) return; document.getElementById('stu-dept-view').classList.add('hidden'); document.getElementById('stu-class-view').classList.remove('hidden'); document.getElementById('stu-list-view').classList.add('hidden'); renderClassCards(); }
  function showClassStudentsUI(deptId, cls) { stuNav.selDept = st.departments.find(d => d.id === deptId); if (!stuNav.selDept) return; stuNav.selClass = cls; document.getElementById('stu-dept-view').classList.add('hidden'); document.getElementById('stu-class-view').classList.add('hidden'); document.getElementById('stu-list-view').classList.remove('hidden'); document.getElementById('sel-class-title').innerText = `${stuNav.selDept.name} ➔ ${cls}`; renderClassStudents(); }

  function renderDeptCards() {
    document.getElementById('dept-cards-grid').innerHTML = st.departments.filter(d => ctx.canAccessDept(d.name)).map(d => {
      const cnt = st.students.filter(s => isAct(s) && s.deptName === d.name && ctx.canAccessClass(d.name, s.className)).length;
      return `<div onclick="app.selectDept('${jsArg(d.id)}')" class="cursor-pointer p-4 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-2xl transition space-y-1">
        <div class="flex justify-between items-start gap-1"><h4 class="font-bold text-emerald-900">${esc(d.name)}</h4>${ctx.isSuper() ? `<div class="flex gap-1.5 text-xs"><button onclick="event.stopPropagation(); app.editDept('${jsArg(d.id)}')">✏️</button><button onclick="event.stopPropagation(); app.delItem('departments','${jsArg(d.id)}')" class="text-red-600">✕</button></div>` : ''}</div>
        <p class="text-xs text-slate-600">জামাত: ${(d.classes || []).filter(c => ctx.canAccessClass(d.name, c)).length} টি | ছাত্র: ${fmt(cnt)} জন</p>
      </div>`;
    }).join('') || `<p class="col-span-full text-sm text-slate-400">কোনো বিভাগ অনুমোদিত নয়</p>`;
  }

  function renderClassCards() {
    if (!stuNav.selDept) return;
    document.getElementById('sel-dept-title').innerText = stuNav.selDept.name;
    const classes = (stuNav.selDept.classes || []).filter(c => ctx.canAccessClass(stuNav.selDept.name, c));
    document.getElementById('class-cards-grid').innerHTML = classes.length ? classes.map((c, idx) => {
      const cnt = st.students.filter(s => isAct(s) && s.deptName === stuNav.selDept.name && s.className === c).length;
      return `<div draggable="true" ondragstart="app.dragCls(${idx})" ondragover="event.preventDefault()" ondrop="app.dropCls(${idx})" onclick="app.selectClass('${jsArg(c)}')" class="cursor-pointer p-3.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-2xl transition space-y-1.5">
        <div class="flex justify-between items-start gap-1"><h4 class="font-bold text-blue-900">${idx+1}. ${esc(c)}</h4>
        <div class="flex gap-1 text-xs"><button onclick="event.stopPropagation(); app.moveClass(${idx},-1)" class="bg-white px-1 rounded border">⬆️</button><button onclick="event.stopPropagation(); app.moveClass(${idx},1)" class="bg-white px-1 rounded border">⬇️</button><button onclick="event.stopPropagation(); app.editClass('${jsArg(c)}')">✏️</button><button onclick="event.stopPropagation(); app.delClass('${jsArg(c)}')" class="text-red-600">✕</button></div></div>
        <p class="text-xs text-slate-600">শিক্ষার্থী: ${fmt(cnt)} জন</p>
      </div>`;
    }).join('') : `<p class="col-span-full text-sm text-slate-500">কোনো জামাত নেই।</p>`;
  }

  function stuRowHTML(s, i) {
    const ph = safeMediaSrc(s.photo, 'image', '');
    return `<tr class="border-b hover:bg-slate-50">
      <td class="p-2.5 align-top"><div class="flex items-center gap-2 min-w-[145px]"><span class="text-[11px] font-bold bg-slate-100 px-1.5 py-0.5 rounded">#${fmt(i+1)}</span>${ph ? `<img src="${esc(ph)}" class="w-10 h-12 object-cover rounded border shrink-0" />` : ''}<div class="leading-snug">ফরম: <b>${esc(s.dakhila)}</b><br>রোল: ${esc(s.roll || 'নেই')}</div></div></td>
      <td class="p-2.5 align-top min-w-[150px] leading-snug"><b>${esc(s.name)}</b><br><span class="text-slate-600">পিতা: ${esc(s.father)}</span><br><span class="text-slate-500">জন্ম: ${esc(s.dob || '-')} ${s.bloodGroup ? `• <b class="text-red-700">${esc(s.bloodGroup)}</b>` : ''}</span></td>
      <td class="p-2.5 align-top min-w-[170px] leading-snug"><b>${esc(s.deptName || '')}</b> (${esc(s.className)})<br><span class="text-slate-600">${esc(s.village || '')}, ${esc(s.geoThana || '')}, ${esc(s.geoDist || '')}</span><br><span class="text-[11px] text-blue-700">বর্ষ: ${esc(s.academicYear || '২০২৬-২৭')}</span></td>
      <td class="p-2.5 align-top min-w-[125px] leading-snug"><button onclick="app.openPhoneActions('${jsArg(s.phone)}','${jsArg(s.name)}')" class="text-blue-700 font-bold underline">📞 ${esc(s.phone)}</button><br><b class="text-emerald-800">বেতন: ${esc(s.monthlyFee || '-')}</b></td>
      <td class="p-2.5 align-top text-center"><button onclick="app.openStuMenu('${jsArg(s.id)}')" class="w-9 h-9 rounded-xl bg-slate-100 hover:bg-emerald-100 text-slate-800 font-bold text-lg border border-slate-300 shadow-sm">⋮</button></td>
    </tr>`;
  }

  function renderClassStudents() {
    const list = sortStus(st.students.filter(s => isAct(s) && s.deptName === stuNav.selDept?.name && s.className === stuNav.selClass));
    document.getElementById('stu-list-body').innerHTML = list.length ? list.map((s, i) => stuRowHTML(s, i)).join('') : `<tr><td colspan="5" class="p-4 text-center text-slate-400">এই জামাতে কোনো শিক্ষার্থী নেই</td></tr>`;
  }

  function renderFilteredStudents() {
    const q = ctx.val('stu-search').toLowerCase(), yr = ctx.val('stu-flt-year'), d = ctx.val('stu-flt-div'), di = ctx.val('stu-flt-dist'), th = ctx.val('stu-flt-thana');
    const filtered = sortStus(st.students.filter(s => isAct(s) && ctx.canAccessClass(s.deptName, s.className) && (!q || String(s.name).toLowerCase().includes(q) || String(s.dakhila).includes(q)) && (!yr || String(s.academicYear || '').includes(yr) || (s.yearHistory || []).some(h => String(h.year || '').includes(yr))) && (!d || s.geoDiv === d) && (!di || s.geoDist === di) && (!th || s.geoThana === th)));
    document.getElementById('stu-filter-count').innerText = `পাওয়া গেছে: ${fmt(filtered.length)} জন`;
    const box = document.getElementById('stu-global-results');
    if (!q && !yr && !d && !di && !th) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    box.innerHTML = filtered.length ? `<table class="w-full min-w-[620px] text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2.5">ক্রম, ছবি ও ফরম</th><th class="p-2.5">নাম ও জন্ম</th><th class="p-2.5">ঠিকানা ও বর্ষ</th><th class="p-2.5">মোবাইল ও বেতন</th><th class="p-2.5 text-center">অ্যাকশন</th></tr></thead><tbody>${filtered.map((s, i) => stuRowHTML(s, i)).join('')}</tbody></table>` : `<p class="text-xs text-red-600 py-2">কোনো শিক্ষার্থী পাওয়া যায়নি।</p>`;
  }

  const attProm = setupStuAttAndProm(st, ctx, stuNav, renderClassCards);
  setupStudentEdit(st, ctx);
  const statusMod = setupStuStatus(st, ctx);
  const origSwitchMode = window.app.switchStuMode;

  Object.assign(window.app, {
    switchStuMode: m => {
      origSwitchMode(m); document.getElementById('stu-mode-menu')?.classList.add('hidden');
      const lbls = { active: '📚 অধ্যয়নরত শিক্ষার্থী', history: '📜 বিগত শিক্ষাবর্ষের তালিকা', farewell: '🎓 বিদায়ী ছাত্র', expelled: '🚫 কর্তনকৃত শিক্ষার্থী' };
      const lblEl = document.getElementById('stu-mode-cur-lbl'); if (lblEl) lblEl.innerText = lbls[m] || '';
    },
    resetStuFilter: () => { ['stu-search','stu-flt-year'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; }); initGeoCascade('stu-flt-div', 'stu-flt-dist', 'stu-flt-thana', 'সব'); renderFilteredStudents(); },
    printStudentsList: scope => {
      let list = sortStus(st.students.filter(s => isAct(s) && ctx.canAccessClass(s.deptName, s.className))), lbl = 'সকল অধ্যয়নরত শিক্ষার্থীর তালিকা';
      if (scope === 'dept' && stuNav.selDept) { list = list.filter(s => s.deptName === stuNav.selDept.name); lbl = `${stuNav.selDept.name} — সকল শিক্ষার্থীর তালিকা`; }
      if (scope === 'class' && stuNav.selDept) { list = list.filter(s => s.deptName === stuNav.selDept.name && s.className === stuNav.selClass); lbl = `${stuNav.selDept.name} (${stuNav.selClass}) — শিক্ষার্থীর তালিকা`; }
      showStudentListPrint(list, lbl);
    },
    renderFilteredStudents, openPhoneActions,
    openStuMenu: id => {
      const s = st.students.find(x => x.id === id); if (!s) return;
      const wrap = document.createElement('div');
      wrap.className = 'fixed inset-0 bg-black/60 z-[70] flex items-center justify-center p-4 no-print';
      wrap.innerHTML = `<div class="bg-white w-full max-w-xs rounded-2xl p-4 shadow-2xl space-y-1.5 text-xs font-bold">
        <div class="flex justify-between items-center border-b pb-2 mb-1"><div><p class="text-sm text-emerald-900">${esc(s.name)}</p><p class="text-[11px] font-normal text-slate-500">ফরম: ${esc(s.dakhila)} | ${esc(s.className || '')}</p></div><button id="sm-x" class="bg-slate-100 px-2.5 py-1 rounded-lg text-slate-600">✕</button></div>
        <button data-act="id" class="w-full text-left px-3 py-2 rounded-xl bg-amber-50 text-amber-900">🪪 স্টুডেন্ট ID কার্ড (সামনে ও পেছনে)</button>
        <button data-act="gp" class="w-full text-left px-3 py-2 rounded-xl bg-yellow-50 text-yellow-900">🚪 গেট পাশের সময় সেট</button>
        <button data-act="ser" class="w-full text-left px-3 py-2 rounded-xl bg-indigo-50 text-indigo-900">🔢 সিরিয়াল / অবস্থান পরিবর্তন</button>
        <button data-act="pdf" class="w-full text-left px-3 py-2 rounded-xl bg-emerald-50 text-emerald-900">📄 শিক্ষার্থীর তথ্য PDF</button>
        <button data-act="prom" class="w-full text-left px-3 py-2 rounded-xl bg-purple-50 text-purple-900">🎓 নতুন শ্রেণিতে প্রমোশন</button>
        <button data-act="edit" class="w-full text-left px-3 py-2 rounded-xl bg-blue-50 text-blue-900">✏️ তথ্য এডিট করুন</button>
        <button data-act="fw" class="w-full text-left px-3 py-2 rounded-xl bg-teal-50 text-teal-900">🎓 বিদায়ী ছাত্র হিসেবে যোগ</button>
        <button data-act="exp" class="w-full text-left px-3 py-2 rounded-xl bg-orange-50 text-orange-900">🚫 কর্তনকৃত তালিকায় দিন</button>
        <button data-act="del" class="w-full text-left px-3 py-2 rounded-xl bg-red-50 text-red-700">🗑️ শিক্ষার্থী মুছুন</button>
      </div>`;
      document.body.appendChild(wrap);
      const close = () => wrap.remove();
      wrap.querySelector('#sm-x').onclick = close; wrap.onclick = e => { if (e.target === wrap) close(); };
      wrap.querySelectorAll('button[data-act]').forEach(b => b.onclick = async () => {
        const a = b.dataset.act; close();
        if (a==='id') window.app.openIdCard(id);
        else if (a==='gp') { const gp = await askInput(`${s.name}-এর গেট পাশের সময় লিখুন:`, s.gatePassTime || ''); if (gp !== null) { await updateDoc(doc(db, 'students', id), { gatePassTime: gp }); toast('সেভ হয়েছে!'); ctx.loadAll(); } }
        else if (a==='ser') { const pos = await askInput(`${s.name}-কে এই জামাতে কত নম্বরে রাখবেন? (1, 2, 3...)`, String(s.serialOrder || '1')); if (pos !== null && pos !== '') { const n = Math.max(1, Number(pos) || 1); const arr = sortStus(st.students.filter(x => isAct(x) && x.deptName === s.deptName && x.className === s.className && x.id !== id)); arr.splice(n - 1, 0, s); await Promise.all(arr.map((x, idx) => updateDoc(doc(db, 'students', x.id), { serialOrder: idx + 1 }))); toast('সিরিয়াল পরিবর্তন হয়েছে!'); ctx.loadAll(); } }
        else if (a==='pdf') window.app.openStudentPDF(id); else if (a==='prom') window.app.openPromote(id);
        else if (a==='edit') window.app.editStudent(id); else if (a==='fw') window.app.openDepartStu(id,'farewell');
        else if (a==='exp') window.app.openDepartStu(id,'expelled'); else if (a==='del') window.app.delItem('students', id);
      });
    },
    openBulkIDCards: () => window.app.printClassIdCards(stuNav.selDept?.name || '', stuNav.selClass),
    openStudentPDF: id => showStudentPDF(st.students.find(x => x.id === id)),
    printStudentPDF,
    _showDeptUI: id => showClassListUI(id), _showClassUI: (deptId, cls) => showClassStudentsUI(deptId, cls),
    showDeptList: () => { window.app.pushNav({ kind: 'adminTab', tab: 'students' }); showDeptUI(); },
    selectDept: id => { window.app.pushNav({ kind: 'dept', id }); showClassListUI(id); },
    backToClasses: () => { if (stuNav.selDept) window.app.selectDept(stuNav.selDept.id); else window.app.showDeptList(); },
    selectClass: cls => { if (!stuNav.selDept) return; window.app.pushNav({ kind: 'class', deptId: stuNav.selDept.id, cls }); showClassStudentsUI(stuNav.selDept.id, cls); }
  });

  return {
    renderDeptCards, renderFilteredStudents, fillAttDepts: attProm.fillAttDepts, renderAttHistory: attProm.renderAttHistory,
    refreshClassIfOpen: () => { if (stuNav.selDept && stuNav.selClass) renderClassStudents(); if (stuNav.selDept) { stuNav.selDept = st.departments.find(d => d.id === stuNav.selDept.id); if (stuNav.selDept) renderClassCards(); } statusMod.refreshStatusViews(); }
  };
}
