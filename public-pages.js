export const publicPagesHTML = `
  <div id="page-home" class="pub-page space-y-8">
    <div class="bg-gradient-to-br from-emerald-900 via-emerald-800 to-blue-950 text-white rounded-3xl p-6 md:p-12 shadow-xl">
      <div class="grid md:grid-cols-4 gap-6 items-center">
        <div class="md:col-span-3 space-y-4">
          <span class="inline-block bg-amber-400 text-slate-900 text-xs font-bold px-3 py-1 rounded-full">বিসমিল্লাহির রাহমানির রাহীম</span>
          <h2 class="text-2xl md:text-4xl font-bold leading-snug">এহয়াউল উলুম আরবিয়া মাদ্রাসায় স্বাগতম</h2>
          <p class="text-emerald-100 text-sm md:text-base">কুরআন, হাদীস, ফিকহ ও আরবি সাহিত্যের পাশাপাশি যুগোপযোগী সাধারণ শিক্ষার সমন্বয়ে আদর্শ ও যোগ্য আলেমে দ্বীন গড়ার নির্ভরযোগ্য প্রতিষ্ঠান।</p>
          <div class="pt-1"><div class="inline-block bg-white/15 border border-amber-300/60 px-5 py-3 rounded-2xl"><p class="text-amber-300 font-bold text-base md:text-xl">“দ্বীনি এলেম অর্জন করা প্রত্যেক নর-নারীর উপর ফরজ।”</p></div></div>
        </div>
        <div class="hidden md:flex justify-center"><img src="logo.jpg" onerror="this.onerror=null; this.src='Logo.jpg';" class="w-44 h-44 rounded-full bg-white p-2 shadow-2xl object-contain border-4 border-amber-400" /></div>
      </div>
    </div>

    <div class="bg-white p-6 rounded-2xl border border-emerald-200 shadow-sm space-y-4">
      <div class="flex items-center justify-between border-b pb-2"><h3 class="text-xl font-bold text-emerald-800">📢 মাদ্রাসার জরুরি বিজ্ঞপ্তি (নোটিশ বোর্ড)</h3><span class="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full font-semibold">সর্বশেষ ঘোষণা</span></div>
      <div id="home-notices" class="space-y-3 text-sm"><p class="text-slate-500">বিজ্ঞপ্তি লোড হচ্ছে...</p></div>
    </div>

    <div class="bg-white p-6 rounded-2xl border shadow-sm space-y-4">
      <div class="border-b pb-2"><h3 class="text-xl font-bold text-emerald-800">📸 মাদ্রাসার ফটো গ্যালারি</h3><p class="text-xs text-slate-500">বড় করে দেখতে ছবির ওপর ক্লিক করুন</p></div>
      <div id="home-gallery" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4"><p class="text-slate-500 text-sm col-span-full">ছবি লোড হচ্ছে...</p></div>
    </div>

    <div class="grid grid-cols-2 md:grid-cols-4 gap-3 text-center text-sm font-bold">
      <button onclick="app.openPage('about')" class="bg-white p-4 rounded-2xl border shadow-sm hover:border-emerald-500">🕌 মাদ্রাসা সম্পর্কে</button>
      <button onclick="app.openPage('correction')" class="bg-white p-4 rounded-2xl border shadow-sm hover:border-emerald-500">✏️ তথ্য সংশোধন</button>
      <button onclick="app.openPage('contact')" class="bg-white p-4 rounded-2xl border shadow-sm hover:border-emerald-500">📞 যোগাযোগ</button>
      <button onclick="app.toggleDrawer(true)" class="bg-emerald-50 text-emerald-800 p-4 rounded-2xl border border-emerald-200 shadow-sm">☰ সকল মেনু</button>
    </div>
  </div>

  <div id="gallery-modal" onclick="this.classList.add('hidden')" class="fixed inset-0 bg-black/80 z-50 hidden flex items-center justify-center p-4">
    <div class="max-w-3xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl" onclick="event.stopPropagation()">
      <img id="gal-modal-img" class="w-full max-h-[75vh] object-contain bg-black" />
      <div class="p-3 flex justify-between items-center"><p id="gal-modal-title" class="font-bold text-sm text-slate-800"></p><button onclick="document.getElementById('gallery-modal').classList.add('hidden')" class="bg-slate-200 px-3 py-1 rounded-lg text-xs font-bold">বন্ধ করুন ✕</button></div>
    </div>
  </div>

  <div id="page-about" class="pub-page hidden space-y-5">
    <div class="bg-white p-6 rounded-2xl border shadow-sm space-y-2"><h2 class="text-2xl font-bold text-emerald-800 border-b pb-2">মাদ্রাসা সম্পর্কে</h2><p id="pub-about" class="text-sm md:text-base text-slate-600 leading-relaxed whitespace-pre-line">এহয়াউল উলুম আরবিয়া মাদ্রাসা চট্টগ্রাম ইপিজেড এলাকায় অবস্থিত একটি ঐতিহ্যবাহী দ্বীনি শিক্ষা প্রতিষ্ঠান।</p></div>
    <div class="grid md:grid-cols-2 gap-5">
      <div class="bg-white p-6 rounded-2xl border shadow-sm space-y-2"><h3 class="text-lg font-bold text-emerald-800 border-b pb-2">বিভাগসমূহ</h3><div id="pub-departments" class="text-sm text-slate-600 leading-relaxed whitespace-pre-line">• কিতাব বিভাগ • নূরানী বিভাগ • নাযেরা বিভাগ • হিফজ বিভাগ</div></div>
      <div class="bg-white p-6 rounded-2xl border shadow-sm space-y-2"><h3 class="text-lg font-bold text-emerald-800 border-b pb-2">পরিচালনা কমিটি</h3><div id="pub-committee" class="text-sm text-slate-600 leading-relaxed whitespace-pre-line">এডমিন সেটিংস থেকে কমিটির তালিকা যুক্ত করুন।</div></div>
    </div>
  </div>

  <div id="page-donate" class="pub-page hidden bg-white p-6 rounded-2xl border shadow-sm space-y-5">
    <h2 class="text-2xl font-bold text-emerald-800 border-b pb-2">মাদ্রাসায় দান ও মাসিক চাঁদা প্রদান</h2>
    <div class="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl space-y-2 text-xs md:text-sm">
      <p class="font-bold text-emerald-900">পেমেন্ট করার নম্বর ও ব্যাংক একাউন্ট:</p>
      <div class="grid md:grid-cols-3 gap-2">
        <div class="bg-white p-2.5 rounded-xl border flex justify-between items-center"><span><b>বিকাশ:</b> <span class="pay-bkash">সেটিংস থেকে যোগ করুন</span></span><button type="button" onclick="app.copyPay('bkash')" class="text-xs bg-pink-600 text-white px-2 py-1 rounded">কপি</button></div>
        <div class="bg-white p-2.5 rounded-xl border flex justify-between items-center"><span><b>নগদ:</b> <span class="pay-nagad">সেটিংস থেকে যোগ করুন</span></span><button type="button" onclick="app.copyPay('nagad')" class="text-xs bg-orange-600 text-white px-2 py-1 rounded">কপি</button></div>
        <div class="bg-white p-2.5 rounded-xl border flex justify-between items-center"><span><b>রকেট:</b> <span class="pay-rocket">সেটিংস থেকে যোগ করুন</span></span><button type="button" onclick="app.copyPay('rocket')" class="text-xs bg-purple-700 text-white px-2 py-1 rounded">কপি</button></div>
      </div>
      <div class="bg-white p-2.5 rounded-xl border flex flex-wrap justify-between items-center gap-2 text-xs">
        <span><b>🏦 ব্যাংক একাউন্ট:</b> <span class="pay-bank-info">ব্যাংক একাউন্ট সেটিংস থেকে যোগ করুন</span></span>
        <button type="button" onclick="app.copyPay('bank')" class="bg-blue-700 text-white px-2.5 py-1 rounded font-semibold">একাউন্ট নং কপি</button>
      </div>
      <div id="don-gateway-wrap" class="hidden pt-1"><a id="don-gateway-link" target="_blank" class="inline-block bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-bold">সরাসরি অনলাইন পেমেন্ট লিংক দিয়ে দিন</a></div>
    </div>
    <form id="donate-form" class="grid md:grid-cols-2 gap-3 text-sm">
      <input id="don-pub-name" required type="text" placeholder="দাতার পূর্ণ নাম *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="don-pub-phone" required type="tel" placeholder="মোবাইল নাম্বার *" class="border rounded-xl px-3.5 py-2.5" />
      <select id="don-pub-type" class="border rounded-xl px-3.5 py-2.5 bg-white"><option>মাসিক চাঁদা</option><option>সাধারণ দান</option><option>লিল্লাহ বোর্ডিং / এতিম ফান্ড</option><option>যাকাত / ফিতরা</option><option>মাদ্রাসা নির্মাণ ফান্ড</option></select>
      <input id="don-pub-amount" required type="number" min="10" placeholder="টাকার পরিমাণ *" class="border rounded-xl px-3.5 py-2.5" />
      <select id="don-pub-method" class="border rounded-xl px-3.5 py-2.5 bg-white"><option>বিকাশ (bKash)</option><option>নগদ (Nagad)</option><option>রকেট (Rocket)</option><option>ব্যাংক ট্রান্সফার (Bank)</option></select>
      <input id="don-pub-sender" required type="text" placeholder="প্রেরকের নম্বর / একাউন্ট *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="don-pub-trx" required type="text" placeholder="ট্রানজেকশন আইডি (TrxID / রেফারেন্স) *" class="border rounded-xl px-3.5 py-2.5 md:col-span-2" />
      <button type="submit" class="md:col-span-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl shadow">দান ও পেমেন্ট তথ্য জমা দিন</button>
    </form>
    <div id="donate-receipt"></div>
  </div>

  <div id="page-result" class="pub-page hidden bg-white p-6 rounded-2xl border shadow-sm space-y-5">
    <div class="flex flex-wrap justify-between items-center gap-3 border-b pb-3 no-print">
      <h2 class="text-2xl font-bold text-emerald-800">অনলাইন পরীক্ষার ফলাফল পোর্টাল</h2>
      <div class="flex gap-2">
        <button id="btn-res-ind" onclick="app.switchResultMode('individual')" class="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-700 text-white">ব্যক্তিগত ফলাফল</button>
        <button id="btn-res-mad" onclick="app.switchResultMode('madrasa')" class="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700">মাদ্রাসা ভিত্তিক ফলাফল</button>
      </div>
    </div>
    <div id="res-mode-individual" class="space-y-4">
      <div class="grid md:grid-cols-5 gap-2.5 no-print">
        <input id="res-s-year" type="text" value="২০২৬" placeholder="সাল" class="border rounded-xl px-3 py-2.5 text-sm" />
        <select id="res-s-type" class="border rounded-xl px-3 py-2.5 text-sm bg-white"><option value="">সকল পরীক্ষার ধরন</option><option>১ম সাময়িক পরীক্ষা</option><option>২য় সাময়িক পরীক্ষা</option><option>বার্ষিক পরীক্ষা</option><option>নির্বাচনী পরীক্ষা</option></select>
        <select id="res-s-class" class="border rounded-xl px-3 py-2.5 text-sm bg-white"><option value="">সকল জামাত</option></select>
        <input id="res-s-form" type="text" placeholder="ফরম নং / রোল *" class="border rounded-xl px-3 py-2.5 text-sm" />
        <button onclick="app.searchResult()" class="bg-emerald-700 text-white font-bold rounded-xl px-4 py-2.5 text-sm">ফলাফল দেখুন</button>
      </div>
      <div id="result-output"></div>
    </div>
    <div id="res-mode-madrasa" class="hidden space-y-4">
      <div class="grid md:grid-cols-4 gap-2.5 no-print">
        <input id="res-m-year" type="text" value="২০২৬" placeholder="সাল *" class="border rounded-xl px-3 py-2.5 text-sm" />
        <select id="res-m-type" class="border rounded-xl px-3 py-2.5 text-sm bg-white"><option value="">সকল পরীক্ষা</option><option>১ম সাময়িক পরীক্ষা</option><option>২য় সাময়িক পরীক্ষা</option><option>বার্ষিক পরীক্ষা</option><option>নির্বাচনী পরীক্ষা</option></select>
        <select id="res-m-class" class="border rounded-xl px-3 py-2.5 text-sm bg-white"><option value="">সকল জামাত</option></select>
        <button onclick="app.searchMadrasaResult()" class="bg-blue-700 text-white font-bold rounded-xl px-4 py-2.5 text-sm">তালিকা দেখুন</button>
      </div>
      <div id="madrasa-result-output"></div>
    </div>
  </div>

  <div id="page-fees" class="pub-page hidden bg-white p-6 rounded-2xl border shadow-sm space-y-5">
    <h2 class="text-2xl font-bold text-emerald-800 border-b pb-2">শিক্ষার্থীর মাসিক বেতন ও বোর্ডিং ফি প্রদান</h2>
    <div class="bg-blue-50 border border-blue-200 p-4 rounded-2xl space-y-2 text-xs md:text-sm">
      <p class="font-bold text-blue-900">পেমেন্ট নম্বর ও ব্যাংক একাউন্ট (প্রতি মাসের ৫ তারিখের মধ্যে পরিশোধ করুন):</p>
      <div class="grid md:grid-cols-3 gap-2">
        <div class="bg-white p-2.5 rounded-xl border flex justify-between items-center"><span><b>বিকাশ:</b> <span class="pay-bkash">সেটিংস থেকে যোগ করুন</span></span><button type="button" onclick="app.copyPay('bkash')" class="text-xs bg-pink-600 text-white px-2 py-1 rounded">কপি</button></div>
        <div class="bg-white p-2.5 rounded-xl border flex justify-between items-center"><span><b>নগদ:</b> <span class="pay-nagad">সেটিংস থেকে যোগ করুন</span></span><button type="button" onclick="app.copyPay('nagad')" class="text-xs bg-orange-600 text-white px-2 py-1 rounded">কপি</button></div>
        <div class="bg-white p-2.5 rounded-xl border flex justify-between items-center"><span><b>রকেট:</b> <span class="pay-rocket">সেটিংস থেকে যোগ করুন</span></span><button type="button" onclick="app.copyPay('rocket')" class="text-xs bg-purple-700 text-white px-2 py-1 rounded">কপি</button></div>
      </div>
      <div class="bg-white p-2.5 rounded-xl border flex flex-wrap justify-between items-center gap-2 text-xs">
        <span><b>🏦 ব্যাংক একাউন্ট:</b> <span class="pay-bank-info">ব্যাংক একাউন্ট সেটিংস থেকে যোগ করুন</span></span>
        <button type="button" onclick="app.copyPay('bank')" class="bg-blue-700 text-white px-2.5 py-1 rounded font-semibold">একাউন্ট নং কপি</button>
      </div>
    </div>
    <form id="fee-form" class="grid md:grid-cols-2 gap-3 text-sm">
      <input id="fee-name" required type="text" placeholder="শিক্ষার্থীর নাম *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="fee-dakhila" required type="text" placeholder="ফরম / দাখিলা নাম্বার *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="fee-roll" required type="text" placeholder="রোল নাম্বার *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="fee-class" required type="text" placeholder="বিভাগ / জামাত *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="fee-month" required type="text" placeholder="মাসের নাম ও সাল (যেমন: ডিসেম্বর ২০২৬) *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="fee-amount" required type="number" min="1" placeholder="টাকার পরিমাণ *" class="border rounded-xl px-3.5 py-2.5" />
      <select id="fee-method" class="border rounded-xl px-3.5 py-2.5 bg-white"><option>বিকাশ (bKash)</option><option>নগদ (Nagad)</option><option>রকেট (Rocket)</option><option>ব্যাংক ট্রান্সফার (Bank)</option></select>
      <input id="fee-sender" required type="text" placeholder="প্রেরকের নম্বর / একাউন্ট *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="fee-trx" required type="text" placeholder="ট্রানজেকশন আইডি (TrxID / রেফারেন্স) *" class="border rounded-xl px-3.5 py-2.5 md:col-span-2" />
      <button type="submit" class="md:col-span-2 bg-blue-700 hover:bg-blue-800 text-white font-bold py-3 rounded-xl shadow">মাসিক বেতন জমা দিন</button>
    </form>
    <div id="fee-receipt"></div>
    <div class="pt-4 border-t space-y-3 no-print">
      <h3 class="font-bold text-slate-800">বেতন জমার অবস্থা যাচাই করুন</h3>
      <div class="grid md:grid-cols-3 gap-2"><input id="fee-chk-roll" type="text" placeholder="রোল নাম্বার" class="border rounded-xl px-3 py-2 text-sm" /><input id="fee-chk-dakhila" type="text" placeholder="ফরম / দাখিলা নাম্বার" class="border rounded-xl px-3 py-2 text-sm" /><button onclick="app.checkFeeStatus()" class="bg-slate-800 text-white rounded-xl px-4 py-2 text-sm font-bold">যাচাই করুন</button></div>
      <div id="fee-status-out" class="text-sm"></div>
    </div>
  </div>

  <div id="page-admission" class="pub-page hidden"></div>

  <div id="page-correction" class="pub-page hidden bg-white p-6 rounded-2xl border shadow-sm space-y-4">
    <h2 class="text-2xl font-bold text-emerald-800 border-b pb-2">শিক্ষার্থীর ভুল তথ্য সংশোধনের আবেদন</h2>
    <form id="correction-form" class="grid md:grid-cols-2 gap-3 text-sm">
      <input id="cor-name" required type="text" placeholder="শিক্ষার্থীর বর্তমান নাম *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="cor-dakhila" required type="text" placeholder="ফরম / দাখিলা নাম্বার *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="cor-roll" required type="text" placeholder="রোল নাম্বার *" class="border rounded-xl px-3.5 py-2.5" />
      <select id="cor-field" class="border rounded-xl px-3.5 py-2.5 bg-white"><option>শিক্ষার্থীর নাম</option><option>পিতার নাম</option><option>মাতার নাম</option><option>জন্ম নিবন্ধন / এনআইডি</option><option>ঠিকানা</option><option>অভিভাবকের মোবাইল</option><option>বিভাগ / শ্রেণি</option><option>অন্যান্য তথ্য</option></select>
      <input id="cor-wrong" required type="text" placeholder="বর্তমানে ভুল যা লেখা আছে *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="cor-correct" required type="text" placeholder="সঠিক তথ্য যা হবে *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="cor-phone" required type="tel" placeholder="যোগাযোগের মোবাইল নাম্বার *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="cor-note" type="text" placeholder="কারণ বা মন্তব্য (ঐচ্ছিক)" class="border rounded-xl px-3.5 py-2.5" />
      <button type="submit" class="md:col-span-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl">সংশোধন আবেদন জমা দিন</button>
    </form>
  </div>

  <div id="page-contact" class="pub-page hidden grid md:grid-cols-2 gap-6 bg-gradient-to-r from-emerald-900 to-blue-950 text-white p-6 md:p-8 rounded-3xl shadow-lg">
    <div class="space-y-3">
      <h2 class="text-2xl font-bold text-amber-300">যোগাযোগ ও সোশ্যাল মিডিয়া</h2>
      <p class="text-sm text-emerald-100"><b>ঠিকানা:</b> <span id="pub-address">ইপিজেড, চট্টগ্রাম, বাংলাদেশ</span></p>
      <p class="text-sm text-emerald-100"><b>মোবাইল:</b> <span id="pub-phone">সেটিংস থেকে যোগ করুন</span></p>
      <p class="text-sm text-emerald-100"><b>ইমেইল:</b> <span id="pub-email">info@ehyaululum.edu.bd</span></p>
      <div class="flex flex-wrap gap-3 pt-2"><a id="pub-fb" href="https://facebook.com" target="_blank" class="bg-blue-600 px-4 py-2 rounded-xl text-sm font-bold">সরাসরি ফেসবুক পেজ</a><a id="pub-wa" href="https://wa.me/8801700000000" target="_blank" class="bg-green-500 text-slate-900 px-4 py-2 rounded-xl text-sm font-bold">সরাসরি হোয়াটসঅ্যাপ</a></div>
    </div>
    <form id="contact-form" class="space-y-2.5 bg-white/10 p-4 rounded-2xl border border-white/15">
      <h3 class="font-bold">মাদ্রাসা কর্তৃপক্ষকে বার্তা পাঠান</h3>
      <input id="msg-name" required type="text" placeholder="আপনার নাম *" class="w-full rounded-xl px-3 py-2 text-sm text-slate-900" />
      <input id="msg-phone" required type="tel" placeholder="মোবাইল নাম্বার *" class="w-full rounded-xl px-3 py-2 text-sm text-slate-900" />
      <textarea id="msg-text" required rows="3" placeholder="আপনার বার্তা লিখুন... *" class="w-full rounded-xl px-3 py-2 text-sm text-slate-900"></textarea>
      <button type="submit" class="bg-amber-400 text-slate-900 font-bold px-5 py-2 rounded-xl text-sm">বার্তা প্রেরণ করুন</button>
    </form>
  </div>
`;
