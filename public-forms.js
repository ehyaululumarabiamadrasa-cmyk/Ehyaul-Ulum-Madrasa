import { db, esc, fmt, today, toast, fetchCol, compressPhoto, safeUrl, safeMediaSrc, hashFeeKey } from "./fb.js";
import { collection, doc, addDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

let payNums = { bkash: '', nagad: '', rocket: '', bank: '' }, admPhotoData = '', galleryCache = [], pubSettings = {};
export const getPayNums = () => payNums;
export const getGalleryCache = () => galleryCache;
export const getPublicSettings = () => pubSettings;
export const getPrincipalSign = () => safeMediaSrc(pubSettings.principalSign, 'image', '');
export const getEduDirectorSign = () => safeMediaSrc(pubSettings.eduDirectorSign, 'image', '');

window._copyStr = t => { navigator.clipboard?.writeText(t || ''); toast('নম্বর কপি হয়েছে!'); };

export async function loadPublicSettings() {
  try {
    const [snap, depts] = await Promise.all([getDoc(doc(db, 'public_info', 'settings')), fetchCol('departments')]);
    const clsSet = new Set();
    depts.forEach(d => (d.classes || []).forEach(c => clsSet.add(c)));
    const clsOpts = `<option value="">সকল জামাত</option>` + [...clsSet].map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
    ['res-s-class', 'res-m-class'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = clsOpts; });

    const d = snap.exists() ? snap.data() : {};
    pubSettings = d;
    const banks = Array.isArray(d.bankAccounts) && d.bankAccounts.length ? d.bankAccounts : (d.bankNo ? [{ bankName: d.bankName || 'ব্যাংক', bankTitle: d.bankTitle || '', bankNo: d.bankNo, bankRouting: d.bankRouting || '' }] : []);
    pubSettings._banks = banks;

    payNums = { bkash: d.bkash || 'যোগ করা হয়নি', nagad: d.nagad || 'যোগ করা হয়নি', rocket: d.rocket || 'যোগ করা হয়নি', bank: banks[0]?.bankNo || '' };
    document.querySelectorAll('.pay-bkash').forEach(el => el.textContent = payNums.bkash);
    document.querySelectorAll('.pay-nagad').forEach(el => el.textContent = payNums.nagad);
    document.querySelectorAll('.pay-rocket').forEach(el => el.textContent = payNums.rocket);

    const bankHtml = banks.length ? banks.map(b => `
      <div class="flex flex-wrap justify-between items-center gap-1.5 py-1 border-b last:border-0 border-slate-100">
        <span><b>${esc(b.bankName)}</b> | নাম: ${esc(b.bankTitle || '-')} | নং: <b>${esc(b.bankNo)}</b>${b.bankRouting ? ` | রাউটিং: ${esc(b.bankRouting)}` : ''}</span>
        <button type="button" data-copy="${esc(b.bankNo)}" onclick="_copyStr(this.dataset.copy)" class="bg-blue-700 text-white px-2 py-0.5 rounded text-[10px]">কপি</button>
      </div>`).join('') : 'ব্যাংক একাউন্ট সেটিংস থেকে যোগ করুন';
    document.querySelectorAll('.pay-bank-info').forEach(el => el.innerHTML = bankHtml);

    const safePayLink = safeUrl(d.paylink);
    if (safePayLink) { document.getElementById('don-gateway-wrap')?.classList.remove('hidden'); const dl = document.getElementById('don-gateway-link'); if (dl) dl.href = safePayLink; }
    if (d.about) document.getElementById('pub-about').innerText = d.about;
    if (d.departments) document.getElementById('pub-departments').innerText = d.departments;
    if (d.committee) document.getElementById('pub-committee').innerText = d.committee;
    if (d.address) document.getElementById('pub-address').innerText = d.address;
    if (d.phone) document.getElementById('pub-phone').innerText = d.phone;
    if (d.email) document.getElementById('pub-email').innerText = d.email;
    const safeFb = safeUrl(d.fb);
    if (safeFb) document.getElementById('pub-fb').href = safeFb;
    if (d.wa) document.getElementById('pub-wa').href = `https://wa.me/${String(d.wa).replace(/[^0-9]/g, '')}`;
    ['bkash','nagad','rocket','paylink','address','phone','email','fb','wa'].forEach(k => { const el = document.getElementById('set-' + k); if (el) el.value = d[k] || ''; });
    const gp = document.getElementById('set-gate-pass'); if (gp) gp.value = d.gatePassTimes || '';
    const sAb = document.getElementById('set-about'), sDp = document.getElementById('set-departments'), sCm = document.getElementById('set-committee');
    if (sAb) sAb.value = d.about || document.getElementById('pub-about').innerText;
    if (sDp) sDp.value = d.departments || document.getElementById('pub-departments').innerText;
    if (sCm) sCm.value = d.committee || document.getElementById('pub-committee').innerText;
    const pSign = safeMediaSrc(d.principalSign, 'image', ''), eSign = safeMediaSrc(d.eduDirectorSign, 'image', '');
    const sp = document.getElementById('set-sign-preview'), se = document.getElementById('set-sign-empty');
    if (sp && se) { if (pSign) { sp.src = pSign; sp.classList.remove('hidden'); se.classList.add('hidden'); } else { sp.classList.add('hidden'); se.classList.remove('hidden'); } }
    const ep = document.getElementById('set-edusign-preview'), ee = document.getElementById('set-edusign-empty');
    if (ep && ee) { if (eSign) { ep.src = eSign; ep.classList.remove('hidden'); ee.classList.add('hidden'); } else { ep.classList.add('hidden'); ee.classList.remove('hidden'); } }
    if (window.app?._renderBankSettings) window.app._renderBankSettings(banks);
  } catch (e) {}
}

