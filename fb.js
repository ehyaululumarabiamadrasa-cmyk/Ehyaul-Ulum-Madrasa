import { initializeApp, deleteApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, doc, addDoc, setDoc, deleteDoc, getDocs, query, where } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

export const firebaseConfig = {
  apiKey: "AIzaSyARYK618UPQuh7IsgQJ0G3C8AJZCd94Odo",
  authDomain: "ehyaul-ulum-arabia-madrasa.firebaseapp.com",
  projectId: "ehyaul-ulum-arabia-madrasa",
  storageBucket: "ehyaul-ulum-arabia-madrasa.firebasestorage.app",
  messagingSenderId: "217725756907",
  appId: "1:217725756907:web:f9d50d7158a4a7f32b65ae"
};

export const SUPER_ADMIN = "ehyaululumarabiamadrasa@gmail.com";
export const fbApp = initializeApp(firebaseConfig);
export const auth = getAuth(fbApp);
export const db = getFirestore(fbApp);

export const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
export const jsArg = s => esc(String(s ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'"));
export const fmt = n => Number(n || 0).toLocaleString('bn-BD');
export const normEn = s => String(s ?? '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).trim().toLowerCase();
export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });

export function safeUrl(u) {
  const s = String(u || '').trim();
  if (!s) return '';
  try {
    const parsed = new URL(s);
    return parsed.protocol === 'https:' ? parsed.href : '';
  } catch (e) { return ''; }
}

export function safeMediaSrc(src, kind = 'image', fallback = '') {
  const s = String(src || '').trim();
  if (!s) return fallback;
  if (s === 'logo.jpg' || s === 'Logo.jpg') return s;
  if (kind === 'image' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s)) return s;
  if (kind === 'pdf' && /^data:application\/pdf;base64,[A-Za-z0-9+/=]+$/.test(s)) return s;
  return safeUrl(s) || fallback;
}

export async function hashFeeKey(dakhila, roll) {
  const raw = `${normEn(dakhila)}::${normEn(roll)}`;
  const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function syncFeeVerificationByPair(dakhila, roll, cachedFees = null) {
  if (!dakhila || !roll) return;
  const key = await hashFeeKey(dakhila, roll);
  const nd = normEn(dakhila), nr = normEn(roll);
  let matched = [];
  if (Array.isArray(cachedFees)) {
    matched = cachedFees.filter(f => normEn(f.dakhila) === nd && normEn(f.roll) === nr);
  } else {
    const snap = await getDocs(query(collection(db, 'fee_payments'), where('dakhila', '==', String(dakhila).trim())));
    snap.forEach(d => { const v = d.data(); if (normEn(v.roll) === nr) matched.push({ id: d.id, ...v }); });
  }
  if (!matched.length) {
    try { await deleteDoc(doc(db, 'fee_verifications', key)); } catch (e) {}
    return;
  }
  const entries = matched.slice(0, 36).map(f => ({
    id: f.id || '',
    month: String(f.month || ''),
    year: String(f.year || ''),
    amount: Number(f.amount || 0),
    status: String(f.status || 'অপেক্ষমাণ')
  }));
  await setDoc(doc(db, 'fee_verifications', key), { entries, updatedAt: Date.now() });
}

export async function writeAuditLog(action, targetCol, targetId = '', details = '') {
  const email = (auth.currentUser?.email || '').toLowerCase();
  if (!email) return;
  try {
    await addDoc(collection(db, 'audit_logs'), {
      actorEmail: email,
      action: String(action || '').slice(0, 120),
      targetCol: String(targetCol || '').slice(0, 60),
      targetId: String(targetId || '').slice(0, 80),
      details: String(details || '').slice(0, 300),
      createdAt: Date.now()
    });
  } catch (e) {}
}

let toastTimer = null;
export function toast(msg, err = false) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.className = `fixed bottom-5 right-5 z-50 px-5 py-3 rounded-xl shadow-lg text-white text-sm font-semibold no-print ${err ? 'bg-red-600' : 'bg-emerald-700'}`;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3500);
}

