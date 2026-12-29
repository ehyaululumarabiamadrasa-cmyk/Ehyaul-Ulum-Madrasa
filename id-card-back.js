import { esc } from "./fb.js";

export function buildBackCardHTML(s, settings, address, qrHtml) {
  const gpText = (s && s.gatePassTime) ? s.gatePassTime : (settings.gatePassTimes || 'বৃহস্পতিবার বিকাল ৪:০০ টা - সন্ধ্যা ৬:০০ টা\nশুক্রবার সকাল ৮:০০ টা - রাত ৮:০০ টা');
  const wa = settings.wa || settings.phone || 'সেটিংস থেকে যোগ করুন';
  const fb = settings.fb || 'ফেসবুক পেজ সেটিংস থেকে যোগ করুন';

  return `
    <div class="id-card-item">
      <div class="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.06] z-0 pt-8">
        <img src="logo.jpg" onerror="this.onerror=null;this.src='Logo.jpg';" alt="" class="w-40 h-40 object-contain" />
      </div>

      <div class="relative z-10 bg-gradient-to-r from-emerald-950 via-emerald-800 to-blue-950 text-white px-2.5 py-2 flex items-center justify-between gap-1.5">
        <img src="logo.jpg" onerror="this.onerror=null;this.src='Logo.jpg';" alt="লোগো" class="w-10 h-10 rounded-full bg-white p-0.5 object-contain border border-amber-300 shrink-0 shadow" />
        <div class="text-center flex-1 min-w-0 leading-tight">
          <p class="text-[11px] font-bold text-white">এহয়াউল উলুম আরবিয়া মাদ্রাসা</p>
          <p class="text-[9.5px] text-amber-300 font-semibold mt-0.5">المدرسة العربية إحياء العلوم</p>
          <p class="text-[8px] text-emerald-100 mt-0.5 leading-tight">${esc(address)}</p>
        </div>
        <div class="w-10 h-10 bg-white p-0.5 rounded shrink-0 flex items-center justify-center overflow-hidden shadow">${qrHtml}</div>
      </div>

      <div class="relative z-10 bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500 text-emerald-950 text-center py-1 text-[11px] font-bold border-y border-amber-600/50">
        🚪 গেট পাশের অনুমোদিত সময়
      </div>

      <div class="relative z-10 p-3 space-y-2 flex-1 flex flex-col justify-between text-[10px]">
        <div class="bg-white/90 border border-emerald-300 rounded-xl p-2 text-center shadow-sm space-y-1">
          ${s ? `<p class="text-[9.5px] font-bold text-blue-900 border-b border-emerald-100 pb-1">শিক্ষার্থী: ${esc(s.name)} (ফরম: ${esc(s.dakhila || '-')})</p>` : ''}
          <p class="text-emerald-950 font-bold whitespace-pre-line leading-relaxed">${esc(gpText)}</p>
        </div>

        <div class="bg-emerald-50/90 border border-emerald-300 rounded-xl p-2.5 space-y-1 text-slate-800">
          <p class="font-bold text-emerald-950 leading-snug text-center">এই কার্ডটি যদি মালিক ব্যতীত অন্য কেউ পেয়ে থাকেন তাহলে অনুগ্রহপূর্বক নিচের ঠিকানায় পাঠিয়ে দিবেন:</p>
          <p class="pt-1"><b>📍 ঠিকানা:</b> ${esc(address)}</p>
          <p><b>💬 হোয়াটসঅ্যাপ:</b> ${esc(wa)}</p>
          <p class="break-all"><b>📘 ফেসবুক:</b> ${esc(fb)}</p>
        </div>

        <div class="text-center text-[9px] text-slate-500 font-semibold">জরুরি প্রয়োজনে কর্তৃপক্ষের সাথে যোগাযোগ করুন</div>
      </div>

      <div class="relative z-10 h-9 w-full bg-emerald-950 text-white px-3 flex items-center justify-between text-[8px] font-bold">
        <span>এহয়াউল উলুম আরবিয়া মাদ্রাসা</span>
        <span class="bg-amber-400 text-emerald-950 px-2 py-0.5 rounded font-extrabold">গেট পাস</span>
      </div>
    </div>
  `;
}
