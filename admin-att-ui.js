export const adminAttHTML = `
  <div id="tab-attendance" class="admin-tab hidden space-y-4">
    <div class="bg-white p-3 rounded-2xl border grid grid-cols-3 gap-2 text-xs">
      <button id="att-btn-take" onclick="app.switchAttTab('take')" class="px-3 py-2 rounded-xl font-bold bg-emerald-700 text-white">📝 হাজিরা নিন</button>
      <button id="att-btn-hist" onclick="app.switchAttTab('hist')" class="px-3 py-2 rounded-xl font-bold bg-slate-100 text-slate-700">📅 মাসিক ইতিহাস</button>
      <button id="att-btn-hol" onclick="app.switchAttTab('hol')" class="px-3 py-2 rounded-xl font-bold bg-slate-100 text-slate-700">🎉 ছুটি ঘোষণা</button>
    </div>

    <div id="att-panel-take" class="bg-white p-4 rounded-2xl border space-y-4">
      <h3 class="font-bold text-lg text-emerald-800">🙋 শিক্ষার্থীদের দৈনিক হাজিরা</h3>
      <div class="grid md:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-xl border text-xs">
        <input id="att-date" type="date" onchange="app.checkAttDayBanner()" class="border rounded-lg px-2.5 py-2 bg-white" />
        <select id="att-dept" onchange="app.fillAttClasses()" class="border rounded-lg px-2.5 py-2 bg-white"></select>
        <select id="att-class" class="border rounded-lg px-2.5 py-2 bg-white"></select>
        <button onclick="app.loadAttSheet()" class="bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold">ছাত্র তালিকা আনুন</button>
      </div>
      <div id="att-holiday-banner" class="hidden p-4 rounded-xl border-2 text-sm font-bold text-center"></div>
      <div id="att-sheet-area" class="space-y-3"></div>
    </div>

    <div id="att-panel-hist" class="hidden bg-white p-4 rounded-2xl border space-y-4">
      <h3 class="font-bold text-lg text-blue-900">📅 জামাত ভিত্তিক মাসিক হাজিরার ইতিহাস</h3>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-xl border text-xs">
        <select id="att-h-dept" onchange="app.fillAttHistClasses()" class="border rounded-lg px-2.5 py-2 bg-white"></select>
        <select id="att-h-class" onchange="app.renderAttMonthHistory()" class="border rounded-lg px-2.5 py-2 bg-white"></select>
        <select id="att-h-month" onchange="app.renderAttMonthHistory()" class="border rounded-lg px-2.5 py-2 bg-white">
          <option value="0">জানুয়ারি</option><option value="1">ফেব্রুয়ারি</option><option value="2">মার্চ</option><option value="3">এপ্রিল</option>
          <option value="4">মে</option><option value="5">জুন</option><option value="6">জুলাই</option><option value="7">আগস্ট</option>
          <option value="8">সেপ্টেম্বর</option><option value="9">অক্টোবর</option><option value="10">নভেম্বর</option><option value="11">ডিসেম্বর</option>
        </select>
        <input id="att-h-year" oninput="app.renderAttMonthHistory()" type="text" value="২০২৬" placeholder="সাল" class="border rounded-lg px-2.5 py-2 bg-white" />
      </div>
      <div id="att-day-detail" class="hidden p-4 bg-blue-50 border-2 border-blue-300 rounded-2xl space-y-2 text-xs"></div>
      <div id="att-month-grid" class="space-y-1.5 text-xs"></div>
    </div>

    <div id="att-panel-hol" class="hidden bg-white p-4 rounded-2xl border space-y-4">
      <h3 class="font-bold text-lg text-amber-800">🎉 মাদ্রাসা কিংবা বিভাগ ভিত্তিক ছুটি ঘোষণা</h3>
      <form id="holiday-form" class="grid md:grid-cols-5 gap-2 bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs">
        <input id="hol-title" required type="text" placeholder="ছুটির কারণ *" class="border rounded-lg px-2.5 py-2 bg-white md:col-span-2" />
        <select id="hol-scope" class="border rounded-lg px-2.5 py-2 bg-white"><option value="সব">সম্পূর্ণ মাদ্রাসা</option></select>
        <div><label class="text-[10px] text-slate-600">শুরু *</label><input id="hol-from" required type="date" class="w-full border rounded-lg px-2 py-1.5 bg-white" /></div>
        <div class="flex gap-1 items-end"><div class="flex-1"><label class="text-[10px] text-slate-600">শেষ *</label><input id="hol-to" required type="date" class="w-full border rounded-lg px-2 py-1.5 bg-white" /></div><button type="submit" class="bg-amber-600 text-white px-3 py-2 rounded-lg font-bold">যোগ</button></div>
      </form>
      <div id="hol-list-body" class="space-y-2 text-xs"></div>
    </div>
  </div>
`;

