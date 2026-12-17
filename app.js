import { db, esc, fmt, today, toast, fetchCol, compressPhoto } from "./fb.js";
import { collection, doc, addDoc, getDoc, getDocs, query, where } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { publicPagesHTML } from "./public-pages.js";
import { admissionHTML } from "./admission-ui.js";
import { adminHTML } from "./admin-ui.js";
import { setupAdmin } from "./admin.js";
import { searchResult, searchMadrasaResult } from "./result-print.js";

document.getElementById('public-pages-container').innerHTML = publicPagesHTML;
document.getElementById('page-admission').innerHTML = admissionHTML;
document.getElementById('admin-view').innerHTML = adminHTML;

let payNums = { bkash: '', nagad: '', rocket: '' }, admPhotoData = '', galleryCache = [];

export async function loadPublicSettings() {
  try {
    const snap = await getDoc(doc(db, 'public_info', 'settings'));
    const d = snap.exists() ? snap.data() : {};
    payNums = { bkash: d.bkash || 'যোগ করা হয়নি', nagad: d.nagad || 'যোগ করা হয়নি', rocket: d.rocket || 'যোগ করা হয়নি' };
    document.querySelectorAll('.pay-bkash').forEach(el => el.textContent = payNums.bkash);
    document.querySelectorAll('.pay-nagad').forEach(el => el.textContent = payNums.nagad);
    document.querySelectorAll('.pay-rocket').forEach(el => el.textContent = payNums.rocket);
    if (d.paylink) { document.getElementById('don-gateway-wrap').classList.remove('hidden'); document.getElementById('don-gateway-link').href = d.paylink; }
    if (d.about) document.getElementById('pub-about').innerText = d.about;
    if (d.departments) document.getElementById('pub-departments').innerText = d.departments;
    if (d.committee) document.getElementById('pub-committee').innerText = d.committee;
    if (d.address) document.getElementById('pub-address').innerText = d.address;
    if (d.phone) document.getElementById('pub-phone').innerText = d.phone;
    if (d.email) document.getElementById('pub-email').innerText = d.email;
    if (d.fb) document.getElementById('pub-fb').href = d.fb;
    if (d.wa) document.getElementById('pub-wa').href = `https://wa.me/${d.wa.replace(/[^0-9]/g, '')}`;
    ['bkash','nagad','rocket','paylink','address','phone','email','fb','wa'].forEach(k => { const el = document.getElementById('set-' + k); if (el) el.value = d[k] || ''; });
    document.getElementById('set-about').value = d.about || document.getElementById('pub-about').innerText;
    document.getElementById('set-departments').value = d.departments || document.getElementById('pub-departments').innerText;
    document.getElementById('set-committee').value = d.committee || document.getElementById('pub-committee').innerText;
  } catch (e) {}
}

export async function loadHomeMedia() {
  try {
    const [notices, gallery] = await Promise.all([fetchCol('notices'), fetchCol('gallery')]);
    galleryCache = gallery;
    document.getElementById('home-notices').innerHTML = notices.length ? notices.map(n => `<div class="p-4 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-1"><div class="flex flex-wrap justify-between items-center gap-2"><h4 class="font-bold text-emerald-900 text-base">${esc(n.title)}</h4><span class="text-xs text-slate-500 bg-white px-2.5 py-0.5 rounded-full border">${esc(n.date)}</span></div><p class="text-slate-700 leading-relaxed whitespace-pre-line">${esc(n.body)}</p></div>`).join('') : `<p class="text-slate-500 bg-slate-50 p-4 rounded-xl border">এখনো কোনো বিজ্ঞপ্তি প্রকাশ করা হয়নি।</p>`;
    document.getElementById('home-gallery').innerHTML = gallery.length ? gallery.map((g, idx) => `<div onclick="app.openGallery(${idx})" class="cursor-pointer group rounded-2xl overflow-hidden border shadow-sm bg-slate-50"><img src="${g.image}" alt="${esc(g.title)}" class="w-full h-48 object-cover" /><p class="p-2.5 text-xs md:text-sm font-semibold text-slate-700 text-center">${esc(g.title)}</p></div>`).join('') : `<p class="text-slate-500 text-sm col-span-full bg-slate-50 p-4 rounded-xl border">এখনো কোনো ছবি যুক্ত করা হয়নি।</p>`;
  } catch (e) {}
}

loadPublicSettings();
loadHomeMedia();

document.getElementById('adm-stu-date').value = today();
document.getElementById('adm-name').addEventListener('input', e => document.querySelectorAll('.adm-fill-name').forEach(el => el.textContent = e.target.value.trim() || '............................................'));
document.getElementById('adm-photo').addEventListener('change', async e => {
  const file = e.target.files[0]; if (!file) return;
  try { admPhotoData = await compressPhoto(file, 240); document.getElementById('adm-photo-preview').src = admPhotoData; toast('ছবি যুক্ত হয়েছে!'); } catch (err) { toast('ছবি প্রসেস করা যায়নি', true); }
});

