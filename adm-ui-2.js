export const admUI2 = `
    <div id="tab-attendance" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-4">
      <h3 class="font-bold text-lg text-emerald-800">🙋 শিক্ষার্থীদের দৈনিক হাজিরা</h3>
      <div class="grid md:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-xl border text-xs">
        <input id="att-date" type="date" class="border rounded-lg px-2.5 py-2 bg-white" />
        <select id="att-dept" onchange="app.fillAttClasses()" class="border rounded-lg px-2.5 py-2 bg-white"></select>
        <select id="att-class" class="border rounded-lg px-2.5 py-2 bg-white"></select>
        <button onclick="app.loadAttSheet()" class="bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold">ছাত্র তালিকা আনুন</button>
      </div>
      <div id="att-sheet-area" class="space-y-3"></div>
      <div class="pt-3 border-t space-y-2"><h4 class="font-bold text-sm text-slate-700">সাম্প্রতিক হাজিরা রিপোর্ট</h4><div id="att-history-body" class="space-y-1.5 text-xs"></div></div>
    </div>

    <div id="tab-teachers" class="admin-tab hidden space-y-4">
      <div class="bg-white p-4 rounded-2xl border space-y-3">
        <h3 class="font-bold text-lg text-emerald-800">👨‍🏫 শিক্ষক ম্যানেজমেন্ট</h3>
        <form id="teacher-form" class="grid md:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-xl border text-xs">
          <input id="tch-name" required type="text" placeholder="শিক্ষকের নাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <input id="tch-role" required type="text" placeholder="পদবি (মুহাদ্দিস/মুদাররিস) *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <input id="tch-father" required type="text" placeholder="পিতার নাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <input id="tch-mother" required type="text" placeholder="মাতার নাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <input id="tch-phone" required type="tel" placeholder="মোবাইল নাম্বার *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <input id="tch-nid" required type="text" placeholder="জন্ম নিবন্ধন / NID *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <select id="tch-res" class="border rounded-lg px-2.5 py-2 bg-white"><option>আবাসিক</option><option>অনাবাসিক</option></select>
          <input id="tch-salary" required type="number" placeholder="মাসিক বেতন *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <select id="tch-div" required class="border rounded-lg px-2.5 py-2 bg-white"></select>
          <select id="tch-dist" required class="border rounded-lg px-2.5 py-2 bg-white"></select>
          <select id="tch-thana" required class="border rounded-lg px-2.5 py-2 bg-white"></select>
          <input id="tch-po" required type="text" placeholder="পোস্ট অফিস *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <input id="tch-vill" required type="text" placeholder="গ্রাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <input id="tch-email" type="email" placeholder="ইমেইল (সহকারী এডমিনের জন্য)" class="border rounded-lg px-2.5 py-2 bg-white" />
          <div class="flex items-center gap-2 bg-white border rounded-lg px-2 py-1"><span class="text-slate-500">ছবি:</span><input id="tch-photo" type="file" accept="image/*" class="text-xs w-full" /></div>
          <button type="submit" class="bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold">শিক্ষক যোগ করুন</button>
        </form>
        <div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">ছবি ও নাম</th><th class="p-2">পদবি ও ধরন</th><th class="p-2">ঠিকানা</th><th class="p-2">মোবাইল ও NID</th><th class="p-2">অ্যাকশন</th></tr></thead><tbody id="tch-list-body"></tbody></table></div>
      </div>
      <div class="bg-white p-4 rounded-2xl border space-y-2"><h4 class="font-bold text-purple-900">📅 শিক্ষকদের ছুটি ও অ্যাক্টিভিটি রিপোর্ট</h4><div id="tch-leaves-list" class="space-y-2 text-xs"></div></div>
    </div>

    <div id="tab-leave" class="admin-tab hidden bg-white p-5 rounded-2xl border space-y-4">
      <h3 class="font-bold text-lg text-purple-900">⏸️ আমার ছুটি ও অ্যাপ অ্যাক্টিভিটি</h3>
      <p id="my-leave-status-box" class="p-3 rounded-xl border text-sm font-bold"></p>
      <form id="my-leave-form" class="grid md:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border text-xs">
        <select id="lv-type" class="border rounded-lg px-3 py-2 bg-white"><option>সাপ্তাহিক ছুটি</option><option>মাসিক ছুটি</option><option>অসুস্থতা / পারিবারিক ছুটি</option><option>অন্যান্য ছুটি</option></select>
        <input id="lv-note" required type="text" placeholder="ছুটির কারণ সংক্ষেপে লিখুন *" class="border rounded-lg px-3 py-2 bg-white" />
        <div><label>শুরুর তারিখ:</label><input id="lv-from" required type="date" class="w-full border rounded-lg px-3 py-2 bg-white" /></div>
        <div><label>শেষের তারিখ:</label><input id="lv-to" required type="date" class="w-full border rounded-lg px-3 py-2 bg-white" /></div>
        <button type="submit" class="bg-amber-600 text-white font-bold py-2.5 rounded-xl">ছুটিতে যান (অ্যাক্টিভিটি বন্ধ করুন)</button>
        <button type="button" onclick="app.returnFromLeave()" class="bg-emerald-700 text-white font-bold py-2.5 rounded-xl">পুনরায় অ্যাক্টিভ হন (কাজে ফিরুন)</button>
      </form>
    </div>

    <div id="tab-results" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-4">
      <h3 class="font-bold text-lg text-emerald-800">🏆 বিষয়ভিত্তিক পরীক্ষার ফলাফল তৈরি ও প্রকাশ</h3>
      <div class="bg-slate-50 p-4 rounded-xl border space-y-3 text-xs">
        <div class="grid md:grid-cols-4 gap-2">
          <input id="rb-year" type="text" value="২০২৬" placeholder="পরীক্ষার সাল *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <select id="rb-type" class="border rounded-lg px-2.5 py-2 bg-white"><option>১ম সাময়িক পরীক্ষা</option><option>২য় সাময়িক পরীক্ষা</option><option>বার্ষিক পরীক্ষা</option><option>নির্বাচনী পরীক্ষা</option></select>
          <select id="rb-dept" onchange="app.fillRbClasses()" class="border rounded-lg px-2.5 py-2 bg-white"></select>
          <select id="rb-class" onchange="app.loadSubjectTemplate()" class="border rounded-lg px-2.5 py-2 bg-white"></select>
        </div>
        <div class="bg-white p-3 rounded-xl border space-y-2">
          <p class="font-bold text-blue-900">ধাপ ১: পরীক্ষার বিষয়সমূহ যুক্ত করুন</p>
          <div class="flex flex-wrap gap-2">
            <input id="rb-sub-name" type="text" placeholder="বিষয়ের নাম (যেমন: কুরআন)" class="border rounded-lg px-2.5 py-1.5 flex-1 min-w-[150px]" />
            <input id="rb-sub-full" type="number" value="100" placeholder="পূর্ণমান" class="border rounded-lg px-2.5 py-1.5 w-24" />
            <button type="button" onclick="app.addResultSubject()" class="bg-blue-700 text-white px-3 py-1.5 rounded-lg font-bold">+ বিষয় যোগ</button>
            <button type="button" onclick="app.saveSubjectTemplate()" class="bg-slate-700 text-white px-3 py-1.5 rounded-lg">টেমপ্লেট সেভ</button>
          </div>
          <div id="rb-subjects-chips" class="flex flex-wrap gap-1.5"></div>
        </div>
        <form id="result-form" class="bg-white p-3 rounded-xl border space-y-3">
          <p class="font-bold text-emerald-800">ধাপ ২: শিক্ষার্থীর তথ্য ও বিষয়ভিত্তিক নম্বর দিন</p>
          <div class="grid md:grid-cols-4 gap-2">
            <input id="res-dakhila" onblur="app.autofillStudentByForm()" required type="text" placeholder="ফরম নং / দাখিলা *" class="border rounded-lg px-2.5 py-2" />
            <input id="res-roll" required type="text" placeholder="রোল নং *" class="border rounded-lg px-2.5 py-2" />
            <input id="res-name" required type="text" placeholder="শিক্ষার্থীর নাম *" class="border rounded-lg px-2.5 py-2" />
            <input id="res-merit" type="text" placeholder="মেধা স্থান (যেমন: ১ম)" class="border rounded-lg px-2.5 py-2" />
          </div>
          <div id="rb-marks-inputs" class="grid sm:grid-cols-2 md:grid-cols-3 gap-2"></div>
          <div class="flex flex-wrap items-center justify-between gap-2 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200">
            <span id="rb-live-calc" class="font-bold text-emerald-900">মোট: ০ / ০ | গড়: ০</span>
            <button type="submit" class="bg-emerald-700 text-white px-5 py-2 rounded-xl font-bold">ফলাফল প্রকাশ করুন</button>
          </div>
        </form>
      </div>
      <div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">সাল/পরীক্ষা/জামাত</th><th class="p-2">নাম ও ফরম/রোল</th><th class="p-2">মোট ও গড়</th><th class="p-2">মেধা ও গ্রেড</th><th class="p-2">মুছুন</th></tr></thead><tbody id="res-list-body"></tbody></table></div>
    </div>
`;