export async function loadHomeMedia() {
  try {
    const [notices, gallery] = await Promise.all([fetchCol('notices'), fetchCol('gallery')]);
    galleryCache = gallery;
    document.getElementById('home-notices').innerHTML = notices.length ? notices.map(n => {
      const safePdfData = safeMediaSrc(n.pdfData, 'pdf', ''), safePdfUrl = safeUrl(n.pdfUrl);
      const pdfHref = safePdfData || safePdfUrl || '';
      const pdfBtn = pdfHref ? `<a href="${esc(pdfHref)}" ${safePdfData ? `download="${esc(n.pdfName || 'notice.pdf')}"` : 'target="_blank" rel="noopener noreferrer"'} class="inline-flex items-center gap-1.5 mt-2 bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-sm">📄 পিডিএফ ডাউনলোড করুন</a>` : '';
      return `<div class="p-4 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-1.5"><div class="flex flex-wrap justify-between items-center gap-2"><h4 class="font-bold text-emerald-900 text-base">${esc(n.title)}</h4><span class="text-xs text-slate-500 bg-white px-2.5 py-0.5 rounded-full border">${esc(n.date)}</span></div><p class="text-slate-700 leading-relaxed whitespace-pre-line">${esc(n.body)}</p>${pdfBtn}</div>`;
    }).join('') : `<p class="text-slate-500 bg-slate-50 p-4 rounded-xl border">এখনো কোনো বিজ্ঞপ্তি প্রকাশ করা হয়নি।</p>`;
    document.getElementById('home-gallery').innerHTML = gallery.length ? gallery.map((g, idx) => {
      const imgSrc = safeMediaSrc(g.image, 'image', 'logo.jpg');
      return `<div onclick="app.openGallery(${idx})" class="cursor-pointer group rounded-2xl overflow-hidden border shadow-sm bg-slate-50"><img src="${esc(imgSrc)}" alt="${esc(g.title)}" class="w-full h-48 object-cover" /><p class="p-2.5 text-xs md:text-sm font-semibold text-slate-700 text-center">${esc(g.title)}</p></div>`;
    }).join('') : `<p class="text-slate-500 text-sm col-span-full bg-slate-50 p-4 rounded-xl border">এখনো কোনো ছবি যুক্ত করা হয়নি।</p>`;
  } catch (e) {}
}

