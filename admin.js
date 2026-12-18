import { auth, db, SUPER_ADMIN, esc, fmt, today, toast, fetchCol, createSecondaryAuthUser, compressPhoto } from "./fb.js";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { collection, doc, addDoc, getDoc, setDoc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { setupStudentAndAtt } from "./admin-stu.js";
import { setupTeacherAndResults } from "./admin-res-tch.js";

const PERMS = [
  ['overview','ড্যাশবোর্ড'], ['attendance','শিক্ষার্থীদের হাজিরা'], ['students','শিক্ষার্থী ম্যানেজমেন্ট'],
  ['teachers','শিক্ষক ম্যানেজমেন্ট'], ['results','ফলাফল তৈরি'], ['media','বিজ্ঞপ্তি ও গ্যালারি'],
  ['admissions','ভর্তি আবেদন'], ['payments','বেতন ও দান যাচাই'], ['corrections','সংশোধন আবেদন'],
  ['accounts','হিসাব-নিকাশ'], ['hostel','হোস্টেল ও দাতা'], ['messages','বার্তা'], ['settings','সেটিংস']
];

const st = {
  departments:[], students:[], teachers:[], hostel:[], donors:[], accounts:[], admissions:[],
  fees:[], onlineDon:[], corrections:[], results:[], messages:[], admins:[], notices:[], gallery:[],
  attendance:[], leaves:[], templates:[]
};

let isSuper = false, myEmail = '', myPerms = [], stuMod, resTchMod;
const val = id => (document.getElementById(id)?.value || '').trim();

export function setupAdmin(reloadPublic, reloadMedia) {
  ['acc-date','don-date','not-date','att-date','lv-from','lv-to'].forEach(id => { const el = document.getElementById(id); if (el) el.value = today(); });

  document.getElementById('ast-perm-boxes').innerHTML = PERMS.map(([k, lbl]) => `<label class="flex items-center gap-1.5 cursor-pointer bg-slate-50 px-2 py-1.5 rounded border"><input type="checkbox" class="ast-perm-chk" value="${k}" ${k==='overview'?'checked':''} /> <span>${lbl}</span></label>`).join('');

  async function add(col, data, form, resetDate = null) {
    try {
      await addDoc(collection(db, col), { ...data, createdAt: Date.now() });
      form.reset(); if (resetDate) document.getElementById(resetDate).value = today();
      toast('সংরক্ষিত হয়েছে!'); await loadAllAdminData();
      if ((col === 'notices' || col === 'gallery') && reloadMedia) reloadMedia();
    } catch (e) { toast('সংরক্ষণ ব্যর্থ!', true); }
  }

  const ctx = { isSuper: () => isSuper, myEmail: () => myEmail, loadAll: loadAllAdminData, val, add };
  stuMod = setupStudentAndAtt(st, ctx);
  resTchMod = setupTeacherAndResults(st, ctx);

  function showAdminLoginUI() {
    document.getElementById('public-pages-container').classList.add('hidden');
    document.getElementById('admin-view').classList.remove('hidden');
    window.app.toggleDrawer(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function showAdminTabUI(tab) {
    showAdminLoginUI();
    document.querySelectorAll('.admin-tab').forEach(el => el.classList.add('hidden'));
    document.getElementById('tab-' + tab).classList.remove('hidden');
    if (tab === 'students') { stuMod.renderFilteredStudents(); document.getElementById('stu-dept-view').classList.remove('hidden'); document.getElementById('stu-class-view').classList.add('hidden'); document.getElementById('stu-list-view').classList.add('hidden'); }
    if (tab === 'attendance') stuMod.fillAttDepts();
    if (tab === 'results') resTchMod.fillRbDepts();
  }

  onAuthStateChanged(auth, async user => {
    const adminLinks = document.getElementById('drawer-admin-links'), superBtn = document.getElementById('nav-super-only');
    if (!user) {
      isSuper = false; myPerms = []; myEmail = '';
      adminLinks.classList.add('hidden'); superBtn.classList.add('hidden');
      document.getElementById('admin-login-box').classList.remove('hidden');
      document.getElementById('admin-panel').classList.add('hidden');
      return;
    }
    myEmail = (user.email || '').toLowerCase();
    isSuper = (myEmail === SUPER_ADMIN);
    if (!isSuper) {
      const admSnap = await getDoc(doc(db, 'admins', myEmail));
      if (!admSnap.exists()) { await signOut(auth); document.getElementById('login-error').innerText = 'আপনার এডমিন অনুমতি নেই!'; return; }
      myPerms = admSnap.data().permissions || ['overview'];
    } else myPerms = PERMS.map(p => p[0]);

    adminLinks.classList.remove('hidden');
    superBtn.classList.toggle('hidden', !isSuper);
    document.getElementById('add-dept-form').classList.toggle('hidden', !isSuper);
    document.querySelectorAll('.adm-nav').forEach(b => b.classList.toggle('hidden', !isSuper && !myPerms.includes(b.dataset.perm)));
    document.getElementById('admin-login-box').classList.add('hidden');
    document.getElementById('admin-panel').classList.remove('hidden');
    document.getElementById('admin-user-email').innerText = 'লগইন: ' + myEmail;
    document.getElementById('admin-role-badge').innerText = isSuper ? 'সুপার এডমিন' : 'সহকারী এডমিন';
    await loadAllAdminData();
    const firstTab = (isSuper || myPerms.includes('overview')) ? 'overview' : (myPerms[0] || 'leave');
    window.app.openAdminTab(firstTab);
  });

  document.getElementById('login-form').addEventListener('submit', async e => {
    e.preventDefault(); document.getElementById('login-error').innerText = '';
    try { await signInWithEmailAndPassword(auth, val('login-email'), document.getElementById('login-pass').value); toast('লগইন সফল!'); }
    catch (err) { document.getElementById('login-error').innerText = 'ইমেইল বা পাসওয়ার্ড ভুল!'; }
  });

  document.getElementById('assistant-form').addEventListener('submit', async e => {
    e.preventDefault(); if (!isSuper) return;
    const email = val('ast-email').toLowerCase(), name = val('ast-name'), pass = document.getElementById('ast-pass').value;
    const permissions = [...document.querySelectorAll('.ast-perm-chk:checked')].map(c => c.value);
    try {
      if (pass) { try { await createSecondaryAuthUser(email, pass); } catch (err) { if (err.code !== 'auth/email-already-in-use') throw err; } }
      await setDoc(doc(db, 'admins', email), { name, email, role: 'assistant', permissions, createdAt: Date.now() });
      e.target.reset(); toast('সহকারী এডমিন সেভ হয়েছে!'); loadAllAdminData();
    } catch (err) { toast('ত্রুটি: ' + err.message, true); }
  });

  document.getElementById('notice-form').addEventListener('submit', e => { e.preventDefault(); add('notices', { date: val('not-date'), title: val('not-title'), body: val('not-body') }, e.target, 'not-date'); });
  document.getElementById('gallery-form').addEventListener('submit', async e => { e.preventDefault(); const f = document.getElementById('gal-photo').files[0]; if (!f) return; const image = await compressPhoto(f, 720); await add('gallery', { title: val('gal-title'), image }, e.target); });
  document.getElementById('account-form').addEventListener('submit', e => { e.preventDefault(); add('accounts', { date:val('acc-date'), title:val('acc-title'), period:val('acc-period'), type:val('acc-type'), amount:Number(val('acc-amount')) }, e.target, 'acc-date'); });
  document.getElementById('hostel-form').addEventListener('submit', e => { e.preventDefault(); add('hostel', { name:val('hos-name'), dakhila:val('hos-dakhila'), room:val('hos-room'), fee:val('hos-fee') }, e.target); });
  document.getElementById('donor-form').addEventListener('submit', e => { e.preventDefault(); add('donors', { date:val('don-date'), name:val('don-name'), phone:val('don-phone'), type:val('don-type'), amount:Number(val('don-amount')) }, e.target, 'don-date'); });
  document.getElementById('settings-form').addEventListener('submit', async e => {
    e.preventDefault();
    await setDoc(doc(db, 'public_info', 'settings'), {
      bkash:val('set-bkash'), nagad:val('set-nagad'), rocket:val('set-rocket'), paylink:val('set-paylink'),
      address:val('set-address'), phone:val('set-phone'), email:val('set-email'), fb:val('set-fb'), wa:val('set-wa'),
      about:val('set-about'), departments:val('set-departments'), committee:val('set-committee')
    });
    await reloadPublic(); toast('সেটিংস সেভ হয়েছে!');
  });

  Object.assign(window.app, {
    _showAdminLoginUI: showAdminLoginUI,
    _showAdminTabUI: showAdminTabUI,
    openAdminLogin: () => { window.app.pushNav({ kind: 'adminLogin' }); showAdminLoginUI(); },
    openAdminTab: tab => {
      if (tab === 'admins' && !isSuper) { toast('শুধু সুপার এডমিন দেখতে পারবেন', true); return; }
      if (tab !== 'leave' && tab !== 'admins' && !isSuper && !myPerms.includes(tab)) { toast('আপনার এই বিষয়ের অনুমতি নেই!', true); return; }
      window.app.pushNav({ kind: 'adminTab', tab });
      showAdminTabUI(tab);
    },
    loadAllAdminData, renderAccounts,
    adminLogout: async () => { await signOut(auth); window.app.openPage('home'); toast('লগআউট সম্পন্ন'); },
    editAssistantPerms: id => { const a = st.admins.find(x => x.id === id); if (!a) return; document.getElementById('ast-name').value = a.name || ''; document.getElementById('ast-email').value = a.email || ''; document.getElementById('ast-pass').value = ''; document.querySelectorAll('.ast-perm-chk').forEach(c => c.checked = (a.permissions || []).includes(c.value)); toast('অনুমতি পরিবর্তন করে সেভ চাপুন'); },
    approveAdmission: async id => {
      const a = st.admissions.find(x => x.id === id); if (!a) return;
      const dakhila = prompt('ভর্তি গৃহীত করতে ফরম/দাখিলা নাম্বার দিন (না চাইলে খালি রাখুন):') || '';
      const roll = dakhila ? (prompt('রোল নাম্বার দিন (ঐচ্ছিক):') || '') : '';
      await updateDoc(doc(db, 'admissions', id), { status: 'গৃহীত' });
      if (!a.feeRecorded) { await addDoc(collection(db, 'accounts'), { date: today(), title: `ভর্তি ফি - ${a.name} (${a.payTrx})`, period: 'বর্তমান', type: 'আয়', amount: 1500, createdAt: Date.now() }); await updateDoc(doc(db, 'admissions', id), { feeRecorded: true }); }
      if (dakhila) { await addDoc(collection(db, 'students'), { name: a.name, father: a.father, mother: a.mother, dakhila, roll, deptName: a.dept, className: a.dept, academicYear: '২০২৬', admissionDate: today(), phone: a.phone, residenceType: a.type, studentType: 'নতুন ছাত্র', permAddr: a.permAddr, presAddr: a.presAddr, village: a.permVill || '', postOffice: a.permPo || '', geoThana: a.permThana || '', geoDist: a.permDist || '', photo: a.photo || '', createdAt: Date.now() }); }
      toast('ভর্তি গৃহীত হয়েছে!'); loadAllAdminData();
    },
    verifyFee: async id => { const f = st.fees.find(x => x.id === id); if (!f) return; await updateDoc(doc(db, 'fee_payments', id), { status: 'পরিশোধিত' }); if (!f.recorded) { await addDoc(collection(db, 'accounts'), { date: today(), title: `মাসিক বেতন - ${f.name} (${f.month})`, period: 'বর্তমান', type: 'আয়', amount: Number(f.amount), createdAt: Date.now() }); await updateDoc(doc(db, 'fee_payments', id), { recorded: true }); } toast('বেতন নিশ্চিত হয়েছে!'); loadAllAdminData(); },
    verifyOnlineDon: async id => { const d = st.onlineDon.find(x => x.id === id); if (!d) return; await updateDoc(doc(db, 'online_donations', id), { status: 'গৃহীত' }); if (!d.recorded) { await addDoc(collection(db, 'donors'), { date: d.date || today(), name: d.name, phone: d.phone, type: d.type, amount: Number(d.amount), createdAt: Date.now() }); await addDoc(collection(db, 'accounts'), { date: today(), title: `${d.type} - ${d.name} (${d.trxId})`, period: 'বর্তমান', type: 'আয়', amount: Number(d.amount), createdAt: Date.now() }); await updateDoc(doc(db, 'online_donations', id), { recorded: true }); } toast('দান নিশ্চিত হয়েছে!'); loadAllAdminData(); },
    setStatus: async (col, id, status) => { await updateDoc(doc(db, col, id), { status }); toast('আপডেট হয়েছে'); loadAllAdminData(); },
    delItem: async (col, id) => { if (!confirm('নিশ্চিত মুছবেন?')) return; await deleteDoc(doc(db, col, id)); toast('মুছে ফেলা হয়েছে'); await loadAllAdminData(); if ((col === 'notices' || col === 'gallery') && reloadMedia) reloadMedia(); }
  });
}

async function loadAllAdminData() {
  try {
    [st.departments, st.students, st.teachers, st.hostel, st.donors, st.accounts, st.admissions, st.fees, st.onlineDon, st.corrections, st.results, st.messages, st.notices, st.gallery, st.attendance, st.leaves, st.templates, st.admins] = await Promise.all([
      fetchCol('departments'), fetchCol('students'), fetchCol('teachers'), fetchCol('hostel'), fetchCol('donors'),
      fetchCol('accounts'), fetchCol('admissions'), fetchCol('fee_payments'), fetchCol('online_donations'),
      fetchCol('correction_requests'), fetchCol('results'), fetchCol('messages'), fetchCol('notices'), fetchCol('gallery'),
      fetchCol('attendance'), fetchCol('teacher_leaves'), fetchCol('exam_templates'), isSuper ? fetchCol('admins') : Promise.resolve([])
    ]);
    if (st.departments.length === 0 && isSuper) {
      for (const name of ['কিতাব বিভাগ', 'নুরানী বিভাগ', 'নাজেরা বিভাগ', 'হিফজ বিভাগ']) await addDoc(collection(db, 'departments'), { name, classes: [], createdAt: Date.now() });
      st.departments = await fetchCol('departments');
    }
    renderOverview(); stuMod.renderDeptCards(); stuMod.renderFilteredStudents(); stuMod.refreshClassIfOpen(); stuMod.renderAttHistory();
    resTchMod.renderTeachers(); resTchMod.renderMyLeaveStatus(); resTchMod.renderResults();
    renderMedia(); renderAdmissions(); renderPayments(); renderCorrections(); renderAccounts(); renderHostelDonors(); renderMessages(); renderAdmins();
  } catch (e) { toast('ডাটা লোড ব্যর্থ!', true); }
}

function renderOverview() {
  document.getElementById('stat-students').innerText = fmt(st.students.length) + ' জন';
  document.getElementById('stat-teachers').innerText = fmt(st.teachers.length) + ' জন';
  const tAtt = st.attendance.filter(a => a.date === today());
  document.getElementById('stat-att-p').innerText = fmt(tAtt.reduce((s, x) => s + Number(x.presentCount || 0), 0));
  document.getElementById('stat-att-a').innerText = fmt(tAtt.reduce((s, x) => s + Number(x.absentCount || 0), 0));
  const onLeave = st.leaves.filter(l => l.active === false);
  document.getElementById('stat-leave-cnt').innerText = fmt(onLeave.length);
  const ab = document.getElementById('super-leave-alert');
  if (isSuper && onLeave.length) { ab.classList.remove('hidden'); ab.innerHTML = `<b>⚠️ বর্তমানে ছুটিতে আছেন (${fmt(onLeave.length)} জন):</b> ` + onLeave.map(l => `<span class="inline-block bg-white px-2 py-0.5 rounded border mr-1">${esc(l.name)} (${esc(l.leaveType)}: ${esc(l.note)})</span>`).join(''); } else ab.classList.add('hidden');
  document.getElementById('stat-pending-adm').innerText = fmt(st.admissions.filter(a => a.status === 'অপেক্ষমাণ').length) + ' টি';
  document.getElementById('stat-pending-pay').innerText = fmt(st.fees.filter(f => f.status === 'অপেক্ষমাণ').length + st.onlineDon.filter(d => d.status === 'অপেক্ষমাণ').length) + ' টি';
  document.getElementById('stat-pending-cor').innerText = fmt(st.corrections.filter(c => c.status === 'অপেক্ষমাণ').length) + ' টি';
  let oldN = 0, curI = 0, curO = 0;
  st.accounts.forEach(a => { const v = Number(a.amount || 0); if (a.period === 'পুরাতন') oldN += (a.type === 'আয়' ? v : -v); else a.type === 'আয়' ? curI += v : curO += v; });
  document.getElementById('stat-old-net').innerText = '৳ ' + fmt(oldN); document.getElementById('stat-cur-in').innerText = '৳ ' + fmt(curI);
  document.getElementById('stat-cur-out').innerText = '৳ ' + fmt(curO); document.getElementById('stat-total-net').innerText = '৳ ' + fmt(oldN + curI - curO);
  document.getElementById('stat-hostel').innerText = fmt(st.hostel.length) + ' জন'; document.getElementById('stat-donors-count').innerText = fmt(st.donors.length) + ' জন';
  document.getElementById('stat-msg-count').innerText = fmt(st.messages.length) + ' টি';
}

function renderMedia() {
  document.getElementById('not-list-body').innerHTML = st.notices.map(n => `<div class="p-3 bg-slate-50 rounded-xl border flex justify-between items-start gap-2"><div><b>${esc(n.title)}</b> (${esc(n.date)})<p class="text-slate-600 mt-1">${esc(n.body)}</p></div><button onclick="app.delItem('notices','${n.id}')" class="text-red-600">মুছুন</button></div>`).join('') || `<p class="text-slate-400">বিজ্ঞপ্তি নেই</p>`;
  document.getElementById('gal-list-body').innerHTML = st.gallery.map(g => `<div class="border rounded-xl overflow-hidden bg-slate-50 flex flex-col"><img src="${g.image}" class="w-full h-28 object-cover" /><div class="p-2 flex justify-between items-center gap-1"><span class="truncate font-semibold">${esc(g.title)}</span><button onclick="app.delItem('gallery','${g.id}')" class="text-red-600">মুছুন</button></div></div>`).join('') || `<p class="text-slate-400 col-span-full">ছবি নেই</p>`;
}
function renderAdmissions() {
  document.getElementById('adm-list-body').innerHTML = st.admissions.map(a => `<div class="p-3 bg-slate-50 border rounded-xl flex flex-wrap gap-3 justify-between items-center"><div class="flex gap-3 items-center">${a.photo ? `<img src="${a.photo}" class="w-14 h-16 object-cover rounded-lg border bg-white" />` : ''}<div><p class="font-bold text-sm">${esc(a.name)} <span class="text-xs px-2 py-0.5 rounded-full ${a.status==='গৃহীত'?'bg-emerald-100 text-emerald-800':'bg-amber-100 text-amber-800'}">${esc(a.status)}</span></p><p>পিতা: ${esc(a.father)} | বিভাগ: ${esc(a.dept)} | মোবাইল: ${esc(a.phone)} | TrxID: <b>${esc(a.payTrx)}</b></p></div></div><div class="space-x-1">${a.status!=='গৃহীত'?`<button onclick="app.approveAdmission('${a.id}')" class="bg-emerald-600 text-white px-2.5 py-1.5 rounded-lg font-bold">গ্রহণ করুন</button>`:''}<button onclick="app.setStatus('admissions','${a.id}','বাতিল')" class="bg-amber-400 px-2 py-1.5 rounded-lg">বাতিল</button><button onclick="app.delItem('admissions','${a.id}')" class="text-red-600 px-2">মুছুন</button></div></div>`).join('') || `<p class="text-center text-slate-400 py-4">আবেদন নেই</p>`;
}
function renderPayments() {
  document.getElementById('fee-adm-body').innerHTML = st.fees.map(f => `<tr class="border-b"><td class="p-2"><b>${esc(f.name)}</b> (${esc(f.dakhila)}/${esc(f.roll||'-')})</td><td class="p-2">${esc(f.month)} (${esc(f.className)})</td><td class="p-2">৳${fmt(f.amount)} (${esc(f.trxId)})</td><td class="p-2 font-bold">${esc(f.status)}</td><td class="p-2 space-x-1">${f.status!=='পরিশোধিত'?`<button onclick="app.verifyFee('${f.id}')" class="bg-emerald-600 text-white px-2 py-1 rounded">নিশ্চিত</button>`:''}<button onclick="app.delItem('fee_payments','${f.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
  document.getElementById('don-adm-body').innerHTML = st.onlineDon.map(d => `<tr class="border-b"><td class="p-2"><b>${esc(d.name)}</b> (${esc(d.phone)})</td><td class="p-2">${esc(d.type)}</td><td class="p-2">৳${fmt(d.amount)} (${esc(d.trxId)})</td><td class="p-2 font-bold">${esc(d.status)}</td><td class="p-2 space-x-1">${d.status!=='গৃহীত'?`<button onclick="app.verifyOnlineDon('${d.id}')" class="bg-emerald-600 text-white px-2 py-1 rounded">নিশ্চিত</button>`:''}<button onclick="app.delItem('online_donations','${d.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
}
function renderCorrections() {
  document.getElementById('cor-list-body').innerHTML = st.corrections.map(c => `<tr class="border-b"><td class="p-2"><b>${esc(c.name)}</b> (${esc(c.dakhila)}/${esc(c.roll||'-')})</td><td class="p-2"><b>${esc(c.field)}:</b> <span class="text-red-600 line-through">${esc(c.wrong)}</span> ➔ <b class="text-emerald-700">${esc(c.correct)}</b></td><td class="p-2">${esc(c.phone)}</td><td class="p-2 font-bold">${esc(c.status)}</td><td class="p-2 space-x-1"><button onclick="app.editByDakhila('${esc(c.dakhila)}')" class="bg-blue-600 text-white px-2 py-1 rounded">এডিট</button>${c.status!=='সম্পন্ন'?`<button onclick="app.setStatus('correction_requests','${c.id}','সম্পন্ন')" class="bg-emerald-600 text-white px-2 py-1 rounded">সম্পন্ন</button>`:''}<button onclick="app.delItem('correction_requests','${c.id}')" class="text-red-600">মুছুন</button></
