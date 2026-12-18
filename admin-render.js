import { esc, fmt, today } from "./fb.js";

export const PERMS = [
  ['overview','ড্যাশবোর্ড'], ['attendance','শিক্ষার্থীদের হাজিরা'], ['students','শিক্ষার্থী ম্যানেজমেন্ট'],
  ['teachers','শিক্ষক ম্যানেজমেন্ট'], ['results','ফলাফল তৈরি'], ['media','বিজ্ঞপ্তি ও গ্যালারি'],
  ['admissions','ভর্তি আবেদন'], ['payments','বেতন ও দান যাচাই'], ['corrections','সংশোধন আবেদন'],
  ['accounts','হিসাব-নিকাশ'], ['hostel','হোস্টেল ও দাতা'], ['messages','বার্তা'], ['settings','সেটিংস']
];

export function renderOverview(st, isSuper) {
  document.getElementById('stat-students').innerText = fmt(st.students.length) + ' জন';
  document.getElementById('stat-teachers').innerText = fmt(st.teachers.length) + ' জন';
  const tAtt = st.attendance.filter(a => a.date === today());
  document.getElementById('stat-att-p').innerText = fmt(tAtt.reduce((s, x) => s + Number(x.presentCount || 0), 0));
  document.getElementById('stat-att-a').innerText = fmt(tAtt.reduce((s, x) => s + Number(x.absentCount || 0), 0));
  const onLeave = st.leaves.filter(l => l.active === false);
  document.getElementById('stat-leave-cnt').innerText = fmt(onLeave.length);
  const ab = document.getElementById('super-leave-alert');
  if (isSuper && onLeave.length) {
    ab.classList.remove('hidden');
    ab.innerHTML = `<b>⚠️ বর্তমানে ছুটিতে আছেন (${fmt(onLeave.length)} জন):</b> ` + onLeave.map(l => `<span class="inline-block bg-white px-2 py-0.5 rounded border mr-1">${esc(l.name)} (${esc(l.leaveType)}: ${esc(l.note)})</span>`).join('');
  } else ab.classList.add('hidden');

  document.getElementById('stat-pending-adm').innerText = fmt(st.admissions.filter(a => a.status === 'অপেক্ষমাণ').length) + ' টি';
  document.getElementById('stat-pending-pay').innerText = fmt(st.fees.filter(f => f.status === 'অপেক্ষমাণ').length + st.onlineDon.filter(d => d.status === 'অপেক্ষমাণ').length) + ' টি';
  document.getElementById('stat-pending-cor').innerText = fmt(st.corrections.filter(c => c.status === 'অপেক্ষমাণ').length) + ' টি';
  let oldN = 0, curI = 0, curO = 0;
  st.accounts.forEach(a => { const v = Number(a.amount || 0); if (a.period === 'পুরাতন') oldN += (a.type === 'আয়' ? v : -v); else a.type === 'আয়' ? curI += v : curO += v; });
  document.getElementById('stat-old-net').innerText = '৳ ' + fmt(oldN);
  document.getElementById('stat-cur-in').innerText = '৳ ' + fmt(curI);
  document.getElementById('stat-cur-out').innerText = '৳ ' + fmt(curO);
  document.getElementById('stat-total-net').innerText = '৳ ' + fmt(oldN + curI - curO);
  document.getElementById('stat-hostel').innerText = fmt(st.hostel.length) + ' জন';
  document.getElementById('stat-donors-count').innerText = fmt(st.donors.length) + ' জন';
  document.getElementById('stat-msg-count').innerText = fmt(st.messages.length) + ' টি';
}

