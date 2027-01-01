import { db, esc, fmt, toast, safeMediaSrc, hashFeeKey } from "./fb.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { publicPagesHTML } from "./public-pages.js";
import { admissionHTML } from "./admission-ui.js";
import { adminHTML } from "./admin-ui.js";
import { setupAdmin } from "./admin.js";
import { searchResult, searchMadrasaResult } from "./result-print.js";
import { initPublicForms, loadPublicSettings, loadHomeMedia, getPayNums, getGalleryCache } from "./public-forms.js";

document.getElementById('public-pages-container').innerHTML = publicPagesHTML;
document.getElementById('page-admission').innerHTML = admissionHTML;
document.getElementById('admin-view').innerHTML = adminHTML;
window.__appLoaded = true;

const navStack = [{ kind: 'page', page: 'home' }];
const feeChkTimes = [];

function updateBackBar() {
  document.getElementById('back-bar')?.classList.toggle('hidden', navStack.length <= 1);
}

function pushNav(entry) {
  const top = navStack[navStack.length - 1];
  if (top && JSON.stringify(top) === JSON.stringify(entry)) return;
  navStack.push(entry);
  try { history.pushState({ nav: true }, ''); } catch (e) {}
  updateBackBar();
}

function showPublicPageUI(page) {
  document.getElementById('admin-view').classList.add('hidden');
  document.getElementById('public-pages-container').classList.remove('hidden');
  document.querySelectorAll('.pub-page').forEach(el => el.classList.add('hidden'));
  const t = document.getElementById('page-' + page); if (t) t.classList.remove('hidden');
  window.app.toggleDrawer(false);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.addEventListener('popstate', () => { if (navStack.length > 1) window.app.goBack(true); });

window.app = {
  toggleDrawer: show => { document.getElementById('drawer-backdrop').classList.toggle('hidden', !show); document.getElementById('side-drawer').classList.toggle('translate-x-full', !show); },
  openPage: page => { pushNav({ kind: 'page', page }); showPublicPageUI(page); },
  pushNav,
  goBack: () => {
    if (navStack.length <= 1) return;
    navStack.pop();
    updateBackBar();
    const prev = navStack[navStack.length - 1];
    if (prev.kind === 'page') showPublicPageUI(prev.page);
    else if (prev.kind === 'adminLogin' && window.app._showAdminLoginUI) window.app._showAdminLoginUI();
    else if (prev.kind === 'adminTab' && window.app._showAdminTabUI) window.app._showAdminTabUI(prev.tab);
    else if (prev.kind === 'dept' && window.app._showDeptUI) window.app._showDeptUI(prev.id);
    else if (prev.kind === 'class' && window.app._showClassUI) window.app._showClassUI(prev.deptId, prev.cls);
  },
  openGallery: idx => {
    const g = getGalleryCache()[idx]; if (!g) return;
    const src = safeMediaSrc(g.image, 'image', 'logo.jpg');
    document.getElementById('gal-modal-img').src = src;
    document.getElementById('gal-modal-title').textContent = g.title || '';
    document.getElementById('gallery-modal').classList.remove('hidden');
  },
  copyPay: k => { navigator.clipboard?.writeText(getPayNums()[k] || ''); toast('নম্বর কপি হয়েছে!'); },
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
    const now = Date.now();
    while (feeChkTimes.length && now - feeChkTimes[0] > 30000) feeChkTimes.shift();
    if (feeChkTimes.length >= 5) { out.innerHTML = `<p class="text-amber-700">অনুগ্রহ করে ৩০ সেকেন্ড পর আবার চেষ্টা করুন।</p>`; return; }
    feeChkTimes.push(now);
    out.innerHTML = `<p class="text-slate-500">যাচাই করা হচ্ছে...</p>`;
    try {
      const key = await hashFeeKey(dakhila, roll);
      const snap = await getDoc(doc(db, 'fee_verifications', key));
      const serverEntries = snap.exists() && Array.isArray(snap.data().entries) ? snap.data().entries : [];
      let localPending = [];
      try { localPending = JSON.parse(localStorage.getItem('ehya_pending_' + key) || '[]'); } catch (e) {}
      const merged = [...serverEntries];
      localPending.forEach(lp => {
        if (!merged.some(se => se.month === lp.month && Number(se.amount) === Number(lp.amount))) merged.push(lp);
      });
      out.innerHTML = merged.length
        ? merged.map(f => `<div class="p-2.5 bg-slate-50 border rounded-xl mt-1">${esc(f.month)} ${f.year ? esc(f.year) : ''} — ৳ ${fmt(f.amount)} — <b class="${f.status==='পরিশোধিত'?'text-emerald-700':'text-amber-600'}">${esc(f.status)}</b></div>`).join('')
        : `<p class="text-slate-500">কোনো রেকর্ড পাওয়া যায়নি।</p>`;
    } catch (e) {
      out.innerHTML = `<p class="text-red-600">যাচাই করা যায়নি, পরে আবার চেষ্টা করুন।</p>`;
    }
  }
};

initPublicForms();
setupAdmin(loadPublicSettings, loadHomeMedia);