export function initPublicForms() {
  loadPublicSettings();
  loadHomeMedia();
  document.getElementById('adm-stu-date').value = today();
  document.getElementById('adm-name').addEventListener('input', e => document.querySelectorAll('.adm-fill-name').forEach(el => el.textContent = e.target.value.trim() || '............................................'));
  document.getElementById('adm-photo').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; try { admPhotoData = await compressPhoto(f, 240); document.getElementById('adm-photo-preview').src = admPhotoData; toast('ছবি যুক্ত হয়েছে!'); } catch (err) { toast('ছবি প্রসেস করা যায়নি', true); } });

  document.getElementById('admission-form').addEventListener('submit', async e => {
    e.preventDefault(); if (!admPhotoData) { toast('শিক্ষার্থীর ছবি যুক্ত করুন', true); return; }
    const v = id => document.getElementById(id).value.trim();
    const data = { name: v('adm-name'), father: v('adm-father'), mother: v('adm-mother'), dob: v('adm-dob'), age: v('adm-age'), nationality: v('adm-nationality'), phone: v('adm-phone'), dept: v('adm-dept'), type: v('adm-type'), permAddr: `গ্রাম: ${v('adm-perm-vill')}, পো: ${v('adm-perm-po')}, থানা: ${v('adm-perm-thana')}, জেলা: ${v('adm-perm-dist')}`, presAddr: `গ্রাম: ${v('adm-pres-vill')}, পো: ${v('adm-pres-po')}, থানা: ${v('adm-pres-thana')}, জেলা: ${v('adm-pres-dist')}`, permVill: v('adm-perm-vill'), permPo: v('adm-perm-po'), permThana: v('adm-perm-thana'), permDist: v('adm-perm-dist'), photo: admPhotoData, stuSign: v('adm-stu-sign'), stuDate: v('adm-stu-date'), guardSign: v('adm-guard-sign'), payMethod: v('adm-pay-method'), paySender: v('adm-pay-sender'), payTrx: v('adm-pay-trx'), feeAmount: 1500, status: 'অপেক্ষমাণ', createdAt: Date.now() };
    try { await addDoc(collection(db, 'admissions'), data); document.getElementById('adm-receipt').innerHTML = `<div class="p-4 bg-emerald-50 border-2 border-emerald-400 rounded-2xl mt-4 text-sm"><div class="flex justify-between"><b>ভর্তি আবেদন ও ১৫০০ টাকা ফি রশিদ</b><button onclick="window.print()" class="no-print bg-emerald-700 text-white px-3 py-1 rounded text-xs">প্রিন্ট</button></div><p>নাম: ${esc(data.name)} | পিতা: ${esc(data.father)} | বিভাগ: ${esc(data.dept)}</p><p>মাধ্যম: ${esc(data.payMethod)} | TrxID: ${esc(data.payTrx)}</p></div>`; e.target.reset(); admPhotoData = ''; toast('ভর্তির আবেদন জমা হয়েছে!'); } catch (err) { toast('আবেদন জমা হয়নি!', true); }
  });

  document.getElementById('donate-form').addEventListener('submit', async e => {
    e.preventDefault();
    const kind = document.getElementById('don-pub-kind')?.value || 'money';
    const data = kind === 'item'
      ? { donationType: 'item', itemName: document.getElementById('don-pub-item')?.value.trim() || '', name: document.getElementById('don-pub-name').value.trim(), phone: document.getElementById('don-pub-phone').value.trim(), type: document.getElementById('don-pub-type').value, amount: 0, method: 'বস্তু দান', sender: '-', trxId: 'বস্তু', status: 'অপেক্ষমাণ', date: today(), createdAt: Date.now() }
      : { donationType: 'money', name: document.getElementById('don-pub-name').value.trim(), phone: document.getElementById('don-pub-phone').value.trim(), type: document.getElementById('don-pub-type').value, amount: Number(document.getElementById('don-pub-amount').value || 0), method: document.getElementById('don-pub-method').value, sender: document.getElementById('don-pub-sender').value.trim(), trxId: document.getElementById('don-pub-trx').value.trim(), status: 'অপেক্ষমাণ', date: today(), createdAt: Date.now() };
    try { await addDoc(collection(db, 'online_donations'), data); document.getElementById('donate-receipt').innerHTML = `<div class="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl text-sm"><div class="flex justify-between"><b>দান/অনুদান রশিদ</b><button onclick="window.print()" class="no-print bg-emerald-700 text-white px-3 py-1 rounded text-xs">প্রিন্ট</button></div><p>দাতা: ${esc(data.name)} | ${data.donationType==='item' ? `বস্তু: ${esc(data.itemName)}` : `৳ ${fmt(data.amount)} | TrxID: ${esc(data.trxId)}`}</p></div>`; e.target.reset(); toast('তথ্য জমা হয়েছে!'); } catch (err) { toast('জমা দেওয়া যায়নি!', true); }
  });

  document.getElementById('fee-form').addEventListener('submit', async e => {
    e.preventDefault(); const data = { name: document.getElementById('fee-name').value.trim(), dakhila: document.getElementById('fee-dakhila').value.trim(), roll: document.getElementById('fee-roll').value.trim(), className: document.getElementById('fee-class').value.trim(), month: document.getElementById('fee-month').value.trim(), amount: Number(document.getElementById('fee-amount').value), method: document.getElementById('fee-method').value, sender: document.getElementById('fee-sender').value.trim(), trxId: document.getElementById('fee-trx').value.trim(), status: 'অপেক্ষমাণ', date: today(), createdAt: Date.now() };
    try {
      await addDoc(collection(db, 'fee_payments'), data);
      try {
        const key = await hashFeeKey(data.dakhila, data.roll);
        const cur = JSON.parse(localStorage.getItem('ehya_pending_' + key) || '[]');
        cur.unshift({ month: data.month, amount: data.amount, status: 'অপেক্ষমাণ' });
        localStorage.setItem('ehya_pending_' + key, JSON.stringify(cur.slice(0, 12)));
      } catch (err2) {}
      document.getElementById('fee-receipt').innerHTML = `<div class="p-4 bg-blue-50 border border-blue-300 rounded-2xl text-sm"><div class="flex justify-between"><b>মাসিক বেতন রশিদ</b><button onclick="window.print()" class="no-print bg-blue-700 text-white px-3 py-1 rounded text-xs">প্রিন্ট</button></div><p>${esc(data.name)} (${esc(data.dakhila)}) | ${esc(data.month)} | ৳ ${fmt(data.amount)} | TrxID: ${esc(data.trxId)}</p></div>`;
      e.target.reset(); toast('বেতনের তথ্য জমা হয়েছে!');
    } catch (err) { toast('জমা দেওয়া যায়নি!', true); }
  });

  document.getElementById('correction-form').addEventListener('submit', async e => {
    e.preventDefault(); try { await addDoc(collection(db, 'correction_requests'), { name: document.getElementById('cor-name').value.trim(), dakhila: document.getElementById('cor-dakhila').value.trim(), roll: document.getElementById('cor-roll').value.trim(), field: document.getElementById('cor-field').value, wrong: document.getElementById('cor-wrong').value.trim(), correct: document.getElementById('cor-correct').value.trim(), phone: document.getElementById('cor-phone').value.trim(), note: document.getElementById('cor-note').value.trim(), status: 'অপেক্ষমাণ', createdAt: Date.now() }); e.target.reset(); toast('সংশোধন আবেদন জমা হয়েছে!'); } catch (err) { toast('আবেদন জমা হয়নি!', true); }
  });

  document.getElementById('contact-form').addEventListener('submit', async e => {
    e.preventDefault(); try { await addDoc(collection(db, 'messages'), { name: document.getElementById('msg-name').value.trim(), phone: document.getElementById('msg-phone').value.trim(), text: document.getElementById('msg-text').value.trim(), createdAt: Date.now() }); e.target.reset(); toast('আপনার বার্তা পাঠানো হয়েছে!'); } catch (err) { toast('বার্তা পাঠানো যায়নি!', true); }
  });
}
