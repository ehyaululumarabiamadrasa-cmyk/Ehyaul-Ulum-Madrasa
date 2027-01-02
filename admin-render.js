import { esc, jsArg, fmt, today, safeMediaSrc } from "./fb.js";

export const PERMS = [
  ['overview','ড্যাশবোর্ড'], ['attendance','শিক্ষার্থীদের হাজিরা'], ['students','শিক্ষার্থী ম্যানেজমেন্ট'],
  ['teachers','শিক্ষক ম্যানেজমেন্ট'], ['results','ফলাফল তৈরি'], ['media','বিজ্ঞপ্তি ও গ্যালারি'],
  ['admissions','ভর্তি আবেদন'], ['payments','বেতন ও চাঁদা'], ['corrections','সংশোধন আবেদন'],
  ['accounts','হিসাব-নিকাশ'], ['hostel','হোস্টেল ও দাতা'], ['messages','বার্তা'], ['settings','সেটিংস']
];

export function renderOverview(st, isSuper, myPerms = [], scope = null) {
  const has = p => isSuper || (Array.isArray(myPerms) && myPerms.includes(p));
  const activeStus = st.students.filter(s => (!s.studentStatus || s.studentStatus === 'active') && (!scope || scope.canAccessClass(s.deptName, s.className)));
  document.getElementById('stat-students').innerText = (has('students') || has('overview')) ? fmt(activeStus.length) + ' জন' : '—';
  document.getElementById('stat-teachers').innerText = has('teachers') ? fmt(st.teachers.length) + ' জন' : '—';
  const tAtt = st.attendance.filter(a => a.date === today() && (!scope || scope.canAccessClass(a.deptName, a.className)));
  document.getElementById('stat-att-p').innerText = (has('attendance') || has('overview')) ? fmt(tAtt.reduce((s, x) => s + Number(x.presentCount || 0), 0)) : '—';
  document.getElementById('stat-att-a').innerText = (has('attendance') || has('overview')) ? fmt(tAtt.reduce((s, x) => s + Number(x.absentCount || 0), 0)) : '—';

  const onLeave = st.leaves.filter(l => l.active === false);
  document.getElementById('stat-leave-cnt').innerText = (isSuper || has('teachers')) ? fmt(onLeave.length) : '—';
  const ab = document.getElementById('super-leave-alert');
  if (isSuper && onLeave.length) {
    ab.classList.remove('hidden');
    ab.innerHTML = `<b>⚠️ বর্তমানে ছুটিতে আছেন (${fmt(onLeave.length)} জন):</b> ` + onLeave.map(l => `<span class="inline-block bg-white px-2 py-0.5 rounded border mr-1">${esc(l.name)} (${esc(l.leaveType)}: ${esc(l.note)})</span>`).join('');
  } else ab.classList.add('hidden');

  document.getElementById('stat-pending-adm').innerText = has('admissions') ? fmt(st.admissions.filter(a => a.status === 'অপেক্ষমাণ').length) + ' টি' : '—';
  document.getElementById('stat-pending-pay').innerText = has('payments') ? fmt(st.fees.filter(f => f.status === 'অপেক্ষমাণ').length + st.onlineDon.filter(d => d.status === 'অপেক্ষমাণ').length) + ' টি' : '—';
  document.getElementById('stat-pending-cor').innerText = has('corrections') ? fmt(st.corrections.filter(c => c.status === 'অপেক্ষমাণ').length) + ' টি' : '—';

  const canAcc = has('accounts');
  const accRow = document.getElementById('ov-accounts-row');
  if (accRow) accRow.classList.toggle('hidden', !canAcc);
  if (canAcc) {
    let oldN = 0, curI = 0, curO = 0;
    st.accounts.forEach(a => { const v = Number(a.amount || 0); if (a.period === 'পুরাতন') oldN += (a.type === 'আয়' ? v : -v); else a.type === 'আয়' ? curI += v : curO += v; });
    document.getElementById('stat-old-net').innerText = '৳ ' + fmt(oldN);
    document.getElementById('stat-cur-in').innerText = '৳ ' + fmt(curI);
    document.getElementById('stat-cur-out').innerText = '৳ ' + fmt(curO);
    document.getElementById('stat-total-net').innerText = '৳ ' + fmt(oldN + curI - curO);
  }
  document.getElementById('stat-hostel').innerText = has('hostel') ? fmt(st.hostel.length) + ' জন' : '—';
  document.getElementById('stat-donors-count').innerText = has('hostel') ? fmt(st.donors.length) + ' জন' : '—';
  document.getElementById('stat-msg-count').innerText = has('messages') ? fmt(st.messages.length) + ' টি' : '—';
}

