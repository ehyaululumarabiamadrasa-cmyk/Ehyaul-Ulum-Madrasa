import { db, esc, jsArg, fmt, today, toast, writeAuditLog, syncFeeVerificationByPair } from "./fb.js";
import { collection, doc, addDoc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { showPayReceipt } from "./admin-pay-rec.js";

const MONTHS = ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
const norm = s => String(s ?? '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).trim().toLowerCase();
const toBn = n => String(n).replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[d]);

export function setupPayments(st, ctx) {
  let selDept = null, selCls = '', selMonth = MONTHS[new Date().getMonth()], selYear = toBn(new Date().getFullYear());
  let paySet = { dueDay: 'প্রতি মাসের ৫ তারিখ', defaultFee: '', recPrefix: 'R-', nextRec: 101, collectorName: '', recNote: 'রশিদটি যত্নসহকারে সংরক্ষণ করুন।' };
  let paySetLoaded = false;

  document.getElementById('cdon-date').value = today();

  async function loadPaySettings() {
    if (!ctx.hasPerm || !ctx.hasPerm('payments')) return;
    try {
      const snap = await getDoc(doc(db, 'public_info', 'pay_settings'));
      if (snap.exists()) paySet = { ...paySet, ...snap.data() };
      paySetLoaded = true;
      document.getElementById('pset-due-day').value = paySet.dueDay || ''; document.getElementById('pset-def-fee').value = paySet.defaultFee || '';
      document.getElementById('pset-rec-prefix').value = paySet.recPrefix || ''; document.getElementById('pset-next-rec').value = paySet.nextRec || 101;
      document.getElementById('pset-collector').value = paySet.collectorName || ''; document.getElementById('pset-note').value = paySet.recNote || '';
      suggestDonReceipt();
    } catch (e) {}
  }

  const nextReceiptStr = () => `${paySet.recPrefix || ''}${paySet.nextRec || 101}`;
  function suggestDonReceipt() { const el = document.getElementById('cdon-receipt'); if (el && !el.value) el.value = nextReceiptStr(); const col = document.getElementById('cdon-collector'); if (col && !col.value) col.value = paySet.collectorName || ''; }

  async function bumpReceipt() {
    const num = Number(paySet.nextRec || 101);
    if (!isNaN(num)) { paySet.nextRec = num + 1; await setDoc(doc(db, 'public_info', 'pay_settings'), { nextRec: paySet.nextRec }, { merge: true }); const el = document.getElementById('pset-next-rec'); if (el) el.value = paySet.nextRec; }
  }

  document.getElementById('pay-settings-form').addEventListener('submit', async e => {
    e.preventDefault();
    paySet = { dueDay: ctx.val('pset-due-day'), defaultFee: ctx.val('pset-def-fee'), recPrefix: ctx.val('pset-rec-prefix'), nextRec: Number(ctx.val('pset-next-rec') || 101), collectorName: ctx.val('pset-collector'), recNote: ctx.val('pset-note') };
    await setDoc(doc(db, 'public_info', 'pay_settings'), paySet, { merge: true });
    await writeAuditLog('বেতন সেটিংস আপডেট', 'public_info', 'pay_settings');
    toast('বেতন ও রশিদ সেটিংস সেভ হয়েছে!'); suggestDonReceipt();
  });

  document.getElementById('cash-fee-form').addEventListener('submit', async e => {
    e.preventDefault();
    const sid = ctx.val('cf-stu-id'), s = st.students.find(x => x.id === sid); if (!s) return;
    const dt = ctx.val('cf-date') || today(), recNo = ctx.val('cf-receipt'), m = ctx.val('cf-month'), yr = ctx.val('cf-year'), amt = Number(ctx.val('cf-amount')), colName = ctx.val('cf-collector'), note = ctx.val('cf-note'), method = ctx.val('cf-method') || 'হাতে নগদ';
    const recData = { studentId: sid, name: s.name, dakhila: s.dakhila, roll: s.roll || '', deptName: s.deptName || '', className: s.className || '', month: m, year: yr, amount: amt, receiptNo: recNo, collectionDate: dt, date: dt, collectorName: colName, note, method, isManual: true, trxId: recNo, status: 'পরিশোধিত', recorded: true, createdAt: Date.now() };
    const docRef = await addDoc(collection(db, 'fee_payments'), recData);
    await addDoc(collection(db, 'accounts'), { date: dt, title: `মাসিক বেতন (${method}) - ${s.name} (${m} ${yr}, রশিদ: ${recNo})`, period: 'বর্তমান', type: 'আয়', amount: amt, createdAt: Date.now() });
    await syncFeeVerificationByPair(s.dakhila, s.roll || '', [{ id: docRef.id, ...recData }, ...st.fees]);
    await writeAuditLog('নগদ বেতন আদায়', 'fee_payments', docRef.id, `${s.name} (${m} ${yr}) ৳${amt}`);
    await bumpReceipt(); document.getElementById('cash-fee-modal').classList.add('hidden');
    toast('বেতন সংরক্ষিত হয়েছে!'); await ctx.loadAll(); showPayReceipt({ id: docRef.id, ...recData }, 'বেতন', paySet);
  });

  document.getElementById('cash-don-form').addEventListener('submit', async e => {
    e.preventDefault();
    const dt = ctx.val('cdon-date') || today(), recNo = ctx.val('cdon-receipt'), name = ctx.val('cdon-name'), phone = ctx.val('cdon-phone'), type = ctx.val('cdon-type'), method = ctx.val('cdon-method') || 'হাতে নগদ', m = ctx.val('cdon-month'), yr = ctx.val('cdon-year'), amt = Number(ctx.val('cdon-amount')), colName = ctx.val('cdon-collector');
    const recData = { name, phone, type, month: m, year: yr, amount: amt, receiptNo: recNo, collectionDate: dt, date: dt, collectorName: colName, method, isManual: true, trxId: recNo, status: 'গৃহীত', recorded: true, createdAt: Date.now() };
    const docRef = await addDoc(collection(db, 'online_donations'), recData);
    await addDoc(collection(db, 'donors'), { date: dt, name, phone, type: `${type} (${method}, ${m} ${yr})`, amount: amt, createdAt: Date.now() });
    await addDoc(collection(db, 'accounts'), { date: dt, title: `${type} (${method}) - ${name} (রশিদ: ${recNo})`, period: 'বর্তমান', type: 'আয়', amount: amt, createdAt: Date.now() });
    await writeAuditLog('নগদ/ব্যাংক চাঁদা এন্ট্রি', 'online_donations', docRef.id, `${name} ৳${amt}`);
    await bumpReceipt(); e.target.reset(); document.getElementById('cdon-date').value = today();
    toast('দান/চাঁদা সংরক্ষিত হয়েছে!'); await ctx.loadAll(); suggestDonReceipt(); showPayReceipt({ id: docRef.id, ...recData }, 'চাঁদা', paySet);
  });

  function matchMY(f, m, y) { if (f.month === m && (!f.year || norm(f.year) === norm(y))) return true; const lm = norm(f.month); return lm.includes(norm(m)) && lm.includes(norm(y)); }

  function renderPayDepts() {
    document.getElementById('pay-cur-my-label').innerText = `${selMonth} ${selYear}`;
    const depts = st.departments.filter(d => ctx.canAccessDept(d.name));
    document.getElementById('pay-dept-view').innerHTML = depts.map(d => {
      const cnt = st.students.filter(s => (!s.studentStatus || s.studentStatus === 'active') && s.deptName === d.name && ctx.canAccessClass(d.name, s.className)).length;
      return `<div onclick="app.selectPayDept('${jsArg(d.id)}')" class="cursor-pointer p-4 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-2xl transition"><h4 class="font-bold text-emerald-900">${esc(d.name)}</h4><p class="text-xs text-slate-600">জামাত: ${(d.classes||[]).filter(c => ctx.canAccessClass(d.name, c)).length} টি | ছাত্র: ${fmt(cnt)} জন</p></div>`;
    }).join('');
  }

  function renderPayClasses() {
    if (!selDept) return;
    document.getElementById('pay-sel-dept-title').innerText = selDept.name;
    const classes = (selDept.classes || []).filter(c => ctx.canAccessClass(selDept.name, c));
    document.getElementById('pay-class-grid').innerHTML = classes.map(c => {
      const cnt = st.students.filter(s => (!s.studentStatus || s.studentStatus === 'active') && s.deptName === selDept.name && s.className === c).length;
      return `<div onclick="app.selectPayClass('${jsArg(c)}')" class="cursor-pointer p-4 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-2xl transition"><h4 class="font-bold text-blue-900">${esc(c)}</h4><p class="text-xs text-slate-600">শিক্ষার্থী: ${fmt(cnt)} জন</p></div>`;
    }).join('') || `<p class="col-span-full text-xs text-slate-500">কোনো জামাত নেই</p>`;
  }

  function renderPayClassView() {
    if (!selDept || !selCls) return;
    document.getElementById('pay-cur-my-label').innerText = `${selMonth} ${selYear}`;
    document.getElementById('pay-sel-cls-title').innerText = `${selDept.name} ➔ ${selCls} (${selMonth} ${selYear})`;
    const list = st.students.filter(s => (!s.studentStatus || s.studentStatus === 'active') && s.deptName === selDept.name && s.className === selCls);
    let paidCnt = 0;
    document.getElementById('pay-stu-tbody').innerHTML = list.map(s => {
      const rec = st.fees.find(f => (f.studentId === s.id || norm(f.dakhila) === norm(s.dakhila)) && matchMY(f, selMonth, selYear));
      const isPaid = rec && rec.status === 'পরিশোধিত'; if (isPaid) paidCnt++;
      const statusHtml = isPaid ? `<span class="text-emerald-700 font-bold">🟢 পরিশোধিত</span><br><span class="text-[10px] text-slate-500">রশিদ: ${esc(rec.receiptNo || rec.trxId)} (${esc(rec.collectionDate || rec.date)})</span>` : rec ? `<span class="text-amber-600 font-bold">🟡 অপেক্ষমাণ</span>` : `<span class="text-red-600 font-bold">🔴 বকেয়া</span>`;
      return `<tr class="border-b"><td class="p-2">ফরম: <b>${esc(s.dakhila)}</b><br>রোল: ${esc(s.roll||'-')}</td><td class="p-2 font-bold">${esc(s.name)}</td><td class="p-2 font-semibold text-emerald-800">${esc(s.monthlyFee || paySet.defaultFee || '-')}</td><td class="p-2">${statusHtml}</td>
        <td class="p-2 space-x-1 whitespace-nowrap">${isPaid ? `<button onclick="app.openFeeReceipt('${jsArg(rec.id)}')" class="bg-emerald-100 text-emerald-800 px-2 py-1 rounded font-bold">🧾 রশিদ</button>` : `<button onclick="app.openCashFeeModal('${jsArg(s.id)}')" class="bg-emerald-700 text-white px-2.5 py-1 rounded font-bold">💵 বেতন আদায়</button>`}<button onclick="app.openStuFeeHist('${jsArg(s.id)}')" class="bg-blue-100 text-blue-800 px-2 py-1 rounded">📜 ইতিহাস</button></td></tr>`;
    }).join('') || `<tr><td colspan="5" class="p-4 text-center text-slate-400">এই জামাতে কোনো শিক্ষার্থী নেই</td></tr>`;
    document.getElementById('pay-cls-summary').innerText = `মোট: ${fmt(list.length)} | পরিশোধিত: ${fmt(paidCnt)} | বকেয়া: ${fmt(list.length - paidCnt)}`;

    const clsHist = st.fees.filter(f => norm(f.className) === norm(selCls) || list.some(s => norm(s.dakhila) === norm(f.dakhila)));
    document.getElementById('pay-cls-history-tbody').innerHTML = clsHist.map(f => `<tr class="border-b"><td class="p-2">${esc(f.collectionDate || f.date || '-')}<br>রশিদ: <b>${esc(f.receiptNo || f.trxId)}</b></td><td class="p-2 font-bold">${esc(f.name)}</td><td class="p-2">${esc(f.month)} ${esc(f.year||'')}</td><td class="p-2 font-bold text-emerald-800">৳ ${fmt(f.amount)} (${esc(f.method||'')})</td><td class="p-2">${esc(f.collectorName || '-')}</td><td class="p-2 space-x-1"><button onclick="app.openFeeReceipt('${jsArg(f.id)}')" class="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">রশিদ</button><button onclick="app.delItem('fee_payments','${jsArg(f.id)}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="6" class="p-3 text-center text-slate-400">কোনো ইতিহাস নেই</td></tr>`;
  }

  function renderCashDonHistory() { document.getElementById('cash-don-history').innerHTML = st.onlineDon.filter(d => d.isManual || d.method === 'হাতে নগদ').map(d => `<tr class="border-b"><td class="p-2">${esc(d.collectionDate||d.date)}<br>রশিদ: <b>${esc(d.receiptNo||d.trxId)}</b></td><td class="p-2 font-bold">${esc(d.name)}<br>${esc(d.phone||'')}</td><td class="p-2">${esc(d.type)} (${esc(d.method||'')})<br>${esc(d.month||'')} ${esc(d.year||'')}</td><td class="p-2 font-bold text-emerald-800">৳ ${fmt(d.amount)}</td><td class="p-2">${esc(d.collectorName||'-')}</td><td class="p-2 space-x-1"><button onclick="app.openDonReceipt('${jsArg(d.id)}')" class="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">রশিদ</button><button onclick="app.delItem('online_donations','${jsArg(d.id)}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="6" class="p-3 text-center text-slate-400">কোনো এন্ট্রি নেই</td></tr>`; }
  function renderOnlineVerify() {
    document.getElementById('pay-v-badge').innerText = st.fees.filter(f => f.status === 'অপেক্ষমাণ').length + st.onlineDon.filter(d => d.status === 'অপেক্ষমাণ').length;
    document.getElementById('fee-adm-body').innerHTML = st.fees.filter(f => !f.isManual && f.method !== 'হাতে নগদ').map(f => `<tr class="border-b"><td class="p-2"><b>${esc(f.name)}</b> (${esc(f.dakhila)}/${esc(f.roll||'-')})</td><td class="p-2">${esc(f.month)} (${esc(f.className)})</td><td class="p-2">৳${fmt(f.amount)} (${esc(f.method||'')} • ${esc(f.trxId)})</td><td class="p-2 font-bold">${esc(f.status)}</td><td class="p-2 space-x-1">${f.status!=='পরিশোধিত'?`<button onclick="app.verifyFee('${jsArg(f.id)}')" class="bg-emerald-600 text-white px-2 py-1 rounded">নিশ্চিত</button>`:`<button onclick="app.openFeeReceipt('${jsArg(f.id)}')" class="bg-emerald-100 text-emerald-800 px-2 py-1 rounded">রশিদ</button>`}<button onclick="app.delItem('fee_payments','${jsArg(f.id)}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">অনলাইন বেতন নেই</td></tr>`;
    document.getElementById('don-adm-body').innerHTML = st.onlineDon.filter(d => !d.isManual && d.method !== 'হাতে নগদ').map(d => `<tr class="border-b"><td class="p-2"><b>${esc(d.name)}</b> (${esc(d.phone)})</td><td class="p-2">${esc(d.type)}</td><td class="p-2">৳${fmt(d.amount)} (${esc(d.method||'')} • ${esc(d.trxId)})</td><td class="p-2 font-bold">${esc(d.status)}</td><td class="p-2 space-x-1">${d.status!=='গৃহীত'?`<button onclick="app.verifyOnlineDon('${jsArg(d.id)}')" class="bg-emerald-600 text-white px-2 py-1 rounded">নিশ্চিত</button>`:`<button onclick="app.openDonReceipt('${jsArg(d.id)}')" class="bg-emerald-100 text-emerald-800 px-2 py-1 rounded">রশিদ</button>`}<button onclick="app.delItem('online_donations','${jsArg(d.id)}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">অনলাইন দান নেই</td></tr>`;
  }

  Object.assign(window.app, {
    switchPayTab: t => { ['class','don','verify','set'].forEach(k => { document.getElementById('pay-panel-' + k).classList.toggle('hidden', k !== t); document.getElementById('pay-btn-' + k).className = `px-3.5 py-2 rounded-xl font-bold ${k===t?'bg-emerald-700 text-white':'bg-slate-100 text-slate-700'}`; }); if (t === 'don') suggestDonReceipt(); },
    showPayDepts: () => { document.getElementById('pay-dept-view').classList.remove('hidden'); document.getElementById('pay-class-view').classList.add('hidden'); document.getElementById('pay-stu-view').classList.add('hidden'); renderPayDepts(); },
    selectPayDept: id => { selDept = st.departments.find(d => d.id === id); if (!selDept) return; document.getElementById('pay-dept-view').classList.add('hidden'); document.getElementById('pay-class-view').classList.remove('hidden'); document.getElementById('pay-stu-view').classList.add('hidden'); renderPayClasses(); },
    backToPayClasses: () => { document.getElementById('pay-class-view').classList.remove('hidden'); document.getElementById('pay-stu-view').classList.add('hidden'); renderPayClasses(); },
    selectPayClass: cls => { selCls = cls; document.getElementById('pay-class-view').classList.add('hidden'); document.getElementById('pay-stu-view').classList.remove('hidden'); renderPayClassView(); },
    openMonthYearModal: () => { document.getElementById('my-month-sel').value = selMonth; document.getElementById('my-year-sel').value = selYear; document.getElementById('month-year-modal').classList.remove('hidden'); },
    applyMonthYear: () => { selMonth = ctx.val('my-month-sel'); selYear = ctx.val('my-year-sel') || '২০২৬'; document.getElementById('month-year-modal').classList.add('hidden'); renderPayDepts(); if (!document.getElementById('pay-stu-view').classList.contains('hidden')) renderPayClassView(); },
    openCashFeeModal: sid => {
      const s = st.students.find(x => x.id === sid); if (!s) return;
      document.getElementById('cf-stu-id').value = s.id; document.getElementById('cf-dept').value = s.deptName || ''; document.getElementById('cf-class').value = s.className || '';
      document.getElementById('cf-stu-info').innerText = `${s.name} | ফরম: ${s.dakhila} | জামাত: ${s.className}`;
      document.getElementById('cf-receipt').value = nextReceiptStr(); document.getElementById('cf-date').value = today();
      document.getElementById('cf-month').value = selMonth; document.getElementById('cf-year').value = selYear;
      document.getElementById('cf-amount').value = String(s.monthlyFee || paySet.defaultFee || '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/[^0-9]/g, '');
      document.getElementById('cf-collector').value = paySet.collectorName || '';
      document.getElementById('cash-fee-modal').classList.remove('hidden');
    },
    openStuFeeHist: sid => {
      const s = st.students.find(x => x.id === sid); if (!s) return;
      document.getElementById('sfh-title').innerText = `📜 ${s.name} (${s.dakhila}) — বেতনের ইতিহাস`;
      const list = st.fees.filter(f => f.studentId === s.id || norm(f.dakhila) === norm(s.dakhila));
      document.getElementById('sfh-body').innerHTML = list.length ? list.map(f => `<div class="p-2.5 bg-slate-50 rounded-xl border flex justify-between items-center"><div><b>${esc(f.month)} ${esc(f.year||'')}</b> — ৳ ${fmt(f.amount)} (${esc(f.method||'অনলাইন')})<br><span class="text-slate-500">রশিদ/Trx: ${esc(f.receiptNo||f.trxId)} | তারিখ: ${esc(f.collectionDate||f.date)} | আদায়কারী: ${esc(f.collectorName||'-')}</span></div><button onclick="app.openFeeReceipt('${jsArg(f.id)}')" class="bg-emerald-100 text-emerald-800 px-2 py-1 rounded font-bold">রশিদ</button></div>`).join('') : `<p class="text-slate-400 text-center py-4">কোনো বেতনের ইতিহাস নেই</p>`;
      document.getElementById('stu-fee-hist-modal').classList.remove('hidden');
    },
    openFeeReceipt: id => { const f = st.fees.find(x => x.id === id); if (f) showPayReceipt(f, 'বেতন', paySet); },
    openDonReceipt: id => { const d = st.onlineDon.find(x => x.id === id); if (d) showPayReceipt(d, 'চাঁদা', paySet); }
  });

  return {
    refreshPayments: async () => { if (!paySetLoaded) await loadPaySettings(); renderPayDepts(); if (!document.getElementById('pay-stu-view').classList.contains('hidden')) renderPayClassView(); renderCashDonHistory(); renderOnlineVerify(); },
    openPaymentsTab: async () => { if (!paySetLoaded) await loadPaySettings(); window.app.switchPayTab('class'); window.app.showPayDepts(); }
  };
}
