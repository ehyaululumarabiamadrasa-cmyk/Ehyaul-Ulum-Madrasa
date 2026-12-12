import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, doc, addDoc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, query, where } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { adminHTML } from "./admin-ui.js";

document.getElementById('admin-view').innerHTML = adminHTML;

const fbApp = initializeApp({
  apiKey: "AIzaSyARYK618UPQuh7IsgQJ0G3C8AJZCd94Odo",
  authDomain: "ehyaul-ulum-arabia-madrasa.firebaseapp.com",
  projectId: "ehyaul-ulum-arabia-madrasa",
  storageBucket: "ehyaul-ulum-arabia-madrasa.firebasestorage.app",
  messagingSenderId: "217725756907",
  appId: "1:217725756907:web:f9d50d7158a4a7f32b65ae"
});
const auth = getAuth(fbApp), db = getFirestore(fbApp);
const state = { students:[], teachers:[], hostel:[], donors:[], accounts:[], admissions:[], results:[], messages:[] };
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const fmt = n => Number(n || 0).toLocaleString('bn-BD');
const today = () => new Date().toISOString().split('T')[0];
const toast = (m, err=false) => {
  const el = document.getElementById('toast');
  el.textContent = m;
  el.className = `fixed bottom-5 right-5 z-50 px-5 py-3 rounded-xl shadow-lg text-white text-sm font-semibold ${err ? 'bg-red-600' : 'bg-emerald-700'}`;
  setTimeout(() => el.classList.add('hidden'), 3500);
};
document.getElementById('acc-date').value = today();
document.getElementById('don-date').value = today();

async function loadPublicSettings() {
  try {
    const snap = await getDoc(doc(db, 'public_info', 'settings'));
    const d = snap.exists() ? snap.data() : {};
    if (d.about) document.getElementById('pub-about').innerText = d.about;
    if (d.departments) document.getElementById('pub-departments').innerText = d.departments;
    if (d.committee) document.getElementById('pub-committee').innerText = d.committee;
    if (d.admissionInfo) document.getElementById('pub-admission-info').innerText = d.admissionInfo;
    if (d.address) document.getElementById('pub-address').innerText = d.address;
    if (d.phone) document.getElementById('pub-phone').innerText = d.phone;
    if (d.email) document.getElementById('pub-email').innerText = d.email;
    if (d.fb) document.getElementById('pub-fb').href = d.fb;
    if (d.wa) document.getElementById('pub-wa').href = `https://wa.me/${d.wa.replace(/[^0-9]/g,'')}`;
    ['address','phone','email','fb','wa'].forEach(k => document.getElementById('set-'+k).value = d[k] || '');
    document.getElementById('set-about').value = d.about || document.getElementById('pub-about').innerText;
    document.getElementById('set-departments').value = d.departments || document.getElementById('pub-departments').innerText;
    document.getElementById('set-committee').value = d.committee || document.getElementById('pub-committee').innerText;
    document.getElementById('set-admission').value = d.admissionInfo || document.getElementById('pub-admission-info').innerText;
  } catch(e){}
}
loadPublicSettings();