export function renderAccounts(st, val) {
  const f = val('acc-filter') || 'সব';
  document.getElementById('acc-list-body').innerHTML = st.accounts.filter(a => f === 'সব' || a.period === f).map(a => `<tr class="border-b"><td class="p-2">${esc(a.date)}</td><td class="p-2">${esc(a.period)}</td><td class="p-2">${esc(a.title)}</td><td class="p-2 font-bold ${a.type==='আয়'?'text-emerald-700':'text-red-600'}">${esc(a.type)}</td><td class="p-2 font-bold">৳ ${fmt(a.amount)}</td><td class="p-2 no-print"><button onclick="app.delItem('accounts','${jsArg(a.id)}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="6" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
}

export function renderOtherAdminTabs(st, isSuper, val) {
  document.getElementById('not-list-body').innerHTML = st.notices.map(n => `<div class="p-3 bg-slate-50 rounded-xl border flex justify-between items-start gap-2"><div><b>${esc(n.title)}</b> (${esc(n.date)}) ${(n.pdfData || n.pdfUrl) ? `<span class="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded text-[10px] font-bold">📄 PDF যুক্ত</span>` : ''}<p class="text-slate-600 mt-1">${esc(n.body)}</p></div><button onclick="app.delItem('notices','${jsArg(n.id)}')" class="text-red-600">মুছুন</button></div>`).join('') || `<p class="text-slate-400">বিজ্ঞপ্তি নেই</p>`;
  document.getElementById('gal-list-body').innerHTML = st.gallery.map(g => {
    const imgSrc = safeMediaSrc(g.image, 'image', 'logo.jpg');
    return `<div class="border rounded-xl overflow-hidden bg-slate-50 flex flex-col"><img src="${esc(imgSrc)}" class="w-full h-28 object-cover" /><div class="p-2 flex justify-between items-center gap-1"><span class="truncate font-semibold">${esc(g.title)}</span><button onclick="app.delItem('gallery','${jsArg(g.id)}')" class="text-red-600">মুছুন</button></div></div>`;
  }).join('') || `<p class="text-slate-400 col-span-full">ছবি নেই</p>`;
  document.getElementById('adm-list-body').innerHTML = st.admissions.map(a => {
    const ph = safeMediaSrc(a.photo, 'image', '');
    return `<div class="p-3 bg-slate-50 border rounded-xl flex flex-wrap gap-3 justify-between items-center"><div class="flex gap-3 items-center">${ph ? `<img src="${esc(ph)}" class="w-14 h-16 object-cover rounded-lg border bg-white" />` : ''}<div><p class="font-bold text-sm">${esc(a.name)} <span class="text-xs px-2 py-0.5 rounded-full ${a.status==='গৃহীত'?'bg-emerald-100 text-emerald-800':'bg-amber-100 text-amber-800'}">${esc(a.status)}</span></p><p>পিতা: ${esc(a.father)} | বিভাগ: ${esc(a.dept)} | মোবাইল: ${esc(a.phone)} | TrxID: <b>${esc(a.payTrx)}</b></p></div></div><div class="space-x-1">${a.status!=='গৃহীত'?`<button onclick="app.approveAdmission('${jsArg(a.id)}')" class="bg-emerald-600 text-white px-2.5 py-1.5 rounded-lg font-bold">গ্রহণ করুন</button>`:''}<button onclick="app.setStatus('admissions','${jsArg(a.id)}','বাতিল')" class="bg-amber-400 px-2 py-1.5 rounded-lg">বাতিল</button><button onclick="app.delItem('admissions','${jsArg(a.id)}')" class="text-red-600 px-2">মুছুন</button></div></div>`;
  }).join('') || `<p class="text-center text-slate-400 py-4">আবেদন নেই</p>`;
  document.getElementById('cor-list-body').innerHTML = st.corrections.map(c => `<tr class="border-b"><td class="p-2"><b>${esc(c.name)}</b> (${esc(c.dakhila)}/${esc(c.roll||'-')})</td><td class="p-2"><b>${esc(c.field)}:</b> <span class="text-red-600 line-through">${esc(c.wrong)}</span> ➔ <b class="text-emerald-700">${esc(c.correct)}</b></td><td class="p-2">${esc(c.phone)}</td><td class="p-2 font-bold">${esc(c.status)}</td><td class="p-2 space-x-1"><button onclick="app.editByDakhila('${jsArg(c.dakhila)}')" class="bg-blue-600 text-white px-2 py-1 rounded">এডিট</button>${c.status!=='সম্পন্ন'?`<button onclick="app.setStatus('correction_requests','${jsArg(c.id)}','সম্পন্ন')" class="bg-emerald-600 text-white px-2 py-1 rounded">সম্পন্ন</button>`:''}<button onclick="app.delItem('correction_requests','${jsArg(c.id)}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
  renderAccounts(st, val);
  document.getElementById('hos-list-body').innerHTML = st.hostel.map(h => `<tr class="border-b"><td class="p-2"><b>${esc(h.name)}</b> (${esc(h.dakhila)})</td><td class="p-2">${esc(h.room)}</td><td class="p-2">${esc(h.fee)}</td><td class="p-2"><button onclick="app.delItem('hostel','${jsArg(h.id)}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="4" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
  document.getElementById('don-list-body').innerHTML = st.donors.map(d => `<tr class="border-b"><td class="p-2">${esc(d.date)}</td><td class="p-2 font-bold">${esc(d.name)}</td><td class="p-2">${esc(d.phone)}</td><td class="p-2">${esc(d.type)}</td><td class="p-2 font-bold text-emerald-700">৳ ${fmt(d.amount)}</td><td class="p-2"><button onclick="app.delItem('donors','${jsArg(d.id)}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="6" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
  document.getElementById('msg-list-body').innerHTML = st.messages.map(m => `<div class="p-3 bg-slate-50 rounded-xl border flex justify-between"><div><p class="font-bold text-sm text-emerald-800">${esc(m.name)} (${esc(m.phone)})</p><p class="text-sm mt-1">${esc(m.text)}</p></div><button onclick="app.delItem('messages','${jsArg(m.id)}')" class="text-xs text-red-600">মুছুন</button></div>`).join('') || `<p class="text-sm text-slate-400 text-center">বার্তা নেই</p>`;

  if (isSuper) {
    const pMap = Object.fromEntries(PERMS);
    document.getElementById('ast-list-body').innerHTML = st.admins.map(a => {
      const lv = st.leaves.find(l => l.email === a.email);
      const isAccActive = a.active !== false;
      const pNames = (a.permissions || []).map(k => pMap[k] || k).join(', ');
      const scopeTxt = [...(a.allowedDepts || []), ...(a.allowedClasses || []).map(x => x.replace('::', ': '))].join(', ') || 'সকল বিভাগ ও জামাত';
      const statusBadge = !isAccActive ? `<span class="text-red-700 font-bold bg-red-100 px-2 py-0.5 rounded">⛔ নিষ্ক্রিয়</span>` : (lv && lv.active === false ? `<span class="text-amber-700 font-bold">ছুটিতে</span>` : `<span class="text-emerald-700 font-bold">সক্রিয়</span>`);
      return `<tr class="border-b"><td class="p-2"><b>${esc(a.name)}</b><br>${esc(a.email)}</td><td class="p-2 text-[11px] max-w-xs">${esc(pNames)}<br><span class="text-blue-700 font-semibold">এলাকা: ${esc(scopeTxt)}</span></td><td class="p-2">${statusBadge}</td><td class="p-2 space-x-1 whitespace-nowrap"><button onclick="app.editAssistantPerms('${jsArg(a.id)}')" class="bg-blue-100 text-blue-800 px-2 py-1 rounded">অনুমতি</button><button onclick="app.toggleAssistantActive('${jsArg(a.id)}',${!isAccActive})" class="${isAccActive?'bg-amber-100 text-amber-800':'bg-emerald-100 text-emerald-800'} px-2 py-1 rounded">${isAccActive?'নিষ্ক্রিয়':'সক্রিয়'}</button><button onclick="app.delItem('admins','${jsArg(a.id)}')" class="text-red-600">মুছুন</button></td></tr>`;
    }).join('') || `<tr><td colspan="4" class="p-3 text-center text-slate-400">কোনো সহকারী এডমিন নেই</td></tr>`;

    const tabAdm = document.getElementById('tab-admins');
    if (tabAdm && !document.getElementById('super-tools-card')) {
      const card = document.createElement('div');
      card.id = 'super-tools-card';
      card.className = 'bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 text-xs';
      card.innerHTML = `
        <div class="flex flex-wrap justify-between items-center gap-2">
          <b class="text-slate-800 text-sm">🛡️ সুপার এডমিন নিরাপত্তা টুলস (ব্যাকআপ ও সিঙ্ক)</b>
          <div class="flex flex-wrap gap-2">
            <button type="button" onclick="app.exportFullBackup()" class="bg-emerald-700 text-white px-3 py-1.5 rounded-lg font-bold">💾 সম্পূর্ণ ডাটাবেজ ব্যাকআপ (JSON)</button>
            <button type="button" onclick="app.syncAllFeeVerifications()" class="bg-blue-700 text-white px-3 py-1.5 rounded-lg font-bold">🔄 ফি যাচাই রেকর্ড সিঙ্ক (একবার চালান)</button>
          </div>
        </div>
        <div class="bg-white p-3 rounded-xl border space-y-1.5">
          <p class="font-bold text-slate-700">📜 সাম্প্রতিক অডিট লগ (সর্বশেষ ২৫টি পরিবর্তন):</p>
          <div id="audit-logs-body" class="max-h-48 overflow-y-auto space-y-1 text-[11px]"></div>
        </div>`;
      tabAdm.appendChild(card);
    }
    const alBox = document.getElementById('audit-logs-body');
    if (alBox) {
      alBox.innerHTML = (st.auditLogs || []).slice(0, 25).map(l => `<div class="p-1.5 bg-slate-50 rounded border flex flex-wrap justify-between gap-1"><span><b>${esc(l.action)}</b> (${esc(l.targetCol)}${l.details ? `: ${esc(l.details)}` : ''})</span><span class="text-slate-500">${esc(l.actorEmail)} • ${new Date(l.createdAt || 0).toLocaleString('bn-BD', { timeZone: 'Asia/Dhaka' })}</span></div>`).join('') || `<p class="text-slate-400">এখনো কোনো অডিট লগ নেই</p>`;
    }
  }
}
