import { auth, db, SUPER_ADMIN, esc, fmt, today, toast, fetchCol, createSecondaryAuthUser, compressPhoto } from "./fb.js";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { collection, doc, addDoc, getDoc, setDoc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const st = { students:[], teachers:[], hostel:[], donors:[], accounts:[], admissions:[], fees:[], onlineDon:[], corrections:[], results:[], messages:[], admins:[], notices:[], gallery:[] };
let isSuper = false;

export function setupAdmin(reloadPublic, reloadMedia) {
  document.getElementById('acc-date').value = today();
  document.getElementById('don-date').value = today();
  document.getElementById('not-date').value = today();

  onAuthStateChanged(auth, async user => {
    const adminLinks = document.getElementById('drawer-admin-links');
    const superBtn = document.getElementById('nav-super-only');
    if (!user) {
      isSuper = false;
      adminLinks.classList.add('hidden');
      superBtn.classList.add('hidden');
      document.getElementById('admin-login-box').classList.remove('hidden');
      document.getElementById('admin-panel').classList.add('hidden');
      return;
    }
    const email = (user.email || '').toLowerCase();
    isSuper = (email === SUPER_ADMIN);
    if (!isSuper) {
      const admSnap = await getDoc(doc(db, 'admins', email));
      if (!admSnap.exists()) {
        await signOut(auth);
        document.getElementById('login-error').innerText = 'আপনার এডমিন অনুমতি নেই!';
        return;
      }
    }
    adminLinks.classList.remove('hidden');
    superBtn.classList.toggle('hidden', !isSuper);
    document.getElementById('admin-login-box').classList.add('hidden');
    document.getElementById('admin-panel').classList.remove('hidden');
    document.getElementById('admin-user-email').innerText = 'লগইন: ' + email;
    document.getElementById('admin-role-badge').innerText = isSuper ? 'সুপার এডমিন' : 'সহকারী এডমিন';
    loadAllAdminData();
  });

  document.getElementById('login-form').addEventListener('submit', async e => {
    e.preventDefault();
    document.getElementById('login-error').innerText = '';
    try {
      await signInWithEmailAndPassword(auth, document.getElementById('login-email').value.trim(), document.getElementById('login-pass').value);
      toast('এডমিন লগইন সফল!');
    } catch (err) { document.getElementById('login-error').innerText = 'ইমেইল বা পাসওয়ার্ড ভুল!'; }
  });

  async function add(col, data, form, resetDate = null) {
    try {
      await addDoc(collection(db, col), { ...data, createdAt: Date.now() });
      form.reset(); if (resetDate) document.getElementById(resetDate).value = today();
      toast('সংরক্ষিত হয়েছে!'); loadAllAdminData();
      if ((col === 'notices' || col === 'gallery') && reloadMedia) reloadMedia();
    } catch (e) { toast('সংরক্ষণ ব্যর্থ!', true); }
  }

  document.getElementById('notice-form').addEventListener('submit', e => {
    e.preventDefault();
    add('notices', { date: val('not-date'), title: val('not-title'), body: val('not-body') }, e.target, 'not-date');
  });

  document.getElementById('gallery-form').addEventListener('submit', async e => {
    e.preventDefault();
    const file = document.getElementById('gal-photo').files[0];
    if (!file) return;
    try {
      toast('ছবি আপলোড হচ্ছে...');
      const image = await compressPhoto(file, 720);
      await add('gallery', { title: val('gal-title'), image }, e.target);
    } catch (err) { toast('ছবি আপলোড ব্যর্থ!', true); }
  });

  document.getElementById('student-form').addEventListener('submit', e => { e.preventDefault(); add('students', { name:val('stu-name'), father:val('stu-father'), dakhila:val('stu-dakhila'), roll:val('stu-roll'), className:val('stu-class'), phone:val('stu-phone') }, e.target); });
  document.getElementById('teacher-form').addEventListener('submit', e => { e.preventDefault(); add('teachers', { name:val('tch-name'), role:val('tch-role'), phone:val('tch-phone'), salary:Number(val('tch-salary')) }, e.target); });
  document.getElementById('account-form').addEventListener('submit', e => { e.preventDefault(); add('accounts', { date:val('acc-date'), title:val('acc-title'), period:val('acc-period'), type:val('acc-type'), amount:Number(val('acc-amount')) }, e.target, 'acc-date'); });
  document.getElementById('hostel-form').addEventListener('submit', e => { e.preventDefault(); add('hostel', { name:val('hos-name'), dakhila:val('hos-dakhila'), room:val('hos-room'), fee:val('hos-fee') }, e.target); });
  document.getElementById('donor-form').addEventListener('submit', e => { e.preventDefault(); add('donors', { date:val('don-date'), name:val('don-name'), phone:val('don-phone'), type:val('don-type'), amount:Number(val('don-amount')) }, e.target, 'don-date'); });
  document.getElementById('result-form').addEventListener('submit', e => { e.preventDefault(); add('results', { exam:val('res-exam'), name:val('res-name'), roll:val('res-roll'), dakhila:val('res-dakhila'), className:val('res-class'), marks:val('res-marks'), grade:val('res-grade'), status:val('res-status') }, e.target); });

  document.getElementById('student-edit-form').addEventListener('submit', async e => {
    e.preventDefault();
    try {
      await updateDoc(doc(db, 'students', val('edit-stu-id')), {
        name: val('edit-stu-name'), father: val('edit-stu-father'), mother: val('edit-stu-mother'),
        dob: val('edit-stu-dob'), dakhila: val('edit-stu-dakhila'), roll: val('edit-stu-roll'),
        className: val('edit-stu-class'), phone: val('edit-stu-phone'), permAddr: val('edit-stu-perm'), presAddr: val('edit-stu-pres')
      });
      document.getElementById('student-edit-modal').classList.add('hidden');
      toast('শিক্ষার্থীর তথ্য সংশোধিত হয়েছে!'); loadAllAdminData();
    } catch (err) { toast('সংশোধন ব্যর্থ!', true); }
  });

  document.getElementById('assistant-form').addEventListener('submit', async e => {
    e.preventDefault();
    const email = val('ast-email').toLowerCase(), name = val('ast-name'), pass = document.getElementById('ast-pass').value;
    try {
      try { await createSecondaryAuthUser(email, pass); } catch (err) { if (err.code !== 'auth/email-already-in-use') throw err; }
      await setDoc(doc(db, 'admins', email), { name, email, role: 'assistant', createdAt: Date.now() });
      e.target.reset(); toast('সহকারী এডমিন যোগ হয়েছে!'); loadAllAdminData();
    } catch (err) { toast('সহকারী এডমিন যোগ হয়নি: ' + err.message, true); }
  });

  document.getElementById('settings-form').addEventListener('submit', async e => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'public_info', 'settings'), {
        bkash:val('set-bkash'), nagad:val('set-nagad'), rocket:val('set-rocket'), paylink:val('set-paylink'),
        address:val('set-address'), phone:val('set-phone'), email:val('set-email'), fb:val('set-fb'), wa:val('set-wa'),
        about:val('set-about'), departments:val('set-departments'), committee:val('set-committee')
      });
      await reloadPublic(); toast('সেটিংস সেভ হয়েছে!');
    } catch (err) { toast('সেটিংস সেভ হয়নি!', true); }
  });

  Object.assign(window.app, {
    openAdminLogin: () => {
      document.getElementById('public-pages-container').classList.add('hidden');
      document.getElementById('admin-view').classList.remove('hidden');
      window.app.toggleDrawer(false);
    },
    openAdminTab: tab => {
      if (tab === 'admins' && !isSuper) return;
      window.app.openAdminLogin();
      document.querySelectorAll('.admin-tab').forEach(el => el.classList.add('hidden'));
      document.getElementById('tab-' + tab).classList.remove('hidden');
    },
    loadAllAdminData, renderAccounts, renderStudents,
    adminLogout: async () => { await signOut(auth); window.app.openPage('home'); toast('লগআউট সম্পন্ন'); },
    editStudent: id => {
      const s = st.students.find(x => x.id === id); if (!s) return;
      document.getElementById('edit-stu-id').value = s.id;
      document.getElementById('edit-stu-name').value = s.name || '';
      document.getElementById('edit-stu-father').value = s.father || '';
      document.getElementById('edit-stu-mother').value = s.mother || '';
      document.getElementById('edit-stu-dob').value = s.dob || '';
      document.getElementById('edit-stu-dakhila').value = s.dakhila || '';
      document.getElementById('edit-stu-roll').value = s.roll || '';
      document.getElementById('edit-stu-class').value = s.className || '';
      document.getElementById('edit-stu-phone').value = s.phone || '';
      document.getElementById('edit-stu-perm').value = s.permAddr || '';
      document.getElementById('edit-stu-pres').value = s.presAddr || '';
      document.getElementById('student-edit-modal').classList.remove('hidden');
    },
    editByDakhila: dak => {
      const s = st.students.find(x => String(x.dakhila).trim() === String(dak).trim());
      if (!s) { toast('এই দাখিলার ছাত্র তালিকায় নেই!', true); return; }
      window.app.editStudent(s.id);
    },
    approveAdmission: async id => {
      const a = st.admissions.find(x => x.id === id); if (!a) return;
      const dakhila = prompt('ভর্তি গৃহীত করতে ছাত্রের দাখিলা নাম্বার দিন (না চাইলে খালি রাখুন):') || '';
      const roll = dakhila ? (prompt('রোল নাম্বার দিন:') || '') : '';
      await updateDoc(doc(db, 'admissions', id), { status: 'গৃহীত' });
      if (!a.feeRecorded) {
        await addDoc(collection(db, 'accounts'), { date: today(), title: `ভর্তি ফি - ${a.name} (${a.payTrx})`, period: 'বর্তমান', type: 'আয়', amount: 1500, createdAt: Date.now() });
        await updateDoc(doc(db, 'admissions', id), { feeRecorded: true });
      }
      if (dakhila) {
        await addDoc(collection(db, 'students'), { name: a.name, father: a.father, mother: a.mother, dob: a.dob, permAddr: a.permAddr, presAddr: a.presAddr, dakhila, roll, className: a.dept, phone: a.phone, photo: a.photo || '', createdAt: Date.now() });
      }
      toast('ভর্তি গৃহীত ও ১৫০০ টাকা আয়ে যুক্ত হয়েছে!'); loadAllAdminData();
    },
    verifyFee: async id => {
      const f = st.fees.find(x => x.id === id); if (!f) return;
      await updateDoc(doc(db, 'fee_payments', id), { status: 'পরিশোধিত' });
      if (!f.recorded) {
        await addDoc(collection(db, 'accounts'), { date: today(), title: `মাসিক বেতন - ${f.name} (${f.month})`, period: 'বর্তমান', type: 'আয়', amount: Number(f.amount), createdAt: Date.now() });
        await updateDoc(doc(db, 'fee_payments', id), { recorded: true });
      }
      toast('বেতন নিশ্চিত ও আয়ে যুক্ত হয়েছে!'); loadAllAdminData();
    },
    verifyOnlineDon: async id => {
      const d = st.onlineDon.find(x => x.id === id); if (!d) return;
      await updateDoc(doc(db, 'online_donations', id), { status: 'গৃহীত' });
      if (!d.recorded) {
        await addDoc(collection(db, 'donors'), { date: d.date || today(), name: d.name, phone: d.phone, type: d.type, amount: Number(d.amount), createdAt: Date.now() });
        await addDoc(collection(db, 'accounts'), { date: today(), title: `${d.type} - ${d.name} (${d.trxId})`, period: 'বর্তমান', type: 'আয়', amount: Number(d.amount), createdAt: Date.now() });
        await updateDoc(doc(db, 'online_donations', id), { recorded: true });
      }
      toast('দান নিশ্চিত ও হিসাবে যুক্ত হয়েছে!'); loadAllAdminData();
    },
    setStatus: async (col, id, status) => { await updateDoc(doc(db, col, id), { status }); toast('অবস্থা আপডেট হয়েছে'); loadAllAdminData(); },
    delItem: async (col, id) => {
      if (!confirm('নিশ্চিত মুছবেন?')) return;
      await deleteDoc(doc(db, col, id)); toast('মুছে ফেলা হয়েছে'); loadAllAdminData();
      if ((col === 'notices' || col === 'gallery') && reloadMedia) reloadMedia();
    }
  });
}

