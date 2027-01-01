import { adminAttHTML, teacherEditModalHTML } from "./admin-att-ui.js";

export const adminTabsHTML = `
  ${adminAttHTML}

  <div id="tab-teachers" class="admin-tab hidden space-y-4">
    <div class="bg-white p-4 rounded-2xl border space-y-3">
      <div class="flex flex-wrap justify-between items-center gap-2 border-b pb-2">
        <h3 class="font-bold text-lg text-emerald-800">👨‍🏫 শিক্ষক (ওস্তাদ) ম্যানেজমেন্ট</h3>
        <button onclick="app.printAllTchIdCards()" class="bg-blue-900 hover:bg-blue-950 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold">🪪 সকল শিক্ষকের আইডি কার্ড</button>
      </div>
      <form id="teacher-form" class="grid md:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-xl border text-xs">
        <input id="tch-name" required type="text" placeholder="শিক্ষকের নাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
        <input id="tch-role" required type="text" placeholder="পদবি *" class="border rounded-lg px-2.5 py-2 bg-white" />
        <input id="tch-dept" type="text" placeholder="বিভাগ (যেমন: কিতাব বিভাগ)" class="border rounded-lg px-2.5 py-2 bg-white" />
        <input id="tch-idno" type="text" placeholder="আইডি নং (যেমন: T-101)" class="border rounded-lg px-2.5 py-2 bg-white" />
        <select id="tch-blood" class="border rounded-lg px-2.5 py-2 bg-white"><option value="">রক্তের গ্রুপ</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>O+</option><option>O-</option><option>AB+</option><option>AB-</option></select>
        <input id="tch-serial" type="number" placeholder="সিরিয়াল নং (১, ২...)" class="border rounded-lg px-2.5 py-2 bg-white" />
        <input id="tch-father" required type="text" placeholder="পিতার নাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
        <input id="tch-mother" required type="text" placeholder="মাতার নাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
        <input id="tch-phone" required type="tel" placeholder="মোবাইল *" class="border rounded-lg px-2.5 py-2 bg-white" />
        <input id="tch-nid" required type="text" placeholder="জন্ম নিবন্ধন / NID *" class="border rounded-lg px-2.5 py-2 bg-white" />
        <select id="tch-res" class="border rounded-lg px-2.5 py-2 bg-white"><option>আবাসিক</option><option>অনাবাসিক</option></select>
        <input id="tch-salary" required type="number" placeholder="মাসিক বেতন *" class="border rounded-lg px-2.5 py-2 bg-white" />
        <select id="tch-div" required class="border rounded-lg px-2.5 py-2 bg-white"></select>
        <select id="tch-dist" required class="border rounded-lg px-2.5 py-2 bg-white"></select>
        <select id="tch-thana" required class="border rounded-lg px-2.5 py-2 bg-white"></select>
        <input id="tch-po" required type="text" placeholder="পোস্ট অফিস *" class="border rounded-lg px-2.5 py-2 bg-white" />
        <input id="tch-vill" required type="text" placeholder="গ্রাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
        <input id="tch-email" type="email" placeholder="ইমেইল (লগইন/রুটিনের জন্য)" class="border rounded-lg px-2.5 py-2 bg-white" />
        <div class="flex items-center gap-2 bg-white border rounded-lg px-2 py-1"><img id="tch-photo-prev" class="w-8 h-9 object-cover rounded border hidden" /><input id="tch-photo" type="file" accept="image/*" class="text-xs w-full" /></div>
        <button type="submit" class="bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold">শিক্ষক যোগ করুন</button>
      </form>
      <div class="overflow-x-auto"><table class="w-full min-w-[620px] text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">ক্রম ও নাম</th><th class="p-2">পদবি ও বিভাগ</th><th class="p-2">ঠিকানা</th><th class="p-2">মোবাইল ও আইডি</th><th class="p-2 text-center">অ্যাকশন</th></tr></thead><tbody id="tch-list-body"></tbody></table></div>
    </div>

    <!-- সকল শিক্ষকের ক্লাস রুটিন ও তদারকি -->
    <div class="bg-white p-4 rounded-2xl border space-y-3">
      <div class="flex flex-wrap justify-between items-center gap-2 border-b pb-2">
        <h4 class="font-bold text-emerald-800">📖 সকল শিক্ষকের ক্লাস রুটিন ও তদারকি (সুপার এডমিন)</h4>
        <select id="tch-sch-flt" onchange="app.renderAllTchScheds()" class="border rounded-lg px-2.5 py-1 text-xs bg-white"><option value="">সকল শিক্ষক দেখুন</option></select>
      </div>
      <div id="tch-all-sched-list" class="space-y-2 text-xs"></div>
    </div>

    <div class="bg-white p-4 rounded-2xl border space-y-3">
      <div class="flex flex-wrap justify-between items-center gap-2 border-b pb-2"><h4 class="font-bold text-blue-900">📋 শিক্ষকদের হাজিরা</h4><div class="flex gap-2 text-xs"><input id="tch-att-date" type="date" onchange="app.renderTchAttBoard()" class="border rounded-lg px-2 py-1 bg-white" /><select id="tch-ind-sel" onchange="app.renderTchIndAtt()" class="border rounded-lg px-2 py-1 bg-white"><option value="">একজন শিক্ষকের হিসাব...</option></select></div></div>
      <div id="tch-att-board" class="space-y-1.5 text-xs"></div>
      <div id="tch-ind-out" class="hidden pt-2 border-t text-xs space-y-1"></div>
    </div>

    <div class="bg-white p-4 rounded-2xl border space-y-2"><h4 class="font-bold text-purple-900">📅 শিক্ষকদের ছুটি রিপোর্ট</h4><div id="tch-leaves-list" class="space-y-2 text-xs"></div></div>
  </div>

  ${teacherEditModalHTML}

  <div id="teacher-detail-modal" class="fixed inset-0 bg-black/50 z-50 hidden flex items-center justify-center p-4">
    <div class="bg-white w-full max-w-2xl rounded-2xl p-5 space-y-4 text-xs max-h-[90vh] overflow-y-auto">
      <div class="flex justify-between items-center border-b pb-2"><div class="flex items-center gap-3"><img id="td-photo" class="w-12 h-12 rounded-full object-cover border" /><div><h4 id="td-name" class="font-bold text-base text-emerald-900"></h4><p id="td-role" class="text-slate-500"></p></div></div><button onclick="document.getElementById('teacher-detail-modal').classList.add('hidden')" class="font-bold text-slate-500 text-base">✕</button></div>
      <div class="flex gap-2"><button id="td-btn-info" onclick="app.switchTdTab('info')" class="px-3 py-1.5 rounded-lg font-bold bg-emerald-700 text-white">সকল তথ্য</button><button id="td-btn-sched" onclick="app.switchTdTab('sched')" class="px-3 py-1.5 rounded-lg font-bold bg-blue-50 text-blue-900">পাঠদান সম্পর্কে বিস্তারিত</button></div>
      <div id="td-sec-info" class="bg-slate-50 p-3 rounded-xl border grid sm:grid-cols-2 gap-2"></div>
      <div id="td-sec-sched" class="hidden space-y-3">
        <div id="td-sched-list" class="space-y-2"></div>
        <form id="td-sched-form" class="hidden bg-blue-50 p-3 rounded-xl border border-blue-200 grid sm:grid-cols-4 gap-2">
          <input id="td-sc-tid" type="hidden" /><input id="td-sc-email" type="hidden" />
          <input id="td-sc-period" required placeholder="ঘন্টা" class="border rounded-lg px-2 py-1.5 bg-white" /><input id="td-sc-time" required placeholder="সময়" class="border rounded-lg px-2 py-1.5 bg-white" />
          <input id="td-sc-cls" required placeholder="জামাত/বিভাগ" class="border rounded-lg px-2 py-1.5 bg-white" /><div class="flex gap-1"><input id="td-sc-sub" required placeholder="কিতাব/বিষয়" class="w-full border rounded-lg px-2 py-1.5 bg-white" /><button type="submit" class="bg-blue-700 text-white px-2.5 rounded-lg font-bold">যোগ</button></div>
        </form>
      </div>
    </div>
  </div>

  <div id="tab-leave" class="admin-tab hidden space-y-4">
    <div class="bg-white p-4 rounded-2xl border space-y-3"><h3 class="font-bold text-lg text-emerald-800">🙋 আমার আজকের হাজিরা দিন</h3><p id="my-att-status" class="text-xs font-bold text-slate-600"></p><div class="flex flex-wrap gap-2 text-xs"><button onclick="app.markMyTchAtt('উপস্থিত')" class="bg-emerald-700 text-white px-4 py-2 rounded-xl font-bold">✅ উপস্থিত</button><button onclick="app.markMyTchAtt('ছুটি')" class="bg-amber-500 text-slate-900 px-4 py-2 rounded-xl font-bold">⏸️ ছুটি</button></div></div>
    <div class="bg-white p-4 rounded-2xl border space-y-3"><h3 class="font-bold text-lg text-blue-900">📖 আমার পাঠদান সম্পর্কে বিস্তারিত</h3><form id="my-sched-form" class="grid md:grid-cols-5 gap-2 bg-slate-50 p-3 rounded-xl border text-xs"><input id="my-sc-period" required placeholder="ঘন্টা (১ম ঘন্টা) *" class="border rounded-lg px-2.5 py-2 bg-white" /><input id="my-sc-time" required placeholder="সময় (৮:০০-৮:৪৫) *" class="border rounded-lg px-2.5 py-2 bg-white" /><input id="my-sc-cls" required placeholder="জামাত *" class="border rounded-lg px-2.5 py-2 bg-white" /><input id="my-sc-sub" required placeholder="বিষয় *" class="border rounded-lg px-2.5 py-2 bg-white" /><button type="submit" class="bg-blue-700 text-white px-3 py-2 rounded-lg font-bold">রুটিনে যোগ</button></form><div id="my-sched-list" class="space-y-1.5 text-xs"></div></div>
    <div class="bg-white p-4 rounded-2xl border space-y-3"><h3 class="font-bold text-lg text-purple-900">⏸️ আমার ছুটি ও অ্যাক্টিভিটি</h3><p id="my-leave-status-box" class="p-3 rounded-xl border text-sm font-bold"></p><form id="my-leave-form" class="grid md:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border text-xs"><select id="lv-type" class="border rounded-lg px-3 py-2 bg-white"><option>সাপ্তাহিক ছুটি</option><option>মাসিক ছুটি</option><option>অসুস্থতা / জরুরি ছুটি</option><option>অন্যান্য ছুটি</option></select><input id="lv-note" required type="text" placeholder="কারণ লিখুন *" class="border rounded-lg px-3 py-2 bg-white" /><div><label>শুরু:</label><input id="lv-from" required type="date" class="w-full border rounded-lg px-3 py-2 bg-white" /></div><div><label>শেষ:</label><input id="lv-to" required type="date" class="w-full border rounded-lg px-3 py-2 bg-white" /></div><button type="submit" class="bg-amber-600 text-white font-bold py-2.5 rounded-xl">ছুটিতে যান</button><button type="button" onclick="app.returnFromLeave()" class="bg-emerald-700 text-white font-bold py-2.5 rounded-xl">পুনরায় অ্যাক্টিভ হন</button></form></div>
  </div>

  <div id="tab-results" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-4">
    <h3 class="font-bold text-lg text-emerald-800">🏆 বিষয়ভিত্তিক পরীক্ষার ফলাফল তৈরি</h3>
    <div class="bg-slate-50 p-4 rounded-xl border space-y-3 text-xs">
      <div class="grid md:grid-cols-4 gap-2"><input id="rb-year" type="text" value="২০২৬" placeholder="সাল *" class="border rounded-lg px-2.5 py-2 bg-white" /><select id="rb-type" class="border rounded-lg px-2.5 py-2 bg-white"><option>১ম সাময়িক পরীক্ষা</option><option>২য় সাময়িক পরীক্ষা</option><option>বার্ষিক পরীক্ষা</option><option>নির্বাচনী পরীক্ষা</option></select><select id="rb-dept" onchange="app.fillRbClasses()" class="border rounded-lg px-2.5 py-2 bg-white"></select><select id="rb-class" onchange="app.loadSubjectTemplate()" class="border rounded-lg px-2.5 py-2 bg-white"></select></div>
      <div class="bg-white p-3 rounded-xl border space-y-2"><p class="font-bold text-blue-900">ধাপ ১: বিষয়সমূহ যুক্ত করুন</p><div class="flex flex-wrap gap-2"><input id="rb-sub-name" type="text" placeholder="বিষয়ের নাম" class="border rounded-lg px-2.5 py-1.5 flex-1 min-w-[150px]" /><input id="rb-sub-full" type="number" value="100" placeholder="পূর্ণমান" class="border rounded-lg px-2.5 py-1.5 w-24" /><button type="button" onclick="app.addResultSubject()" class="bg-blue-700 text-white px-3 py-1.5 rounded-lg font-bold">+ বিষয় যোগ</button><button type="button" onclick="app.saveSubjectTemplate()" class="bg-slate-700 text-white px-3 py-1.5 rounded-lg">টেমপ্লেট সেভ</button></div><div id="rb-subjects-chips" class="flex flex-wrap gap-1.5"></div></div>
      <div class="bg-white p-3 rounded-xl border space-y-3">
        <p class="font-bold text-emerald-800">ধাপ ২: বিষয় বেছে নিয়ে সকল ছাত্রের নম্বর দিন (অথবা এক্সেল থেকে পেস্ট করুন)</p>
        <div class="flex flex-wrap gap-2 items-center"><select id="rb-active-sub" onchange="app.loadSubjectMarkSheet()" class="border rounded-xl px-3 py-2 bg-emerald-50 font-bold text-emerald-900 flex-1 min-w-[180px]"><option value="">-- বিষয় নির্বাচন করুন --</option></select><button type="button" onclick="app.loadSubjectMarkSheet()" class="bg-emerald-700 text-white px-3 py-2 rounded-xl font-bold">📋 তালিকা আনুন</button><button type="button" onclick="document.getElementById('rb-excel-box').classList.toggle('hidden')" class="bg-blue-100 text-blue-900 px-3 py-2 rounded-xl font-bold">📊 এক্সেল পেস্ট</button><button type="button" onclick="app.autoCalcMeritRanks()" class="bg-amber-400 text-slate-900 px-3 py-2 rounded-xl font-bold">🏆 অটো মেধা</button></div>
        <div id="rb-excel-box" class="hidden bg-blue-50 p-3 rounded-xl border border-blue-200 space-y-2"><p class="font-bold text-blue-900">এক্সেল শিট থেকে এক কলামের নম্বর কপি করে নিচে পেস্ট করুন (প্রতি লাইনে একটি নম্বর):</p><textarea id="rb-excel-paste" rows="4" placeholder="85&#10;78&#10;92" class="w-full border rounded-lg p-2 bg-white"></textarea><button type="button" onclick="app.applyExcelPaste()" class="bg-blue-700 text-white px-4 py-1.5 rounded-lg font-bold">✅ সিরিয়াল অনুযায়ী নম্বর বসান</button></div>
        <div id="rb-sheet-wrap" class="space-y-2"></div>
      </div>
    </div>
    <div class="overflow-x-auto"><table class="w-full min-w-[600px] text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">সাল/পরীক্ষা/জামাত</th><th class="p-2">নাম ও ফরম/রোল</th><th class="p-2">মোট ও গড়</th><th class="p-2">মেধা ও গ্রেড</th><th class="p-2">অ্যাকশন</th></tr></thead><tbody id="res-list-body"></tbody></table></div>
  </div>
`;