async function searchResult() {
  const roll = document.getElementById('res-search-roll').value.trim();
  const dakhila = document.getElementById('res-search-dakhila').value.trim();
  const out = document.getElementById('result-output');
  if (!roll || !dakhila) { out.innerHTML = `<p class="text-sm text-red-600">রোল ও দাখিলা উভয় নাম্বার লিখুন।</p>`; return; }
  out.innerHTML = `<p class="text-sm text-slate-500">খোঁজা হচ্ছে...</p>`;
  try {
    const snap = await getDocs(query(collection(db, 'results'), where('roll', '==', roll)));
    const m = []; snap.forEach(x => { if(String(x.data().dakhila).trim() === dakhila) m.push(x.data()); });
    out.innerHTML = m.length ? m.map(r => `
      <div class="p-4 bg-emerald-50 border-2 border-emerald-400 rounded-2xl mt-2 space-y-2">
        <div class="flex justify-between"><div><p class="text-xs font-bold text-emerald-700">${esc(r.exam)}</p><h4 class="text-lg font-bold">${esc(r.name)}</h4></div><button onclick="window.print()" class="no-print bg-emerald-700 text-white text-xs px-3 py-1 rounded-lg">প্রিন্ট</button></div>
        <div class="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm border-t border-emerald-200 pt-2">
          <p><b>রোল:</b> ${esc(r.roll)}</p><p><b>দাখিলা:</b> ${esc(r.dakhila)}</p><p><b>শ্রেণি:</b> ${esc(r.className)}</p>
          <p><b>নম্বর:</b> ${esc(r.marks)}</p><p><b>গ্রেড:</b> ${esc(r.grade)}</p><p><b>ফলাফল:</b> <b class="${r.status==='উত্তীর্ণ'?'text-emerald-700':'text-red-600'}">${esc(r.status)}</b></p>
        </div>
      </div>`).join('') : `<p class="text-sm text-red-600 p-3 bg-red-50 rounded-xl">কোনো ফলাফল পাওয়া যায়নি।</p>`;
  } catch(e) { out.innerHTML = `<p class="text-sm text-red-600">ত্রুটি: ${esc(e.message)}</p>`; }
}

document.getElementById('admission-form').addEventListener('submit', async e => {
  e.preventDefault();
  try {
    await addDoc(collection(db, 'admissions'), {
      name: document.getElementById('adm-name').value.trim(), father: document.getElementById('adm-father').value.trim(),
      mother: document.getElementById('adm-mother').value.trim(), dept: document.getElementById('adm-dept').value,
      type: document.getElementById('adm-type').value, phone: document.getElementById('adm-phone').value.trim(),
      prevClass: document.getElementById('adm-prev').value.trim(), address: document.getElementById('adm-address').value.trim(),
      status: 'অপেক্ষমাণ', createdAt: Date.now()
    });
    e.target.reset();
    document.getElementById('adm-feedback').className = 'text-sm mt-2 font-semibold text-emerald-700';
    document.getElementById('adm-feedback').innerText = 'আবেদন সফলভাবে জমা হয়েছে!';
    toast('ভর্তির আবেদন জমা হয়েছে!');
  } catch(err) { toast('আবেদন জমা হয়নি!', true); }
});

document.getElementById('contact-form').addEventListener('submit', async e => {
  e.preventDefault();
  try {
    await addDoc(collection(db, 'messages'), {
      name: document.getElementById('msg-name').value.trim(), phone: document.getElementById('msg-phone').value.trim(),
      text: document.getElementById('msg-text').value.trim(), createdAt: Date.now()
    });
    e.target.reset(); toast('আপনার বার্তা পাঠানো হয়েছে!');
  } catch(err) { toast('বার্তা পাঠানো যায়নি!', true); }
});

onAuthStateChanged(auth, u => {
  document.getElementById('admin-login-box').classList.toggle('hidden', !!u);
  document.getElementById('admin-panel').classList.toggle('hidden', !u);
  if (u) { document.getElementById('admin-user-email').innerText = 'লগইন: ' + u.email; loadAllAdminData(); }
});

document.getElementById('login-form').addEventListener('submit', async e => {
  e.preventDefault();
  try { await signInWithEmailAndPassword(auth, document.getElementById('login-email').value.trim(), document.getElementById('login-pass').value); toast('লগইন সফল!'); }
  catch(err) { document.getElementById('login-error').innerText = 'ইমেইল বা পাসওয়ার্ড ভুল!'; }
});

async function fetchCol(c) {
  const s = await getDocs(collection(db, c)), a = [];
  s.forEach(d => a.push({ id: d.id, ...d.data() }));
  return a.sort((x, y) => (y.createdAt || 0) - (x.createdAt || 0));
}

async function loadAllAdminData() {
  try {
    [state.students, state.teachers, state.hostel, state.donors, state.accounts, state.admissions, state.results, state.messages] = await Promise.all([
      fetchCol('students'), fetchCol('teachers'), fetchCol('hostel'), fetchCol('donors'),
      fetchCol('accounts'), fetchCol('admissions'), fetchCol('results'), fetchCol('messages')
    ]);
    renderOverview(); renderAdmissions(); renderAccounts(); renderStudents(); renderTeachers(); renderHostel(); renderDonors(); renderResults(); renderMessages();
  } catch(e) { toast('ডাটা লোড ব্যর্থ (Rules চেক করুন)', true); }
}