document.getElementById('admission-form').addEventListener('submit', async e => {
  e.preventDefault();
  if (!admPhotoData) { toast('দয়া করে শিক্ষার্থীর ছবি যুক্ত করুন', true); return; }
  const v = id => document.getElementById(id).value.trim();
  const data = {
    name: v('adm-name'), father: v('adm-father'), mother: v('adm-mother'), dob: v('adm-dob'), age: v('adm-age'), nationality: v('adm-nationality'),
    phone: v('adm-phone'), dept: v('adm-dept'), type: v('adm-type'),
    permAddr: `গ্রাম: ${v('adm-perm-vill')}, পো: ${v('adm-perm-po')}, থানা: ${v('adm-perm-thana')}, জেলা: ${v('adm-perm-dist')}`,
    presAddr: `গ্রাম: ${v('adm-pres-vill')}, পো: ${v('adm-pres-po')}, থানা: ${v('adm-pres-thana')}, জেলা: ${v('adm-pres-dist')}`,
    permVill: v('adm-perm-vill'), permPo: v('adm-perm-po'), permThana: v('adm-perm-thana'), permDist: v('adm-perm-dist'),
    photo: admPhotoData, stuSign: v('adm-stu-sign'), stuDate: v('adm-stu-date'), guardSign: v('adm-guard-sign'),
    payMethod: v('adm-pay-method'), paySender: v('adm-pay-sender'), payTrx: v('adm-pay-trx'), feeAmount: 1500, status: 'অপেক্ষমাণ', createdAt: Date.now()
  };
  try {
    await addDoc(collection(db, 'admissions'), data);
    document.getElementById('adm-receipt').innerHTML = `<div class="p-4 bg-emerald-50 border-2 border-emerald-400 rounded-2xl mt-4 text-sm"><div class="flex justify-between"><b>ভর্তি আবেদন ও ১৫০০ টাকা ফি রশিদ</b><button onclick="window.print()" class="no-print bg-emerald-700 text-white px-3 py-1 rounded text-xs">প্রিন্ট</button></div><p>নাম: ${esc(data.name)} | পিতা: ${esc(data.father)} | বিভাগ: ${esc(data.dept)}</p><p>মাধ্যম: ${esc(data.payMethod)} | TrxID: ${esc(data.payTrx)}</p></div>`;
    e.target.reset(); admPhotoData = ''; toast('ভর্তির আবেদন জমা হয়েছে!');
  } catch (err) { toast('আবেদন জমা হয়নি!', true); }
});

document.getElementById('donate-form').addEventListener('submit', async e => {
  e.preventDefault();
  const data = { name: document.getElementById('don-pub-name').value.trim(), phone: document.getElementById('don-pub-phone').value.trim(), type: document.getElementById('don-pub-type').value, amount: Number(document.getElementById('don-pub-amount').value), method: document.getElementById('don-pub-method').value, sender: document.getElementById('don-pub-sender').value.trim(), trxId: document.getElementById('don-pub-trx').value.trim(), status: 'অপেক্ষমাণ', date: today(), createdAt: Date.now() };
  try {
    await addDoc(collection(db, 'online_donations'), data);
    document.getElementById('donate-receipt').innerHTML = `<div class="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl text-sm"><div class="flex justify-between"><b>দান/চাঁদা রশিদ</b><button onclick="window.print()" class="no-print bg-emerald-700 text-white px-3 py-1 rounded text-xs">প্রিন্ট</button></div><p>দাতা: ${esc(data.name)} | খাত: ${esc(data.type)} | ৳ ${fmt(data.amount)} | TrxID: ${esc(data.trxId)}</p></div>`;
    e.target.reset(); toast('দানের তথ্য জমা হয়েছে!');
  } catch (err) { toast('জমা দেওয়া যায়নি!', true); }
});

document.getElementById('fee-form').addEventListener('submit', async e => {
  e.preventDefault();
  const data = { name: document.getElementById('fee-name').value.trim(), dakhila: document.getElementById('fee-dakhila').value.trim(), roll: document.getElementById('fee-roll').value.trim(), className: document.getElementById('fee-class').value.trim(), month: document.getElementById('fee-month').value.trim(), amount: Number(document.getElementById('fee-amount').value), method: document.getElementById('fee-method').value, sender: document.getElementById('fee-sender').value.trim(), trxId: document.getElementById('fee-trx').value.trim(), status: 'অপেক্ষমাণ', date: today(), createdAt: Date.now() };
  try {
    await addDoc(collection(db, 'fee_payments'), data);
    document.getElementById('fee-receipt').innerHTML = `<div class="p-4 bg-blue-50 border border-blue-300 rounded-2xl text-sm"><div class="flex justify-between"><b>মাসিক বেতন রশিদ</b><button onclick="window.print()" class="no-print bg-blue-700 text-white px-3 py-1 rounded text-xs">প্রিন্ট</button></div><p>${esc(data.name)} (${esc(data.dakhila)}) | ${esc(data.month)} | ৳ ${fmt(data.amount)} | TrxID: ${esc(data.trxId)}</p></div>`;
    e.target.reset(); toast('বেতনের তথ্য জমা হয়েছে!');
  } catch (err) { toast('জমা দেওয়া যায়নি!', true); }
});

