import { auth, db, SUPER_ADMIN, esc, fmt, today, toast, fetchCol, createSecondaryAuthUser, compressPhoto } from "./fb.js";
import { BD_GEO, initGeoCascade } from "./bd-geo.js";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { collection, doc, addDoc, getDoc, setDoc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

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

let isSuper = false, myEmail = '', myPerms = [], selDept = null, selClass = '';
let stuPhoto = '', editStuPhoto = '', tchPhoto = '', rbSubjects = [];

export function setupAdmin(reloadPublic, reloadMedia) {
  ['acc-date','don-date','not-date','att-date','lv-from','lv-to'].forEach(id => { const el = document.getElementById(id); if (el) el.value = today(); });

  initGeoCascade('stu-flt-div', 'stu-flt-dist', 'stu-flt-thana', 'সব');
  initGeoCascade('stu-div', 'stu-dist', 'stu-thana');
  initGeoCascade('tch-div', 'tch-dist', 'tch-thana');
  initGeoCascade('edit-stu-div', 'edit-stu-dist', 'edit-stu-thana');
  document.getElementById('stu-flt-div').addEventListener('change', renderFilteredStudents);
  document.getElementById('stu-flt-dist').addEventListener('change', renderFilteredStudents);

  document.getElementById('ast-perm-boxes').innerHTML = PERMS.map(([k, lbl]) => `
    <label class="flex items-center gap-1.5 cursor-pointer bg-slate-50 px-2 py-1.5 rounded border">
      <input type="checkbox" class="ast-perm-chk" value="${k}" ${k==='overview'?'checked':''} /> <span>${lbl}</span>
    </label>`).join('');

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
    } else {
      myPerms = PERMS.map(p => p[0]);
    }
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

  document.getElementById('stu-photo').addEventListener('change', async e => { if(e.target.files[0]) stuPhoto = await compressPhoto(e.target.files[0], 240); });
  document.getElementById('edit-stu-photo').addEventListener('change', async e => { if(e.target.files[0]) editStuPhoto = await compressPhoto(e.target.files[0], 240); });
  document.getElementById('tch-photo').addEventListener('change', async e => { if(e.target.files[0]) tchPhoto = await compressPhoto(e.target.files[0], 240); });

  async function add(col, data, form, resetDate = null) {
    try {
      await addDoc(collection(db, col), { ...data, createdAt: Date.now() });
      form.reset(); if (resetDate) document.getElementById(resetDate).value = today();
      toast('সংরক্ষিত হয়েছে!'); await loadAllAdminData();
      if ((col === 'notices' || col === 'gallery') && reloadMedia) reloadMedia();
    } catch (e) { toast('সংরক্ষণ ব্যর্থ!', true); }
  }

  document.getElementById('add-dept-form').addEventListener('submit', async e => {
    e.preventDefault(); if (!isSuper) return;
    await add('departments', { name: val('new-dept-name'), classes: [] }, e.target);
  });

  document.getElementById('add-class-form').addEventListener('submit', async e => {
    e.preventDefault(); if (!selDept) return;
    const cls = val('new-class-name');
    const updated = [...new Set([...(selDept.classes || []), cls])];
    await updateDoc(doc(db, 'departments', selDept.id), { classes: updated });
    e.target.reset(); toast('জামাত যুক্ত হয়েছে!'); await loadAllAdminData();
    selDept = st.departments.find(d => d.id === selDept.id); renderClassCards();
  });

  document.getElementById('student-form').addEventListener('submit', async e => {
    e.preventDefault();
    const sType = document.querySelector('input[name="stu-type"]:checked')?.value || 'নতুন ছাত্র';
    await add('students', {
      name: val('stu-name'), father: val('stu-father'), mother: val('stu-mother'), dakhila: val('stu-dakhila'), roll: val('stu-roll'),
      nidOrBirth: val('stu-nid'), phone: val('stu-phone'), residenceType: val('stu-res'), studentType: sType,
      geoDiv: val('stu-div'), geoDist: val('stu-dist'), geoThana: val('stu-thana'), postOffice: val('stu-po'), village: val('stu-vill'),
      permAddr: `${val('stu-vill')}, ${val('stu-po')}, ${val('stu-thana')}, ${val('stu-dist')}`,
      presAddr: `${val('stu-vill')}, ${val('stu-thana')}, ${val('stu-dist')}`,
      deptName: selDept?.name || '', className: selClass, photo: stuPhoto
    }, e.target);
    stuPhoto = ''; initGeoCascade('stu-div', 'stu-dist', 'stu-thana');
  });

  document.getElementById('student-edit-form').addEventListener('submit', async e => {
    e.preventDefault();
    const upd = {
      name: val('edit-stu-name'), father: val('edit-stu-father'), mother: val('edit-stu-mother'),
      dakhila: val('edit-stu-dakhila'), roll: val('edit-stu-roll'), nidOrBirth: val('edit-stu-nid'),
      deptName: val('edit-stu-dept'), className: val('edit-stu-class'), phone: val('edit-stu-phone'),
      geoDiv: val('edit-stu-div'), geoDist: val('edit-stu-dist'), geoThana: val('edit-stu-thana'),
      postOffice: val('edit-stu-po'), village: val('edit-stu-vill'), residenceType: val('edit-stu-res'), studentType: val('edit-stu-type'),
      presAddr: `${val('edit-stu-vill')}, ${val('edit-stu-thana')}, ${val('edit-stu-dist')}`
    };
    if (editStuPhoto) upd.photo = editStuPhoto;
    await updateDoc(doc(db, 'students', val('edit-stu-id')), upd);
    editStuPhoto = ''; document.getElementById('student-edit-modal').classList.add('hidden');
    toast('সংশোধিত হয়েছে!'); loadAllAdminData();
  });

  document.getElementById('teacher-form').addEventListener('submit', async e => {
    e.preventDefault();
    await add('teachers', {
      name: val('tch-name'), role: val('tch-role'), father: val('tch-father'), mother: val('tch-mother'),
      phone: val('tch-phone'), nidOrBirth: val('tch-nid'), residenceType: val('tch-res'), salary: Number(val('tch-salary')),
      geoDiv: val('tch-div'), geoDist: val('tch-dist'), geoThana: val('tch-thana'), postOffice: val('tch-po'), village: val('tch-vill'),
      email: val('tch-email').toLowerCase(), photo: tchPhoto
    }, e.target);
    tchPhoto = ''; initGeoCascade('tch-div', 'tch-dist', 'tch-thana');
  });

  document.getElementById('my-leave-form').addEventListener('submit', async e => {
    e.preventDefault();
    await setDoc(doc(db, 'teacher_leaves', myEmail), {
      email: myEmail, name: st.teachers.find(t => t.email === myEmail)?.name || myEmail,
      active: false, leaveType: val('lv-type'), note: val('lv-note'), from: val('lv-from'), to: val('lv-to'), updatedAt: Date.now()
    });
    toast('আপনার অ্যাক্টিভিটি বন্ধ (ছুটি) করা হয়েছে!'); loadAllAdminData();
  });

  document.getElementById('result-form').addEventListener('submit', async e => {
    e.preventDefault();
    if (!rbSubjects.length) { toast('দয়া করে অন্তত ১টি বিষয় যোগ করুন', true); return; }
    const subjects = rbSubjects.map((s, i) => ({ name: s.name, full: Number(s.full), obtained: Number(document.getElementById(`rb-mark-${i}`)?.value || 0) }));
    const fullTotal = subjects.reduce((a, b) => a + b.full, 0);
    const obtainedTotal = subjects.reduce((a, b) => a + b.obtained, 0);
    const avg = fullTotal ? ((obtainedTotal / fullTotal) * 100).toFixed(2) : '0';
    const hasFail = subjects.some(s => (s.obtained / (s.full || 100)) * 100 < 33);
    const pct = Number(avg);
    const grade = hasFail ? 'রাসিব (F)' : pct >= 80 ? 'মুমতায (A+)' : pct >= 70 ? 'জায়্যিদ জিদ্দান (A)' : pct >= 60 ? 'জায়্যিদ (B)' : pct >= 50 ? 'মাকবুল (C)' : 'সাধারণ (D)';
    const status = hasFail ? 'অনুত্তীর্ণ' : 'উত্তীর্ণ';
    await add('results', {
      examYear: val('rb-year'), examType: val('rb-type'), exam: `${val('rb-type')} ${val('rb-year')}`,
      deptName: val('rb-dept'), className: val('rb-class'),
      dakhila: val('res-dakhila'), roll: val('res-roll'), name: val('res-name'), meritRank: val('res-merit'),
      subjects, fullTotal, obtainedTotal, marks: `${obtainedTotal}/${fullTotal}`, average: `${avg}%`, grade, status
    }, e.target);
    renderMarksInputs();
  });

  document.getElementById('assistant-form').addEventListener('submit', async e => {
    e.preventDefault(); if (!isSuper) return;
    const email = val('ast-email').toLowerCase(), name = val('ast-name'), pass = document.getElementById('ast-pass').value;
    const permissions = [...document.querySelectorAll('.ast-perm-chk:checked')].map(c => c.value);
    try {
      if (pass) {
        try { await createSecondaryAuthUser(email, pass); } catch (err) { if (err.code !== 'auth/email-already-in-use') throw err; }
      }
      await setDoc(doc(db, 'admins', email), { name, email, role: 'assistant', permissions, createdAt: Date.now() });
      e.target.reset(); toast('সহকারী এডমিন ও অনুমতি সেভ হয়েছে!'); loadAllAdminData();
    } catch (err) { toast('ত্রুটি: ' + err.message, true); }
  });

  document.getElementById('notice-form').addEventListener('submit', e => { e.preventDefault(); add('notices', { date: val('not-date'), title: val('not-title'), body: val('not-body') }, e.target, 'not-date'); });
  document.getElementById('gallery-form').addEventListener('submit', async e => {
    e.preventDefault(); const f = document.getElementById('gal-photo').files[0]; if (!f) return;
    const image = await compressPhoto(f, 720); await add('gallery', { title: val('gal-title'), image }, e.target);
  });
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
    openAdminLogin: () => { document.getElementById('public-pages-container').classList.add('hidden'); document.getElementById('admin-view').classList.remove('hidden'); window.app.toggleDrawer(false); },
    openAdminTab: tab => {
      if (tab === 'admins' && !isSuper) { toast('শুধু সুপার এডমিন দেখতে পারবেন', true); return; }
      if (tab !== 'leave' && tab !== 'admins' && !isSuper && !myPerms.includes(tab)) { toast('আপনার এই বিষয়ের অনুমতি নেই!', true); return; }
      window.app.openAdminLogin();
      document.querySelectorAll('.admin-tab').forEach(el => el.classList.add('hidden'));
      document.getElementById('tab-' + tab).classList.remove('hidden');
      if (tab === 'students') { window.app.showDeptList(); renderFilteredStudents(); }
      if (tab === 'attendance') fillAttDepts();
      if (tab === 'results') fillRbDepts();
    },
    loadAllAdminData, renderAccounts, renderFilteredStudents,
    adminLogout: async () => { await signOut(auth); window.app.openPage('home'); toast('লগআউট সম্পন্ন'); },
    showDeptList: () => {
      document.getElementById('stu-dept-view').classList.remove('hidden');
      document.getElementById('stu-class-view').classList.add('hidden');
      document.getElementById('stu-list-view').classList.add('hidden');
    },
    selectDept: id => {
      selDept = st.departments.find(d => d.id === id); if (!selDept) return;
      document.getElementById('stu-dept-view').classList.add('hidden');
      document.getElementById('stu-class-view').classList.remove('hidden');
      document.getElementById('stu-list-view').classList.add('hidden');
      renderClassCards();
    },
    backToClasses: () => {
      document.getElementById('stu-class-view').classList.remove('hidden');
      document.getElementById('stu-list-view').classList.add('hidden');
    },
    selectClass: cls => {
      selClass = cls;
      document.getElementById('stu-class-view').classList.add('hidden');
      document.getElementById('stu-list-view').classList.remove('hidden');
      document.getElementById('sel-class-title').innerText = `${selDept.name} ➔ ${cls}`;
      renderClassStudents();
    },
    editStudent: id => {
      const s = st.students.find(x => x.id === id); if (!s) return;
      document.getElementById('edit-stu-id').value = s.id;
      document.getElementById('edit-stu-name').value = s.name || '';
      document.getElementById('edit-stu-father').value = s.father || '';
      document.getElementById('edit-stu-mother').value = s.mother || '';
      document.getElementById('edit-stu-dakhila').value = s.dakhila || '';
      document.getElementById('edit-stu-roll').value = s.roll || '';
      document.getElementById('edit-stu-nid').value = s.nidOrBirth || '';
      document.getElementById('edit-stu-dept').value = s.deptName || '';
      document.getElementById('edit-stu-class').value = s.className || '';
      document.getElementById('edit-stu-phone').value = s.phone || '';
      document.getElementById('edit-stu-po').value = s.postOffice || '';
      document.getElementById('edit-stu-vill').value = s.village || '';
      document.getElementById('edit-stu-res').value = s.residenceType || 'আবাসিক';
      document.getElementById('edit-stu-type').value = s.studentType || 'নতুন ছাত্র';
      initGeoCascade('edit-stu-div', 'edit-stu-dist', 'edit-stu-thana');
      const dEl = document.getElementById('edit-stu-div'), diEl = document.getElementById('edit-stu-dist'), thEl = document.getElementById('edit-stu-thana');
      if (s.geoDiv) { dEl.value = s.geoDiv; dEl.onchange(); }
      if (s.geoDist) { diEl.value = s.geoDist; diEl.onchange(); }
      if (s.geoThana) thEl.value = s.geoThana;
      document.getElementById('student-edit-modal').classList.remove('hidden');
    },
    editByDakhila: dak => {
      const s = st.students.find(x => String(x.dakhila).trim() === String(dak).trim());
      if (!s) { toast('এই ফরম/দাখিলার ছাত্র তালিকায় নেই!', true); return; }
      window.app.editStudent(s.id);
    },
    makeTeacherAdmin: id => {
      const t = st.teachers.find(x => x.id === id); if (!t) return;
      window.app.openAdminTab('admins');
      document.getElementById('ast-name').value = t.name || '';
      document.getElementById('ast-email').value = t.email || '';
      toast('শিক্ষকের নাম ও ইমেইল বসানো হয়েছে—পাসওয়ার্ড ও অনুমতি টিক দিয়ে সেভ করুন!');
    },
    editAssistantPerms: id => {
      const a = st.admins.find(x => x.id === id); if (!a) return;
      document.getElementById('ast-name').value = a.name || '';
      document.getElementById('ast-email').value = a.email || '';
      document.getElementById('ast-pass').value = '';
      document.querySelectorAll('.ast-perm-chk').forEach(c => c.checked = (a.permissions || []).includes(c.value));
      toast('অনুমতি পরিবর্তন করে সেভ বাটনে চাপুন');
    },
    returnFromLeave: async () => {
      await setDoc(doc(db, 'teacher_leaves', myEmail), { email: myEmail, active: true, updatedAt: Date.now() });
      toast('আপনি পুনরায় সক্রিয় হয়েছেন!'); loadAllAdminData();
    },
    fillAttClasses, loadAttSheet,
    markAllPresent: () => document.querySelectorAll('input.att-rad[value="উপস্থিত"]').forEach(r => r.checked = true),
    saveAttendance: async () => {
      const dt = val('att-date'), dept = val('att-dept'), cls = val('att-class');
      const list = st.students.filter(s => s.deptName === dept && s.className === cls);
      const records = {}; let p = 0, a = 0, l = 0;
      list.forEach(s => {
        const status = document.querySelector(`input[name="att-${s.id}"]:checked`)?.value || 'উপস্থিত';
        records[s.id] = { name: s.name, dakhila: s.dakhila, status };
        if (status === 'উপস্থিত') p++; else if (status === 'অনুপস্থিত') a++; else l++;
      });
      const id = `${dt}__${dept}__${cls}`.replace(/[\/ ]+/g, '_');
      await setDoc(doc(db, 'attendance', id), { date: dt, deptName: dept, className: cls, records, presentCount: p, absentCount: a, leaveCount: l, takenBy: myEmail, createdAt: Date.now() });
      toast(`হাজিরা সেভ হয়েছে! (উপস্থিত: ${p}, অনুপস্থিত: ${a})`); loadAllAdminData();
    },
    fillRbClasses,
    addResultSubject: () => {
      const name = val('rb-sub-name'), full = Number(val('rb-sub-full') || 100);
      if (!name) return;
      rbSubjects.push({ name, full });
      document.getElementById('rb-sub-name').value = '';
      renderRbSubjects();
    },
    removeRbSub: i => { rbSubjects.splice(i, 1); renderRbSubjects(); },
    saveSubjectTemplate: async () => {
      const dept = val('rb-dept'), cls = val('rb-class'); if (!cls) return;
      const tid = `${dept}__${cls}`.replace(/[\/ ]+/g, '_');
      await setDoc(doc(db, 'exam_templates', tid), { deptName: dept, className: cls, subjects: rbSubjects, createdAt: Date.now() });
      toast('বিষয়ের তালিকা সেভ হয়েছে!'); loadAllAdminData();
    },
    loadSubjectTemplate: () => 
