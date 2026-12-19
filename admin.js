import { auth, db, SUPER_ADMIN, today, toast, fetchCol, createSecondaryAuthUser, compressPhoto } from "./fb.js";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { collection, doc, addDoc, getDoc, setDoc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { setupStudentAndAtt } from "./admin-stu.js";
import { setupTeacherAndResults } from "./admin-res-tch.js";
import { PERMS, renderOverview, renderAccounts, renderOtherAdminTabs } from "./admin-render.js";
import { setupIdCard } from "./id-card.js";
import { getPrincipalSign } from "./public-forms.js";

const st = {
  departments:[], students:[], teachers:[], hostel:[], donors:[], accounts:[], admissions:[],
  fees:[], onlineDon:[], corrections:[], results:[], messages:[], admins:[], notices:[], gallery:[],
  attendance:[], leaves:[], templates:[], schedules:[], tchAtt:[]
};

let isSuper = false, myEmail = '', myPerms = [], stuMod, resTchMod, pendingSignData = null;
const val = id => (document.getElementById(id)?.value || '').trim();
const readPdfData = file => new Promise((res, rej) => { const r = new FileReader(); r.onload = e => res(e.target.result); r.onerror = rej; r.readAsDataURL(file); });

function compressSignPng(file, maxW = 280) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, maxW / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function setupAdmin(reloadPublic, reloadMedia) {
  ['acc-date','don-date','not-date','att-date','lv-from','lv-to','tch-att-date'].forEach(id => { const el = document.getElementById(id); if (el) el.value = today(); });

  document.getElementById('ast-perm-boxes').innerHTML = PERMS.map(([k, lbl]) => `<label class="flex items-center gap-1.5 cursor-pointer bg-slate-50 px-2 py-1.5 rounded border"><input type="checkbox" class="ast-perm-chk" value="${k}" ${k==='overview'?'checked':''} /> <span>${lbl}</span></label>`).join('');

  async function add(col, data, form, resetDate = null) {
    try {
      await addDoc(collection(db, col), { ...data, createdAt: Date.now() });
      form.reset(); if (resetDate) document.getElementById(resetDate).value = today();
      toast('সংরক্ষিত হয়েছে!'); await loadAllAdminData();
      if ((col === 'notices' || col === 'gallery') && reloadMedia) reloadMedia();
      if ((col === 'departments' || col === 'results') && reloadPublic) reloadPublic();
    } catch (e) { toast('সংরক্ষণ ব্যর্থ!', true); }
  }

  const ctx = { isSuper: () => isSuper, myEmail: () => myEmail, loadAll: loadAllAdminData, val, add };
  stuMod = setupStudentAndAtt(st, ctx);
  resTchMod = setupTeacherAndResults(st, ctx);
  setupIdCard(st);

  function showAdminLoginUI() {
    document.getElementById('public-pages-container').classList.add('hidden');
    document.getElementById('admin-view').classList.remove('hidden');
    window.app.toggleDrawer(false); window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function showAdminTabUI(tab) {
    showAdminLoginUI();
    document.querySelectorAll('.admin-tab').forEach(el => el.classList.add('hidden'));
    document.getElementById('tab-' + tab).classList.remove('hidden');
    if (tab === 'students') { stuMod.renderFilteredStudents(); document.getElementById('stu-dept-view').classList.remove('hidden'); document.getElementById('stu-class-view').classList.add('hidden'); document.getElementById('stu-list-view').classList.add('hidden'); }
    if (tab === 'attendance') stuMod.fillAttDepts();
    if (tab === 'results') resTchMod.fillRbDepts();
    if (tab === 'teachers') { resTchMod.renderTchAttBoard(); resTchMod.fillTchIndDropdown(); }
    if (tab === 'leave') { resTchMod.renderMySched(); resTchMod.renderMyAttStatus(); }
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

  document.getElementById('notice-form').addEventListener('submit', async e => {
    e.preventDefault();
    const f = document.getElementById('not-pdf').files[0];
    let pdfData = '', pdfName = '';
    if (f) {
      if (f.size > 720 * 1024) { toast('সরাসরি আপলোডের জন্য PDF ৭০০ কেবির কম হতে হবে (অথবা Drive লিংক দিন)', true); return; }
      pdfData = await readPdfData(f); pdfName = f.name;
    }
    await add('notices', { date: val('not-date'), title: val('not-title'), body: val('not-body'), pdfData, pdfName, pdfUrl: val('not-pdf-url') }, e.target, 'not-date');
  });

  document.getElementById('gallery-form').addEventListener('submit', async e => { e.preventDefault(); const f = document.getElementById('gal-photo').files[0]; if (!f) return; const image = await compressPhoto(f, 720); await add('gallery', { title: val('gal-title'), image }, e.target); });
  document.getElementById('account-form').addEventListener('submit', e => { e.preventDefault(); add('accounts', { date:val('acc-date'), title:val('acc-title'), period:val('acc-period'), type:val('acc-type'), amount:Number(val('acc-amount')) }, e.target, 'acc-date'); });
  document.getElementById('hostel-form').addEventListener('submit', e => { e.preventDefault(); add('hostel', { name:val('hos-name'), dakhila:val('hos-dakhila'), room:val('hos-room'), fee:val('hos-fee') }, e.target); });
  document.getElementById('donor-form').addEventListener('submit', e => { e.preventDefault(); add('donors', { date:val('don-date'), name:val('don-name'), phone:val('don-phone'), type:val('don-type'), amount:Number(val('don-amount')) }, e.target, 'don-date'); });

  document.getElementById('set-sign-file')?.addEventListener('change', async e => {
    const f = e.target.files[0];
    if (!f) return;
    pendingSignData = await compressSignPng(f, 280);
    const prev = document.getElementById('set-sign-preview');
    const empty = document.getElementById('set-sign-empty');
    if (prev) { prev.src = pendingSignData; prev.classList.remove('hidden'); }
    if (empty) empty.classList.add('hidden');
    toast('স্বাক্ষরের ছবি প্রস্তুত! এখন "সেটিংস সেভ করুন" বাটনে চাপ দিন।');
  });

  document.getElementById('settings-form').addEventListener('submit', async e => {
    e.preventDefault();
    let finalSign = getPrincipalSign();
    if (pendingSignData === '__CLEAR__') finalSign = '';
    else if (pendingSignData) finalSign = pendingSignData;

    await setDoc(doc(db, 'public_info', 'settings'), {
      bkash:val('set-bkash'), nagad:val('set-nagad'), rocket:val('set-rocket'), paylink:val('set-paylink'),
      address:val('set-address'), phone:val('set-phone'), email:val('set-email'), fb:val('set-fb'), wa:val('set-wa'),
      about:val('set-about'), departments:val('set-departments'), committee:val('set-committee'),
      principalSign: finalSign
    });
    pendingSignData = null;
    await reloadPublic(); toast('সেটিংস ও স্বাক্ষর সেভ হয়েছে!');
  });

  Object.assign(window.app, {
    _showAdminLoginUI: showAdminLoginUI, _showAdminTabUI: showAdminTabUI,
    clearPrincipalSign: () => {
      pendingSignData = '__CLEAR__';
      document.getElementById('set-sign-file').value = '';
      document.getElementById('set-sign-preview')?.classList.add('hidden');
      document.getElementById('set-sign-empty')?.classList.remove('hidden');
      toast('স্বাক্ষর মুছে ফেলা হয়েছে। স্থায়ী করতে "সেটিংস সেভ করুন" চাপুন।');
    },
    openAdminLogin: () => { window.app.pushNav({ kind: 'adminLogin' }); showAdminLoginUI(); },
    openAdminTab: tab => {
      if (tab === 'admins' && !isSuper) { toast('শুধু সুপার এডমিন দেখতে পারবেন', true); return; }
      if (tab !== 'leave' && tab !== 'admins' && !isSuper && !myPerms.includes(tab)) { toast('আপনার এই বিষয়ের অনুমতি নেই!', true); return; }
      window.app.pushNav({ kind: 'adminTab', tab }); showAdminTabUI(tab);
    },
    loadAllAdminData, renderAccounts: () => renderAccounts(st, val),
    adminLogout: async () => { await signOut(auth); window.app.openPage('home'); toast('লগআউট সম্পন্ন'); },
    editAssistantPerms: id => { const a = st.admins.find(x => x.id === id); if (!a) return; document.getElementById('ast-name').value = a.name || ''; document.getElementById('ast-email').value = a.email || ''; document.getElementById('ast-pass').value = ''; document.querySelectorAll('.ast-perm-chk').forEach(c => c.checked = (a.permissions || []).includes(c.value)); toast('অনুমতি পরিবর্তন করে সেভ চাপুন'); },
    approveAdmission: async id => {
      const a = st.admissions.find(x => x.id === id); if (!a) return;
      const dakhila = prompt('ভর্তি গৃহীত করতে ফরম/দাখিলা নাম্বার দিন (না চাইলে খালি রাখুন):') || '';
      const roll = dakhila ? (prompt('রোল নাম্বার দিন (ঐচ্ছিক):') || '') : '';
      await updateDoc(doc(db, 'admissions', id), { status: 'গৃহীত' });
      if (!a.feeRecorded) { await addDoc(collection(db, 'accounts'), { date: today(), title: `ভর্তি ফি - ${a.name} (${a.payTrx})`, period: 'বর্তমান', type: 'আয়', amount: 1500, createdAt: Date.now() }); await updateDoc(doc(db, 'admissions', id), { feeRecorded: true }); }
      if (dakhila) { await addDoc(collection(db, 'students'), { name: a.name, father: a.father, mother: a.mother, dakhila, roll, deptName: a.dept, className: a.dept, academicYear: '২০২৬', admissionDate: today(), phone: a.phone, residenceType: a.type, studentType: 'নতুন ছাত্র', permAddr: a.permAddr, presAddr: a.presAddr, village: a.permVill || '', postOffice: a.permPo || '', geoThana: a.permThana || '', geoDist: a.permDist || '', photo: a.photo || '', bloodGroup: a.bloodGroup || '', createdAt: Date.now() }); }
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
    [st.departments, st.students, st.teachers, st.hostel, st.donors, st.accounts, st.admissions, st.fees, st.onlineDon, st.corrections, st.results, st.messages, st.notices, st.gallery, st.attendance, st.leaves, st.templates, st.schedules, st.tchAtt, st.admins] = await Promise.all([
      fetchCol('departments'), fetchCol('students'), fetchCol('teachers'), fetchCol('hostel'), fetchCol('donors'),
      fetchCol('accounts'), fetchCol('admissions'), fetchCol('fee_payments'), fetchCol('online_donations'),
      fetchCol('correction_requests'), fetchCol('results'), fetchCol('messages'), fetchCol('notices'), fetchCol('gallery'),
      fetchCol('attendance'), fetchCol('teacher_leaves'), fetchCol('exam_templates'), fetchCol('teacher_schedules'), fetchCol('teacher_attendance'),
      isSuper ? fetchCol('admins') : Promise.resolve([])
    ]);
    if (st.departments.length === 0 && isSuper) {
      for (const name of ['কিতাব বিভাগ', 'নুরানী বিভাগ', 'নাজেরা বিভাগ', 'হিফজ বিভাগ']) await addDoc(collection(db, 'departments'), { name, classes: [], createdAt: Date.now() });
      st.departments = await fetchCol('departments');
    }
    renderOverview(st, isSuper);
    stuMod.renderDeptCards(); stuMod.renderFilteredStudents(); stuMod.refreshClassIfOpen(); stuMod.renderAttHistory();
    resTchMod.renderTeachers(); resTchMod.renderMyLeaveStatus(); resTchMod.renderResults();
    resTchMod.renderTchAttBoard(); resTchMod.fillTchIndDropdown(); resTchMod.renderMySched(); resTchMod.renderMyAttStatus();
    renderOtherAdminTabs(st, isSuper, val);
  } catch (e) { toast('ডাটা লোড ব্যর্থ!', true); }
}
