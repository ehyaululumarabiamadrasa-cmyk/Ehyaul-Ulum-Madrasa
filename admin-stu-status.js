import { db, esc, jsArg, fmt, today, toast, safeMediaSrc } from "./fb.js";
import { doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { showStudentListPrint } from "./student-pdf.js";

export function setupStuStatus(st, ctx) {
  let fwDept = null, fwCls = '';

  document.getElementById('depart-form').addEventListener('submit', async e => {
    e.preventDefault();
    const mode = ctx.val('dep-mode'), sid = ctx.val('dep-stu-id') || ctx.val('dep-stu-pick');
    if (!sid) { toast('দয়া করে শিক্ষার্থী নির্বাচন করুন', true); return; }
    await updateDoc(doc(db, 'students', sid), { studentStatus: mode, departDate: ctx.val('dep-date') || today(), studyDuration: ctx.val('dep-dur'), departNote: ctx.val('dep-note') });
    document.getElementById('depart-modal').classList.add('hidden');
    toast(mode === 'farewell' ? 'বিদায়ী ছাত্র তালিকায় যুক্ত হয়েছে!' : 'কর্তনকৃত তালিকায় যুক্ত হয়েছে!'); ctx.loadAll();
  });

  function openDepartModal(sid, mode, allowPick = false) {
    document.getElementById('dep-mode').value = mode; document.getElementById('dep-date').value = today();
    document.getElementById('dep-dur').value = ''; document.getElementById('dep-note').value = '';
    const isFw = mode === 'farewell';
    document.getElementById('dep-title').innerText = isFw ? '🎓 বিদায়ী ছাত্র যুক্ত করুন' : '🚫 কর্তনকৃত শিক্ষার্থী যুক্ত করুন';
    document.getElementById('dep-date-lbl').innerText = isFw ? 'বিদায়ের তারিখ *' : 'কর্তনের তারিখ *';
    document.getElementById('dep-dur-lbl').innerText = isFw ? 'কতদিন পর্যন্ত মাদ্রাসায় পড়াশোনা করেছে *' : 'চলে যাওয়া / কর্তনের কারণ *';
    document.getElementById('dep-dur').placeholder = isFw ? 'যেমন: ২০২২ থেকে ২০২৬ (৪ বছর)' : 'যেমন: না বলে চলে গেছে';
    const lbl = document.getElementById('dep-stu-lbl'), pickWrap = document.getElementById('dep-pick-wrap');
    if (allowPick) {
      document.getElementById('dep-stu-id').value = ''; lbl.classList.add('hidden'); pickWrap.classList.remove('hidden');
      const act = st.students.filter(s => (!s.studentStatus || s.studentStatus === 'active') && ctx.canAccessClass(s.deptName, s.className));
      document.getElementById('dep-stu-pick').innerHTML = `<option value="">-- শিক্ষার্থী বেছে নিন --</option>` + act.map(s => `<option value="${esc(s.id)}">${esc(s.name)} (${esc(s.dakhila)} - ${esc(s.className)})</option>`).join('');
    } else {
      const s = st.students.find(x => x.id === sid); if (!s) return;
      document.getElementById('dep-stu-id').value = sid; lbl.innerText = `${s.name} (ফরম: ${s.dakhila}, জামাত: ${s.className})`;
      lbl.classList.remove('hidden'); pickWrap.classList.add('hidden');
    }
    document.getElementById('depart-modal').classList.remove('hidden');
  }

  function initHistoryFilters() {
    const yrs = new Set();
    st.students.forEach(s => { if (s.academicYear) yrs.add(s.academicYear); (s.yearHistory || []).forEach(h => { if (h.year) yrs.add(h.year); }); });
    const ySel = document.getElementById('hist-year-sel'), prevY = ySel.value;
    ySel.innerHTML = [...yrs].sort().reverse().map(y => `<option value="${esc(y)}">${esc(y)}</option>`).join('') || `<option value="২০২৬-২৭">২০২৬-২৭</option>`;
    if (prevY && [...yrs].includes(prevY)) ySel.value = prevY;
    const depts = st.departments.filter(d => ctx.canAccessDept(d.name));
    document.getElementById('hist-dept-sel').innerHTML = `<option value="">সকল বিভাগ</option>` + depts.map(d => `<option value="${esc(d.name)}">${esc(d.name)}</option>`).join('');
    fillHistClasses();
  }

  function fillHistClasses() {
    const dn = ctx.val('hist-dept-sel'), d = st.departments.find(x => x.name === dn);
    const clss = d ? (d.classes || []).filter(c => ctx.canAccessClass(dn, c)) : [];
    document.getElementById('hist-cls-sel').innerHTML = `<option value="">সকল জামাত</option>` + clss.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
    renderHistoryList();
  }

  function getHistoryRecords() {
    const yr = ctx.val('hist-year-sel'), dn = ctx.val('hist-dept-sel'), cn = ctx.val('hist-cls-sel');
    const out = [];
    st.students.forEach(s => {
      let match = null;
      if (s.academicYear === yr) match = { deptName: s.deptName, className: s.className, roll: s.roll };
      else { const h = (s.yearHistory || []).find(x => x.year === yr); if (h) match = h; }
      if (!match) return;
      if (!ctx.canAccessClass(match.deptName, match.className)) return;
      if (dn && match.deptName !== dn) return;
      if (cn && match.className !== cn) return;
      out.push({ ...s, deptName: match.deptName, className: match.className, roll: match.roll, academicYear: yr });
    });
    return out;
  }

  function renderHistoryList() {
    const list = getHistoryRecords();
    document.getElementById('hist-list-body').innerHTML = list.length ? list.map(s => {
      const ph = safeMediaSrc(s.photo, 'image', '');
      return `<tr class="border-b"><td class="p-2.5"><div class="flex items-center gap-2 min-w-[120px]">${ph ? `<img src="${esc(ph)}" class="w-9 h-10 object-cover rounded border shrink-0" />` : ''}<div>ফরম: <b>${esc(s.dakhila)}</b><br>রোল: ${esc(s.roll || '-')}</div></div></td><td class="p-2.5"><b>${esc(s.name)}</b><br>পিতা: ${esc(s.father)}</td><td class="p-2.5"><b>${esc(s.deptName)}</b> (${esc(s.className)})<br><span class="text-blue-700">${esc(s.academicYear)}</span></td><td class="p-2.5">${s.studentStatus==='farewell'?'🎓 বিদায়ী':s.studentStatus==='expelled'?'🚫 কর্তনকৃত':'📚 অধ্যয়নরত'}</td><td class="p-2.5"><button onclick="app.openPhoneActions('${jsArg(s.phone)}','${jsArg(s.name)}')" class="text-blue-700 font-bold underline">${esc(s.phone)}</button></td></tr>`;
    }).join('') : `<tr><td colspan="5" class="p-4 text-center text-slate-400">এই শিক্ষাবর্ষে কোনো ছাত্রের রেকর্ড নেই</td></tr>`;
  }

  function renderFarewellDepts() {
    const fwList = st.students.filter(s => s.studentStatus === 'farewell');
    document.getElementById('fw-dept-view').innerHTML = st.departments.filter(d => ctx.canAccessDept(d.name)).map(d => {
      const cnt = fwList.filter(s => s.deptName === d.name).length;
      return `<div onclick="app.selectFwDept('${jsArg(d.id)}')" class="cursor-pointer p-4 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-2xl"><h4 class="font-bold text-emerald-900">${esc(d.name)}</h4><p class="text-xs text-slate-600">বিদায়ী ছাত্র: ${fmt(cnt)} জন</p></div>`;
    }).join('');
  }
  function renderFarewellClasses() {
    if (!fwDept) return;
    document.getElementById('fw-dept-title').innerText = fwDept.name;
    const fwList = st.students.filter(s => s.studentStatus === 'farewell' && s.deptName === fwDept.name);
    document.getElementById('fw-class-grid').innerHTML = (fwDept.classes || []).filter(c => ctx.canAccessClass(fwDept.name, c)).map(c => `<div onclick="app.selectFwClass('${jsArg(c)}')" class="cursor-pointer p-4 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-2xl"><h4 class="font-bold text-blue-900">${esc(c)}</h4><p class="text-xs text-slate-600">বিদায়ী ছাত্র: ${fmt(fwList.filter(s=>s.className===c).length)} জন</p></div>`).join('') || `<p class="col-span-full text-xs text-slate-500">কোনো জামাত নেই</p>`;
  }
  function renderFarewellList() {
    if (!fwDept || !fwCls) return;
    document.getElementById('fw-cls-title').innerText = `${fwDept.name} ➔ ${fwCls} (বিদায়ী ছাত্র)`;
    const list = st.students.filter(s => s.studentStatus === 'farewell' && s.deptName === fwDept.name && s.className === fwCls);
    document.getElementById('fw-list-body').innerHTML = list.length ? list.map(s => {
      const ph = safeMediaSrc(s.photo, 'image', '');
      return `<tr class="border-b"><td class="p-2.5"><div class="flex items-center gap-2 min-w-[120px]">${ph ? `<img src="${esc(ph)}" class="w-9 h-10 object-cover rounded border shrink-0" />` : ''}<span>ফরম: <b>${esc(s.dakhila)}</b></span></div></td><td class="p-2.5"><b>${esc(s.name)}</b><br>পিতা: ${esc(s.father)}</td><td class="p-2.5">বিদায়: <b>${esc(s.departDate || '-')}</b><br>পড়াশোনা: <span class="text-emerald-800 font-semibold">${esc(s.studyDuration || '-')}</span>${s.departNote ? `<br><span class="text-slate-500">${esc(s.departNote)}</span>` : ''}</td><td class="p-2.5"><button onclick="app.openPhoneActions('${jsArg(s.phone)}','${jsArg(s.name)}')" class="text-blue-700 font-bold underline">${esc(s.phone)}</button></td><td class="p-2.5 space-x-1 whitespace-nowrap"><button onclick="app.openStudentPDF('${jsArg(s.id)}')" class="bg-emerald-100 text-emerald-800 px-2 py-1 rounded font-bold">📄 PDF</button><button onclick="app.restoreStudent('${jsArg(s.id)}')" class="bg-blue-100 text-blue-800 px-2 py-1 rounded">সক্রিয় করুন</button><button onclick="app.delItem('students','${jsArg(s.id)}')" class="text-red-600 px-1">মুছুন</button></td></tr>`;
    }).join('') : `<tr><td colspan="5" class="p-4 text-center text-slate-400">কোনো বিদায়ী ছাত্র নেই</td></tr>`;
  }
  function renderExpelledList() {
    const list = st.students.filter(s => s.studentStatus === 'expelled' && ctx.canAccessClass(s.deptName, s.className));
    document.getElementById('exp-list-body').innerHTML = list.length ? list.map(s => {
      const ph = safeMediaSrc(s.photo, 'image', '');
      return `<tr class="border-b"><td class="p-2.5"><div class="flex items-center gap-2 min-w-[120px]">${ph ? `<img src="${esc(ph)}" class="w-9 h-10 object-cover rounded border shrink-0" />` : ''}<span>ফরম: <b>${esc(s.dakhila)}</b></span></div></td><td class="p-2.5"><b>${esc(s.name)}</b><br>${esc(s.deptName||'')} (${esc(s.className||'')})</td><td class="p-2.5">তারিখ: <b>${esc(s.departDate || '-')}</b><br>কারণ: <span class="text-red-700 font-semibold">${esc(s.studyDuration || '-')}</span>${s.departNote ? `<br>${esc(s.departNote)}` : ''}</td><td class="p-2.5"><button onclick="app.openPhoneActions('${jsArg(s.phone)}','${jsArg(s.name)}')" class="text-blue-700 font-bold underline">${esc(s.phone)}</button></td><td class="p-2.5 space-x-1 whitespace-nowrap"><button onclick="app.restoreStudent('${jsArg(s.id)}')" class="bg-emerald-100 text-emerald-800 px-2 py-1 rounded font-bold">♻️ পুনরায় সক্রিয়</button><button onclick="app.delItem('students','${jsArg(s.id)}')" class="text-red-600 px-1">মুছুন</button></td></tr>`;
    }).join('') : `<tr><td colspan="5" class="p-4 text-center text-slate-400">কোনো কর্তনকৃত শিক্ষার্থী নেই</td></tr>`;
  }

  Object.assign(window.app, {
    switchStuMode: m => {
      ['active','history','farewell','expelled'].forEach(k => { document.getElementById('stu-mode-' + k).classList.toggle('hidden', k !== m); document.getElementById('st-mbtn-' + k).className = `px-3 py-2.5 rounded-xl font-bold ${k===m ? (k==='expelled'?'bg-red-600 text-white':'bg-emerald-700 text-white') : 'bg-slate-100 text-slate-700'}`; });
      if (m === 'history') initHistoryFilters(); if (m === 'farewell') window.app.showFwDepts(); if (m === 'expelled') renderExpelledList();
    },
    fillHistClasses, renderHistoryList,
    printHistoryList: () => showStudentListPrint(getHistoryRecords(), `শিক্ষাবর্ষ ${ctx.val('hist-year-sel')} — শিক্ষার্থীর তালিকা`),
    showFwDepts: () => { document.getElementById('fw-dept-view').classList.remove('hidden'); document.getElementById('fw-class-view').classList.add('hidden'); document.getElementById('fw-list-view').classList.add('hidden'); renderFarewellDepts(); },
    selectFwDept: id => { fwDept = st.departments.find(d => d.id === id); if (!fwDept) return; document.getElementById('fw-dept-view').classList.add('hidden'); document.getElementById('fw-class-view').classList.remove('hidden'); document.getElementById('fw-list-view').classList.add('hidden'); renderFarewellClasses(); },
    backToFwClasses: () => { document.getElementById('fw-class-view').classList.remove('hidden'); document.getElementById('fw-list-view').classList.add('hidden'); renderFarewellClasses(); },
    selectFwClass: cls => { fwCls = cls; document.getElementById('fw-class-view').classList.add('hidden'); document.getElementById('fw-list-view').classList.remove('hidden'); renderFarewellList(); },
    openQuickDepart: mode => openDepartModal(null, mode, true),
    openDepartStu: (id, mode) => openDepartModal(id, mode, false),
    restoreStudent: async id => { await updateDoc(doc(db, 'students', id), { studentStatus: 'active' }); toast('শিক্ষার্থী পুনরায় অধ্যয়নরত তালিকায় যুক্ত হয়েছে!'); ctx.loadAll(); }
  });

  return { refreshStatusViews: () => { renderFarewellDepts(); renderFarewellList(); renderExpelledList(); } };
}
