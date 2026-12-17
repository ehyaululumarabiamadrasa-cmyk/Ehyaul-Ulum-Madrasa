import { db, esc, fmt, today, toast, fetchCol, compressPhoto } from "./fb.js";
import { collection, doc, addDoc, getDoc, getDocs, query, where } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { publicPagesHTML } from "./public-pages.js";
import { admissionHTML } from "./admission-ui.js";
import { adminHTML } from "./admin-ui.js";
import { setupAdmin } from "./admin.js";

document.getElementById('public-pages-container').innerHTML = publicPagesHTML;
document.getElementById('page-admission').innerHTML = admissionHTML;
document.getElementById('admin-view').innerHTML = adminHTML;

let payNums = { bkash: '', nagad: '', rocket: '' };
let admPhotoData = '';
let galleryCache = [];
const norm = s => String(s ?? '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).trim().toLowerCase();

export async function loadPublicSettings() {
  try {
    const snap = await getDoc(doc(db, 'public_info', 'settings'));
    const d = snap.exists() ? snap.data() : {};
    payNums = { bkash: d.bkash || 'যোগ করা হয়নি', nagad: d.nagad || 'যোগ করা হয়নি', rocket: d.rocket || 'যোগ করা হয়নি' };
    document.querySelectorAll('.pay-bkash').forEach(el => el.textContent = payNums.bkash);
    document.querySelectorAll('.pay-nagad').forEach(el => el.textContent = payNums.nagad);
    document.querySelectorAll('.pay-rocket').forEach(el => el.textContent = payNums.rocket);
    if (d.paylink) {
      document.getElementById('don-gateway-wrap').classList.remove('hidden');
      document.getElementById('don-gateway-link').href = d.paylink;
    }
    if (d.about) document.getElementById('pub-about').innerText = d.about;
    if (d.departments) document.getElementById('pub-departments').innerText = d.departments;
    if (d.committee) document.getElementById('pub-committee').innerText = d.committee;
    if (d.address) document.getElementById('pub-address').innerText = d.address;
    if (d.phone) document.getElementById('pub-phone').innerText = d.phone;
    if (d.email) document.getElementById('pub-email').innerText = d.email;
    if (d.fb) document.getElementById('pub-fb').href = d.fb;
    if (d.wa) document.getElementById('pub-wa').href = `https://wa.me/${d.wa.replace(/[^0-9]/g, '')}`;
    ['bkash','nagad','rocket','paylink','address','phone','email','fb','wa'].forEach(k => {
      const el = document.getElementById('set-' + k); if (el) el.value = d[k] || '';
    });
    document.getElementById('set-about').value = d.about || document.getElementById('pub-about').innerText;
    document.getElementById('set-departments').value = d.departments || document.getElementById('pub-departments').innerText;
    document.getElementById('set-committee').value = d.committee || document.getElementById('pub-committee').innerText;
  } catch (e) {}
}

export async function loadHomeMedia() {
  try {
    const [notices, gallery] = await Promise.all([fetchCol('notices'), fetchCol('gallery')]);
    galleryCache = gallery;
    document.getElementById('home-notices').innerHTML = notices.length ? notices.map(n => `
      <div class="p-4 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-1">
        <div class="flex flex-wrap justify-between items-center gap-2">
          <h4 class="font-bold text-emerald-900 text-base">${esc(n.title)}</h4>
          <span class="text-xs text-slate-500 bg-white px-2.5 py-0.5 rounded-full border">${esc(n.date)}</span>
        </div>
        <p class="text-slate-700 leading-relaxed whitespace-pre-line">${esc(n.body)}</p>
      </div>`).join('') : `<p class="text-slate-500 bg-slate-50 p-4 rounded-xl border">এখনো কোনো বিজ্ঞপ্তি প্রকাশ করা হয়নি।</p>`;

    document.getElementById('home-gallery').innerHTML = gallery.length ? gallery.map((g, idx) => `
      <div onclick="app.openGallery(${idx})" class="cursor-pointer group rounded-2xl overflow-hidden border shadow-sm bg-slate-50 hover:shadow-md transition">
        <img src="${g.image}" alt="${esc(g.title)}" class="w-full h-48 object-cover group-hover:scale-105 transition duration-300" />
        <p class="p-2.5 text-xs md:text-sm font-semibold text-slate-700 text-center">${esc(g.title)}</p>
      </div>`).join('') : `<p class="text-slate-500 text-sm col-span-full bg-slate-50 p-4 rounded-xl border">এখনো কোনো ছবি যুক্ত করা হয়নি।</p>`;
  } catch (e) {}
}

loadPublicSettings();
loadHomeMedia();

document.getElementById('adm-stu-date').value = today();
document.getElementById('adm-name').addEventListener('input', e => {
  const val = e.target.value.trim() || '............................................';
  document.querySelectorAll('.adm-fill-name').forEach(el => el.textContent = val);
});
document.getElementById('adm-photo').addEventListener('change', async e => {
  const file = e.target.files[0]; if (!file) return;
  try { admPhotoData = await compressPhoto(file, 240); document.getElementById('adm-photo-preview').src = admPhotoData; toast('ছবি যুক্ত হয়েছে!'); }
  catch (err) { toast('ছবি প্রসেস করা যায়নি', true); }
});

document.getElementById('admission-form').addEventListener('submit', async e => {
  e.preventDefault();
  if (!admPhotoData) { toast('দয়া করে শিক্ষার্থীর ছবি যুক্ত করুন', true); return; }
  const val = id => document.getElementById(id).value.trim();
  const permAddr = `গ্রাম: ${val('adm-perm-vill')}, পো: ${val('adm-perm-po')}, থানা: ${val('adm-perm-thana')}, জেলা: ${val('adm-perm-dist')}`;
  const presAddr = `গ্রাম: ${val('adm-pres-vill')}, পো: ${val('adm-pres-po')}, থানা: ${val('adm-pres-thana')}, জেলা: ${val('adm-pres-dist')}`;
  const data = {
    name: val('adm-name'), father: val('adm-father'), mother: val('adm-mother'),
    dob: val('adm-dob'), age: val('adm-age'), nationality: val('adm-nationality'),
    phone: val('adm-phone'), dept: val('adm-dept'), type: val('adm-type'),
    permAddr, presAddr, photo: admPhotoData,
    permVill: val('adm-perm-vill'), permPo: val('adm-perm-po'), permThana: val('adm-perm-thana'), permDist: val('adm-perm-dist'),
    stuSign: val('adm-stu-sign'), stuDate: val('adm-stu-date'), guardSign: val('adm-guard-sign'),
    payMethod: val('adm-pay-method'), paySender: val('adm-pay-sender'), payTrx: val('adm-pay-trx'),
    feeAmount: 1500, status: 'অপেক্ষমাণ', createdAt: Date.now()
  };
  try {
    await addDoc(collection(db, 'admissions'), data);
    document.getElementById('adm-receipt').innerHTML = `
      <div class="p-4 bg-emerald-50 border-2 border-emerald-400 rounded-2xl mt-4 space-y-1 text-sm">
        <div class="flex justify-between"><b>ভর্তি আবেদন ও ১৫০০ টাকা ফি জমার রশিদ</b><button onclick="window.print()" class="no-print bg-emerald-700 text-white px-3 py-1 rounded text-xs">প্রিন্ট</button></div>
        <p>নাম: ${esc(data.name)} | পিতা: ${esc(data.father)} | বিভাগ: ${esc(data.dept)}</p>
        <p>মাধ্যম: ${esc(data.payMethod)} | TrxID: ${esc(data.payTrx)} | অবস্থা: অপেক্ষমাণ</p>
      </div>`;
    e.target.reset(); admPhotoData = ''; toast('ভর্তির আবেদন সফলভাবে জমা হয়েছে!');
  } catch (err) { toast('আবেদন জমা হয়নি!', true); }
});

document.getElementById('donate-form').addEventListener('submit', async e => {
  e.preventDefault();
  const data = {
    name: document.getElementById('don-pub-name').value.trim(), phone: document.getElementById('don-pub-phone').value.trim(),
    type: document.getElementById('don-pub-type').value, amount: Number(document.getElementById('don-pub-amount').value),
    method: document.getElementById('don-pub-method').value, sender: document.getElementById('don-pub-sender').value.trim(),
    trxId: document.getElementById('don-pub-trx').value.trim(), status: 'অপেক্ষমাণ', date: today(), createdAt: Date.now()
  };
  try {
    await addDoc(collection(db, 'online_donations'), data);
    document.getElementById('donate-receipt').innerHTML = `<div class="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl text-sm space-y-1"><div class="flex justify-between"><b>দান/চাঁদা রশিদ (জাযাকাল্লাহু খাইরান)</b><button onclick="window.print()" class="no-print bg-emerald-700 text-white px-3 py-1 rounded text-xs">প্রিন্ট</button></div><p>দাতা: ${esc(data.name)} | খাত: ${esc(data.type)} | পরিমাণ: ৳ ${fmt(data.amount)}</p><p>মাধ্যম: ${esc(data.method)} | TrxID: ${esc(data.trxId)}</p></div>`;
    e.target.reset(); toast('দানের তথ্য সফলভাবে জমা হয়েছে!');
  } catch (err) { toast('জমা দেওয়া যায়নি!', true); }
});

document.getElementById('fee-form').addEventListener('submit', async e => {
  e.preventDefault();
  const data = {
    name: document.getElementById('fee-name').value.trim(), dakhila: document.getElementById('fee-dakhila').value.trim(),
    roll: document.getElementById('fee-roll').value.trim(), className: document.getElementById('fee-class').value.trim(),
    month: document.getElementById('fee-month').value.trim(), amount: Number(document.getElementById('fee-amount').value),
    method: document.getElementById('fee-method').value, sender: document.getElementById('fee-sender').value.trim(),
    trxId: document.getElementById('fee-trx').value.trim(), status: 'অপেক্ষমাণ', date: today(), createdAt: Date.now()
  };
  try {
    await addDoc(collection(db, 'fee_payments'), data);
    document.getElementById('fee-receipt').innerHTML = `<div class="p-4 bg-blue-50 border border-blue-300 rounded-2xl text-sm space-y-1"><div class="flex justify-between"><b>মাসিক বেতন জমার রশিদ</b><button onclick="window.print()" class="no-print bg-blue-700 text-white px-3 py-1 rounded text-xs">প্রিন্ট</button></div><p>শিক্ষার্থী: ${esc(data.name)} (ফরম/দাখিলা: ${esc(data.dakhila)}) | মাস: ${esc(data.month)}</p><p>পরিমাণ: ৳ ${fmt(data.amount)} | TrxID: ${esc(data.trxId)} | অবস্থা: যাচাইয়ের অপেক্ষায়</p></div>`;
    e.target.reset(); toast('বেতনের তথ্য জমা হয়েছে!');
  } catch (err) { toast('জমা দেওয়া যায়নি!', true); }
});

document.getElementById('correction-form').addEventListener('submit', async e => {
  e.preventDefault();
  try {
    await addDoc(collection(db, 'correction_requests'), {
      name: document.getElementById('cor-name').value.trim(), dakhila: document.getElementById('cor-dakhila').value.trim(),
      roll: document.getElementById('cor-roll').value.trim(), field: document.getElementById('cor-field').value,
      wrong: document.getElementById('cor-wrong').value.trim(), correct: document.getElementById('cor-correct').value.trim(),
      phone: document.getElementById('cor-phone').value.trim(), note: document.getElementById('cor-note').value.trim(),
      status: 'অপেক্ষমাণ', createdAt: Date.now()
    });
    e.target.reset(); toast('সংশোধন আবেদন জমা হয়েছে!');
  } catch (err) { toast('আবেদন জমা হয়নি!', true); }
});

document.getElementById('contact-form').addEventListener('submit', async e => {
  e.preventDefault();
  try {
    await addDoc(collection(db, 'messages'), {
      name: document.getElementById('msg-name').value.trim(), phone: document.getElementById('msg-phone').value.trim(),
      text: document.getElementById('msg-text').value.trim(), createdAt: Date.now()
    });
    e.target.reset(); toast('আপনার বার্তা পাঠানো হয়েছে!');
  } catch (err) { toast('বার্তা পাঠানো যায়নি!', true); }
});

window.app = {
  toggleDrawer: show => {
    document.getElementById('drawer-backdrop').classList.toggle('hidden', !show);
    document.getElementById('side-drawer').classList.toggle('translate-x-full', !show);
  },
  openPage: page => {
    document.getElementById('admin-view').classList.add('hidden');
    document.getElementById('public-pages-container').classList.remove('hidden');
    document.querySelectorAll('.pub-page').forEach(el => el.classList.add('hidden'));
    const target = document.getElementById('page-' + page);
    if (target) target.classList.remove('hidden');
    window.app.toggleDrawer(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },
  openGallery: idx => {
    const g = galleryCache[idx]; if (!g) return;
    document.getElementById('gal-modal-img').src = g.image;
    document.getElementById('gal-modal-title').textContent = g.title;
    document.getElementById('gallery-modal').classList.remove('hidden');
  },
  copyPay: k => { navigator.clipboard.writeText(payNums[k] || ''); toast('নম্বর কপি হয়েছে!'); },
  copyPermAddr: () => {
    const chk = document.getElementById('adm-same-addr').checked;
    ['vill','po','thana','dist'].forEach(f => document.getElementById('adm-pres-' + f).value = chk ? document.getElementById('adm-perm-' + f).value : '');
  },
  switchResultMode: mode => {
    document.getElementById('res-mode-individual').classList.toggle('hidden', mode !== 'individual');
    document.getElementById('res-mode-madrasa').classList.toggle('hidden', mode !== 'madrasa');
    document.getElementById('btn-res-ind').className = `px-4 py-2 rounded-xl text-xs font-bold ${mode === 'individual' ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700'}`;
    document.getElementById('btn-res-mad').className = `px-4 py-2 rounded-xl text-xs font-bold ${mode === 'madrasa' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700'}`;
  },
  searchResult: async () => {
    const yr = norm(document.getElementById('res-s-year').value), typ = norm(document.getElementById('res-s-type').value);
    const cls = norm(document.getElementById('res-s-class').value), frm = norm(document.getElementById('res-s-form').value);
    const out = document.getElementById('result-output');
    if (!frm) { out.innerHTML = `<p class="text-sm text-red-600">দয়া করে ফরম নম্বর বা রোল লিখুন।</p>`; return; }
    out.innerHTML = `<p class="text-sm text-slate-500">ফলাফল খোঁজা হচ্ছে...</p>`;
    const all = await fetchCol('results');
    const matches = all.filter(r => {
      const mForm = norm(r.dakhila) === frm || norm(r.roll) === frm;
      const mYear = !yr || norm(r.examYear || r.exam).includes(yr);
      const mType = !typ || norm(r.examType || r.exam).includes(typ);
      const mCls = !cls || norm(r.className).includes(cls);
      return mForm && mYear && mType && mCls;
    });
    out.innerHTML = matches.length ? matches.map(r => `
      <div class="p-5 bg-emerald-50/60 border-2 border-emerald-500 rounded-2xl space-y-3 text-sm mt-3">
        <div class="flex flex-wrap justify-between items-start gap-2 border-b border-emerald-200 pb-3">
          <div>
            <p class="text-xs font-bold text-emerald-700">${esc(r.examType || r.exam || '')} — ${esc(r.examYear || '')}</p>
            <h4 class="text-xl font-bold text-slate-900">${esc(r.name)}</h4>
            <p class="text-xs text-slate-600">ফরম/দাখিলা: <b>${esc(r.dakhila)}</b> | রোল: <b>${esc(r.roll)}</b> | জামাত: <b>${esc(r.className)}</b></p>
          </div>
          <button onclick="window.print()" class="no-print bg-emerald-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold">মার্কশিট প্রিন্ট</button>
        </div>
        ${Array.isArray(r.subjects) && r.subjects.length ? `
          <table class="w-full text-xs md:text-sm bg-white rounded-xl overflow-hidden border">
            <thead><tr class="bg-emerald-800 text-white text-left"><th class="p-2">বিষয়ের নাম</th><th class="p-2">পূর্ণমান</th><th class="p-2">প্রাপ্ত নম্বর</th></tr></thead>
            <tbody>${r.subjects.map(s => `<tr class="border-b"><td class="p-2 font-medium">${esc(s.name)}</td><td class="p-2">${fmt(s.full)}</td><td class="p-2 font-bold">${fmt(s.obtained)}</td></tr>`).join('')}</tbody>
          </table>` : ''}
        <div class="grid grid-cols-2 md:grid-cols-5 gap-2 bg-white p-3 rounded-xl border text-xs md:text-sm">
          <p>মোট নম্বর: <b>${esc(r.marks)}</b></p>
          <p>গড় নম্বর: <b>${esc(r.average || '-')}</b></p>
          <p>মেধা স্থান: <b class="text-blue-700">${esc(r.meritRank || '-')}</b></p>
          <p>গ্রেড: <b>${esc(r.grade)}</b></p>
          <p>ফলাফল: <b class="${r.status==='উত্তীর্ণ'?'text-emerald-700':'text-red-600'}">${esc(r.status)}</b></p>
        </div>
      </div>`).join('') : `<p class="text-sm text-red-600 p-3 bg-red-50 rounded-xl">প্রদত্ত তথ্য অনুযায়ী কোনো ফলাফল পাওয়া যায়নি।</p>`;
  },
  searchMadrasaResult: async () => {
    const yr = norm(document.getElementById('res-m-year').value), typ = norm(document.getElementById('res-m-type').value);
    const cls = norm(document.getElementById('res-m-class').value), out = document.getElementById('madrasa-result-output');
    out.innerHTML = `<p class="text-sm text-slate-500">তালিকা তৈরি হচ্ছে...</p>`;
    const all = await fetchCol('results');
    const list = all.filter(r => (!yr || norm(r.examYear || r.exam).includes(yr)) && (!typ || norm(r.examType || r.exam).includes(typ)) && (!cls || norm(r.className).includes(cls)))
      .sort((a, b) => (Number(norm(a.meritRank)) || 9999) - (Number(norm(b.meritRank)) || 9999) || (Number(b.obtainedTotal) || 0) - (Number(a.obtainedTotal) || 0));
    const passed = list.filter(r => r.status === 'উত্তীর্ণ').length;
    out.innerHTML = list.length ? `
      <div class="space-y-3">
        <div class="flex flex-wrap justify-between items-center bg-blue-50 p-3 rounded-xl border border-blue-200 text-xs md:text-sm">
          <span>মোট পরীক্ষার্থী: <b>${fmt(list.length)} জন</b> | উত্তীর্ণ: <b class="text-emerald-700">${fmt(passed)} জন</b> | পাশের হার: <b>${Math.round((passed/list.length)*100)}%</b></span>
          <button onclick="window.print()" class="no-print bg-blue-700 text-white px-3 py-1 rounded-lg text-xs font-bold">তালিকা প্রিন্ট</button>
        </div>
        <div class="overflow-x-auto"><table class="w-full text-xs md:text-sm text-left border"><thead class="bg-slate-100 border-b"><tr><th class="p-2">মেধা স্থান</th><th class="p-2">ফরম/রোল</th><th class="p-2">নাম</th><th class="p-2">জামাত</th><th class="p-2">মোট নম্বর</th><th class="p-2">গড়</th><th class="p-2">গ্রেড</th><th class="p-2">অবস্থা</th></tr></thead>
        <tbody>${list.map(r => `<tr class="border-b"><td class="p-2 font-bold text-blue-700">${esc(r.meritRank || '-')}</td><td class="p-2">${esc(r.dakhila)} / ${esc(r.roll)}</td><td class="p-2 font-bold">${esc(r.name)}</td><td class="p-2">${esc(r.className)}</td><td class="p-2">${esc(r.marks)}</td><td class="p-2">${esc(r.average || '-')}</td><td class="p-2">${esc(r.grade)}</td><td class="p-2 font-bold ${r.status==='উত্তীর্ণ'?'text-emerald-700':'text-red-600'}">${esc(r.status)}</td></tr>`).join('')}</tbody></table></div>
      </div>` : `<p class="text-sm text-red-600 p-3 bg-red-50 rounded-xl">এই তথ্য অনুযায়ী কোনো ফলাফল পাওয়া যায়নি।</p>`;
  },
  checkFeeStatus: async () => {
    const roll = document.getElementById('fee-chk-roll').value.trim(), dakhila = document.getElementById('fee-chk-dakhila').value.trim(), out = document.getElementById('fee-status-out');
    if (!roll || !dakhila) { out.innerHTML = `<p class="text-red-600">রোল ও ফরম/দাখিলা লিখুন।</p>`; return; }
    const snap = await getDocs(query(collection(db, 'fee_payments'), where('dakhila', '==', dakhila)));
    const m = []; snap.forEach(x => { if (String(x.data().roll).trim() === roll) m.push(x.data()); });
    out.innerHTML = m.length ? m.map(f => `<div class="p-2.5 bg-slate-50 border rounded-xl mt-1">${esc(f.month)} — ৳ ${fmt(f.amount)} — <b class="${f.status==='পরিশোধিত'?'text-emerald-700':'text-amber-600'}">${esc(f.status)}</b></div>`).join('') : `<p class="text-slate-500">কোনো পেমেন্ট রেকর্ড পাওয়া যায়নি।</p>`;
  }
};

setupAdmin(loadPublicSettings, loadHomeMedia);