const val = id => document.getElementById(id).value.trim();

async function loadAllAdminData() {
  try {
    [st.students, st.teachers, st.hostel, st.donors, st.accounts, st.admissions, st.fees, st.onlineDon, st.corrections, st.results, st.messages, st.notices, st.gallery, st.admins] = await Promise.all([
      fetchCol('students'), fetchCol('teachers'), fetchCol('hostel'), fetchCol('donors'),
      fetchCol('accounts'), fetchCol('admissions'), fetchCol('fee_payments'), fetchCol('online_donations'),
      fetchCol('correction_requests'), fetchCol('results'), fetchCol('messages'), fetchCol('notices'), fetchCol('gallery'), isSuper ? fetchCol('admins') : Promise.resolve([])
    ]);
    renderOverview(); renderMedia(); renderStudents(); renderTeachers(); renderAdmissions(); renderPayments();
    renderCorrections(); renderAccounts(); renderHostelDonors(); renderResults(); renderMessages(); renderAdmins();
  } catch (e) { toast('ডাটা লোড ব্যর্থ!', true); }
}

function renderOverview() {
  document.getElementById('stat-students').innerText = fmt(st.students.length) + ' জন';
  document.getElementById('stat-teachers').innerText = fmt(st.teachers.length) + ' জন';
  document.getElementById('stat-pending-adm').innerText = fmt(st.admissions.filter(a => a.status === 'অপেক্ষমাণ').length) + ' টি';
  const pOther = st.fees.filter(f => f.status === 'অপেক্ষমাণ').length + st.onlineDon.filter(d => d.status === 'অপেক্ষমাণ').length + st.corrections.filter(c => c.status === 'অপেক্ষমাণ').length;
  document.getElementById('stat-pending-other').innerText = fmt(pOther) + ' টি';
  let oldN = 0, curI = 0, curO = 0;
  st.accounts.forEach(a => { const v = Number(a.amount || 0); if (a.period === 'পুরাতন') oldN += (a.type === 'আয়' ? v : -v); else a.type === 'আয়' ? curI += v : curO += v; });
  document.getElementById('stat-old-net').innerText = '৳ ' + fmt(oldN);
  document.getElementById('stat-cur-in').innerText = '৳ ' + fmt(curI);
  document.getElementById('stat-cur-out').innerText = '৳ ' + fmt(curO);
  document.getElementById('stat-total-net').innerText = '৳ ' + fmt(oldN + curI - curO);
  document.getElementById('stat-hostel').innerText = fmt(st.hostel.length) + ' জন';
  document.getElementById('stat-donors-count').innerText = fmt(st.donors.length) + ' জন';
  document.getElementById('stat-donors-sum').innerText = fmt(st.donors.reduce((s, d) => s + Number(d.amount || 0), 0));
  document.getElementById('stat-msg-count').innerText = fmt(st.messages.length);
}