export function renderAccounts(st, val) {
  const f = val('acc-filter') || 'সব';
  document.getElementById('acc-list-body').innerHTML = st.accounts.filter(a => f === 'সব' || a.period === f).map(a => `<tr class="border-b"><td class="p-2">${esc(a.date)}</td><td class="p-2">${esc(a.period)}</td><td class="p-2">${esc(a.title)}</td><td class="p-2 font-bold ${a.type==='আয়'?'text-emerald-700':'text-red-600'}">${esc(a.type)}</td><td class="p-2 font-bold">৳ ${fmt(a.amount)}</td><td class="p-2 no-print"><button onclick="app.delItem('accounts','${a.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="6" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
}

export function renderOtherAdminTabs(st, isSuper, val) {
  document.getElementById('not-list-body').innerHTML = st.notices.map(n => `<div class="p-3 bg-slate-50 rounded-xl border flex justify-between items-start gap-2"><div><b>${esc(n.title)}</b> (${esc(n.date)})<p class="text-slate-600 mt-1">${esc(n.body)}</p></div><button onclick="app.delItem('notices','${n.id}')" class="text-red-600">মুছুন</button></div>`).join('') || `<p class="text-slate-400">বিজ্ঞপ্তি নেই</p>`;
  document.getElementById('gal-list-body').innerHTML = st.gallery.map(g => `<div class="border rounded-xl overflow-hidden bg-slate-50 flex flex-col"><img src="${g.image}" class="w-full h-28 object-cover" /><div class="p-2 flex justify-between items-center gap-1"><span class="truncate font-semibold">${esc(g.title)}</span><button onclick="app.delItem('gallery','${g.id}')" class="text-red-600">মুছুন</button></div></div>`).join('') || `<p class="text-slate-400 col-span-full">ছবি নেই</p>`;
  document.getElementById('adm-list-body').innerHTML = st.admissions.map(a => `<div class="p-3 bg-slate-50 border rounded-xl flex flex-wrap gap-3 justify-between items-center"><div class="flex gap-3 items-center">${a.photo ? `<img src="${a.photo}" class="w-14 h-16 object-cover rounded-lg border bg-white" />` : ''}<div><p class="font-bold text-sm">${esc(a.name)} <span class="text-xs px-2 py-0.5 rounded-full ${a.status==='গৃহীত'?'bg-emerald-100 text-emerald-800':'bg-amber-100 text-amber-800'}">${esc(a.status)}</span></p><p>পিতা: ${esc(a.father)} | বিভাগ: ${esc(a.dept)} | মোবাইল: ${esc(a.phone)} | TrxID: <b>${esc(a.payTrx)}</b></p></div></div><div class="space-x-1">${a.status!=='গৃহীত'?`<button onclick="app.approveAdmission('${a.id}')" class="bg-emerald-600 text-white px-2.5 py-1.5 rounded-lg font-bold">গ্রহণ করুন</button>`:''}<button onclick="app.setStatus('admissions','${a.id}','বাতিল')" class="bg-amber-400 px-2 py-1.5 rounded-lg">বাতিল</button><button onclick="app.delItem('admissions','${a.id}')" class="text-red-600 px-2">মুছুন</button></div></div>`).join('') || `<p class="text-center text-slate-400 py-4">আবেদন নেই</p>`;
  document.getElementById('fee-adm-body').innerHTML = st.fees.map(f => `<tr class="border-b"><td class="p-2"><b>${esc(f.name)}</b> (${esc(f.dakhila)}/${esc(f.roll||'-')})</td><td class="p-2">${esc(f.month)} (${esc(f.className)})</td><td class="p-2">৳${fmt(f.amount)} (${esc(f.trxId)})</td><td class="p-2 font-bold">${esc(f.status)}</td><td class="p-2 space-x-1">${f.status!=='পরিশোধিত'?`<button onclick="app.verifyFee('${f.id}')" class="bg-emerald-600 text-white px-2 py-1 rounded">নিশ্চিত</button>`:''}<button onclick="app.delItem('fee_payments','${f.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
  document.getElementById('don-adm-body').innerHTML = st.onlineDon.map(d => `<tr class="border-b"><td class="p-2"><b>${esc(d.name)}</b> (${esc(d.phone)})</td><td class="p-2">${esc(d.type)}</td><td class="p-2">৳${fmt(d.amount)} (${esc(d.trxId)})</td><td class="p-2 font-bold">${esc(d.status)}</td><td class="p-2 space-x-1">${d.status!=='গৃহীত'?`<button onclick="app.verifyOnlineDon('${d.id}')" class="bg-emerald-600 text-white px-2 py-1 rounded">নিশ্চিত</button>`:''}<button onclick="app.delItem('online_donations','${d.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
  document.getElementById('cor-list-body').innerHTML = st.corrections.map(c => `<tr class="border-b"><td class="p-2"><b>${esc(c.name)}</b> (${esc(c.dakhila)}/${esc(c.roll||'-')})</td><td class="p-2"><b>${esc(c.field)}:</b> <span class="text-red-600 line-through">${esc(c.wrong)}</span> ➔ <b class="text-emerald-700">${esc(c.correct)}</b></td><td class="p-2">${esc(c.phone)}</td><td class="p-2 font-bold">${esc(c.status)}</td><td class="p-2 space-x-1"><button onclick="app.editByDakhila('${esc(c.dakhila)}')" class="bg-blue-600 text-white px-2 py-1 rounded">এডিট</button>${c.status!=='সম্পন্ন'?`<button onclick="app.setStatus('correction_requests','${c.id}','সম্পন্ন')" class="bg-emerald-600 text-white px-2 py-1 rounded">সম্পন্ন</button>`:''}<button onclick="app.delItem('correction_requests','${c.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
  renderAccounts(st, val);
  document.getElementById('hos-list-body').innerHTML = st.hostel.map(h => `<tr class="border-b"><td class="p-2"><b>${esc(h.name)}</b> (${esc(h.dakhila)})</td><td class="p-2">${esc(h.room)}</td><td class="p-2">${esc(h.fee)}</td><td class="p-2"><button onclick="app.delItem('hostel','${h.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="4" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
  document.getElementById('don-list-body').innerHTML = st.donors.map(d => `<tr class="border-b"><td class="p-2">${esc(d.date)}</td><td class="p-2 font-bold">${esc(d.name)}</td><td class="p-2">${esc(d.phone)}</td><td class="p-2">${esc(d.type)}</td><td class="p-2 font-bold text-emerald-700">৳ ${fmt(d.amount)}</td><td class="p-2"><button onclick="app.delItem('donors','${d.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="6" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
  document.getElementById('msg-list-body').innerHTML = st.messages.map(m => `<div class="p-3 bg-slate-50 rounded-xl border flex justify-between"><div><p class="font-bold text-sm text-emerald-800">${esc(m.name)} (${esc(m.phone)})</p><p class="text-sm mt-1">${esc(m.text)}</p></div><button onclick="app.delItem('messages','${m.id}')" class="text-xs text-red-600">মুছুন</button></div>`).join('') || `<p class="text-sm text-slate-400 text-center">বার্তা নেই</p>`;
  if (isSuper) {
    const pMap = Object.fromEntries(PERMS);
    document.getElementById('ast-list-body').innerHTML = st.admins.map(a => { const lv = st.leaves.find(l => l.email === a.email); const pNames = (a.permissions || []).map(k => pMap[k] || k).join(', '); return `<tr class="border-b"><td class="p-2"><b>${esc(a.name)}</b><br>${esc(a.email)}</td><td class="p-2 text-[11px] max-w-xs">${esc(pNames)}</td><td class="p-2">${lv && lv.active===false ? `<span class="text-red-600 font-bold">ছুটিতে (${esc(lv.leaveType)})</span>` : `<span class="text-emerald-700 font-bold">সক্রিয়</span>`}</td><td class="p-2 space-x-1"><button onclick="app.editAssistantPerms('${a.id}')" class="bg-blue-100 text-blue-800 px-2 py-1 rounded">অনুমতি</button><button onclick="app.delItem('admins','${a.id}')" class="text-red-600">বাতিল</button></td></tr>`; }).join('') || `<tr><td colspan="4" class="p-3 text-center text-slate-400">কোনো সহকারী এডমিন নেই</td></tr>`;
  }
                                                                                                                                                                                                             }