export const teacherEditModalHTML = `
  <div id="teacher-edit-modal" class="fixed inset-0 bg-black/50 z-50 hidden flex items-center justify-center p-4">
    <form id="teacher-edit-form" class="bg-white w-full max-w-2xl rounded-2xl p-5 space-y-3 text-xs max-h-[90vh] overflow-y-auto">
      <div class="flex justify-between items-center border-b pb-2"><h4 class="font-bold text-base text-emerald-800">শিক্ষকের তথ্য সংশোধন</h4><button type="button" onclick="document.getElementById('teacher-edit-modal').classList.add('hidden')" class="font-bold text-slate-500">✕</button></div>
      <input id="edit-tch-id" type="hidden" />
      <div class="grid grid-cols-2 md:grid-cols-3 gap-2">
        <div><label>নাম *</label><input id="edit-tch-name" required class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>পদবি *</label><input id="edit-tch-role" required class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>বিভাগ</label><input id="edit-tch-dept" placeholder="যেমন: কিতাব বিভাগ" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>আইডি নাম্বার</label><input id="edit-tch-idno" placeholder="যেমন: T-101" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>রক্তের গ্রুপ</label><select id="edit-tch-blood" class="w-full border rounded-lg px-2 py-1.5 bg-white"><option value="">নেই</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>O+</option><option>O-</option><option>AB+</option><option>AB-</option></select></div>
        <div><label>সিরিয়াল নং</label><input id="edit-tch-serial" type="number" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>পিতার নাম *</label><input id="edit-tch-father" required class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>মাতার নাম *</label><input id="edit-tch-mother" required class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>মোবাইল *</label><input id="edit-tch-phone" required class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>NID / জন্ম নিবন্ধন</label><input id="edit-tch-nid" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>ধরন</label><select id="edit-tch-res" class="w-full border rounded-lg px-2 py-1.5 bg-white"><option>আবাসিক</option><option>অনাবাসিক</option></select></div>
        <div><label>মাসিক বেতন</label><input id="edit-tch-salary" type="number" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>ইমেইল</label><input id="edit-tch-email" type="email" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>বিভাগ (ঠিকানা)</label><select id="edit-tch-div" class="w-full border rounded-lg px-2 py-1.5 bg-white"></select></div>
        <div><label>জেলা</label><select id="edit-tch-dist" class="w-full border rounded-lg px-2 py-1.5 bg-white"></select></div>
        <div><label>থানা</label><select id="edit-tch-thana" class="w-full border rounded-lg px-2 py-1.5 bg-white"></select></div>
        <div><label>পোস্ট অফিস</label><input id="edit-tch-po" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>গ্রাম</label><input id="edit-tch-vill" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div class="col-span-2 md:col-span-3 flex items-center gap-2"><img id="edit-tch-photo-prev" class="w-10 h-11 object-cover rounded border hidden" /><div class="flex-1"><label>নতুন ছবি ও ক্রপ (ঐচ্ছিক)</label><input id="edit-tch-photo" type="file" accept="image/*" class="w-full border rounded-lg px-2 py-1" /></div></div>
      </div>
      <button type="submit" class="w-full bg-emerald-700 text-white font-bold py-2.5 rounded-xl">সংশোধন সেভ করুন</button>
    </form>
  </div>
`;
