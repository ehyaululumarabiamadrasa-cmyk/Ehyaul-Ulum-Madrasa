import { db, esc, jsArg, fmt, today, toast } from "./fb.js";
import { doc, setDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

export function setupTchAttAndLeave(st, ctx) {
  document.getElementById('my-leave-form').addEventListener('submit', async e => {
    e.preventDefault(); const em = ctx.myEmail();
    await setDoc(doc(db, 'teacher_leaves', em), { email: em, name: st.teachers.find(t => t.email === em)?.name || em, active: false, leaveType: ctx.val('lv-type'), note: ctx.val('lv-note'), from: ctx.val('lv-from'), to: ctx.val('lv-to'), updatedAt: Date.now() });
    toast('আপনার অ্যাক্টিভিটি বন্ধ করা হয়েছে!'); ctx.loadAll();
  });

  function renderMyAttStatus() {
    const dt = today(), em = ctx.myEmail(), rec = st.tchAtt.find(a => a.date === dt && a.teacherEmail === em);
    document.getElementById('my-att-status').innerText = rec ? `আজকের (${dt}) হাজিরা: ${rec.status} (${rec.time || '-'})` : `আজ (${dt}) এখনো হাজিরা দেওয়া হয়নি।`;
  }

  function renderTchAttBoard() {
    const dt = ctx.val('tch-att-date') || today();
    const sorted = [...st.teachers].sort((a, b) => (Number(a.serialOrder) || 99999) - (Number(b.serialOrder) || 99999));
    document.getElementById('tch-att-board').innerHTML = sorted.map(t => {
      const rec = st.tchAtt.find(a => a.date === dt && ((a.teacherId && a.teacherId === t.id) || (t.email && a.teacherEmail === t.email.toLowerCase())));
      return `<div class="p-2.5 bg-slate-50 rounded-xl border flex flex-wrap justify-between items-center gap-2"><div><b>${esc(t.name)}</b> (${esc(t.role)}) — ${rec ? `<b class="${rec.status==='উপস্থিত'?'text-emerald-700':'text-red-600'}">${esc(rec.status)}</b> (${esc(rec.time||'')})` : `<span class="text-slate-400">হাজিরা নেই</span>`}</div><div class="flex gap-1"><button onclick="app.markTchAttAdmin('${jsArg(t.id)}','${jsArg(t.email||'')}','${jsArg(t.name)}','উপস্থিত')" class="bg-emerald-600 text-white px-2 py-1 rounded">উপস্থিত</button><button onclick="app.markTchAttAdmin('${jsArg(t.id)}','${jsArg(t.email||'')}','${jsArg(t.name)}','অনুপস্থিত')" class="bg-red-600 text-white px-2 py-1 rounded">অনুপস্থিত</button><button onclick="app.markTchAttAdmin('${jsArg(t.id)}','${jsArg(t.email||'')}','${jsArg(t.name)}','ছুটি')" class="bg-amber-400 px-2 py-1 rounded">ছুটি</button></div></div>`;
    }).join('') || `<p class="text-slate-400">কোনো শিক্ষক নেই</p>`;
  }

  function fillTchIndDropdown() {
    const sorted = [...st.teachers].sort((a, b) => (Number(a.serialOrder) || 99999) - (Number(b.serialOrder) || 99999));
    document.getElementById('tch-ind-sel').innerHTML = `<option value="">একজন শিক্ষকের হিসাব...</option>` + sorted.map(t => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('');
  }

  function renderTchIndAtt() {
    const tid = ctx.val('tch-ind-sel'), out = document.getElementById('tch-ind-out'); if (!tid) { out.classList.add('hidden'); return; }
    const t = st.teachers.find(x => x.id === tid), list = st.tchAtt.filter(a => a.teacherId === tid || (t?.email && a.teacherEmail === t.email.toLowerCase()));
    out.classList.remove('hidden');
    out.innerHTML = `<p class="font-bold text-blue-900">${esc(t?.name)}: উপস্থিত ${fmt(list.filter(x=>x.status==='উপস্থিত').length)} দিন | অনুপস্থিত ${fmt(list.filter(x=>x.status==='অনুপস্থিত').length)} দিন</p>` + (list.map(x => `<div class="flex justify-between p-1.5 bg-slate-50 border rounded"><span>${esc(x.date)}</span><span><b>${esc(x.status)}</b> (${esc(x.time||'-')})</span></div>`).join('') || `<p class="text-slate-400">রেকর্ড নেই</p>`);
  }

  function renderMyLeaveStatus() {
    const lv = st.leaves.find(l => l.email === ctx.myEmail()), isOff = lv && lv.active === false;
    document.getElementById('admin-my-status').innerText = isOff ? '🔴 ছুটিতে' : '🟢 সক্রিয়';
    document.getElementById('admin-my-status').className = `ml-1 text-xs px-2 py-0.5 rounded-full ${isOff ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'}`;
    document.getElementById('my-leave-status-box').innerText = isOff ? `ছুটিতে আছেন (${lv.leaveType}: ${lv.note})` : 'আপনার অ্যাক্টিভিটি সক্রিয় রয়েছে।';
  }

  Object.assign(window.app, {
    markMyTchAtt: async status => { const dt = today(), em = ctx.myEmail(), t = st.teachers.find(x => x.email === em); await setDoc(doc(db, 'teacher_attendance', `${dt}__${em.replace(/[^a-z0-9]/g,'_')}`), { date: dt, teacherId: t?.id || '', teacherEmail: em, teacherName: t?.name || em, status, time: new Date().toLocaleTimeString('bn-BD', { timeZone: 'Asia/Dhaka' }), markedBy: em, createdAt: Date.now() }); toast(`হাজিরা (${status}) সেভ হয়েছে!`); ctx.loadAll(); },
    markTchAttAdmin: async (tid, email, name, status) => { const dt = ctx.val('tch-att-date') || today(), key = (email || tid).toLowerCase().replace(/[^a-z0-9]/g,'_'); await setDoc(doc(db, 'teacher_attendance', `${dt}__${key}`), { date: dt, teacherId: tid, teacherEmail: email.toLowerCase(), teacherName: name, status, time: new Date().toLocaleTimeString('bn-BD', { timeZone: 'Asia/Dhaka' }), markedBy: ctx.myEmail(), createdAt: Date.now() }); toast(`${name}: ${status}`); ctx.loadAll(); },
    renderTchAttBoard, renderTchIndAtt,
    returnFromLeave: async () => { await setDoc(doc(db, 'teacher_leaves', ctx.myEmail()), { email: ctx.myEmail(), active: true, updatedAt: Date.now() }); toast('পুনরায় সক্রিয় হয়েছেন!'); ctx.loadAll(); }
  });

  return { renderMyLeaveStatus, renderTchAttBoard, fillTchIndDropdown, renderMyAttStatus };
}