function renderOverview() {
  document.getElementById('stat-students').innerText = fmt(state.students.length)+' জন';
  document.getElementById('stat-teachers').innerText = fmt(state.teachers.length)+' জন';
  document.getElementById('stat-hostel').innerText = fmt(state.hostel.length)+' জন';
  const p = state.admissions.filter(a => a.status === 'অপেক্ষমাণ').length;
  document.getElementById('stat-pending').innerText = fmt(p)+' টি';
  document.getElementById('badge-adm').innerText = p;
  document.getElementById('badge-msg').innerText = state.messages.length;
  let oldN=0, curI=0, curO=0;
  state.accounts.forEach(a => { const v=Number(a.amount||0); if(a.period==='পুরাতন') oldN+=(a.type==='আয়'?v:-v); else a.type==='আয়'?curI+=v:curO+=v; });
  document.getElementById('stat-old-net').innerText = '৳ '+fmt(oldN);
  document.getElementById('stat-cur-in').innerText = '৳ '+fmt(curI);
  document.getElementById('stat-cur-out').innerText = '৳ '+fmt(curO);
  document.getElementById('stat-total-net').innerText = '৳ '+fmt(oldN+curI-curO);
  document.getElementById('stat-donors-count').innerText = fmt(state.donors.length)+' জন';
  document.getElementById('stat-donors-sum').innerText = '৳ '+fmt(state.donors.reduce((s,d)=>s+Number(d.amount||0),0));
}

