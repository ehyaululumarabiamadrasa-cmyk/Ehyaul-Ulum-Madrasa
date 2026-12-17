import { auth, db, SUPER_ADMIN, esc, fmt, today, toast, fetchCol, createSecondaryAuthUser, compressPhoto } from "./fb.js";
import { initGeoCascade } from "./bd-geo.js";
import { initStuAndAtt } from "./adm-stu.js";
import { initOpsAndResults } from "./adm-ops.js";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { collection, doc, addDoc, getDoc, setDoc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const PERMS = [
  ['overview','ড্যাশবোর্ড'], ['attendance','শিক্ষার্থীদের হাজিরা'], ['students','শিক্ষার্থী ম্যানেজমেন্ট'],
  ['teachers','শিক্ষক ম্যানেজমেন্ট'], ['results','ফলাফল তৈরি'], ['media','বিজ্ঞপ্তি ও গ্যালারি'],
  ['admissions','ভর্তি আবেদন'], ['payments','বেতন ও দান যাচাই'], ['corrections','সংশোধন আবেদন'],
  ['accounts','হিসাব-নিকাশ'], ['hostel','হোস্টেল ও দাতা'], ['messages','বার্তা'], ['settings','সেটিংস']
];

const st = { departments:[], students:[], teachers:[], hostel:[], donors:[], accounts:[], admissions:[], fees:[], onlineDon:[], corrections:[], results:[], messages:[], admins:[], notices:[], gallery:[], attendance:[], leaves:[], templates:[] };
const val = id => (document.getElementById(id)?.value || '').trim();
let isSuper = false, myEmail = '', myPerms = [], tchPhoto = '', modStu = null, modOps = null;

export function setupAdmin(reloadPublic, reloadMedia) {
  ['acc-date','don-date','not-date','att-date','lv-from','lv-to'].forEach(id => { const el = document.getElementById(id); if (el) el.value = today(); });

  const add = async (col, data, form, resetDate = null) => {
    try {
      await addDoc(collection(db, col), { ...data, createdAt: Date.now() });
      form.reset(); if (resetDate) document.getElementById(resetDate).value = today();
      toast('সংরক্ষিত হয়েছে!'); await loadAllAdminData();
      if ((col === 'notices' || col === 'gallery') && reloadMedia) reloadMedia();
    } catch (e) { toast('সংরক্ষণ ব্যর্থ!', true); }
  };

  const ctx = { st, val, add, isSuper: () => isSuper, getEmail: () => myEmail, reloadAll: () => loadAllAdminData(), reloadPublic, reloadMedia };
  modStu = initStuAndAtt(ctx);
  modOps = initOpsAndResults(ctx);

  document.getElementById('ast-perm-boxes').innerHTML = PERMS.map(([k, l]) => `<label class="flex items-center gap-1.5 cursor-pointer bg-slate-50 px-2 py-1.5 rounded border"><input type="checkbox" class="ast-perm-chk" value="${k}" ${k==='overview'?'checked':''} /> <span>${l}</span></label>`).join('');
  document.getElementById('tch-photo').addEventListener('change', async e => { if(e.target.files[0]) tchPhoto = await compressPhoto(e.target.files[0], 240); });

  onAuthStateChanged(auth, async user => {
    const adminLinks = document.getElementById('drawer-admin-links'), superBtn = document.getElementById('nav-super-only');
    if (!user) { isSuper = false; myPerms = []; myEmail = ''; adminLinks.classList.add('hidden'); superBtn.classList.add('hidden'); document.getElementById('admin-login-box').classList.remove('hidden'); document.getElementById('admin-panel').classList.add('hidden'); return; }
    myEmail = (user.email || '').toLowerCase(); isSuper = (myEmail === SUPER_ADMIN);
    if (!isSuper) {
      const s = await getDoc(doc(db, 'admins', myEmail));
      if (!s.exists()) { await signOut(auth); document.getElementById('login-error').innerText = 'আপনার এডমিন অনুমতি নেই!'; return; }
      myPerms = s.data().permissions || ['overview'];
    } else myPerms = PERMS.map(p => p[0]);

    adminLinks.classList.remove('hidden'); superBtn.classList.toggle('hidden', !isSuper);
    document.getElementById('add-dept-form').classList.toggle('hidden', !isSuper);
    document.querySelectorAll('.adm-nav').forEach(b => b.classList.toggle('hidden', !isSuper && !myPerms.includes(b.dataset.perm)));
    document.getElementById('admin-login-box').classList.add('hidden'); document.getElementById('admin-panel').classList.remove('hidden');
    document.getElementById('admin-user-email').innerText = 'লগইন: ' + myEmail;
    document.getElementById('admin-role-badge').innerText = isSuper ? 'সুপার এডমিন' : 'সহকারী এডমিন';
    await loadAllAdminData();
    window.app.openAdminTab((isSuper || myPerms.includes('overview')) ? 'overview' : (myPerms[0] || 'leave'));
  });

  document.getElementById('login-form').addEventListener('submit', async e => {
    e.preventDefault(); document.getElementById('login-error').innerText = '';
    try { await signInWithEmailAndPassword(auth, val('login-email'), document.getElementById('login-pass').value); toast('লগইন সফল!'); }
    catch (err) { document.getElementById('login-error').innerText = 'ইমেইল বা পাসওয়ার্ড ভুল!'; }
  });

  document.getElementById('teacher-form').addEventListener('submit', async e => {
    e.preventDefault();
    await add('teachers', { name:val('tch-name'), role:val('tch-role'), father:val('tch-father'), mother:val('tch-mother'), phone:val('tch-phone'), nidOrBirth:val('tch-nid'), residenceType:val('tch-res'), salary:Number(val('tch-salary')), geoDiv:val('tch-div'), geoDist:val('tch-dist'), geoThana:val('tch-thana'), postOffice:val('tch-po'), village:val('tch-vill'), email:val('tch-email').toLowerCase(), photo:tchPhoto }, e.target);
    tchPhoto = ''; initGeoCascade('tch-div', 'tch-dist', 'tch-thana');
  });

  document.getElementById('my-leave-form').addEventListener('submit', async e => {
    e.preventDefault();
    await setDoc(doc(db, 'teacher_leaves', myEmail), { email: myEmail, name: st.teachers.find(t => t.email === myEmail)?.name || myEmail, active: false, leaveType: val('lv-type'), note: val('lv-note'), from: val('lv-from'), to: val('lv-to'), updatedAt: Date.now() });
    toast('আপনার অ্যাক্টিভিটি বন্ধ (ছুটি) করা হয়েছে!'); loadAllAdminData();
  });

  document.getElementById('assistant-form').addEventListener('submit', async e => {
    e.preventDefault(); if (!isSuper) return;
    const email = val('ast-email').toLowerCase(), name = val('ast-name'), pass = document.getElementById('ast-pass').value;
    const permissions = [...document.querySelectorAll('.ast-perm-chk:checked')].map(c => c.value);
    try {
      if (pass) { try { await createSecondaryAuthUser(email, pass); } catch (err) { if (err.code !== 'auth/email-already-in-use') throw err; } }
      await setDoc(doc(db, 'admins', email), { name, email, role: 'assistant', permissions, createdAt: Date.now() });
      e.target.reset(); toast('সহকারী এডমিন ও অনুমতি সেভ হয়েছে!'); loadAllAdminData();
    } catch (err) { toast('ত্রুটি: ' + err.message, true); }
  });

  Object.assign(window.app, {
    openAdminLogin: () => { document.getElementById('public-pages-container').classList.add('hidden'); document.getElementById('admin-view').classList.remove('hidden'); window.app.toggleDrawer(false); },
    openAdminTab: tab => {
      if (tab === 'admins' && !isSuper) { toast('শুধু সুপার এডমিন দেখতে পারবেন', true); return; }
      if (tab !== 'leave' && tab !== 'admins' && !isSuper && !myPerms.includes(tab)) { toast('আপনার এই বিষয়ের অনুমতি নেই!', true); return; }
      window.app.openAdminLogin(); document.querySelectorAll('.admin-tab').forEach(el => el.classList.add('hidden'));
      document.getElementById('tab-' + tab).classList.remove('hidden');
      if (tab === 'students') { window.app.showDeptList(); modStu.renderFilteredStudents(); }
      if (tab === 'attendance') modStu.fillAttDepts();
      if (tab === 'results') modOps.fillRbDepts();
    },
    loadAllAdminData,
    adminLogout: async () => { await signOut(auth); window.app.openPage('home'); toast('লগআউট সম্পন্ন'); },
    makeTeacherAdmin: id => { const t = st.teachers.find(x => x.id === id); if (!t) return; window.app.openAdminTab('admins'); document.getElementById('ast-name').value = t.name || ''; document.getElementById('ast-email').value = t.email || ''; toast('নাম ও ইমেইল বসানো হয়েছে—পাসওয়ার্ড ও অনুমতি টিক দিন!'); },
    editAssistantPerms: id => { const a = st.admins.find(x => x.id === id); if (!a) return; document.getElementById('ast-name').value = a.name || ''; document.getElementById('ast-email').value = a.email || ''; document.getElementById('ast-pass').value = ''; document.querySelectorAll('.ast-perm-chk').forEach(c => c.checked = (a.permissions || []).includes(c.value)); toast('অনুমতি পরিবর্তন করে সেভ করুন'); },
    returnFromLeave: async () => { await setDoc(doc(db, 'teacher_leaves', myEmail), { email: myEmail, active: true, updatedAt: Date.now() }); toast('পুনরায় সক্রিয় হয়েছেন!'); loadAllAdminData(); },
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
    renderOverview(); renderTeachers(); renderMyLeaveStatus(); renderAdmins();
    modStu.renderDeptCards(); modStu.renderFilteredStudents(); modStu.renderAttHistory();
    modOps.renderResults(); modOps.renderMedia(); modOps.renderAdmissions(); modOps.renderPayments();
    modOps.renderCorrections(); modOps.renderAccounts(); modOps.renderHostelDonors(); modOps.renderMessages();
  } catch (e) { toast('ডাটা লোড ব্যর্থ!', true); }
}

function renderOverview() {
  document.getElementById('stat-students').innerText = fmt(st.students.length) + ' জন';
  document.getElementById('stat-teachers').innerText = fmt(st.teachers.length) + ' জন';
  const tAtt = st.attendance.filter(a => a.date === today());
  document.getElementById('stat-att-p').innerText = fmt(tAtt.reduce((s, x) => s + Number(x.presentCount || 0), 0));
  document.getElementById('stat-att-a').innerText = fmt(tAtt.reduce((s, x) => s + Number(x.absentCount || 0), 0));
  const onLv = st.leaves.filter(l => l.active === false);
  document.getElementById('stat-leave-cnt').innerText = fmt(onLv.length);
  const box = document.getElementById('super-leave-alert');
  if (isSuper && onLv.length) { box.classList.remove('hidden'); box.innerHTML = `<b>⚠️ বর্তমানে ছুটিতে আছেন (${fmt(onLv.length)} জন):</b> ` + onLv.map(l => `<span class="inline-block bg-white px-2 py-0.5 rounded border mr-1">${esc(l.name)} (${esc(l.leaveType)}: ${esc(l.note)})</span>`).join(''); } else box.classList.add('hidden');
  document.getElementById('stat-pending-adm').innerText = fmt(st.admissions.filter(a => a.status === 'অপেক্ষমাণ').length) + ' টি';
  document.getElementById('stat-pending-pay').innerText = fmt(st.fees.filter(f => f.status === 'অপেক্ষমাণ').length + st.onlineDon.filter(d => d.status === 'অপেক্ষমাণ').length) + ' টি';
  document.getElementById('stat-pending-cor').innerText = fmt(st.corrections.filter(c => c.status === 'অপেক্ষমাণ').length) + ' টি';
  let oldN = 0, curI = 0, curO = 0;
  st.accounts.forEach(a => { const v = Number(a.amount || 0); if (a.period === 'পুরাতন') oldN += (a.type === 'আয়' ? v : -v); else a.type === 'আয়' ? curI += v : curO += v; });
  document.getElementById('stat-old-net').innerText = '৳ ' + fmt(oldN); document.getElementById('stat-cur-in').innerText = '৳ ' + fmt(curI);
  document.getElementById('stat-cur-out').innerText = '৳ ' + fmt(curO); document.getElementById('stat-total-net').innerText = '৳ ' + fmt(oldN + curI - curO);
  document.getElementById('stat-hostel').innerText = fmt(st.hostel.length) + ' জন'; document.getElementById('stat-donors-count').innerText = fmt(st.donors.length) + ' জন'; document.getElementById('stat-msg-count').innerText = fmt(st.messages.length) + ' টি';
}

function renderTeachers() {
  document.getElementById('tch-list-body').innerHTML = st.teachers.map(t => {
    const lv = t.email ? st.leaves.find(l => l.email === t.email) : null;
    return `<tr class="border-b"><td class="p-2 flex items-center gap-2">${t.photo ? `<img src="${t.photo}" class="w-10 h-11 object-cover rounded border" />` : ''}<div><b>${esc(t.name)}</b> ${lv && lv.active===false ? `<span class="text-[10px] bg-red-100 text-red-700 px-1.5 rounded">ছুটিতে</span>` : ''}<br><span class="text-slate-500">পিতা: ${esc(t.father||'-')}</span></div></td><td class="p-2"><b>${esc(t.role)}</b><br>${esc(t.residenceType||'')} • ৳${fmt(t.salary)}</td><td class="p-2">${esc(t.village||'')}, ${esc(t.geoThana||'')}, ${esc(t.geoDist||'')}</td><td class="p-2">${esc(t.phone)}<br>NID: ${esc(t.nidOrBirth||'-')}</td><td class="p-2 space-x-1">${isSuper ? `<button onclick="app.makeTeacherAdmin('${t.id}')" class="bg-blue-100 text-blue-800 px-2 py-1 rounded">সহকারী এডমিন</button>` : ''}<button onclick="app.delItem('teachers','${t.id}')" class="text-red-600 px-1">মুছুন</button></td></tr>`;
  }).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">কোনো শিক্ষক নেই</td></tr>`;
  document.getElementById('tch-leaves-list').innerHTML = st.leaves.map(l => `<div class="p-2.5 rounded-xl border ${l.active===false?'bg-red-50 border-red-200':'bg-emerald-50 border-emerald-200'}"><b>${esc(l.name || l.email)}</b> — ${l.active===false ? `<span class="text-red-700 font-bold">🔴 ছুটিতে (${esc(l.leaveType)}: ${esc(l.note)}, ${esc(l.from)} - ${esc(l.to)})</span>` : `<span class="text-emerald-700 font-bold">🟢 সক্রিয়</span>`}</div>`).join('') || `<p class="text-slate-400">কোনো ছুটির তথ্য নেই</p>`;
}

function renderMyLeaveStatus() {
  const lv = st.leaves.find(l => l.email === myEmail), isOff = lv && lv.active === false;
  document.getElementById('admin-my-status').innerText = isOff ? '🔴 ছুটিতে' : '🟢 সক্রিয়';
  document.getElementById('admin-my-status').className = `ml-1 text-xs px-2 py-0.5 rounded-full ${isOff ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'}`;
  document.getElementById('my-leave-status-box').innerText = isOff ? `আপনি বর্তমানে ছুটিতে আছেন (${lv.leaveType}: ${lv.note} | ${lv.from} থেকে ${lv.to})` : 'আপনার অ্যাক্টিভিটি বর্তমানে সক্রিয় (Active) রয়েছে।';
}

function renderAdmins() {
  if (!isSuper) return;
  const pMap = Object.fromEntries(PERMS);
  document.getElementById('ast-list-body').innerHTML = st.admins.map(a => {
    const lv = st.leaves.find(l => l.email === a.email);
    return `<tr class="border-b"><td class="p-2"><b>${esc(a.name)}</b><br>${esc(a.email)}</td><td class="p-2 text-[11px] max-w-xs">${esc((a.permissions || []).map(k => pMap[k] || k).join(', '))}</td><td class="p-2">${lv && lv.active===false ? `<span class="text-red-600 font-bold">ছুটিতে (${esc(lv.leaveType)})</span>` : `<span class="text-emerald-700 font-bold">সক্রিয়</span>`}</td><td class="p-2 space-x-1"><button onclick="app.editAssistantPerms('${a.id}')" class="bg-blue-100 text-blue-800 px-2 py-1 rounded">অনুমতি</button><button onclick="app.delItem('admins','${a.id}')" class="text-red-600">বাতিল</button></td></tr>`;
  }).join('') || `<tr><td colspan="4" class="p-3 text-center text-slate-400">কোনো সহকারী এডমিন নেই</td></tr>`;
  }
