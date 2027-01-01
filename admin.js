import { auth, db, SUPER_ADMIN, today, toast, fetchCol, createSecondaryAuthUser, compressPhoto, esc } from "./fb.js";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { collection, doc, addDoc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { setupStudentAndAtt } from "./admin-stu.js";
import { setupTeacherAndResults } from "./admin-res-tch.js";
import { PERMS, renderOverview, renderAccounts, renderOtherAdminTabs } from "./admin-render.js";
import { setupIdCard } from "./id-card.js";
import { setupPayments } from "./admin-pay.js";
import { compressSignPng, setupAdminActions } from "./admin-actions.js";
import { getPrincipalSign, getEduDirectorSign, getPublicSettings } from "./public-forms.js";

const st = {
  departments:[], students:[], teachers:[], hostel:[], donors:[], accounts:[], admissions:[],
  fees:[], onlineDon:[], corrections:[], results:[], messages:[], admins:[], notices:[], gallery:[],
  attendance:[], holidays:[], leaves:[], templates:[], schedules:[], tchAtt:[]
};

let isSuper = false, myEmail = '', myPerms = [], allowedDepts = [], allowedClasses = [], stuMod, resTchMod, payMod;
let pendingSign = null, pendingEduSign = null, loginTried = false, setBanks = [];
const val = id => (document.getElementById(id)?.value || '').trim();
const readPdfData = file => new Promise((res, rej) => { const r = new FileReader(); r.onload = e => res(e.target.result); r.onerror = rej; r.readAsDataURL(file); });

export function setupAdmin(reloadPublic, reloadMedia) {
  ['acc-date','don-date','not-date','att-date','lv-from','lv-to','tch-att-date'].forEach(id => { const el = document.getElementById(id); if (el) el.value = today(); });
  document.getElementById('ast-perm-boxes').innerHTML = PERMS.map(([k, lbl]) => `<label class="flex items-center gap-1.5 cursor-pointer bg-slate-50 px-2 py-1.5 rounded border"><input type="checkbox" class="ast-perm-chk" value="${k}" ${k==='overview'?'checked':''} /> <span>${lbl}</span></label>`).join('');

  const canAccessDept = d => isSuper || (allowedDepts.length === 0 && allowedClasses.length === 0) || allowedDepts.includes(d) || allowedClasses.some(x => x.startsWith(d + '::'));
  const canAccessClass = (d, c) => isSuper || (allowedDepts.length === 0 && allowedClasses.length === 0) || allowedDepts.includes(d) || allowedClasses.includes(`${d}::${c}`);

  async function add(col, data, form, resetDate = null) {
    try {
      await addDoc(collection(db, col), { ...data, createdAt: Date.now() });
      form.reset(); if (resetDate) document.getElementById(resetDate).value = today();
      toast('সংরক্ষিত হয়েছে!'); await loadAllAdminData();
      if ((col === 'notices' || col === 'gallery') && reloadMedia) reloadMedia();
      if ((col === 'departments' || col === 'results') && reloadPublic) reloadPublic();
    } catch (e) { toast('সংরক্ষণ ব্যর্থ!', true); }
  }

  const ctx = { isSuper: () => isSuper, myEmail: () => myEmail, canAccessDept, canAccessClass, loadAll: loadAllAdminData, val, add, reloadMedia };
  stuMod = setupStudentAndAtt(st, ctx);
  resTchMod = setupTeacherAndResults(st, ctx);
  payMod = setupPayments(st, ctx);
  setupIdCard(st);
  setupAdminActions(st, ctx);

  function renderBanksList(banks) {
    setBanks = [...(banks || [])];
    const el = document.getElementById('set-banks-list'); if (!el) return;
    el.innerHTML = setBanks.map((b, i) => `<div class="p-2 bg-white rounded-lg border flex justify-between items-center gap-2"><span><b>${esc(b.bankName)}</b> — ${esc(b.bankTitle)} | নং: <b>${esc(b.bankNo)}</b> ${b.bankRouting ? `(${esc(b.bankRouting)})` : ''}</span><button type="button" onclick="app.delBankAcc(${i})" class="text-red-600 font-bold">✕</button></div>`).join('');
  }

  function showAdminLoginUI() { document.getElementById('public-pages-container').classList.add('hidden'); document.getElementById('admin-view').classList.remove('hidden'); window.app.toggleDrawer(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function showAdminTabUI(tab) {
    showAdminLoginUI();
    document.querySelectorAll('.admin-tab').forEach(el => el.classList.add('hidden'));
    document.getElementById('tab-' + tab).classList.remove('hidden');
    if (tab === 'students') { stuMod.renderFilteredStudents(); document.getElementById('stu-dept-view').classList.remove('hidden'); document.getElementById('stu-class-view').classList.add('hidden'); document.getElementById('stu-list-view').classList.add('hidden'); }
    if (tab === 'attendance') { stuMod.fillAttDepts(); stuMod.renderAttHistory(); }
    if (tab === 'results') resTchMod.fillRbDepts();
    if (tab === 'teachers') { resTchMod.renderTchAttBoard(); resTchMod.fillTchIndDropdown(); }
    if (tab === 'leave') { resTchMod.renderMySched(); resTchMod.renderMyAttStatus(); }
    if (tab === 'payments') payMod.openPaymentsTab();
    if (tab === 'settings') { const ps = getPublicSettings(); const gp = document.getElementById('set-gate-pass'); if (gp && !gp.value) gp.value = ps.gatePassTimes || ''; renderBanksList(ps._banks || []); }
  }

  onAuthStateChanged(auth, async user => {
    const adminLinks = document.getElementById('drawer-admin-links'), superBtn = document.getElementById('nav-super-only');
    const pubToggle = document.getElementById('drawer-pub-toggle'), pubLinks = document.getElementById('drawer-public-links');
    if (!user) {
      isSuper = false; myPerms = []; myEmail = ''; allowedDepts = []; allowedClasses = [];
      adminLinks.classList.add('hidden'); superBtn.classList.add('hidden');
      pubToggle?.classList.add('hidden'); pubLinks?.classList.remove('hidden');
      document.getElementById('admin-login-box').classList.remove('hidden');
      document.getElementById('admin-panel').classList.add('hidden'); return;
    }
    myEmail = (user.email || '').toLowerCase();
    isSuper = (myEmail === SUPER_ADMIN);
    if (!isSuper) {
      let allowed = false;
      try { const s = await getDoc(doc(db, 'admins', myEmail)); if (s.exists()) { allowed = true; const d = s.data(); myPerms = d.permissions || ['overview']; allowedDepts = d.allowedDepts || []; allowedClasses = d.allowedClasses || []; } } catch (e) {}
      if (!allowed) { loginTried = false; await signOut(auth); document.getElementById('login-error').innerText = 'এই ইমেইলটির এডমিন অনুমতি নেই!'; toast('অনুমতি নেই!', true); return; }
    } else { myPerms = PERMS.map(p => p[0]); allowedDepts = []; allowedClasses = []; }

    adminLinks.classList.remove('hidden'); superBtn.classList.toggle('hidden', !isSuper);
    pubToggle?.classList.remove('hidden'); pubLinks?.classList.add('hidden');
    const arr = document.getElementById('drawer-pub-arrow'); if (arr) arr.textContent = '▼';
    document.getElementById('add-dept-form').classList.toggle('hidden', !isSuper);
    document.querySelectorAll('.adm-nav').forEach(b => b.classList.toggle('hidden', !isSuper && !myPerms.includes(b.dataset.perm)));
    document.getElementById('admin-login-box').classList.add('hidden');
    document.getElementById('admin-panel').classList.remove('hidden');
    document.getElementById('admin-user-email').innerText = 'লগইন: ' + myEmail;
    document.getElementById('admin-role-badge').innerText = isSuper ? 'সুপার এডমিন' : 'সহকারী এডমিন';
    if (loginTried) { toast('এডমিন লগইন সফল!'); loginTried = false; }
    await loadAllAdminData();
    const firstTab = (isSuper || myPerms.includes('overview')) ? 'overview' : (myPerms[0] || 'leave');
    window.app.openAdminTab(firstTab);
  });

  document.getElementById('login-form').addEventListener('submit', async e => { e.preventDefault(); document.getElementById('login-error').innerText = ''; loginTried = true; try { await signInWithEmailAndPassword(auth, val('login-email'), document.getElementById('login-pass').value); } catch (err) { loginTried = false; document.getElementById('login-error').innerText = 'ইমেইল বা পাসওয়ার্ড ভুল!'; toast('ভুল তথ্য!', true); } });
  document.getElementById('assistant-form').addEventListener('submit', async e => {
    e.preventDefault(); if (!isSuper) return;
    const email = val('ast-email').toLowerCase(), name = val('ast-name'), pass = document.getElementById('ast-pass').value;
    const permissions = [...document.querySelectorAll('.ast-perm-chk:checked')].map(c => c.value);
    const aDepts = [...document.querySelectorAll('.ast-dept-chk:checked')].map(c => c.value);
    const aCls = [...document.querySelectorAll('.ast-cls-chk:checked')].map(c => c.value);
    try { if (pass) { try { await createSecondaryAuthUser(email, pass); } catch (err) { if (err.code !== 'auth/email-already-in-use') throw err; } } await setDoc(doc(db, 'admins', email), { name, email, role: 'assistant', permissions, allowedDepts: aDepts, allowedClasses: aCls, createdAt: Date.now() }); e.target.reset(); toast('সহকারী এডমিন সেভ হয়েছে!'); loadAllAdminData(); } catch (err) { toast('ত্রুটি: ' + err.message, true); }
  });

  document.getElementById('notice-form').addEventListener('submit', async e => { e.preventDefault(); const f = document.getElementById('not-pdf').files[0]; let pdfData = '', pdfName = ''; if (f) { if (f.size > 720 * 1024) { toast('PDF ৭০০ কেবির কম হতে হবে', true); return; } pdfData = await readPdfData(f); pdfName = f.name; } await add('notices', { date: val('not-date'), title: val('not-title'), body: val('not-body'), pdfData, pdfName, pdfUrl: val('not-pdf-url') }, e.target, 'not-date'); });
  document.getElementById('gallery-form').addEventListener('submit', async e => { e.preventDefault(); const f = document.getElementById('gal-photo').files[0]; if (!f) return; const image = await compressPhoto(f, 720); await add('gallery', { title: val('gal-title'), image }, e.target); });
  document.getElementById('account-form').addEventListener('submit', e => { e.preventDefault(); add('accounts', { date:val('acc-date'), title:val('acc-title'), period:val('acc-period'), type:val('acc-type'), amount:Number(val('acc-amount')) }, e.target, 'acc-date'); });
  document.getElementById('hostel-form').addEventListener('submit', e => { e.preventDefault(); add('hostel', { name:val('hos-name'), dakhila:val('hos-dakhila'), room:val('hos-room'), fee:val('hos-fee') }, e.target); });
  document.getElementById('donor-form').addEventListener('submit', e => { e.preventDefault(); add('donors', { date:val('don-date'), name:val('don-name'), phone:val('don-phone'), type:val('don-type'), amount:Number(val('don-amount')) }, e.target, 'don-date'); });

  document.getElementById('set-sign-file')?.addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; pendingSign = await compressSignPng(f, 280); const p = document.getElementById('set-sign-preview'), em = document.getElementById('set-sign-empty'); if (p) { p.src = pendingSign; p.classList.remove('hidden'); } if (em) em.classList.add('hidden'); toast('প্রিন্সিপালের স্বাক্ষর প্রস্তুত!'); });
  document.getElementById('set-edusign-file')?.addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; pendingEduSign = await compressSignPng(f, 280); const p = document.getElementById('set-edusign-preview'), em = document.getElementById('set-edusign-empty'); if (p) { p.src = pendingEduSign; p.classList.remove('hidden'); } if (em) em.classList.add('hidden'); toast('শিক্ষা পরিচালকের স্বাক্ষর প্রস্তুত!'); });

  document.getElementById('settings-form').addEventListener('submit', async e => {
    e.preventDefault();
    let finalSign = getPrincipalSign(), finalEdu = getEduDirectorSign();
    if (pendingSign === '__CLEAR__') finalSign = ''; else if (pendingSign) finalSign = pendingSign;
    if (pendingEduSign === '__CLEAR__') finalEdu = ''; else if (pendingEduSign) finalEdu = pendingEduSign;
    await setDoc(doc(db, 'public_info', 'settings'), {
      bkash:val('set-bkash'), nagad:val('set-nagad'), rocket:val('set-rocket'), paylink:val('set-paylink'),
      bankAccounts: setBanks, address:val('set-address'), phone:val('set-phone'), email:val('set-email'), fb:val('set-fb'), wa:val('set-wa'),
      gatePassTimes:val('set-gate-pass'), about:val('set-about'), departments:val('set-departments'), committee:val('set-committee'),
      principalSign: finalSign, eduDirectorSign: finalEdu
    }, { merge: true });
    pendingSign = null; pendingEduSign = null; await reloadPublic(); toast('সেটিংস সেভ হয়েছে!');
  });

  Object.assign(window.app, {
    _showAdminLoginUI: showAdminLoginUI, _showAdminTabUI: showAdminTabUI, _renderBankSettings: renderBanksList,
    addBankAcc: () => {
      const bankName = val('set-bank-name'), bankTitle = val('set-bank-title'), bankNo = val('set-bank-no'), bankRouting = val('set-bank-routing');
      if (!bankName || !bankNo) { toast('ব্যাংকের নাম ও একাউন্ট নম্বর লিখুন', true); return; }
      renderBanksList([...setBanks, { bankName, bankTitle, bankNo, bankRouting }]);
      ['set-bank-name','set-bank-title','set-bank-no','set-bank-routing'].forEach(id => document.getElementById(id).value = '');
      toast('তালিকায় যোগ হয়েছে! নিচে "সেটিংস সেভ করুন" চাপুন।');
    },
    delBankAcc: i => { setBanks.splice(i, 1); renderBanksList(setBanks); },
    togglePubMenu: () => { const box = document.getElementById('drawer-public-links'), arr = document.getElementById('drawer-pub-arrow'); if (!box) return; const h = box.classList.toggle('hidden'); if (arr) arr.textContent = h ? '▼' : '▲'; },
    clearPrincipalSign: () => { pendingSign = '__CLEAR__'; document.getElementById('set-sign-file').value = ''; document.getElementById('set-sign-preview')?.classList.add('hidden'); document.getElementById('set-sign-empty')?.classList.remove('hidden'); },
    clearEduSign: () => { pendingEduSign = '__CLEAR__'; document.getElementById('set-edusign-file').value = ''; document.getElementById('set-edusign-preview')?.classList.add('hidden'); document.getElementById('set-edusign-empty')?.classList.remove('hidden'); },
    openAdminLogin: () => { window.app.pushNav({ kind: 'adminLogin' }); showAdminLoginUI(); },
    openAdminTab: tab => { if (tab === 'admins' && !isSuper) { toast('শুধু সুপার এডমিন দেখতে পারবেন', true); return; } if (tab !== 'leave' && tab !== 'admins' && !isSuper && !myPerms.includes(tab)) { toast('অনুমতি নেই!', true); return; } window.app.pushNav({ kind: 'adminTab', tab }); showAdminTabUI(tab); },
    loadAllAdminData: async () => { toast('রিফ্রেশ হচ্ছে...'); await loadAllAdminData(); if (reloadPublic) await reloadPublic(); if (reloadMedia) await reloadMedia(); toast('✅ সব তথ্য রিফ্রেশ হয়েছে!'); },
    renderAccounts: () => renderAccounts(st, val),
    adminLogout: async () => { await signOut(auth); window.app.openPage('home'); toast('লগআউট সম্পন্ন'); }
  });
}