function renderAdmissions() {
  document.getElementById('adm-list-body').innerHTML = state.admissions.map(a => `
    <tr class="border-b"><td class="p-2"><b>${esc(a.name)}</b><br>পিতা: ${esc(a.father)}</td><td class="p-2">${esc(a.dept)}<br>${esc(a.type)}</td><td class="p-2">${esc(a.phone)}<br>${esc(a.address)}</td>
    <td class="p-2"><span class="px-2 py-0.5 rounded-full font-bold ${a.status==='গৃহীত'?'bg-emerald-100 text-emerald-800':a.status==='বাতিল'?'bg-red-100 text-red-700':'bg-amber-100 text-amber-800'}">${esc(a.status)}</span></td>
    <td class="p-2 space-x-1">${a.status!=='গৃহীত'?`<button onclick="app.setAdmStatus('${a.id}','গৃহীত')" class="bg-emerald-600 text-white px-2 py-1 rounded">গ্রহণ</button>`:''}${a.status!=='বাতিল'?`<button onclick="app.setAdmStatus('${a.id}','বাতিল')" class="bg-amber-400 px-2 py-1 rounded">বাতিল</button>`:''}<button onclick="app.delItem('admissions','${a.id}')" class="text-red-600 px-1">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">কোনো আবেদন নেই</td></tr>`;
}

function renderAccounts() {
  const f = document.getElementById('acc-filter').value;
  document.getElementById('acc-list-body').innerHTML = state.accounts.filter(a=>f==='সব'||a.period===f).map(a => `
    <tr class="border-b"><td class="p-2">${esc(a.date)}</td><td class="p-2">${esc(a.period)}</td><td class="p-2">${esc(a.title)}</td><td class="p-2 font-bold ${a.type==='আয়'?'text-emerald-700':'text-red-600'}">${esc(a.type)}</td><td class="p-2 font-bold">৳ ${fmt(a.amount)}</td><td class="p-2 no-print"><button onclick="app.delItem('accounts','${a.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="6" class="p-3 text-center text-slate-400">কোনো হিসাব নেই</td></tr>`;
}

function renderStudents() {
  const q = document.getElementById('stu-search').value.toLowerCase().trim();
  document.getElementById('stu-list-body').innerHTML = state.students.filter(s=>!q||String(s.name).toLowerCase().includes(q)||String(s.dakhila).includes(q)).map(s => `
    <tr class="border-b"><td class="p-2">দাখিলা: <b>${esc(s.dakhila)}</b> (রোল: ${esc(s.roll)})</td><td class="p-2"><b>${esc(s.name)}</b> (পিতা: ${esc(s.father)})</td><td class="p-2">${esc(s.className)}</td><td class="p-2">${esc(s.phone)}</td><td class="p-2"><button onclick="app.delItem('students','${s.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
}

function renderTeachers() {
  document.getElementById('tch-list-body').innerHTML = state.teachers.map(t => `<tr class="border-b"><td class="p-2 font-bold">${esc(t.name)}</td><td class="p-2">${esc(t.role)}</td><td class="p-2">${esc(t.phone)}</td><td class="p-2">৳ ${fmt(t.salary)}</td><td class="p-2"><button onclick="app.delItem('teachers','${t.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="5" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
}

function renderHostel() {
  document.getElementById('hos-list-body').innerHTML = state.hostel.map(h => `<tr class="border-b"><td class="p-2"><b>${esc(h.name)}</b> (${esc(h.dakhila)})</td><td class="p-2">${esc(h.room)}</td><td class="p-2">${esc(h.fee)}</td><td class="p-2"><button onclick="app.delItem('hostel','${h.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="4" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
}

function renderDonors() {
  document.getElementById('don-list-body').innerHTML = state.donors.map(d => `<tr class="border-b"><td class="p-2">${esc(d.date)}</td><td class="p-2 font-bold">${esc(d.name)}</td><td class="p-2">${esc(d.phone)}</td><td class="p-2">${esc(d.type)}</td><td class="p-2 font-bold text-emerald-700">৳ ${fmt(d.amount)}</td><td class="p-2"><button onclick="app.delItem('donors','${d.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="6" class="p-3 text-center text-slate-400">তথ্য নেই</td></tr>`;
}

function renderResults() {
  document.getElementById('res-list-body').innerHTML = state.results.map(r => `<tr class="border-b"><td class="p-2">${esc(r.exam)} (${esc(r.className)})</td><td class="p-2 font-bold">${esc(r.name)}</td><td class="p-2">রোল: ${esc(r.roll)} | দাখিলা: ${esc(r.dakhila)}</td><td class="p-2">${esc(r.marks)} (${esc(r.grade)})</td><td class="p-2 font-bold">${esc(r.status)}</td><td class="p-2"><button onclick="app.delItem('results','${r.id}')" class="text-red-600">মুছুন</button></td></tr>`).join('') || `<tr><td colspan="6" class="p-3 text-center text-slate-400">ফলাফল নেই</td></tr>`;
}

function renderMessages() {
  document.getElementById('msg-list-body').innerHTML = state.messages.map(m => `<div class="p-3 bg-slate-50 rounded-xl border flex justify-between"><div><p class="font-bold text-sm text-emerald-800">${esc(m.name)} (${esc(m.phone)})</p><p class="text-sm mt-1">${esc(m.text)}</p></div><button onclick="app.delItem('messages','${m.id}')" class="text-xs text-red-600">মুছুন</button></div>`).join('') || `<p class="text-sm text-slate-400 text-center">কোনো বার্তা নেই</p>`;
}

async function addData(col, data, form, resetDateId=null) {
  try {
    await addDoc(collection(db, col), { ...data, createdAt: Date.now() });
    form.reset();
    if (resetDateId) document.getElementById(resetDateId).value = today();
    toast('সংরক্ষিত হয়েছে!'); loadAllAdminData();
  } catch(e) { toast('সংরক্ষণ ব্যর্থ!', true); }
}

document.getElementById('account-form').addEventListener('submit', e => { e.preventDefault(); addData('accounts', { date:document.getElementById('acc-date').value, title:document.getElementById('acc-title').value.trim(), period:document.getElementById('acc-period').value, type:document.getElementById('acc-type').value, amount:Number(document.getElementById('acc-amount').value) }, e.target, 'acc-date'); });
document.getElementById('student-form').addEventListener('submit', e => { e.preventDefault(); addData('students', { name:document.getElementById('stu-name').value.trim(), father:document.getElementById('stu-father').value.trim(), dakhila:document.getElementById('stu-dakhila').value.trim(), roll:document.getElementById('stu-roll').value.trim(), className:document.getElementById('stu-class').value.trim(), phone:document.getElementById('stu-phone').value.trim() }, e.target); });
document.getElementById('teacher-form').addEventListener('submit', e => { e.preventDefault(); addData('teachers', { name:document.getElementById('tch-name').value.trim(), role:document.getElementById('tch-role').value.trim(), phone:document.getElementById('tch-phone').value.trim(), salary:Number(document.getElementById('tch-salary').value||0) }, e.target); });
document.getElementById('hostel-form').addEventListener('submit', e => { e.preventDefault(); addData('hostel', { name:document.getElementById('hos-name').value.trim(), dakhila:document.getElementById('hos-dakhila').value.trim(), room:document.getElementById('hos-room').value.trim(), fee:document.getElementById('hos-fee').value.trim() }, e.target); });
document.getElementById('donor-form').addEventListener('submit', e => { e.preventDefault(); addData('donors', { date:document.getElementById('don-date').value, name:document.getElementById('don-name').value.trim(), phone:document.getElementById('don-phone').value.trim(), type:document.getElementById('don-type').value, amount:Number(document.getElementById('don-amount').value) }, e.target, 'don-date'); });
document.getElementById('result-form').addEventListener('submit', e => { e.preventDefault(); addData('results', { exam:document.getElementById('res-exam').value.trim(), name:document.getElementById('res-name').value.trim(), roll:document.getElementById('res-roll').value.trim(), dakhila:document.getElementById('res-dakhila').value.trim(), className:document.getElementById('res-class').value.trim(), marks:document.getElementById('res-marks').value.trim(), grade:document.getElementById('res-grade').value.trim(), status:document.getElementById('res-status').value }, e.target); });

document.getElementById('settings-form').addEventListener('submit', async e => {
  e.preventDefault();
  try {
    await setDoc(doc(db, 'public_info', 'settings'), {
      address:document.getElementById('set-address').value.trim(), phone:document.getElementById('set-phone').value.trim(),
      email:document.getElementById('set-email').value.trim(), fb:document.getElementById('set-fb').value.trim(),
      wa:document.getElementById('set-wa').value.trim(), about:document.getElementById('set-about').value.trim(),
      departments:document.getElementById('set-departments').value.trim(), committee:document.getElementById('set-committee').value.trim(),
      admissionInfo:document.getElementById('set-admission').value.trim()
    });
    await loadPublicSettings(); toast('সেটিংস সেভ হয়েছে!');
  } catch(err) { toast('সেটিংস সেভ হয়নি!', true); }
});

window.app = {
  switchView: v => { document.getElementById('public-view').classList.toggle('hidden', v!=='public'); document.getElementById('admin-view').classList.toggle('hidden', v!=='admin'); window.scrollTo({top:0,behavior:'smooth'}); },
  showTab: t => {
    document.querySelectorAll('.admin-tab').forEach(el => el.classList.add('hidden'));
    document.getElementById('tab-'+t).classList.remove('hidden');
    document.querySelectorAll('.tab-btn').forEach(b => { const a=b.dataset.tab===t; b.className=`tab-btn whitespace-nowrap px-3.5 py-2 rounded-xl text-xs ${a?'font-bold bg-emerald-700 text-white':'font-semibold bg-white border'}`; });
  },
  searchResult, loadAllAdminData, renderAccounts, renderStudents,
  adminLogout: async () => { await signOut(auth); toast('লগআউট সম্পন্ন'); },
  setAdmStatus: async (id, status) => { await updateDoc(doc(db,'admissions',id),{status}); toast(`আবেদন ${status}`); loadAllAdminData(); },
  delItem: async (col, id) => { if(!confirm('নিশ্চিত মুছবেন?')) return; await deleteDoc(doc(db,col,id)); toast('মুছে ফেলা হয়েছে'); loadAllAdminData(); }
};
