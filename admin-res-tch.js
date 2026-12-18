import { db, esc, fmt, toast, compressPhoto } from "./fb.js";
import { initGeoCascade } from "./bd-geo.js";
import { doc, setDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

export function setupTeacherAndResults(st, ctx) {
  let tchPhoto = '', rbSubjects = [];
  initGeoCascade('tch-div', 'tch-dist', 'tch-thana');
  document.getElementById('tch-photo').addEventListener('change', async e => { if(e.target.files[0]) tchPhoto = await compressPhoto(e.target.files[0], 240); });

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

  document.getElementById('my-leave-form').addEventListener('submit', async e => {
    e.preventDefault();
    const em = ctx.myEmail();
    await setDoc(doc(db, 'teacher_leaves', em), {
      email: em, name: st.teachers.find(t => t.email === em)?.name || em,
      active: false, leaveType: ctx.val('lv-type'), note: ctx.val('lv-note'), from: ctx.val('lv-from'), to: ctx.val('lv-to'), updatedAt: Date.now()
    });
    toast('আপনার অ্যাক্টিভিটি বন্ধ (ছুটি) করা হয়েছে!'); ctx.loadAll();
  });

  document.getElementById('result-form').addEventListener('submit', async e => {
    e.preventDefault();
    if (!rbSubjects.length) { toast('দয়া করে অন্তত ১টি বিষয় যোগ করুন', true); return; }
    const subjects = rbSubjects.map((s, i) => ({ name: s.name, full: Number(s.full), obtained: Number(document.getElementById(`rb-mark-${i}`)?.value || 0) }));
    const fullTotal = subjects.reduce((a, b) => a + b.full, 0), obtainedTotal = subjects.reduce((a, b) => a + b.obtained, 0);
    const avg = fullTotal ? ((obtainedTotal / fullTotal) * 100).toFixed(2) : '0';
    const hasFail = subjects.some(s => (s.obtained / (s.full || 100)) * 100 < 33);
    const pct = Number(avg);
    const grade = hasFail ? 'রাসিব (F)' : pct >= 80 ? 'মুমতায (A+)' : pct >= 70 ? 'জায়্যিদ জিদ্দান (A)' : pct >= 60 ? 'জায়্যিদ (B)' : pct >= 50 ? 'মাকবুল (C)' : 'সাধারণ (D)';
    await ctx.add('results', {
      examYear: ctx.val('rb-year'), examType: ctx.val('rb-type'), exam: `${ctx.val('rb-type')} ${ctx.val('rb-year')}`,
      deptName: ctx.val('rb-dept'), className: ctx.val('rb-class'),
      dakhila: ctx.val('res-dakhila'), roll: ctx.val('res-roll'), name: ctx.val('res-name'), meritRank: ctx.val('res-merit'),
      subjects, fullTotal, obtainedTotal, marks: `${obtainedTotal}/${fullTotal}`, average: `${avg}%`, grade, status: hasFail ? 'অনুত্তীর্ণ' : 'উত্তীর্ণ'
    }, e.target);
    renderMarksInputs();
  });

  function renderTeachers() {
    document.getElementById('tch-list-body').innerHTML = st.teachers.map(t => {
      const lv = t.email ? st.leaves.find(l => l.email === t.email) : null;
      const isOff = lv && lv.active === false;
      return `<tr class="border-b"><td class="p-2 flex items-center gap-2">${t.photo ? `<img src="${t.photo}" class="w-10 h-11 object-cover rounded border" />` : ''}<div><b>${esc(t.name)}</b> ${isOff ? `<span class="text-[10px] bg-red-100 text-red-700 px-1.5 rounded">ছুটিতে</span>` : ''}<br><span class="text-slate-500">পিতা: ${esc(t.father || '-')}</span></div></td>
        <td class="p-2"><b>${esc(t.role)}</b><br>${esc(t.residenceType || '')} • ৳${fmt(t.salary)}</td>
        <td class="p-2">${esc(t.village || '')}, ${esc(t.geoThana || '')}, ${esc(t.geoDist || '')}</td>
        <td class="p-2">${esc(t.phone)}<br><span class="text-slate-500">NID: ${esc(t.nidOrBirth || '-')}</span></td>
        <td class="p-2 space-x-1 whitespace-nowrap">${ctx.isSuper() ? `<button onclick="app.makeTeacherAdmin('${t.id}')" class="bg-blue-100 text-blue-800 px-2 py-1 rounded">সহকারী এডমিন</button>` : ''}<button onclick="app.delItem('teachers','${t.id}')" class="text-red-600 px-1">মুছুন</button></td></tr>`;
    }).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">কোনো শিক্ষক নেই</td></tr>`;

    document.getElementById('tch-leaves-list').innerHTML = st.leaves.map(l => `<div class="p-2.5 rounded-xl border ${l.active===false?'bg-red-50 border-red-200':'bg-emerald-50 border-emerald-200'}"><b>${esc(l.name || l.email)}</b> — ${l.active===false ? `<span class="text-red-700 font-bold">🔴 ছুটিতে (${esc(l.leaveType)}: ${esc(l.note)}, ${esc(l.from)} হতে ${esc(l.to)})</span>` : `<span class="text-emerald-700 font-bold">🟢 সক্রিয় (Active)</span>`}</div>`).join('') || `<p class="text-slate-400">কোনো ছুটির তথ্য নেই</p>`;
  }

  function renderMyLeaveStatus() {
    const lv = st.leaves.find(l => l.email === ctx.myEmail()), isOff = lv && lv.active === false;
    document.getElementById('admin-my-status').innerText = isOff ? '🔴 ছুটিতে' : '🟢 সক্রিয়';
    document.getElementById('admin-my-status').className = `ml-1 text-xs px-2 py-0.5 rounded-full ${isOff ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'}`;
    document.getElementById('my-leave-status-box').innerText = isOff ? `আপনি বর্তমানে ছুটিতে আছেন (${lv.leaveType}: ${lv.note} | ${lv.from} থেকে ${lv.to})` : 'আপনার অ্যাক্টিভিটি বর্তমানে সক্রিয় (Active) রয়েছে।';
  }

  function fillRbDepts() { document.getElementById('rb-dept').innerHTML = st.departments.map(d => `<option value="${esc(d.name)}">${esc(d.name)}</option>`).join(''); fillRbClasses(); }
  function fillRbClasses() { const d = st.departments.find(x => x.name === ctx.val('rb-dept')); document.getElementById('rb-class').innerHTML = (d?.classes || []).map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('') || `<option value="">জামাত নেই</option>`; window.app.loadSubjectTemplate(); }
  function renderRbSubjects() { document.getElementById('rb-subjects-chips').innerHTML = rbSubjects.map((s, i) => `<span class="bg-blue-100 text-blue-900 px-2.5 py-1 rounded-full flex items-center gap-1 font-semibold">${esc(s.name)} (${s.full}) <button type="button" onclick="app.removeRbSub(${i})" class="text-red-600 font-bold">×</button></span>`).join(''); renderMarksInputs(); }
  function renderMarksInputs() { document.getElementById('rb-marks-inputs').innerHTML = rbSubjects.map((s, i) => `<div class="flex items-center gap-2 bg-slate-50 p-2 rounded-lg border"><span class="flex-1 font-semibold">${esc(s.name)} (${s.full})</span><input id="rb-mark-${i}" oninput="app.calcResultLive()" required type="number" min="0" max="${s.full}" placeholder="নম্বর" class="w-20 border rounded px-2 py-1 bg-white" /></div>`).join('') || `<p class="text-slate-400 col-span-full">ওপরে বিষয় যুক্ত করুন</p>`; calcResultLive(); }
  function calcResultLive() {
    const full = rbSubjects.reduce((a, b) => a + Number(b.full || 0), 0);
    const obt = rbSubjects.reduce((a, b, i) => a + Number(document.getElementById(`rb-mark-${i}`)?.value || 0), 0);
    document.getElementById('rb-live-calc').innerText = `মোট: ${fmt(obt)} / ${fmt(full)} | গড়: ${full ? ((obt / full) * 100).toFixed(2) : '0'}%`;
  }
  function renderResults() {
    document.getElementById('res-list-body').innerHTML = st.results.map(r => `<tr class="border-b"><td class="p-2">${esc(r.examYear||'')} ${esc(r.examType||r.exam)}<br>${esc(r.className)}</td><td class="p-2"><b>${esc(r.name)}</b><br>ফরম: ${esc(r.dakhila)} | রোল: ${esc(r.roll||'-')}</td><td class="p-2">${esc(r.marks)} (${esc(r.average||'-')})</td><td class="p-2">মেধা: <b>${esc(r.meritRank||'-')}</b><br>${esc(r.grade)} (${esc(r.status)})</td><td class="p-2"><button onclick="app.delItem('results','${r.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">ফলাফল নেই</td></tr>`;
  }

  Object.assign(window.app, {
    makeTeacherAdmin: id => { const t = st.teachers.find(x => x.id === id); if (!t) return; window.app.openAdminTab('admins'); document.getElementById('ast-name').value = t.name || ''; document.getElementById('ast-email').value = t.email || ''; toast('নাম ও ইমেইল বসানো হয়েছে—পাসওয়ার্ড ও অনুমতি দিন!'); },
    returnFromLeave: async () => { await setDoc(doc(db, 'teacher_leaves', ctx.myEmail()), { email: ctx.myEmail(), active: true, updatedAt: Date.now() }); toast('আপনি পুনরায় সক্রিয় হয়েছেন!'); ctx.loadAll(); },
    fillRbClasses, calcResultLive,
    addResultSubject: () => { const name = ctx.val('rb-sub-name'), full = Number(ctx.val('rb-sub-full') || 100); if (!name) return; rbSubjects.push({ name, full }); document.getElementById('rb-sub-name').value = ''; renderRbSubjects(); },
    removeRbSub: i => { rbSubjects.splice(i, 1); renderRbSubjects(); },
    saveSubjectTemplate: async () => { const dept = ctx.val('rb-dept'), cls = ctx.val('rb-class'); if (!cls) return; await setDoc(doc(db, 'exam_templates', `${dept}__${cls}`.replace(/[\/ ]+/g, '_')), { deptName: dept, className: cls, subjects: rbSubjects, createdAt: Date.now() }); toast('বিষয়ের তালিকা সেভ হয়েছে!'); ctx.loadAll(); },
    loadSubjectTemplate: () => { const tpl = st.templates.find(t => t.deptName === ctx.val('rb-dept') && t.className === ctx.val('rb-class')); rbSubjects = tpl ? [...tpl.subjects] : []; renderRbSubjects(); },
    autofillStudentByForm: () => { const s = st.students.find(x => String(x.dakhila).trim() === ctx.val('res-dakhila')); if (s) { document.getElementById('res-roll').value = s.roll || ''; document.getElementById('res-name').value = s.name || ''; } }
  });

  return { renderTeachers, renderMyLeaveStatus, fillRbDepts, renderResults };
      }
