import { db, esc, fmt, today, toast } from "./fb.js";
import { doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

export function setupStuStatus(st, ctx) {
  let fwDept = null, fwCls = '';

  document.getElementById('depart-form').addEventListener('submit', async e => {
    e.preventDefault();
    const mode = ctx.val('dep-mode');
    const sid = ctx.val('dep-stu-id') || ctx.val('dep-stu-pick');
    if (!sid) { toast('দয়া করে শিক্ষার্থী নির্বাচন করুন', true); return; }
    await updateDoc(doc(db, 'students', sid), {
      studentStatus: mode, departDate: ctx.val('dep-date') || today(),
      studyDuration: ctx.val('dep-dur'), departNote: ctx.val('dep-note')
    });
    document.getElementById('depart-modal').classList.add('hidden');
    toast(mode === 'farewell' ? 'বিদায়ী ছাত্র তালিকায় যুক্ত হয়েছে!' : 'কর্তনকৃত তালিকায় যুক্ত হয়েছে!');
    ctx.loadAll();
  });

  function openDepartModal(sid, mode, allowPick = false) {
    document.getElementById('dep-mode').value = mode;
    document.getElementById('dep-date').value = today();
    document.getElementById('dep-dur').value = '';
    document.getElementById('dep-note').value = '';
    const isFw = mode === 'farewell';
    document.getElementById('dep-title').innerText = isFw ? '🎓 বিদায়ী ছাত্র যুক্ত করুন' : '🚫 কর্তনকৃত শিক্ষার্থী যুক্ত করুন';
    document.getElementById('dep-date-lbl').innerText = isFw ? 'বিদায়ের তারিখ *' : 'কর্তনের তারিখ *';
    document.getElementById('dep-dur-lbl').innerText = isFw ? 'কতদিন পর্যন্ত মাদ্রাসায় পড়াশোনা করেছে *' : 'চলে যাওয়া / কর্তনের কারণ *';
    document.getElementById('dep-dur').placeholder = isFw ? 'যেমন: ২০২২ থেকে ২০২৬ (৪ বছর)' : 'যেমন: না বলে চলে গেছে';

    const lbl = document.getElementById('dep-stu-lbl'), pickWrap = document.getElementById('dep-pick-wrap');
    if (allowPick) {
      document.getElementById('dep-stu-id').value = '';
      lbl.classList.add('hidden'); pickWrap.classList.remove('hidden');
      const act = st.students.filter(s => !s.studentStatus || s.studentStatus === 'active');
      document.getElementById('dep-stu-pick').innerHTML = `<option value="">-- শিক্ষার্থী বেছে নিন --</option>` + act.map(s => `<option value="${s.id}">${esc(s.name)} (${esc(s.dakhila)} - ${esc(s.className)})</option>`).join('');
    } else {
      const s = st.students.find(x => x.id === sid); if (!s) return;
      document.getElementById('dep-stu-id').value = sid;
      lbl.innerText = `${s.name} (ফরম: ${s.dakhila}, জামাত: ${s.className})`;
      lbl.classList.remove('hidden'); pickWrap.classList.add('hidden');
    }
    document.getElementById('depart-modal').classList.remove('hidden');
  }

  function renderFarewellDepts() {
    const fwList = st.students.filter(s => s.studentStatus === 'farewell');
    document.getElementById('fw-dept-view').innerHTML = st.departments.map(d => {
      const cnt = fwList.filter(s => s.deptName === d.name).length;
      return `<div onclick="app.selectFwDept('${d.id}')" class="cursor-pointer p-4 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-2xl"><h4 class="font-bold text-emerald-900">${esc(d.name)}</h4><p class="text-xs text-slate-600">বিদায়ী ছাত্র: ${fmt(cnt)} জন</p></div>`;
    }).join('');
  }

  function renderFarewellClasses() {
    if (!fwDept) return;
    document.getElementById('fw-dept-title').innerText = fwDept.name;
    const fwList = st.students.filter(s => s.studentStatus === 'farewell' && s.deptName === fwDept.name);
    document.getElementById('fw-class-grid').innerHTML = (fwDept.classes || []).map(c => {
      const cnt = fwList.filter(s => s.className === c).length;
      return `<div onclick="app.selectFwClass('${esc(c)}')" class="cursor-pointer p-4 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-2xl"><h4 class="font-bold text-blue-900">${esc(c)}</h4><p class="text-xs text-slate-600">বিদায়ী ছাত্র: ${fmt(cnt)} জন</p></div>`;
    }).join('') || `<p class="col-span-full text-xs text-slate-500">কোনো জামাত নেই</p>`;
  }

  function renderFarewellList() {
    if (!fwDept || !fwCls) return;
    document.getElementById('fw-cls-title').innerText = `${fwDept.name} ➔ ${fwCls} (বিদায়ী ছাত্র)`;
    const list = st.students.filter(s => s.studentStatus === 'farewell' && s.deptName === fwDept.name && s.className === fwCls);
    document.getElementById('fw-list-body').innerHTML = list.length ? list.map(s => `<tr class="border-b"><td class="p-2.5"><div class="flex items-center gap-2 min-w-[120px]">${s.photo ? `<img src="${s.photo}" class="w-9 h-10 object-cover rounded border shrink-0" />` : ''}<span>ফরম: <b>${esc(s.dakhila)}</b></span></div></td>
      <td class="p-2.5"><b>${esc(s.name)}</b><br>পিতা: ${esc(s.father)}</td>
      <td class="p-2.5">বিদায়: <b>${esc(s.departDate || '-')}</b><br>পড়াশোনা: <span class="text-emerald-800 font-semibold">${esc(s.studyDuration || '-')}</span>${s.departNote ? `<br><span class="text-slate-500">${esc(s.departNote)}</span>` : ''}</td>
      <td class="p-2.5"><button onclick="app.openPhoneActions('${esc(s.phone)}','${esc(s.name)}')" class="text-blue-700 font-bold underline">${esc(s.phone)}</button></td>
      <td class="p-2.5 space-x-1 whitespace-nowrap"><button onclick="app.openStudentPDF('${s.id}')" class="bg-emerald-100 text-emerald-800 px-2 py-1 rounded font-bold">📄 PDF</button><button onclick="app.restoreStudent('${s.id}')" class="bg-blue-100 text-blue-800 px-2 py-1 rounded">সক্রিয় করুন</button><button onclick="app.delItem('students','${s.id}')" class="text-red-600 px-1">মুছুন</button></td></tr>`).join('') : `<tr><td colspan="5" class="p-4 text-center text-slate-400">এই জামাতে কোনো বিদায়ী ছাত্র নেই</td></tr>`;
  }

  function renderExpelledList() {
    const list = st.students.filter(s => s.studentStatus === 'expelled');
    document.getElementById('exp-list-body').innerHTML = list.length ? list.map(s => `<tr class="border-b"><td class="p-2.5"><div class="flex items-center gap-2 min-w-[120px]">${s.photo ? `<img src="${s.photo}" class="w-9 h-10 object-cover rounded border shrink-0" />` : ''}<span>ফরম: <b>${esc(s.dakhila)}</b></span></div></td>
      <td class="p-2.5"><b>${esc(s.name)}</b><br>${esc(s.deptName||'')} (${esc(s.className||'')})</td>
      <td class="p-2.5">তারিখ: <b>${esc(s.departDate || '-')}</b><br>কারণ: <span class="text-red-700 font-semibold">${esc(s.studyDuration || '-')}</span>${s.departNote ? `<br>${esc(s.departNote)}` : ''}</td>
      <td class="p-2.5"><button onclick="app.openPhoneActions('${esc(s.phone)}','${esc(s.name)}')" class="text-blue-700 font-bold underline">${esc(s.phone)}</button></td>
      <td class="p-2.5 space-x-1 whitespace-nowrap"><button onclick="app.restoreStudent('${s.id}')" class="bg-emerald-100 text-emerald-800 px-2 py-1 rounded font-bold">♻️ পুনরায় সক্রিয়</button><button onclick="app.delItem('students','${s.id}')" class="text-red-600 px-1">মুছুন</button></td></tr>`).join('') : `<tr><td colspan="5" class="p-4 text-center text-slate-400">কোনো কর্তনকৃত শিক্ষার্থী নেই</td></tr>`;
  }

  Object.assign(window.app, {
    switchStuMode: m => {
      ['active','farewell','expelled'].forEach(k => {
        document.getElementById('stu-mode-' + k).classList.toggle('hidden', k !== m);
        document.getElementById('st-mbtn-' + k).className = `px-3.5 py-2 rounded-xl font-bold ${k===m ? (k==='expelled'?'bg-red-600 text-white':'bg-emerald-700 text-white') : 'bg-slate-100 text-slate-700'}`;
      });
      if (m === 'farewell') window.app.showFwDepts();
      if (m === 'expelled') renderExpelledList();
    },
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