export function openPhoneActions(phone, stuName = '') {
  const clean = String(phone || '').replace(/[^0-9+]/g, '');
  if (!clean) return;
  const wrap = document.createElement('div');
  wrap.className = 'fixed inset-0 bg-black/60 z-[70] flex items-center justify-center p-4 no-print';
  wrap.innerHTML = `
    <div class="bg-white w-full max-w-xs rounded-2xl p-5 shadow-2xl space-y-3 text-center">
      <h4 class="font-bold text-base text-emerald-900">${esc(stuName || 'অভিভাবকের নাম্বার')}</h4>
      <p class="text-lg font-bold text-slate-800 tracking-wide">${esc(phone)}</p>
      <div class="grid grid-cols-1 gap-2 text-xs font-bold pt-1">
        <a href="tel:${clean}" class="bg-emerald-700 hover:bg-emerald-800 text-white py-2.5 rounded-xl block">📞 সরাসরি কল দিন</a>
        <button id="ph-copy" class="bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl">📋 নাম্বার কপি করুন</button>
        <button id="ph-share" class="bg-amber-400 hover:bg-amber-300 text-slate-900 py-2.5 rounded-xl">🔗 শেয়ার করুন</button>
        <button id="ph-close" class="bg-slate-200 text-slate-700 py-2 rounded-xl mt-1">বন্ধ করুন</button>
      </div>
    </div>`;
  document.body.appendChild(wrap);
  const close = () => wrap.remove();
  wrap.querySelector('#ph-close').onclick = close;
  wrap.onclick = e => { if (e.target === wrap) close(); };
  wrap.querySelector('#ph-copy').onclick = () => { navigator.clipboard?.writeText(phone); toast('নাম্বার কপি হয়েছে!'); close(); };
  wrap.querySelector('#ph-share').onclick = async () => {
    const txt = `${stuName ? stuName + ' - ' : ''}অভিভাবকের মোবাইল: ${phone}`;
    if (navigator.share) { try { await navigator.share({ title: stuName, text: txt }); } catch (e) {} }
    else window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank');
    close();
  };
}

export function askConfirm(msg = 'আপনি কি নিশ্চিতভাবে এটি মুছে ফেলতে চান?') {
  return new Promise(resolve => {
    const wrap = document.createElement('div');
    wrap.className = 'fixed inset-0 bg-black/60 z-[70] flex items-center justify-center p-4 no-print';
    wrap.innerHTML = `
      <div class="bg-white w-full max-w-sm rounded-2xl p-5 shadow-2xl border space-y-4 text-center">
        <div class="w-12 h-12 mx-auto rounded-full bg-red-100 text-red-600 flex items-center justify-center text-2xl">⚠️</div>
        <div><h4 class="font-bold text-base text-slate-900">নিশ্চিত করুন</h4><p class="text-sm text-slate-600 mt-1">${esc(msg)}</p></div>
        <div class="flex gap-2"><button id="cfm-no" class="w-1/2 bg-slate-200 py-2.5 rounded-xl font-bold text-xs">না, থাক</button><button id="cfm-yes" class="w-1/2 bg-red-600 text-white py-2.5 rounded-xl font-bold text-xs">হ্যাঁ, মুছুন</button></div>
      </div>`;
    document.body.appendChild(wrap);
    const done = v => { wrap.remove(); resolve(v); };
    wrap.querySelector('#cfm-no').onclick = () => done(false);
    wrap.querySelector('#cfm-yes').onclick = () => done(true);
    wrap.onclick = e => { if (e.target === wrap) done(false); };
  });
}

