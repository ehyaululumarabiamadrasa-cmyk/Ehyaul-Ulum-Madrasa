(function () {
  // ১২ ঘণ্টা পর স্বয়ংক্রিয়ভাবে খোলার সময় (২৬ ডিসেম্বর ২০২৬, সকাল ৮:৩০)
  const END_TIME = new Date('2026-12-26T08:30:00+06:00').getTime();
  const ADMIN_PIN = '2026'; // শুধু আপনি ভেতরে ঢুকে কাজ চেক করার পিন

  const toBn = s => String(s).replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const pad = n => String(n).padStart(2, '0');

  if (Date.now() >= END_TIME || sessionStorage.getItem('maint_bypass') === '1') return;

  function showMaint() {
    if (document.getElementById('maint-overlay')) return;
    const div = document.createElement('div');
    div.id = 'maint-overlay';
    div.className = 'fixed inset-0 z-[9999] bg-gradient-to-br from-emerald-950 via-emerald-900 to-blue-950 text-white flex items-center justify-center p-4 text-center';
    div.innerHTML = `
      <div class="max-w-md w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 md:p-8 shadow-2xl space-y-5">
        <img src="logo.jpg" onerror="this.onerror=null;this.src='Logo.jpg';" class="w-20 h-20 mx-auto rounded-full bg-white p-1 object-contain border-2 border-amber-400 shadow-lg" />
        <div>
          <h1 class="text-xl md:text-2xl font-bold">এহয়াউল উলুম আরবিয়া মাদ্রাসা</h1>
          <p class="text-xs text-amber-300 mt-0.5">المدرسة العربية إحياء العلوم • ইপিজেড, চট্টগ্রাম</p>
        </div>
        <div class="bg-amber-400/20 border border-amber-300/50 rounded-2xl p-4 space-y-1.5">
          <p class="text-lg font-bold text-amber-300">🛠️ কারিগরি কাজ চলছে</p>
          <p class="text-xs text-emerald-100 leading-relaxed">ওয়েবসাইটের উন্নয়নমূলক কাজের জন্য সাময়িকভাবে সেবা বন্ধ রাখা হয়েছে। নিচের সময় শেষ হলে স্বয়ংক্রিয়ভাবে চালু হয়ে যাবে:</p>
        </div>
        <div class="grid grid-cols-3 gap-2 text-center">
          <div class="bg-white/15 rounded-2xl p-3 border border-white/15"><p id="mt-hr" class="text-2xl md:text-3xl font-bold text-amber-300">১২</p><p class="text-[11px] text-emerald-100">ঘণ্টা</p></div>
          <div class="bg-white/15 rounded-2xl p-3 border border-white/15"><p id="mt-min" class="text-2xl md:text-3xl font-bold text-amber-300">০০</p><p class="text-[11px] text-emerald-100">মিনিট</p></div>
          <div class="bg-white/15 rounded-2xl p-3 border border-white/15"><p id="mt-sec" class="text-2xl md:text-3xl font-bold text-amber-300">০০</p><p class="text-[11px] text-emerald-100">সেকেন্ড</p></div>
        </div>
        <p class="text-[11px] text-emerald-200">চালু হওয়ার সময়: <b>আগামীকাল সকাল ৮:৩০ মিনিট</b></p>
        <button id="mt-admin-btn" class="text-[11px] text-white/50 hover:text-white underline pt-1">এডমিন প্রবেশ (কাজ পরীক্ষা করতে)</button>
      </div>`;
    document.body.appendChild(div);

    const tick = () => {
      const diff = END_TIME - Date.now();
      if (diff <= 0) { div.remove(); clearInterval(timer); return; }
      const hrs = Math.floor(diff / 3600000), mins = Math.floor((diff % 3600000) / 60000), secs = Math.floor((diff % 60000) / 1000);
      const h = document.getElementById('mt-hr'), m = document.getElementById('mt-min'), s = document.getElementById('mt-sec');
      if (h) h.textContent = toBn(pad(hrs));
      if (m) m.textContent = toBn(pad(mins));
      if (s) s.textContent = toBn(pad(secs));
    };
    tick();
    const timer = setInterval(tick, 1000);

    div.querySelector('#mt-admin-btn').onclick = () => {
      if (prompt('এডমিন প্রবেশ পিন দিন:') === ADMIN_PIN) {
        sessionStorage.setItem('maint_bypass', '1');
        div.remove(); clearInterval(timer);
      }
    };
  }

  if (document.body) showMaint();
  else document.addEventListener('DOMContentLoaded', showMaint);
})();
