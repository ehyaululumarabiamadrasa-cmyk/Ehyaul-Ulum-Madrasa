import { db, esc, fmt, today, toast, openPhotoCropper, openPhoneActions } from "./fb.js";
import { initGeoCascade } from "./bd-geo.js";
import { doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { setupStuAttAndProm } from "./admin-stu-att.js";
import { setupStudentEdit } from "./admin-stu-edit.js";
import { setupStuStatus } from "./admin-stu-status.js";
import { showStudentPDF, printStudentPDF } from "./student-pdf.js";

export function setupStudentAndAtt(st, ctx) {
  const stuNav = { selDept: null, selClass: '' };
  let stuPhoto = '';
  const isAct = s => !s.studentStatus || s.studentStatus === 'active';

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
    const updated = [...new Set([...(stuNav.selDept.classes || []), ctx.val('new-class-name')])];
    await updateDoc(doc(db, 'departments', stuNav.selDept.id), { classes: updated });
    e.target.reset(); toast('জামাত যুক্ত হয়েছে!'); await ctx.loadAll();
    stuNav.selDept = st.departments.find(d => d.id === stuNav.selDept.id); renderClassCards();
  });

  document.getElementById('student-form').addEventListener('submit', async e => {
    e.preventDefault();
    const sType = document.querySelector('input[name="stu-type"]:checked')?.value || 'নতুন ছাত্র';
    await ctx.add('students', {
      name: ctx.val('stu-name'), father: ctx.val('stu-father'), mother: ctx.val('stu-mother'), dob: ctx.val('stu-dob'),
      dakhila: ctx.val('stu-dakhila'), roll: ctx.val('stu-roll'), academicYear: ctx.val('stu-year') || '২০২৬',
      admissionDate: ctx.val('stu-adm-date') || today(), monthlyFee: ctx.val('stu-fee'), bloodGroup: ctx.val('stu-blood'),
      nidOrBirth: ctx.val('stu-nid'), phone: ctx.val('stu-phone'), residenceType: ctx.val('stu-res'), studentType: sType,
      studentStatus: 'active', geoDiv: ctx.val('stu-div'), geoDist: ctx.val('stu-dist'), geoThana: ctx.val('stu-thana'), postOffice: ctx.val('stu-po'), village: ctx.val('stu-vill'),
      permAddr: `${ctx.val('stu-vill')}, ${ctx.val('stu-po')}, ${ctx.val('stu-thana')}, ${ctx.val('stu-dist')}`,
      presAddr: `${ctx.val('stu-vill')}, ${ctx.val('stu-thana')}, ${ctx.val('stu-dist')}`,
      deptName: stuNav.selDept?.name || '', className: stuNav.selClass, photo: stuPhoto
    }, e.target);
    stuPhoto = ''; document.getElementById('stu-photo-prev').classList.add('hidden');
    document.getElementById('stu-year').value = '২০২৬'; document.getElementById('stu-adm-date').value = today();
    initGeoCascade('stu-div', 'stu-dist', 'stu-thana');
  });

  function showDeptUI() { document.getElementById('stu-dept-view').classList.remove('hidden'); document.getElementById('stu-class-view').classList.add('hidden'); document.getElementById('stu-list-view').classList.add('hidden'); }
  function showClassListUI(id) { stuNav.selDept = st.departments.find(d => d.id === id); if (!stuNav.selDept) return; document.getElementById('stu-dept-view').classList.add('hidden'); document.getElementById('stu-class-view').classList.remove('hidden'); document.getElementById('stu-list-view').classList.add('hidden'); renderClassCards(); }
  function showClassStudentsUI(deptId, cls) { stuNav.selDept = st.departments.find(d => d.id === deptId); if (!stuNav.selDept) return; stuNav.selClass = cls; document.getElementById('stu-dept-view').classList.add('hidden'); document.getElementById('stu-class-view').classList.add('hidden'); document.getElementById('stu-list-view').classList.remove('hidden'); document.getElementById('sel-class-title').innerText = `${stuNav.selDept.name} ➔ ${cls}`; renderClassStudents(); }

  function renderDeptCards() {
    document.getElementById('dept-cards-grid').innerHTML = st.departments.map(d => {
      const cnt = st.students.filter(s => isAct(s) && s.deptName === d.name).length;
      return `<div onclick="app.selectDept('${d.id}')" class="cursor-pointer p-4 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-2xl transition space-y-1">
        <div class="flex justify-between items-start gap-1"><h4 class="font-bold text-emerald-900">${esc(d.name)}</h4>${ctx.isSuper() ? `<div class="flex gap-1.5 text-xs"><button onclick="event.stopPropagation(); app.editDept('${d.id}')">✏️</button><button onclick="event.stopPropagation(); app.delItem('departments','${d.id}')" class="text-red-600">✕</button></div>` : ''}</div>
        <p class="text-xs text-slate-600">জামাত: ${(d.classes || []).length} টি | ছাত্র: ${fmt(cnt)} জন</p>
      </div>`;
    }).join('');
  }

  function renderClassCards() {
    if (!stuNav.selDept) return;
    document.getElementById('sel-dept-title').innerText = stuNav.selDept.name;
    const classes = stuNav.selDept.classes || [];
    document.getElementById('class-cards-grid').innerHTML = classes.length ? classes.map((c, idx) => {
      const cnt = st.students.filter(s => isAct(s) && s.deptName === stuNav.selDept.name && s.className === c).length;
      return `<div draggable="true" ondragstart="app.dragCls(${idx})" ondragover="event.preventDefault()" ondrop="app.dropCls(${idx})" onclick="app.selectClass('${esc(c)}')" class="cursor-pointer p-3.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-2xl transition space-y-1.5">
        <div class="flex justify-between items-start gap-1"><h4 class="font-bold text-blue-900">${idx+1}. ${esc(c)}</h4>
        <div class="flex gap-1 text-xs"><button onclick="event.stopPropagation(); app.moveClass(${idx},-1)" class="bg-white px-1 rounded border">⬆️</button><button onclick="event.stopPropagation(); app.moveClass(${idx},1)" class="bg-white px-1 rounded border">⬇️</button><button onclick="event.stopPropagation(); app.editClass('${esc(c)}')">✏️</button><button onclick="event.stopPropagation(); app.delClass('${esc(c)}')" class="text-red-600">✕</button></div></div>
        <p class="text-xs text-slate-600">শিক্ষার্থী: ${fmt(cnt)} জন</p>
      </div>`;
    }).join('') : `<p class="col-span-full text-sm text-slate-500">এখনো কোনো জামাত যোগ করা হয়নি।</p>`;
  }

  function stuRowHTML(s) {
    return `<tr class="border-b hover:bg-slate-50">
      <td class="p-2.5 align-top"><div class="flex items-center gap-2.5 min-w-[140px]">${s.photo ? `<img src="${s.photo}" class="w-10 h-12 object-cover rounded border shrink-0" />` : ''}<div class="leading-snug">ফরম: <b>${esc(s.dakhila)}</b><br>রোল: ${esc(s.roll || 'নেই')}</div></div></td>
      <td class="p-2.5 align-top min-w-[160px] leading-snug"><b>${esc(s.name)}</b><br><span class="text-slate-600">পিতা: ${esc(s.father)}</span><br><span class="text-slate-500">জন্ম: ${esc(s.dob || '-')} ${s.bloodGroup ? `• <b class="text-red-700">${esc(s.bloodGroup)}</b>` : ''}</span></td>
      <td class="p-2.5 align-top min-w-[180px] leading-snug"><b>${esc(s.deptName || '')}</b> (${esc(s.className)})<br><span class="text-slate-600">${esc(s.village || '')}, ${esc(s.geoThana || '')}, ${esc(s.geoDist || '')}</span><br><span class="text-[11px] text-blue-700">বর্ষ: ${esc(s.academicYear || '২০২৬')}</span></td>
      <td class="p-2.5 align-top min-w-[130px] leading-snug"><button onclick="app.openPhoneActions('${esc(s.phone)}','${esc(s.name)}')" class="text-blue-700 font-bold underline hover:text-blue-900">📞 ${esc(s.phone)}</button><br><b class="text-emerald-800">বেতন: ${esc(s.monthlyFee || '-')}</b></td>
      <td class="p-2.5 align-top whitespace-nowrap"><div class="flex gap-1 items-center"><button onclick="app.openIdCard('${s.id}')" class="bg-amber-100 text-amber-900 px-2 py-1 rounded font-bold">🪪 ID কার্ড</button><button onclick="app.openStudentPDF('${s.id}')" class="bg-emerald-100 text-emerald-800 px-2 py-1 rounded font-bold">📄 PDF</button><button onclick="app.openPromote('${s.id}')" class="bg-purple-100 text-purple-800 px-2 py-1 rounded">প্রমোশন</button><button onclick="app.editStudent('${s.id}')" class="bg-blue-100 text-blue-800 px-2 py-1 rounded">এডিট</button><button onclick="app.openDepartStu('${s.id}','farewell')" class="bg-teal-100 text-teal-800 px-2 py-1 rounded">বিদায়</button><button onclick="app.openDepartStu('${s.id}','expelled')" class="bg-red-100 text-red-700 px-2 py-1 rounded">কর্তন</button><button onclick="app.delItem('students','${s.id}')" class="text-red-600 px-1 font-semibold">মুছুন</button></div></td>
    </tr>`;
  }

  function renderClassStudents() {
    const tbody = document.getElementById('stu-list-body');
    const list = st.students.filter(s => isAct(s) && s.deptName === stuNav.selDept?.name && s.className === stuNav.selClass);
    tbody.innerHTML = list.length ? list.map(stuRowHTML).join('') : `<tr><td colspan="5" class="p-4 text-center text-slate-400">এই জামাতে কোনো শিক্ষার্থী নেই</td></tr>`;
  }

  function renderFilteredStudents() {
    const q = ctx.val('stu-search').toLowerCase(), yr = ctx.val('stu-flt-year'), d = ctx.val('stu-flt-div'), di = ctx.val('stu-flt-dist'), th = ctx.val('stu-flt-thana');
    const filtered = st.students.filter(s => isAct(s) && (!q || String(s.name).toLowerCase().includes(q) || String(s.dakhila).includes(q)) && (!yr || String(s.academicYear || '').includes(yr)) && (!d || s.geoDiv === d) && (!di || s.geoDist === di) && (!th || s.geoThana === th));
    document.getElementById('stu-filter-count').innerText = `পাওয়া গেছে: ${fmt(filtered.length)} জন`;
    const box = document.getElementById('stu-global-results');
    if (!q && !yr && !d && !di && !th) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    box.innerHTML = filtered.length ? `<table class="w-full min-w-[740px] text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2.5">ছবি ও ফরম</th><th class="p-2.5">নাম ও জন্ম</th><th class="p-2.5">ঠিকানা ও বর্ষ</th><th class="p-2.5">মোবাইল ও বেতন</th><th class="p-2.5">অ্যাকশন</th></tr></thead><tbody>${filtered.map(stuRowHTML).join('')}</tbody></table>` : `<p class="text-xs text-red-600 py-2">কোনো শিক্ষার্থী পাওয়া যায়নি।</p>`;
  }

  const attProm = setupStuAttAndProm(st, ctx, stuNav, renderClassCards);
  setupStudentEdit(st, ctx);
  const statusMod = setupStuStatus(st, ctx);

  Object.assign(window.app, {
    renderFilteredStudents, openPhoneActions,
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
