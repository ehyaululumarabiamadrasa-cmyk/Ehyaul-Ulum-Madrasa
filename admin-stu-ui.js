import { adminStuModalsHTML } from "./admin-stu-modals.js";

export const adminStudentsHTML = `
  <div id="tab-students" class="admin-tab hidden space-y-4">
    <div class="bg-white p-3 rounded-2xl border flex flex-wrap gap-2 text-xs">
      <button id="st-mbtn-active" onclick="app.switchStuMode('active')" class="px-3.5 py-2 rounded-xl font-bold bg-emerald-700 text-white">📚 অধ্যয়নরত শিক্ষার্থী</button>
      <button id="st-mbtn-farewell" onclick="app.switchStuMode('farewell')" class="px-3.5 py-2 rounded-xl font-bold bg-slate-100 text-slate-700">🎓 বিদায়ী ছাত্র</button>
      <button id="st-mbtn-expelled" onclick="app.switchStuMode('expelled')" class="px-3.5 py-2 rounded-xl font-bold bg-slate-100 text-slate-700">🚫 কর্তনকৃত শিক্ষার্থী</button>
    </div>

    <div id="stu-mode-active" class="space-y-4">
      <div class="bg-white p-4 rounded-2xl border space-y-3">
        <div class="flex flex-wrap justify-between items-center gap-2">
          <h3 class="font-bold text-emerald-800">🔍 শিক্ষার্থী অনুসন্ধান ও শিক্ষাবর্ষ/বিভাগ/জেলা/থানা ফিল্টার</h3>
          <span id="stu-filter-count" class="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full font-bold">মোট: ০ জন</span>
        </div>
        <div class="grid md:grid-cols-6 gap-2 text-xs">
          <input id="stu-search" oninput="app.renderFilteredStudents()" type="text" placeholder="নাম (রমজান) বা ফরম নং..." class="border rounded-xl px-3 py-2 md:col-span-2" />
          <input id="stu-flt-year" oninput="app.renderFilteredStudents()" type="text" placeholder="শিক্ষাবর্ষ (২০২৪/২০২৬)" class="border rounded-xl px-3 py-2" />
          <select id="stu-flt-div" class="border rounded-xl px-2.5 py-2 bg-white"></select>
          <select id="stu-flt-dist" class="border rounded-xl px-2.5 py-2 bg-white"></select>
          <select id="stu-flt-thana" onchange="app.renderFilteredStudents()" class="border rounded-xl px-2.5 py-2 bg-white"></select>
        </div>
        <div id="stu-global-results" class="hidden overflow-x-auto pt-2 border-t"></div>
      </div>

      <div id="stu-dept-view" class="bg-white p-4 rounded-2xl border space-y-4">
        <div class="flex flex-wrap justify-between items-center gap-2 border-b pb-2">
          <h3 class="font-bold text-lg text-emerald-800">📚 বিভাগ সমূহ (বিভাগে ক্লিক করে জামাত দেখুন)</h3>
          <form id="add-dept-form" class="hidden flex gap-2"><input id="new-dept-name" required type="text" placeholder="নতুন বিভাগের নাম..." class="border rounded-lg px-2.5 py-1.5 text-xs" /><button type="submit" class="bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold">+ নতুন বিভাগ যোগ</button></form>
        </div>
        <div id="dept-cards-grid" class="grid grid-cols-2 md:grid-cols-4 gap-3"></div>
      </div>

      <div id="stu-class-view" class="hidden bg-white p-4 rounded-2xl border space-y-4">
        <div class="flex flex-wrap justify-between items-center gap-2 border-b pb-2">
          <div class="flex items-center gap-2"><button onclick="app.showDeptList()" class="bg-slate-100 hover:bg-slate-200 px-3 py-1 rounded-lg text-xs font-bold">← বিভাগ সমূহ</button><h3 id="sel-dept-title" class="font-bold text-lg text-emerald-800"></h3></div>
          <form id="add-class-form" class="flex gap-2"><input id="new-class-name" required type="text" placeholder="নতুন জামাত/শ্রেণির নাম..." class="border rounded-lg px-2.5 py-1.5 text-xs" /><button type="submit" class="bg-blue-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold">+ জামাত যোগ</button></form>
        </div>
        <p class="text-[11px] text-slate-500">জামাতের স্তর সাজাতে কার্ড টেনে (Drag) অথবা ⬆️ ⬇️ বাটনে ক্লিক করুন।</p>
        <div id="class-cards-grid" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3"></div>
      </div>

      <div id="stu-list-view" class="hidden bg-white p-4 rounded-2xl border space-y-4">
        <div class="flex flex-wrap justify-between items-center gap-2 border-b pb-2">
          <div class="flex items-center gap-2"><button onclick="app.backToClasses()" class="bg-slate-100 hover:bg-slate-200 px-3 py-1 rounded-lg text-xs font-bold">← জামাত সমূহ</button><h3 id="sel-class-title" class="font-bold text-base md:text-lg text-emerald-800"></h3></div>
          <div class="flex flex-wrap gap-2">
            <button onclick="app.openBulkIDCards()" class="bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1.5 rounded-xl text-xs font-bold">🪪 পুরো জামাতের আইডি কার্ড</button>
            <button onclick="app.openBulkPromote()" class="bg-purple-700 hover:bg-purple-800 text-white px-3 py-1.5 rounded-xl text-xs font-bold">🎓 পুরো জামাত প্রমোশন</button>
          </div>
        </div>
        <form id="student-form" class="bg-slate-50 p-4 rounded-xl border space-y-3 text-xs">
          <p class="font-bold text-emerald-900">নতুন বা পুরাতন শিক্ষার্থী যুক্ত করুন:</p>
          <div class="grid md:grid-cols-4 gap-2">
            <input id="stu-name" required type="text" placeholder="শিক্ষার্থীর নাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
            <input id="stu-father" required type="text" placeholder="পিতার নাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
            <input id="stu-mother" required type="text" placeholder="মাতার নাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
            <div><label class="text-[10px] text-slate-500">জন্ম তারিখ *</label><input id="stu-dob" required type="date" class="w-full border rounded-lg px-2 py-1.5 bg-white" /></div>
            <input id="stu-dakhila" required type="text" placeholder="ফরম নং / দাখিলা *" class="border rounded-lg px-2.5 py-2 bg-white" />
            <input id="stu-roll" type="text" placeholder="রোল নং (ঐচ্ছিক)" class="border rounded-lg px-2.5 py-2 bg-white" />
            <input id="stu-year" required type="text" value="২০২৬" placeholder="শিক্ষাবর্ষ *" class="border rounded-lg px-2.5 py-2 bg-white" />
            <div><label class="text-[10px] text-slate-500">ভর্তির তারিখ *</label><input id="stu-adm-date" required type="date" class="w-full border rounded-lg px-2 py-1.5 bg-white" /></div>
            <input id="stu-fee" type="text" placeholder="নির্ধারিত বেতন (যেমন: ১০০০)" class="border rounded-lg px-2.5 py-2 bg-white" />
            <select id="stu-blood" class="border rounded-lg px-2.5 py-2 bg-white"><option value="">রক্তের গ্রুপ (ঐচ্ছিক)</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>O+</option><option>O-</option><option>AB+</option><option>AB-</option></select>
            <input id="stu-nid" required type="text" placeholder="জন্ম নিবন্ধন / এনআইডি *" class="border rounded-lg px-2.5 py-2 bg-white" />
            <input id="stu-phone" required type="tel" placeholder="অভিভাবকের মোবাইল *" class="border rounded-lg px-2.5 py-2 bg-white" />
            <select id="stu-res" class="border rounded-lg px-2.5 py-2 bg-white"><option>আবাসিক</option><option>অনাবাসিক</option><option>ডে কেয়ার</option></select>
            <select id="stu-div" required class="border rounded-lg px-2.5 py-2 bg-white"></select>
            <select id="stu-dist" required class="border rounded-lg px-2.5 py-2 bg-white"></select>
            <select id="stu-thana" required class="border rounded-lg px-2.5 py-2 bg-white"></select>
            <input id="stu-po" required type="text" placeholder="পোস্ট অফিস *" class="border rounded-lg px-2.5 py-2 bg-white" />
            <input id="stu-vill" required type="text" placeholder="গ্রাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
            <div class="flex items-center gap-3 px-2 bg-white border rounded-lg"><label class="flex items-center gap-1"><input type="radio" name="stu-type" value="নতুন ছাত্র" checked /> নতুন</label><label class="flex items-center gap-1"><input type="radio" name="stu-type" value="পুরাতন ছাত্র" /> পুরাতন</label></div>
            <div class="flex items-center gap-2 bg-white border rounded-lg px-2 py-1"><img id="stu-photo-prev" class="w-8 h-9 object-cover rounded border hidden" /><input id="stu-photo" type="file" accept="image/*" class="text-xs w-full" /></div>
          </div>
          <button type="submit" class="bg-emerald-700 text-white px-5 py-2 rounded-xl font-bold">শিক্ষার্থী সেভ করুন</button>
        </form>
        <div class="overflow-x-auto"><table class="w-full min-w-[740px] text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2.5">ছবি ও ফরম/রোল</th><th class="p-2.5">নাম ও জন্ম</th><th class="p-2.5">ঠিকানা ও বর্ষ</th><th class="p-2.5">মোবাইল ও বেতন</th><th class="p-2.5">অ্যাকশন</th></tr></thead><tbody id="stu-list-body"></tbody></table></div>
      </div>
    </div>

    <!-- বিদায়ী ছাত্র প্যানেল -->
    <div id="stu-mode-farewell" class="hidden bg-white p-4 rounded-2xl border space-y-4">
      <div class="flex flex-wrap justify-between items-center gap-2 border-b pb-2">
        <h3 class="font-bold text-lg text-emerald-800">🎓 বিদায়ী ছাত্রদের তালিকা (বিভাগ ও জামাত অনুযায়ী)</h3>
        <button onclick="app.openQuickDepart('farewell')" class="bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold">+ বিদায়ী ছাত্র যোগ করুন</button>
      </div>
      <div id="fw-dept-view" class="grid grid-cols-2 md:grid-cols-4 gap-3"></div>
      <div id="fw-class-view" class="hidden space-y-3">
        <div class="flex items-center gap-2"><button onclick="app.showFwDepts()" class="bg-slate-100 px-3 py-1 rounded-lg text-xs font-bold">← বিভাগ সমূহ</button><h4 id="fw-dept-title" class="font-bold text-emerald-800"></h4></div>
        <div id="fw-class-grid" class="grid grid-cols-2 md:grid-cols-4 gap-3"></div>
      </div>
      <div id="fw-list-view" class="hidden space-y-3">
        <div class="flex items-center gap-2"><button onclick="app.backToFwClasses()" class="bg-slate-100 px-3 py-1 rounded-lg text-xs font-bold">← জামাত সমূহ</button><h4 id="fw-cls-title" class="font-bold text-blue-900"></h4></div>
        <div class="overflow-x-auto"><table class="w-full min-w-[680px] text-xs text-left border"><thead class="bg-slate-100 border-b"><tr><th class="p-2.5">ছবি ও ফরম</th><th class="p-2.5">নাম ও পিতা</th><th class="p-2.5">বিদায়ের তারিখ ও সময়কাল</th><th class="p-2.5">মোবাইল</th><th class="p-2.5">অ্যাকশন</th></tr></thead><tbody id="fw-list-body"></tbody></table></div>
      </div>
    </div>

    <!-- কর্তনকৃত শিক্ষার্থী প্যানেল -->
    <div id="stu-mode-expelled" class="hidden bg-white p-4 rounded-2xl border space-y-4">
      <div class="flex flex-wrap justify-between items-center gap-2 border-b pb-2">
        <h3 class="font-bold text-lg text-red-700">🚫 কর্তনকৃত শিক্ষার্থী তালিকা (পালিয়ে বা না বলে চলে যাওয়া)</h3>
        <button onclick="app.openQuickDepart('expelled')" class="bg-red-600 text-white px-3.5 py-2 rounded-xl text-xs font-bold">+ কর্তনকৃত যোগ করুন</button>
      </div>
      <div class="overflow-x-auto"><table class="w-full min-w-[680px] text-xs text-left border"><thead class="bg-slate-100 border-b"><tr><th class="p-2.5">ছবি ও ফরম</th><th class="p-2.5">নাম ও জামাত</th><th class="p-2.5">কর্তনের তারিখ ও কারণ</th><th class="p-2.5">মোবাইল</th><th class="p-2.5">অ্যাকশন</th></tr></thead><tbody id="exp-list-body"></tbody></table></div>
    </div>
  </div>
  ${adminStuModalsHTML}
`;