document.getElementById('correction-form').addEventListener('submit', async e => {
  e.preventDefault();
  try {
    await addDoc(collection(db, 'correction_requests'), { name: document.getElementById('cor-name').value.trim(), dakhila: document.getElementById('cor-dakhila').value.trim(), roll: document.getElementById('cor-roll').value.trim(), field: document.getElementById('cor-field').value, wrong: document.getElementById('cor-wrong').value.trim(), correct: document.getElementById('cor-correct').value.trim(), phone: document.getElementById('cor-phone').value.trim(), note: document.getElementById('cor-note').value.trim(), status: 'অপেক্ষমাণ', createdAt: Date.now() });
    e.target.reset(); toast('সংশোধন আবেদন জমা হয়েছে!');
  } catch (err) { toast('আবেদন জমা হয়নি!', true); }
});

document.getElementById('contact-form').addEventListener('submit', async e => {
  e.preventDefault();
  try {
    await addDoc(collection(db, 'messages'), { name: document.getElementById('msg-name').value.trim(), phone: document.getElementById('msg-phone').value.trim(), text: document.getElementById('msg-text').value.trim(), createdAt: Date.now() });
    e.target.reset(); toast('আপনার বার্তা পাঠানো হয়েছে!');
  } catch (err) { toast('বার্তা পাঠানো যায়নি!', true); }
});

window.app = {
  toggleDrawer: show => { document.getElementById('drawer-backdrop').classList.toggle('hidden', !show); document.getElementById('side-drawer').classList.toggle('translate-x-full', !show); },
  openPage: page => {
    document.getElementById('admin-view').classList.add('hidden');
    document.getElementById('public-pages-container').classList.remove('hidden');
    document.querySelectorAll('.pub-page').forEach(el => el.classList.add('hidden'));
    const t = document.getElementById('page-' + page); if (t) t.classList.remove('hidden');
    window.app.toggleDrawer(false); window.scrollTo({ top: 0, behavior: 'smooth' });
  },
  openGallery: idx => { const g = galleryCache[idx]; if (!g) return; document.getElementById('gal-modal-img').src = g.image; document.getElementById('gal-modal-title').textContent = g.title; document.getElementById('gallery-modal').classList.remove('hidden'); },
  copyPay: k => { navigator.clipboard.writeText(payNums[k] || ''); toast('নম্বর কপি হয়েছে!'); },
  copyPermAddr: () => { const chk = document.getElementById('adm-same-addr').checked; ['vill','po','thana','dist'].forEach(f => document.getElementById('adm-pres-' + f).value = chk ? document.getElementById('adm-perm-' + f).value : ''); },
  switchResultMode: mode => {
    document.getElementById('res-mode-individual').classList.toggle('hidden', mode !== 'individual');
    document.getElementById('res-mode-madrasa').classList.toggle('hidden', mode !== 'madrasa');
    document.getElementById('btn-res-ind').className = `px-4 py-2 rounded-xl text-xs font-bold ${mode === 'individual' ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700'}`;
    document.getElementById('btn-res-mad').className = `px-4 py-2 rounded-xl text-xs font-bold ${mode === 'madrasa' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700'}`;
  },
  searchResult, searchMadrasaResult,
  checkFeeStatus: async () => {
    const roll = document.getElementById('fee-chk-roll').value.trim(), dakhila = document.getElementById('fee-chk-dakhila').value.trim(), out = document.getElementById('fee-status-out');
    if (!roll || !dakhila) { out.innerHTML = `<p class="text-red-600">রোল ও ফরম/দাখিলা লিখুন।</p>`; return; }
    const snap = await getDocs(query(collection(db, 'fee_payments'), where('dakhila', '==', dakhila)));
    const m = []; snap.forEach(x => { if (String(x.data().roll).trim() === roll) m.push(x.data()); });
    out.innerHTML = m.length ? m.map(f => `<div class="p-2.5 bg-slate-50 border rounded-xl mt-1">${esc(f.month)} — ৳ ${fmt(f.amount)} — <b class="${f.status==='পরিশোধিত'?'text-emerald-700':'text-amber-600'}">${esc(f.status)}</b></div>`).join('') : `<p class="text-slate-500">কোনো রেকর্ড পাওয়া যায়নি।</p>`;
  }
};

setupAdmin(loadPublicSettings, loadHomeMedia);
