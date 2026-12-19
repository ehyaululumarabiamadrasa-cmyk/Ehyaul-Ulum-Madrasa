import { esc, fmt } from "./fb.js";
import { getPublicSettings } from "./public-forms.js";

export function showPayReceipt(r, kind, paySet) {
  const addr = getPublicSettings().address || 'দক্ষিণ হালিশহর, ফকির মোঃ সওদাগর রোড, ই.পি.জেড, চট্টগ্রাম, বাংলাদেশ।';
  const siteUrl = 'https://ehyaululumarabiamadrasa-cmyk.github.io/Ehyaul-Ulum-Madrasa/';
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=130x130&data=${encodeURIComponent(siteUrl)}`;
  const ttl = document.getElementById('pdf-modal-title');
  if (ttl) ttl.innerText = `🧾 ${kind} আদায়ের রশিদ`;

  document.getElementById('stu-pdf-content').innerHTML = `
    <div class="border-2 border-emerald-800 rounded-2xl p-5 space-y-4 bg-white text-slate-800 text-xs md:text-sm">
      <div class="flex items-center justify-between gap-2 border-b-2 border-emerald-700 pb-3">
        <img src="logo.jpg" onerror="this.onerror=null;this.src='Logo.jpg';" class="w-14 h-14 object-contain rounded-full border p-0.5 bg-white shrink-0" />
        <div class="text-center flex-1"><h2 class="text-lg md:text-xl font-bold text-emerald-900">এহয়াউল উলুম আরবিয়া মাদ্রাসা</h2><p class="text-xs font-semibold text-emerald-700">المدرسة العربية إحياء العلوم</p><p class="text-[11px] text-slate-600">${esc(addr)}</p></div>
        <img src="${qrSrc}" class="w-14 h-14 border rounded-lg p-0.5 bg-white shrink-0" />
      </div>
      <div class="flex justify-between items-center bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200 font-bold">
        <span>রশিদ নং: ${esc(r.receiptNo || r.trxId || '-')}</span>
        <span class="bg-emerald-800 text-white px-3 py-0.5 rounded-full text-xs">${kind} আদায়ের রশিদ</span>
        <span>তারিখ: ${esc(r.collectionDate || r.date || '-')}</span>
      </div>
      <table class="w-full border border-slate-300 border-collapse">
        <tbody>
          <tr class="border-b"><td class="p-2 bg-slate-50 font-semibold w-1/3">নাম</td><td class="p-2 font-bold">${esc(r.name)}</td></tr>
          ${r.dakhila ? `<tr class="border-b"><td class="p-2 bg-slate-50 font-semibold">ফরম ও জামাত</td><td class="p-2">ফরম: <b>${esc(r.dakhila)}</b> | জামাত: ${esc(r.className || '-')}</td></tr>` : ''}
          <tr class="border-b"><td class="p-2 bg-slate-50 font-semibold">খাত / সময়কাল</td><td class="p-2">${esc(r.type || 'মাসিক বেতন')} — <b>${esc(r.month || '')} ${esc(r.year || '')}</b></td></tr>
          <tr class="border-b"><td class="p-2 bg-slate-50 font-semibold">টাকার পরিমাণ</td><td class="p-2 text-base font-bold text-emerald-800">৳ ${fmt(r.amount)} টাকা (${esc(r.method || 'হাতে নগদ')})</td></tr>
          ${r.note ? `<tr><td class="p-2 bg-slate-50 font-semibold">মন্তব্য</td><td class="p-2">${esc(r.note)}</td></tr>` : ''}
        </tbody>
      </table>
      <div class="flex justify-between items-end pt-8 border-t border-slate-200">
        <p class="text-[11px] text-slate-500">${esc(paySet?.recNote || '')}</p>
        <div class="text-center min-w-[160px]">
          <p class="font-bold text-emerald-900 pb-1">${esc(r.collectorName || 'কর্তৃপক্ষ')}</p>
          <div class="border-t-2 border-slate-700 pt-1 font-bold text-xs">আদায়কারীর স্বাক্ষর</div>
        </div>
      </div>
    </div>`;
  document.getElementById('student-pdf-modal').classList.remove('hidden');
}