async function loadAllAdminData() {
  try {
    [st.departments, st.students, st.teachers, st.hostel, st.donors, st.accounts, st.admissions, st.fees, st.onlineDon, st.corrections, st.results, st.messages, st.notices, st.gallery, st.attendance, st.holidays, st.leaves, st.templates, st.schedules, st.tchAtt, st.admins] = await Promise.all([
      fetchCol('departments'), fetchCol('students'), fetchCol('teachers'), fetchCol('hostel'), fetchCol('donors'),
      fetchCol('accounts'), fetchCol('admissions'), fetchCol('fee_payments'), fetchCol('online_donations'),
      fetchCol('correction_requests'), fetchCol('results'), fetchCol('messages'), fetchCol('notices'), fetchCol('gallery'),
      fetchCol('attendance'), fetchCol('holidays'), fetchCol('teacher_leaves'), fetchCol('exam_templates'), fetchCol('teacher_schedules'), fetchCol('teacher_attendance'),
      isSuper ? fetchCol('admins') : Promise.resolve([])
    ]);
    if (st.departments.length === 0 && isSuper) { for (const name of ['কিতাব বিভাগ', 'নুরানী বিভাগ', 'নাজেরা বিভাগ', 'হিফজ বিভাগ']) await addDoc(collection(db, 'departments'), { name, classes: [], createdAt: Date.now() }); st.departments = await fetchCol('departments'); }
    if (isSuper) {
      document.getElementById('ast-dept-boxes').innerHTML = st.departments.map(d => `<label class="flex items-center gap-1 cursor-pointer"><input type="checkbox" class="ast-dept-chk" value="${d.name}" /> <span>${d.name}</span></label>`).join('');
      const clsHtml = []; st.departments.forEach(d => (d.classes || []).forEach(c => clsHtml.push(`<label class="flex items-center gap-1 cursor-pointer"><input type="checkbox" class="ast-cls-chk" value="${d.name}::${c}" /> <span>${c} <small class="text-slate-400">(${d.name})</small></span></label>`)));
      document.getElementById('ast-class-boxes').innerHTML = clsHtml.join('');
    }
    renderOverview(st, isSuper, myPerms, { canAccessClass: (d, c) => isSuper || (allowedDepts.length === 0 && allowedClasses.length === 0) || allowedDepts.includes(d) || allowedClasses.includes(`${d}::${c}`) });
    stuMod.renderDeptCards(); stuMod.renderFilteredStudents(); stuMod.refreshClassIfOpen(); stuMod.renderAttHistory();
    resTchMod.renderTeachers(); resTchMod.renderMyLeaveStatus(); resTchMod.renderResults();
    resTchMod.renderTchAttBoard(); resTchMod.fillTchIndDropdown(); resTchMod.renderMySched(); resTchMod.renderMyAttStatus();
    payMod.refreshPayments();
    renderOtherAdminTabs(st, isSuper, val);
  } catch (e) { toast('ডাটা লোড ব্যর্থ!', true); }
}