function renderMedia() {
  document.getElementById('not-list-body').innerHTML = st.notices.map(n => `
    <div class="p-3 bg-slate-50 rounded-xl border flex justify-between items-start gap-2">
      <div><b>${esc(n.title)}</b> <span class="text-slate-500">(${esc(n.date)})</span><p class="text-slate-600 mt-1">${esc(n.body)}</p></div>
      <button onclick="app.delItem('notices','${n.id}')" class="text-red-600 font-semibold">মুছুন</button>
    </div>`).join('') || `<p class="text-slate-400">কোনো বিজ্ঞপ্তি নেই</p>`;

  document.getElementById('gal-list-body').innerHTML = st.gallery.map(g => `
    <div class="border rounded-xl overflow-hidden bg-slate-50 flex flex-col">
      <img src="${g.image}" class="w-full h-28 object-cover" />
      <div class="p-2 flex justify-between items-center gap-1"><span class="truncate font-semibold">${esc(g.title)}</span><button onclick="app.delItem('gallery','${g.id}')" class="text-red-600">মুছুন</button></div>
    </div>`).join('') || `<p class="text-slate-400 col-span-full">কোনো ছবি নেই</p>`;
}

function renderStudents() {
  const q = (document.getElementById('stu-search')?.value || '').toLowerCase().trim();
  document.getElementById('stu-list-body').innerHTML = st.students.filter(s => !q || String(s.name).toLowerCase().includes(q) || String(s.dakhila).includes(q)).map(s => `
    <tr class="border-b"><td class="p-2 flex items-center gap-2">${s.photo ? `<img src="${s.photo}" class="w-9 h-10 object-cover rounded border" />` : ''}<div>দাখিলা: <b>${esc(s.dakhila)}</b><br>রোল: ${esc(s.roll)}</div></td>
    <td class="p-2"><b>${esc(s.name)}</b><br>পিতা: ${esc(s.father)}</td><td class="p-2">${esc(s.className)}<br><span class="text-[11px] text-slate-500">${esc(s.presAddr || '')}</span></td>
    <td class="p-2">${esc(s.phone)}</td><td class="p-2 space-x-1"><button onclick="app.editStudent('${s.id}')" class="bg-blue-100 text-blue-800 px-2 py-1 rounded">সংশোধন</button><button onclick="app.delItem('students','${s.id}')" class="text-red-600 px-1">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
}

function renderTeachers() {
  document.getElementById('tch-list-body').innerHTML = st.teachers.map(t => `<tr class="border-b"><td class="p-2 font-bold">${esc(t.name)}</td><td class="p-2">${esc(t.role)}</td><td class="p-2">${esc(t.phone)}</td><td class="p-2">৳ ${fmt(t.salary)}</td><td class="p-2"><button onclick="app.delItem('teachers','${t.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
}

function renderAdmissions() {
  document.getElementById('adm-list-body').innerHTML = st.admissions.map(a => `
    <div class="p-3 bg-slate-50 border rounded-xl flex flex-wrap gap-3 justify-between items-center">
      <div class="flex gap-3 items-center">${a.photo ? `<img src="${a.photo}" class="w-14 h-16 object-cover rounded-lg border bg-white" />` : ''}
        <div><p class="font-bold text-sm">${esc(a.name)} <span class="text-xs px-2 py-0.5 rounded-full ${a.status==='গৃহীত'?'bg-emerald-100 text-emerald-800':'bg-amber-100 text-amber-800'}">${esc(a.status)}</span></p>
        <p>পিতা: ${esc(a.father)} | মাতা: ${esc(a.mother)} | বিভাগ: ${esc(a.dept)} (${esc(a.type)})</p>
        <p class="text-slate-600">মোবাইল: ${esc(a.phone)} | পেমেন্ট: ${esc(a.payMethod)} TrxID: <b>${esc(a.payTrx)}</b></p></div>
      </div>
      <div class="space-x-1">${a.status !== 'গৃহীত' ? `<button onclick="app.approveAdmission('${a.id}')" class="bg-emerald-600 text-white px-2.5 py-1.5 rounded-lg font-bold">গ্রহণ করুন</button>` : ''}<button onclick="app.setStatus('admissions','${a.id}','বাতিল')" class="bg-amber-400 px-2 py-1.5 rounded-lg">বাতিল</button><button onclick="app.delItem('admissions','${a.id}')" class="text-red-600 px-2">মুছুন</button></div>
    </div>`).join('') || `<p class="text-center text-slate-400 py-4">কোনো আবেদন নেই</p>`;
}

function renderPayments() {
  document.getElementById('fee-adm-body').innerHTML = st.fees.map(f => `<tr class="border-b"><td class="p-2"><b>${esc(f.name)}</b><br>দাখিলা: ${esc(f.dakhila)} | রোল: ${esc(f.roll)}</td><td class="p-2">${esc(f.month)}<br>${esc(f.className)}</td><td class="p-2"><b>৳ ${fmt(f.amount)}</b><br>${esc(f.method)}: ${esc(f.trxId)}</td><td class="p-2 font-bold">${esc(f.status)}</td><td class="p-2 space-x-1">${f.status!=='পরিশোধিত'?`<button onclick="app.verifyFee('${f.id}')" class="bg-emerald-600 text-white px-2 py-1 rounded">নিশ্চিত</button>`:''}<button onclick="app.delItem('fee_payments','${f.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
  document.getElementById('don-adm-body').innerHTML = st.onlineDon.map(d => `<tr class="border-b"><td class="p-2"><b>${esc(d.name)}</b><br>${esc(d.phone)}</td><td class="p-2">${esc(d.type)}</td><td class="p-2"><b>৳ ${fmt(d.amount)}</b><br>${esc(d.method)}: ${esc(d.trxId)}</td><td class="p-2 font-bold">${esc(d.status)}</td><td class="p-2 space-x-1">${d.status!=='গৃহীত'?`<button onclick="app.verifyOnlineDon('${d.id}')" class="bg-emerald-600 text-white px-2 py-1 rounded">নিশ্চিত</button>`:''}<button onclick="app.delItem('online_donations','${d.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
}

function renderCorrections() {
  document.getElementById('cor-list-body').innerHTML = st.corrections.map(c => `<tr class="border-b"><td class="p-2"><b>${esc(c.name)}</b><br>দাখিলা: ${esc(c.dakhila)} | রোল: ${esc(c.roll)}</td><td class="p-2"><b>${esc(c.field)}:</b> <span class="text-red-600 line-through">${esc(c.wrong)}</span> ➔ <span class="text-emerald-700 font-bold">${esc(c.correct)}</span></td><td class="p-2">${esc(c.phone)}</td><td class="p-2 font-bold">${esc(c.status)}</td><td class="p-2 space-x-1"><button onclick="app.editByDakhila('${esc(c.dakhila)}')" class="bg-blue-600 text-white px-2 py-1 rounded">এডিট</button>${c.status!=='সম্পন্ন'?`<button onclick="app.setStatus('correction_requests','${c.id}','সম্পন্ন')" class="bg-emerald-600 text-white px-2 py-1 rounded">সম্পন্ন</button>`:''}<button onclick="app.delItem('correction_requests','${c.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
}

function renderAccounts() {
  const f = document.getElementById('acc-filter').value;
  document.getElementById('acc-list-body').innerHTML = st.accounts.filter(a => f === 'সব' || a.period === f).map(a => `<tr class="border-b"><td class="p-2">${esc(a.date)}</td><td class="p-2">${esc(a.period)}</td><td class="p-2">${esc(a.title)}</td><td class="p-2 font-bold ${a.type==='আয়'?'text-emerald-700':'text-red-600'}">${esc(a.type)}</td><td class="p-2 font-bold">৳ ${fmt(a.amount)}</td><td class="p-2 no-print"><button onclick="app.delItem('accounts','${a.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="6" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
}

function renderHostelDonors() {
  document.getElementById('hos-list-body').innerHTML = st.hostel.map(h => `<tr class="border-b"><td class="p-2"><b>${esc(h.name)}</b> (${esc(h.dakhila)})</td><td class="p-2">${esc(h.room)}</td><td class="p-2">${esc(h.fee)}</td><td class="p-2"><button onclick="app.delItem('hostel','${h.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="4" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
  document.getElementById('don-list-body').innerHTML = st.donors.map(d => `<tr class="border-b"><td class="p-2">${esc(d.date)}</td><td class="p-2 font-bold">${esc(d.name)}</td><td class="p-2">${esc(d.phone)}</td><td class="p-2">${esc(d.type)}</td><td class="p-2 font-bold text-emerald-700">৳ ${fmt(d.amount)}</td><td class="p-2"><button onclick="app.delItem('donors','${d.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="6" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
}

function renderResults() {
  document.getElementById('res-list-body').innerHTML = st.results.map(r => `<tr class="border-b"><td class="p-2">${esc(r.exam)} (${esc(r.className)})</td><td class="p-2 font-bold">${esc(r.name)}</td><td class="p-2">রোল: ${esc(r.roll)} | দাখিলা: ${esc(r.dakhila)}</td><td class="p-2">${esc(r.marks)} (${esc(r.grade)})</td><td class="p-2 font-bold">${esc(r.status)}</td><td class="p-2"><button onclick="app.delItem('results','${r.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="6" class="p-3 text-center text-slate-400">ফলাফল নেই</td></tr>`;
}

function renderMessages() {
  document.getElementById('msg-list-body').innerHTML = st.messages.map(m => `<div class="p-3 bg-slate-50 rounded-xl border flex justify-between"><div><p class="font-bold text-sm text-emerald-800">${esc(m.name)} (${esc(m.phone)})</p><p class="text-sm mt-1">${esc(m.text)}</p></div><button onclick="app.delItem('messages','${m.id}')" class="text-xs text-red-600">মুছুন</button></div>`).join('') || `<p class="text-sm text-slate-400 text-center">কোনো বার্তা নেই</p>`;
}

function renderAdmins() {
  if (!isSuper) return;
  document.getElementById('ast-list-body').innerHTML = st.admins.map(a => `<tr class="border-b"><td class="p-2 font-bold">${esc(a.name)}</td><td class="p-2">${esc(a.email)}</td><td class="p-2">সহকারী এডমিন</td><td class="p-2"><button onclick="app.delItem('admins','${a.id}')" class="text-red-600">বাতিল</button></td></tr>`).join('') || `<tr><td colspan="4" class="p-3 text-center text-slate-400">কোনো সহকারী এডমিন নেই</td></tr>`;
}