export function askInput(title, defaultVal = '', placeholder = 'এখানে লিখুন...') {
  return new Promise(resolve => {
    const wrap = document.createElement('div');
    wrap.className = 'fixed inset-0 bg-black/60 z-[70] flex items-center justify-center p-4 no-print';
    wrap.innerHTML = `
      <form class="bg-white w-full max-w-sm rounded-2xl p-5 shadow-2xl border space-y-3 text-xs">
        <h4 class="font-bold text-sm text-emerald-900">${esc(title)}</h4>
        <input id="inp-val" type="text" value="${esc(defaultVal)}" placeholder="${esc(placeholder)}" class="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
        <div class="flex gap-2"><button type="button" id="inp-no" class="w-1/2 bg-slate-200 py-2 rounded-xl font-bold">বাতিল</button><button type="submit" class="w-1/2 bg-emerald-700 text-white py-2 rounded-xl font-bold">নিশ্চিত করুন</button></div>
      </form>`;
    document.body.appendChild(wrap);
    const inp = wrap.querySelector('#inp-val'); inp.focus(); inp.select();
    const done = v => { wrap.remove(); resolve(v); };
    wrap.querySelector('#inp-no').onclick = () => done(null);
    wrap.querySelector('form').onsubmit = e => { e.preventDefault(); done(inp.value.trim()); };
    wrap.onclick = e => { if (e.target === wrap) done(null); };
  });
}

export async function fetchCol(name) {
  const snap = await getDocs(collection(db, name));
  const arr = []; snap.forEach(d => arr.push({ id: d.id, ...d.data() }));
  return arr.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export async function createSecondaryAuthUser(email, password) {
  const secApp = initializeApp(firebaseConfig, "Sec_" + Date.now());
  const secAuth = getAuth(secApp);
  try { await createUserWithEmailAndPassword(secAuth, email, password); await signOut(secAuth); }
  finally { await deleteApp(secApp); }
}

export function compressPhoto(file, maxW = 240) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas'), scale = Math.min(1, maxW / img.width);
        canvas.width = img.width * scale; canvas.height = img.height * scale;
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = reject; img.src = e.target.result;
    };
    reader.onerror = reject; reader.readAsDataURL(file);
  });
}

let cropInst = null, cropCb = null;
function ensureCropperLib() {
  if (window.Cropper) return Promise.resolve(true);
  if (!document.querySelector('link[href*="cropper"]')) { const lk = document.createElement('link'); lk.rel = 'stylesheet'; lk.href = 'https://cdn.jsdelivr.net/npm/cropperjs@1.6.2/dist/cropper.min.css'; document.head.appendChild(lk); }
  return new Promise(res => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/cropperjs@1.6.2/dist/cropper.min.js'; sc.onload = () => res(!!window.Cropper); sc.onerror = () => res(false); document.head.appendChild(sc); });
}
export async function openPhotoCropper(file, callback) {
  if (!file) return;
  window.app = window.app || {};
  window.app._cropRatio = r => cropInst && cropInst.setAspectRatio(r);
  window.app._cropRot = d => cropInst && cropInst.rotate(d);
  window.app._cropClose = () => { document.getElementById('crop-modal')?.classList.add('hidden'); if (cropInst) { cropInst.destroy(); cropInst = null; } };
  window.app._cropSave = () => { if (!cropInst || !cropCb) return; const c = cropInst.getCroppedCanvas({ maxWidth: 400, maxHeight: 500, fillColor: '#fff' }); if (c) cropCb(c.toDataURL('image/jpeg', 0.82)); window.app._cropClose(); };
  const ok = await ensureCropperLib();
  if (!ok || !document.getElementById('crop-modal')) { compressPhoto(file, 260).then(callback); return; }
  cropCb = callback;
  const reader = new FileReader();
  reader.onload = e => {
    const modal = document.getElementById('crop-modal'), img = document.getElementById('crop-target-img');
    if (cropInst) { cropInst.destroy(); cropInst = null; }
    img.onload = () => { modal.classList.remove('hidden'); setTimeout(() => { if (cropInst) cropInst.destroy(); cropInst = new window.Cropper(img, { aspectRatio: 0.8, viewMode: 1, autoCropArea: 0.9, responsive: true }); }, 60); };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}
