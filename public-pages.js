export const publicPagesHTML = `
  <!-- মূল পাতা -->
  <div id="page-home" class="pub-page space-y-6">
    <div class="bg-gradient-to-br from-emerald-900 via-emerald-800 to-blue-950 text-white rounded-3xl p-6 md:p-10 shadow-xl">
      <div class="grid md:grid-cols-4 gap-6 items-center">
        <div class="md:col-span-3 space-y-3">
          <span class="inline-block bg-amber-400 text-slate-900 text-xs font-bold px-3 py-1 rounded-full">বিসমিল্লাহির রাহমানির রাহীম</span>
          <h2 class="text-2xl md:text-4xl font-bold leading-snug">এহয়াউল উলুম আরবিয়া মাদ্রাসায় স্বাগতম</h2>
          <p class="text-emerald-100 text-sm md:text-base">কুরআন, হাদীস, ফিকহ ও আরবি সাহিত্যের পাশাপাশি যুগোপযোগী সাধারণ শিক্ষার সমন্বয়ে আদর্শ ও যোগ্য আলেমে দ্বীন গড়ার নির্ভরযোগ্য প্রতিষ্ঠান।</p>
          <p class="text-xs text-amber-200 pt-1">উপরের ডানদিকের ৩-লাইন (☰) মেনুতে ক্লিক করে সকল সেবা ব্যবহার করুন।</p>
          <div class="flex flex-wrap gap-2.5 pt-2">
            <button onclick="app.openPage('admission')" class="bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold px-4 py-2.5 rounded-xl text-sm shadow">অনলাইন ভর্তি</button>
            <button onclick="app.openPage('donate')" class="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2.5 rounded-xl text-sm shadow">দান ও চাঁদা</button>
            <button onclick="app.openPage('fees')" class="bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-2.5 rounded-xl text-sm shadow">মাসিক বেতন</button>
            <button onclick="app.openPage('result')" class="bg-white/15 border border-white/30 px-4 py-2.5 rounded-xl text-sm font-semibold">ফলাফল</button>
          </div>
        </div>
        <div class="hidden md:flex justify-center">
          <img src="logo.jpg" onerror="this.onerror=null; this.src='Logo.jpg';" class="w-40 h-40 rounded-full bg-white p-2 shadow-2xl object-contain border-4 border-amber-400" />
        </div>
      </div>
    </div>
    <div class="grid grid-cols-2 md:grid-cols-4 gap-3 text-center text-sm font-bold">
      <button onclick="app.openPage('about')" class="bg-white p-4 rounded-2xl border shadow-sm hover:border-emerald-500">🕌 মাদ্রাসা সম্পর্কে</button>
      <button onclick="app.openPage('correction')" class="bg-white p-4 rounded-2xl border shadow-sm hover:border-emerald-500">✏️ তথ্য সংশোধন</button>
      <button onclick="app.openPage('contact')" class="bg-white p-4 rounded-2xl border shadow-sm hover:border-emerald-500">📞 যোগাযোগ</button>
      <button onclick="app.toggleDrawer(true)" class="bg-emerald-50 text-emerald-800 p-4 rounded-2xl border border-emerald-200 shadow-sm">☰ সকল মেনু</button>
    </div>
  </div>

  <!-- মাদ্রাসা সম্পর্কে -->
  <div id="page-about" class="pub-page hidden space-y-5">
    <div class="bg-white p-6 rounded-2xl border shadow-sm space-y-2">
      <h2 class="text-2xl font-bold text-emerald-800 border-b pb-2">মাদ্রাসা সম্পর্কে</h2>
      <p id="pub-about" class="text-sm md:text-base text-slate-600 leading-relaxed whitespace-pre-line">এহয়াউল উলুম আরবিয়া মাদ্রাসা চট্টগ্রাম বন্দর এলাকায় অবস্থিত একটি ঐতিহ্যবাহী দ্বীনি শিক্ষা প্রতিষ্ঠান।</p>
    </div>
    <div class="grid md:grid-cols-2 gap-5">
      <div class="bg-white p-6 rounded-2xl border shadow-sm space-y-2">
        <h3 class="text-lg font-bold text-emerald-800 border-b pb-2">বিভাগসমূহ</h3>
        <div id="pub-departments" class="text-sm text-slate-600 leading-relaxed whitespace-pre-line">• নূরানী ও মক্তব বিভাগ
• নাযেরা ও হিফজুল কুরআন বিভাগ
• কিতাব বিভাগ
• বাংলা, ইংরেজি ও গণিত সমন্বয় শাখা</div>
      </div>
      <div class="bg-white p-6 rounded-2xl border shadow-sm space-y-2">
        <h3 class="text-lg font-bold text-emerald-800 border-b pb-2">পরিচালনা কমিটি</h3>
        <div id="pub-committee" class="text-sm text-slate-600 leading-relaxed whitespace-pre-line">এডমিন সেটিংস থেকে কমিটির তালিকা যুক্ত করুন।</div>
      </div>
    </div>
  </div>

  <!-- দান ও চাঁদা -->
  <div id="page-donate" class="pub-page hidden bg-white p-6 rounded-2xl border shadow-sm space-y-5">
    <h2 class="text-2xl font-bold text-emerald-800 border-b pb-2">মাদ্রাসায় দান ও মাসিক চাঁদা প্রদান</h2>
    <div class="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl space-y-2 text-sm">
      <p class="font-bold text-emerald-900">পেমেন্ট করার নম্বরসমূহ (Send Money / Payment):</p>
      <div class="grid md:grid-cols-3 gap-2">
        <div class="bg-white p-2.5 rounded-xl border flex justify-between items-center"><span><b>বিকাশ:</b> <span class="pay-bkash">সেটিংস থেকে যোগ করুন</span></span><button type="button" onclick="app.copyPay('bkash')" class="text-xs bg-pink-600 text-white px-2 py-1 rounded">কপি</button></div>
        <div class="bg-white p-2.5 rounded-xl border flex justify-between items-center"><span><b>নগদ:</b> <span class="pay-nagad">সেটিংস থেকে যোগ করুন</span></span><button type="button" onclick="app.copyPay('nagad')" class="text-xs bg-orange-600 text-white px-2 py-1 rounded">কপি</button></div>
        <div class="bg-white p-2.5 rounded-xl border flex justify-between items-center"><span><b>রকেট:</b> <span class="pay-rocket">সেটিংস থেকে যোগ করুন</span></span><button type="button" onclick="app.copyPay('rocket')" class="text-xs bg-purple-700 text-white px-2 py-1 rounded">কপি</button></div>
      </div>
      <div id="don-gateway-wrap" class="hidden pt-1"><a id="don-gateway-link" target="_blank" class="inline-block bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-bold">সরাসরি অনলাইন পেমেন্ট লিংক দিয়ে দিন</a></div>
    </div>
    <form id="donate-form" class="grid md:grid-cols-2 gap-3 text-sm">
      <input id="don-pub-name" required type="text" placeholder="দাতার পূর্ণ নাম *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="don-pub-phone" required type="tel" placeholder="মোবাইল নাম্বার *" class="border rounded-xl px-3.5 py-2.5" />
      <select id="don-pub-type" class="border rounded-xl px-3.5 py-2.5 bg-white"><option>মাসিক চাঁদা</option><option>সাধারণ দান</option><option>লিল্লাহ বোর্ডিং / এতিম ফান্ড</option><option>যাকাত / ফিতরা</option><option>মাদ্রাসা নির্মাণ ফান্ড</option></select>
      <input id="don-pub-amount" required type="number" min="10" placeholder="টাকার পরিমাণ *" class="border rounded-xl px-3.5 py-2.5" />
      <select id="don-pub-method" class="border rounded-xl px-3.5 py-2.5 bg-white"><option>বিকাশ (bKash)</option><option>নগদ (Nagad)</option><option>রকেট (Rocket)</option></select>
      <input id="don-pub-sender" required type="tel" placeholder="যে নম্বর থেকে টাকা পাঠিয়েছেন *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="don-pub-trx" required type="text" placeholder="ট্রানজেকশন আইডি (TrxID) *" class="border rounded-xl px-3.5 py-2.5 md:col-span-2" />
      <button type="submit" class="md:col-span-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl shadow">দান ও পেমেন্ট তথ্য জমা দিন</button>
    </form>
    <div id="donate-receipt"></div>
  </div>

  <!-- ফলাফল -->
  <div id="page-result" class="pub-page hidden bg-white p-6 rounded-2xl border shadow-sm space-y-4">
    <h2 class="text-2xl font-bold text-emerald-800 border-b pb-2">অনলাইন পরীক্ষার ফলাফল অনুসন্ধান</h2>
    <div class="grid md:grid-cols-3 gap-3 no-print">
      <input id="res-search-roll" type="text" placeholder="রোল নাম্বার লিখুন" class="border rounded-xl px-4 py-2.5 text-sm" />
      <input id="res-search-dakhila" type="text" placeholder="দাখিলা নাম্বার লিখুন" class="border rounded-xl px-4 py-2.5 text-sm" />
      <button onclick="app.searchResult()" class="bg-emerald-700 text-white font-bold rounded-xl px-5 py-2.5 text-sm">ফলাফল খুঁজুন</button>
    </div>
    <div id="result-output"></div>
  </div>

  <!-- মাসিক বেতন -->
  <div id="page-fees" class="pub-page hidden bg-white p-6 rounded-2xl border shadow-sm space-y-5">
    <h2 class="text-2xl font-bold text-emerald-800 border-b pb-2">শিক্ষার্থীর মাসিক বেতন ও বোর্ডিং ফি প্রদান</h2>
    <div class="bg-blue-50 border border-blue-200 p-4 rounded-2xl space-y-2 text-sm">
      <p class="font-bold text-blue-900">পেমেন্ট নম্বরসমূহ (প্রতি মাসের ৫ তারিখের মধ্যে পরিশোধ করুন):</p>
      <div class="grid md:grid-cols-3 gap-2">
        <div class="bg-white p-2.5 rounded-xl border flex justify-between items-center"><span><b>বিকাশ:</b> <span class="pay-bkash">সেটিংস থেকে যোগ করুন</span></span><button type="button" onclick="app.copyPay('bkash')" class="text-xs bg-pink-600 text-white px-2 py-1 rounded">কপি</button></div>
        <div class="bg-white p-2.5 rounded-xl border flex justify-between items-center"><span><b>নগদ:</b> <span class="pay-nagad">সেটিংস থেকে যোগ করুন</span></span><button type="button" onclick="app.copyPay('nagad')" class="text-xs bg-orange-600 text-white px-2 py-1 rounded">কপি</button></div>
        <div class="bg-white p-2.5 rounded-xl border flex justify-between items-center"><span><b>রকেট:</b> <span class="pay-rocket">সেটিংস থেকে যোগ করুন</span></span><button type="button" onclick="app.copyPay('rocket')" class="text-xs bg-purple-700 text-white px-2 py-1 rounded">কপি</button></div>
      </div>
    </div>
    <form id="fee-form" class="grid md:grid-cols-2 gap-3 text-sm">
      <input id="fee-name" required type="text" placeholder="শিক্ষার্থীর নাম *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="fee-dakhila" required type="text" placeholder="দাখিলা নাম্বার *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="fee-roll" required type="text" placeholder="রোল নাম্বার *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="fee-class" required type="text" placeholder="বিভাগ / জামাত *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="fee-month" required type="text" placeholder="মাসের নাম ও সাল (যেমন: ডিসেম্বর ২০২৬) *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="fee-amount" required type="number" min="1" placeholder="টাকার পরিমাণ *" class="border rounded-xl px-3.5 py-2.5" />
      <select id="fee-method" class="border rounded-xl px-3.5 py-2.5 bg-white"><option>বিকাশ (bKash)</option><option>নগদ (Nagad)</option><option>রকেট (Rocket)</option></select>
      <input id="fee-sender" required type="tel" placeholder="প্রেরকের মোবাইল নম্বর *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="fee-trx" required type="text" placeholder="ট্রানজেকশন আইডি (TrxID) *" class="border rounded-xl px-3.5 py-2.5 md:col-span-2" />
      <button type="submit" class="md:col-span-2 bg-blue-700 hover:bg-blue-800 text-white font-bold py-3 rounded-xl shadow">মাসিক বেতন জমা দিন</button>
    </form>
    <div id="fee-receipt"></div>
    <div class="pt-4 border-t space-y-3 no-print">
      <h3 class="font-bold text-slate-800">বেতন জমার অবস্থা যাচাই করুন</h3>
      <div class="grid md:grid-cols-3 gap-2">
        <input id="fee-chk-roll" type="text" placeholder="রোল নাম্বার" class="border rounded-xl px-3 py-2 text-sm" />
        <input id="fee-chk-dakhila" type="text" placeholder="দাখিলা নাম্বার" class="border rounded-xl px-3 py-2 text-sm" />
        <button onclick="app.checkFeeStatus()" class="bg-slate-800 text-white rounded-xl px-4 py-2 text-sm font-bold">যাচাই করুন</button>
      </div>
      <div id="fee-status-out" class="text-sm"></div>
    </div>
  </div>

  <!-- অনলাইন ভর্তি কন্টেইনার -->
  <div id="page-admission" class="pub-page hidden"></div>

  <!-- তথ্য সংশোধন আবেদন -->
  <div id="page-correction" class="pub-page hidden bg-white p-6 rounded-2xl border shadow-sm space-y-4">
    <h2 class="text-2xl font-bold text-emerald-800 border-b pb-2">শিক্ষার্থীর ভুল তথ্য সংশোধনের আবেদন</h2>
    <p class="text-xs md:text-sm text-slate-600">নামের বানান, পিতা-মাতার নাম, জন্ম তারিখ বা অন্য কোনো তথ্য ভুল থাকলে নিচের ফর্মটি পূরণ করে আবেদন করুন।</p>
    <form id="correction-form" class="grid md:grid-cols-2 gap-3 text-sm">
      <input id="cor-name" required type="text" placeholder="শিক্ষার্থীর বর্তমান নাম *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="cor-dakhila" required type="text" placeholder="দাখিলা নাম্বার *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="cor-roll" required type="text" placeholder="রোল নাম্বার *" class="border rounded-xl px-3.5 py-2.5" />
      <select id="cor-field" class="border rounded-xl px-3.5 py-2.5 bg-white">
        <option>শিক্ষার্থীর নাম</option><option>পিতার নাম</option><option>মাতার নাম</option><option>জন্ম তারিখ / বয়স</option><option>ঠিকানা</option><option>অভিভাবকের মোবাইল</option><option>বিভাগ / শ্রেণি</option><option>অন্যান্য তথ্য</option>
      </select>
      <input id="cor-wrong" required type="text" placeholder="বর্তমানে ভুল যা লেখা আছে *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="cor-correct" required type="text" placeholder="সঠিক তথ্য যা হবে *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="cor-phone" required type="tel" placeholder="যোগাযোগের মোবাইল নাম্বার *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="cor-note" type="text" placeholder="কারণ বা মন্তব্য (ঐচ্ছিক)" class="border rounded-xl px-3.5 py-2.5" />
      <button type="submit" class="md:col-span-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl">সংশোধন আবেদন জমা দিন</button>
    </form>
  </div>

  <!-- যোগাযোগ -->
  <div id="page-contact" class="pub-page hidden grid md:grid-cols-2 gap-6 bg-gradient-to-r from-emerald-900 to-blue-950 text-white p-6 md:p-8 rounded-3xl shadow-lg">
    <div class="space-y-3">
      <h2 class="text-2xl font-bold text-amber-300">যোগাযোগ ও সোশ্যাল মিডিয়া</h2>
      <p class="text-sm text-emerald-100"><b>ঠিকানা:</b> <span id="pub-address">বন্দর, চট্টগ্রাম, বাংলাদেশ</span></p>
      <p class="text-sm text-emerald-100"><b>মোবাইল:</b> <span id="pub-phone">সেটিংস থেকে যোগ করুন</span></p>
      <p class="text-sm text-emerald-100"><b>ইমেইল:</b> <span id="pub-email">info@ehyaululum.edu.bd</span></p>
      <div class="flex flex-wrap gap-3 pt-2">
        <a id="pub-fb" href="https://facebook.com" target="_blank" class="bg-blue-600 px-4 py-2 rounded-xl text-sm font-bold">সরাসরি ফেসবুক পেজ</a>
        <a id="pub-wa" href="https://wa.me/8801700000000" target="_blank" class="bg-green-500 text-slate-900 px-4 py-2 rounded-xl text-sm font-bold">সরাসরি হোয়াটসঅ্যাপ</a>
      </div>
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
