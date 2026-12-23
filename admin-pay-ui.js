export const adminPaymentsHTML = `
  <div id="tab-payments" class="admin-tab hidden space-y-4">
    <div class="bg-white p-3 rounded-2xl border flex flex-wrap gap-2 text-xs">
      <button id="pay-btn-class" onclick="app.switchPayTab('class')" class="px-3.5 py-2 rounded-xl font-bold bg-emerald-700 text-white">📚 বিভাগ ও জামাত ভিত্তিক বেতন</button>
      <button id="pay-btn-don" onclick="app.switchPayTab('don')" class="px-3.5 py-2 rounded-xl font-bold bg-slate-100 text-slate-700">🤲 হাতে নগদ ও ব্যাংক চাঁদা</button>
      <button id="pay-btn-verify" onclick="app.switchPayTab('verify')" class="px-3.5 py-2 rounded-xl font-bold bg-slate-100 text-slate-700">🌐 অনলাইন যাচাই <span id="pay-v-badge" class="ml-1 bg-amber-400 text-slate-900 px-1.5 rounded-full">0</span></button>
      <button id="pay-btn-set" onclick="app.switchPayTab('set')" class="px-3.5 py-2 rounded-xl font-bold bg-slate-100 text-slate-700">⚙️ বেতন ও রশিদ সেটিংস</button>
    </div>

    <div id="pay-panel-class" class="bg-white p-4 rounded-2xl border space-y-4">
      <div class="flex flex-wrap justify-between items-center gap-2 border-b pb-2.5">
        <div><h3 class="font-bold text-base md:text-lg text-emerald-800">💳 বিভাগ ও জামাত অনুযায়ী বেতন আদায় ও ইতিহাস</h3><p class="text-xs text-slate-500">নির্বাচিত সময়কাল: <b id="pay-cur-my-label" class="text-blue-800">ডিসেম্বর ২০২৬</b></p></div>
        <button onclick="app.openMonthYearModal()" class="bg-blue-700 hover:bg-blue-800 text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm">📅 মাস ও সাল পরিবর্তন করুন</button>
      </div>
      <div id="pay-dept-view" class="grid grid-cols-2 md:grid-cols-4 gap-3"></div>
      <div id="pay-class-view" class="hidden space-y-3">
        <div class="flex items-center gap-2"><button onclick="app.showPayDepts()" class="bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold">← বিভাগ সমূহ</button><h4 id="pay-sel-dept-title" class="font-bold text-base text-emerald-800"></h4></div>
        <div id="pay-class-grid" class="grid grid-cols-2 md:grid-cols-4 gap-3"></div>
      </div>
      <div id="pay-stu-view" class="hidden space-y-4">
        <div class="flex flex-wrap justify-between items-center gap-2"><div class="flex items-center gap-2"><button onclick="app.backToPayClasses()" class="bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold">← জামাত সমূহ</button><h4 id="pay-sel-cls-title" class="font-bold text-base text-blue-900"></h4></div><span id="pay-cls-summary" class="text-xs bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full font-semibold"></span></div>
        <div class="overflow-x-auto"><table class="w-full min-w-[620px] text-xs text-left border"><thead class="bg-slate-100 border-b"><tr><th class="p-2">ফরম/রোল</th><th class="p-2">শিক্ষার্থীর নাম</th><th class="p-2">নির্ধারিত বেতন</th><th class="p-2">অবস্থা (রশিদ ও তারিখ)</th><th class="p-2">অ্যাকশন</th></tr></thead><tbody id="pay-stu-tbody"></tbody></table></div>
        <div class="pt-3 border-t space-y-2"><h5 class="font-bold text-sm text-emerald-800">📜 এই জামাতের বেতন আদায়ের সম্পূর্ণ ইতিহাস</h5><div class="overflow-x-auto"><table class="w-full min-w-[620px] text-xs text-left border"><thead class="bg-slate-100 border-b"><tr><th class="p-2">তারিখ ও রশিদ নং</th><th class="p-2">শিক্ষার্থী</th><th class="p-2">মাস ও সাল</th><th class="p-2">টাকা ও মাধ্যম</th><th class="p-2">আদায়কারীর স্বাক্ষর</th><th class="p-2">রশিদ/মুছুন</th></tr></thead><tbody id="pay-cls-history-tbody"></tbody></table></div></div>
      </div>
    </div>

    <div id="pay-panel-don" class="hidden bg-white p-4 rounded-2xl border space-y-4">
      <h3 class="font-bold text-lg text-emerald-800">🤲 হাতে নগদ ও ব্যাংক দান / চাঁদা এন্ট্রি</h3>
      <form id="cash-don-form" class="bg-slate-50 p-4 rounded-xl border grid md:grid-cols-4 gap-2.5 text-xs">
        <input id="cdon-receipt" required type="text" placeholder="রশিদ নং *" class="border rounded-lg px-2.5 py-2 bg-white" />
        <div><label class="text-[10px] text-slate-500">আদায়ের তারিখ *</label><input id="cdon-date" required type="date" class="w-full border rounded-lg px-2 py-1.5 bg-white" /></div>
        <input id="cdon-name" required type="text" placeholder="দাতার নাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
        <input id="cdon-phone" type="tel" placeholder="মোবাইল নাম্বার" class="border rounded-lg px-2.5 py-2 bg-white" />
        <select id="cdon-type" class="border rounded-lg px-2.5 py-2 bg-white"><option>মাসিক চাঁদা</option><option>সাধারণ দান</option><option>আজীবন দাতা চাঁদা</option><option>লিল্লাহ বোর্ডিং</option><option>যাকাত / ফিতরা</option></select>
        <select id="cdon-method" class="border rounded-lg px-2.5 py-2 bg-white"><option>হাতে নগদ</option><option>ব্যাংক একাউন্ট</option><option>বিকাশ</option><option>নগদ</option><option>রকেট</option></select>
        <select id="cdon-month" class="border rounded-lg px-2.5 py-2 bg-white"><option>এককালীন</option><option>জানুয়ারি</option><option>ফেব্রুয়ারি</option><option>মার্চ</option><option>এপ্রিল</option><option>মে</option><option>জুন</option><option>জুলাই</option><option>আগস্ট</option><option>সেপ্টেম্বর</option><option>অক্টোবর</option><option>নভেম্বর</option><option>ডিসেম্বর</option></select>
        <input id="cdon-year" required value="২০২৬" placeholder="সাল *" class="border rounded-lg px-2.5 py-2 bg-white" />
        <input id="cdon-amount" required type="number" min="1" placeholder="টাকার পরিমাণ *" class="border rounded-lg px-2.5 py-2 bg-white" />
        <input id="cdon-collector" required type="text" placeholder="আদায়কারীর নাম ও স্বাক্ষর *" class="border rounded-lg px-2.5 py-2 bg-white" />
        <button type="submit" class="md:col-span-2 bg-emerald-700 text-white font-bold py-2 rounded-xl">সংরক্ষণ ও রশিদ প্রিন্ট</button>
      </form>
      <div class="overflow-x-auto"><table class="w-full min-w-[620px] text-xs text-left border"><thead class="bg-slate-100 border-b"><tr><th class="p-2">তারিখ ও রশিদ</th><th class="p-2">দাতা</th><th class="p-2">খাত ও মাধ্যম</th><th class="p-2">টাকা</th><th class="p-2">আদায়কারীর স্বাক্ষর</th><th class="p-2">রশিদ/মুছুন</th></tr></thead><tbody id="cash-don-history"></tbody></table></div>
    </div>

    <div id="pay-panel-verify" class="hidden space-y-4">
      <div class="bg-white p-4 rounded-2xl border space-y-2"><h3 class="font-bold text-blue-900">অনলাইন ও ব্যাংক মাসিক বেতন যাচাই</h3><div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">নাম</th><th class="p-2">মাস/শ্রেণি</th><th class="p-2">টাকা ও মাধ্যম/TrxID</th><th class="p-2">অবস্থা</th><th class="p-2">অ্যাকশন</th></tr></thead><tbody id="fee-adm-body"></tbody></table></div></div>
      <div class="bg-white p-4 rounded-2xl border space-y-2"><h3 class="font-bold text-emerald-800">অনলাইন ও ব্যাংক দান যাচাই</h3><div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">দাতা</th><th class="p-2">খাত</th><th class="p-2">টাকা ও মাধ্যম/TrxID</th><th class="p-2">অবস্থা</th><th class="p-2">অ্যাকশন</th></tr></thead><tbody id="don-adm-body"></tbody></table></div></div>
    </div>

    <div id="pay-panel-set" class="hidden bg-white p-4 rounded-2xl border space-y-3">
      <h3 class="font-bold text-lg text-emerald-800">⚙️ বেতন ও রশিদের যাবতীয় সেটিংস</h3>
      <form id="pay-settings-form" class="space-y-3 text-xs">
        <div class="grid md:grid-cols-3 gap-2">
          <div><label>মাসিক বেতনের শেষ তারিখ</label><input id="pset-due-day" type="text" placeholder="প্রতি মাসের ৫ তারিখ" class="w-full border rounded-xl px-3 py-2 mt-0.5" /></div>
          <div><label>ডিফল্ট নির্ধারিত বেতন</label><input id="pset-def-fee" type="number" placeholder="1000" class="w-full border rounded-xl px-3 py-2 mt-0.5" /></div>
          <div><label>ডিফল্ট আদায়কারীর নাম / স্বাক্ষর</label><input id="pset-collector" type="text" placeholder="মাওলানা আব্দুল করিম" class="w-full border rounded-xl px-3 py-2 mt-0.5" /></div>
          <div><label>রশিদ প্রিফিক্স</label><input id="pset-rec-prefix" type="text" placeholder="R-" class="w-full border rounded-xl px-3 py-2 mt-0.5" /></div>
          <div><label>পরবর্তী রশিদ নাম্বার</label><input id="pset-next-rec" type="number" placeholder="101" class="w-full border rounded-xl px-3 py-2 mt-0.5" /></div>
          <div><label>রশিদের নিচে বিশেষ নোট</label><input id="pset-note" type="text" placeholder="রশিদটি সংরক্ষণ করুন" class="w-full border rounded-xl px-3 py-2 mt-0.5" /></div>
        </div>
        <button type="submit" class="bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-xl">বেতন ও রশিদ সেটিংস সেভ করুন</button>
      </form>
    </div>
  </div>

  <div id="month-year-modal" class="fixed inset-0 bg-black/50 z-50 hidden flex items-center justify-center p-4">
    <div class="bg-white w-full max-w-sm rounded-2xl p-5 space-y-4 text-xs">
      <div class="flex justify-between items-center border-b pb-2"><h4 class="font-bold text-base text-blue-900">📅 মাস ও সাল নির্বাচন করুন</h4><button onclick="document.getElementById('month-year-modal').classList.add('hidden')" class="font-bold text-slate-500">✕</button></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="font-bold">মাস</label><select id="my-month-sel" class="w-full border rounded-xl px-3 py-2 mt-1 bg-white"><option>জানুয়ারি</option><option>ফেব্রুয়ারি</option><option>মার্চ</option><option>এপ্রিল</option><option>মে</option><option>জুন</option><option>জুলাই</option><option>আগস্ট</option><option>সেপ্টেম্বর</option><option>অক্টোবর</option><option>নভেম্বর</option><option>ডিসেম্বর</option></select></div>
        <div><label class="font-bold">সাল</label><input id="my-year-sel" type="text" value="২০২৬" class="w-full border rounded-xl px-3 py-2 mt-1" /></div>
      </div>
      <button onclick="app.applyMonthYear()" class="w-full bg-blue-700 text-white font-bold py-2.5 rounded-xl">নিশ্চিত করুন</button>
    </div>
  </div>

  <div id="cash-fee-modal" class="fixed inset-0 bg-black/60 z-50 hidden flex items-center justify-center p-4">
    <form id="cash-fee-form" class="bg-white w-full max-w-md rounded-2xl p-5 space-y-3 text-xs max-h-[92vh] overflow-y-auto">
      <div class="flex justify-between items-center border-b pb-2"><h4 class="font-bold text-base text-emerald-800">💵 নগদ / ব্যাংক বেতন আদায়</h4><button type="button" onclick="document.getElementById('cash-fee-modal').classList.add('hidden')" class="font-bold text-slate-500">✕</button></div>
      <p id="cf-stu-info" class="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl font-semibold text-emerald-900"></p>
      <input id="cf-stu-id" type="hidden" /><input id="cf-dept" type="hidden" /><input id="cf-class" type="hidden" />
      <div class="grid grid-cols-2 gap-2">
        <div><label>রশিদ নং *</label><input id="cf-receipt" required type="text" class="w-full border rounded-lg px-2.5 py-2 mt-0.5" /></div>
        <div><label>আদায়ের তারিখ *</label><input id="cf-date" required type="date" class="w-full border rounded-lg px-2 py-1.5 mt-0.5" /></div>
        <div><label>মাস *</label><select id="cf-month" class="w-full border rounded-lg px-2 py-2 mt-0.5 bg-white"><option>জানুয়ারি</option><option>ফেব্রুয়ারি</option><option>মার্চ</option><option>এপ্রিল</option><option>মে</option><option>জুন</option><option>জুলাই</option><option>আগস্ট</option><option>সেপ্টেম্বর</option><option>অক্টোবর</option><option>নভেম্বর</option><option>ডিসেম্বর</option></select></div>
        <div><label>সাল *</label><input id="cf-year" required type="text" class="w-full border rounded-lg px-2.5 py-2 mt-0.5" /></div>
        <div><label>টাকার পরিমাণ *</label><input id="cf-amount" required type="number" min="1" class="w-full border rounded-lg px-2.5 py-2 mt-0.5" /></div>
        <div><label>আদায়ের মাধ্যম *</label><select id="cf-method" class="w-full border rounded-lg px-2 py-2 mt-0.5 bg-white"><option>হাতে নগদ</option><option>ব্যাংক একাউন্ট</option><option>বিকাশ</option><option>নগদ</option><option>রকেট</option></select></div>
      </div>
      <div><label>আদায়কারীর নাম / স্বাক্ষর *</label><input id="cf-collector" required type="text" placeholder="নাম টাইপ করুন *" class="w-full border rounded-lg px-2.5 py-2 mt-0.5" /></div>
      <input id="cf-note" type="text" placeholder="মন্তব্য (ঐচ্ছিক)" class="w-full border rounded-lg px-2.5 py-2" />
      <button type="submit" class="w-full bg-emerald-700 text-white font-bold py-2.5 rounded-xl shadow">সংরক্ষণ ও রশিদ প্রিন্ট করুন</button>
    </form>
  </div>

  <div id="stu-fee-hist-modal" class="fixed inset-0 bg-black/50 z-50 hidden flex items-center justify-center p-4">
    <div class="bg-white w-full max-w-lg rounded-2xl p-5 space-y-3 text-xs max-h-[85vh] overflow-y-auto">
      <div class="flex justify-between items-center border-b pb-2"><h4 id="sfh-title" class="font-bold text-base text-blue-900">বেতনের ইতিহাস</h4><button onclick="document.getElementById('stu-fee-hist-modal').classList.add('hidden')" class="font-bold text-slate-500">✕</button></div>
      <div id="sfh-body" class="space-y-1.5"></div>
    </div>
  </div>
`;
