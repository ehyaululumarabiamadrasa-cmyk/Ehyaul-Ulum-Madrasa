export const adminStudentsHTML = `
  <div id="tab-students" class="admin-tab hidden space-y-4">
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
        <form id="add-dept-form" class="hidden flex gap-2">
          <input id="new-dept-name" required type="text" placeholder="নতুন বিভাগের নাম..." class="border rounded-lg px-2.5 py-1.5 text-xs" />
          <button type="submit" class="bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold">+ নতুন বিভাগ যোগ</button>
        </form>
      </div>
      <div id="dept-cards-grid" class="grid grid-cols-2 md:grid-cols-4 gap-3"></div>
    </div>

    <div id="stu-class-view" class="hidden bg-white p-4 rounded-2xl border space-y-4">
      <div class="flex flex-wrap justify-between items-center gap-2 border-b pb-2">
        <div class="flex items-center gap-2">
          <button onclick="app.showDeptList()" class="bg-slate-100 hover:bg-slate-200 px-3 py-1 rounded-lg text-xs font-bold">← বিভাগ সমূহ</button>
          <h3 id="sel-dept-title" class="font-bold text-lg text-emerald-800"></h3>
        </div>
        <form id="add-class-form" class="flex gap-2">
          <input id="new-class-name" required type="text" placeholder="নতুন জামাত/শ্রেণির নাম..." class="border rounded-lg px-2.5 py-1.5 text-xs" />
          <button type="submit" class="bg-blue-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold">+ জামাত যোগ</button>
        </form>
      </div>
      <p class="text-[11px] text-slate-500">জামাতের স্তর সাজাতে কার্ড টেনে (Drag) অথবা ⬆️ ⬇️ বাটনে ক্লিক করে উপরে-নিচে নিতে পারবেন।</p>
      <div id="class-cards-grid" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3"></div>
    </div>

    <div id="stu-list-view" class="hidden bg-white p-4 rounded-2xl border space-y-4">
      <div class="flex flex-wrap justify-between items-center gap-2 border-b pb-2">
        <div class="flex items-center gap-2">
          <button onclick="app.backToClasses()" class="bg-slate-100 hover:bg-slate-200 px-3 py-1 rounded-lg text-xs font-bold">← জামাত সমূহ</button>
          <h3 id="sel-class-title" class="font-bold text-base md:text-lg text-emerald-800"></h3>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" onclick="app.printCurrentClassIdCards()" class="bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1.5 rounded-xl text-xs font-bold">🪪 পুরো জামাতের আইডি কার্ড প্রিন্ট</button>
          <button onclick="app.openBulkPromote()" class="bg-purple-700 hover:bg-purple-800 text-white px-3 py-1.5 rounded-xl text-xs font-bold">🎓 পুরো জামাত প্রমোশন দিন</button>
        </div>
      </div>

      <form id="student-form" class="bg-slate-50 p-4 rounded-xl border space-y-3 text-xs">
        <p class="font-bold text-emerald-900">নতুন বা পুরাতন শিক্ষার্থী যুক্ত করুন:</p>
        <div class="grid md:grid-cols-4 gap-2">
          <input id="stu-name" required type="text" placeholder="শিক্ষার্থীর নাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <input id="stu-father" required type="text" placeholder="পিতার নাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <input id="stu-mother" required type="text" placeholder="মাতার নাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <input id="stu-dakhila" required type="text" placeholder="ফরম নং / দাখিলা *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <input id="stu-roll" type="text" placeholder="রোল নং (ঐচ্ছিক)" class="border rounded-lg px-2.5 py-2 bg-white" />
          <input id="stu-year" required type="text" value="২০২৬" placeholder="শিক্ষাবর্ষ *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <div><label class="text-[10px] text-slate-500">ভর্তির তারিখ *</label><input id="stu-adm-date" required type="date" class="w-full border rounded-lg px-2 py-1.5 bg-white" /></div>
          <input id="stu-nid" required type="text" placeholder="জন্ম নিবন্ধন / এনআইডি *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <input id="stu-phone" required type="tel" placeholder="অভিভাবকের মোবাইল *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <select id="stu-blood" class="border rounded-lg px-2.5 py-2 bg-white"><option value="">রক্তের গ্রুপ (ঐচ্ছিক)</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>O+</option><option>O-</option><option>AB+</option><option>AB-</option></select>
          <select id="stu-res" class="border rounded-lg px-2.5 py-2 bg-white"><option>আবাসিক</option><option>অনাবাসিক</option><option>ডে কেয়ার</option></select>
          <select id="stu-div" required class="border rounded-lg px-2.5 py-2 bg-white"></select>
          <select id="stu-dist" required class="border rounded-lg px-2.5 py-2 bg-white"></select>
          <select id="stu-thana" required class="border rounded-lg px-2.5 py-2 bg-white"></select>
          <input id="stu-po" required type="text" placeholder="পোস্ট অফিস *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <input id="stu-vill" required type="text" placeholder="গ্রাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <div class="flex items-center gap-3 px-2 bg-white border rounded-lg">
            <label class="flex items-center gap-1"><input type="radio" name="stu-type" value="নতুন ছাত্র" checked /> নতুন ছাত্র</label>
            <label class="flex items-center gap-1"><input type="radio" name="stu-type" value="পুরাতন ছাত্র" /> পুরাতন ছাত্র</label>
          </div>
          <div class="md:col-span-2 flex items-center gap-2 bg-white border rounded-lg px-2 py-1"><span class="text-slate-500">ছবি:</span><input id="stu-photo" type="file" accept="image/*" class="text-xs w-full" /></div>
        </div>
        <button type="submit" class="bg-emerald-700 text-white px-5 py-2 rounded-xl font-bold">শিক্ষার্থী সেভ করুন</button>
      </form>

      <div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">ছবি ও ফরম/রোল</th><th class="p-2">নাম ও পিতা-মাতা</th><th class="p-2">ঠিকানা ও বর্ষ</th><th class="p-2">মোবাইল ও ধরন</th><th class="p-2">অ্যাকশন</th></tr></thead><tbody id="stu-list-body"></tbody></table></div>
    </div>
  </div>

  <!-- শিক্ষার্থী প্রমোশন (অন্য শ্রেণি/বিভাগে উত্তীর্ণ) মডাল -->
  <div id="promote-modal" class="fixed inset-0 bg-black/50 z-50 hidden flex items-center justify-center p-4">
    <form id="promote-form" class="bg-white w-full max-w-md rounded-2xl p-5 space-y-3 text-xs max-h-[90vh] overflow-y-auto">
      <div class="flex justify-between items-center border-b pb-2"><h4 id="prom-title" class="font-bold text-base text-purple-900">নতুন শ্রেণিতে / বিভাগে প্রমোশন</h4><button type="button" onclick="document.getElementById('promote-modal').classList.add('hidden')" class="font-bold text-slate-500">✕</button></div>
      <div id="prom-checklist" class="max-h-40 overflow-y-auto space-y-1 bg-slate-50 p-2 rounded-xl border"></div>
      <div class="grid grid-cols-2 gap-2">
        <div><label>নতুন বিভাগ *</label><select id="prom-dept" onchange="app.fillPromClasses()" required class="w-full border rounded-lg px-2 py-2 bg-white mt-0.5"></select></div>
        <div><label>নতুন জামাত/শ্রেণি *</label><select id="prom-class" required class="w-full border rounded-lg px-2 py-2 bg-white mt-0.5"></select></div>
        <div><label>নতুন শিক্ষাবর্ষ *</label><input id="prom-year" required value="২০২৭" class="w-full border rounded-lg px-2 py-2 mt-0.5" /></div>
        <div id="prom-roll-wrap"><label>নতুন রোল (ঐচ্ছিক)</label><input id="prom-roll" class="w-full border rounded-lg px-2 py-2 mt-0.5" placeholder="খালি রাখা যাবে" /></div>
      </div>
      <label class="flex items-center gap-2 font-semibold text-emerald-800"><input id="prom-mark-old" type="checkbox" checked /> পুরাতন ছাত্র হিসেবে চিহ্নিত করুন</label>
      <button type="submit" class="w-full bg-purple-700 text-white font-bold py-2.5 rounded-xl">প্রমোশন নিশ্চিত করুন</button>
    </form>
  </div>

  <div id="student-edit-modal" class="fixed inset-0 bg-black/50 z-50 hidden flex items-center justify-center p-4">
    <form id="student-edit-form" class="bg-white w-full max-w-2xl rounded-2xl p-5 space-y-3 text-xs max-h-[90vh] overflow-y-auto">
      <div class="flex justify-between items-center border-b pb-2"><h4 class="font-bold text-base text-emerald-800">শিক্ষার্থীর তথ্য সংশোধন</h4><button type="button" onclick="document.getElementById('student-edit-modal').classList.add('hidden')" class="font-bold text-slate-500">✕</button></div>
      <input id="edit-stu-id" type="hidden" />
      <div class="grid grid-cols-2 md:grid-cols-3 gap-2">
        <div><label>নাম</label><input id="edit-stu-name" required class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>পিতার নাম</label><input id="edit-stu-father" required class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>মাতার নাম</label><input id="edit-stu-mother" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>ফরম / দাখিলা নং</label><input id="edit-stu-dakhila" required class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>রোল নং (ঐচ্ছিক)</label><input id="edit-stu-roll" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>শিক্ষাবর্ষ</label><input id="edit-stu-year" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>ভর্তির তারিখ</label><input id="edit-stu-adm-date" type="date" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>জন্ম নিবন্ধন/NID</label><input id="edit-stu-nid" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>বিভাগ (মাদ্রাসা)</label><input id="edit-stu-dept" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>জামাত / শ্রেণি</label><input id="edit-stu-class" required class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>মোবাইল</label><input id="edit-stu-phone" required class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>রক্তের গ্রুপ</label><select id="edit-stu-blood" class="w-full border rounded-lg px-2 py-1.5 bg-white"><option value="">নির্বাচন করুন</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>O+</option><option>O-</option><option>AB+</option><option>AB-</option></select></div>
        <div><label>বিভাগ (ঠিকানা)</label><select id="edit-stu-div" class="w-full border rounded-lg px-2 py-1.5 bg-white"></select></div>
        <div><label>জেলা</label><select id="edit-stu-dist" class="w-full border rounded-lg px-2 py-1.5 bg-white"></select></div>
        <div><label>থানা</label><select id="edit-stu-thana" class="w-full border rounded-lg px-2 py-1.5 bg-white"></select></div>
        <div><label>পোস্ট অফিস</label><input id="edit-stu-po" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>গ্রাম</label><input id="edit-stu-vill" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>ধরন</label><select id="edit-stu-res" class="w-full border rounded-lg px-2 py-1.5 bg-white"><option>আবাসিক</option><option>অনাবাসিক</option><option>ডে কেয়ার</option></select></div>
        <div><label>ছাত্র অবস্থা</label><select id="edit-stu-type" class="w-full border rounded-lg px-2 py-1.5 bg-white"><option>নতুন ছাত্র</option><option>পুরাতন ছাত্র</option></select></div>
        <div class="col-span-2"><label>নতুন ছবি (ঐচ্ছিক)</label><input id="edit-stu-photo" type="file" accept="image/*" class="w-full border rounded-lg px-2 py-1" /></div>
      </div>
      <button type="submit" class="w-full bg-emerald-700 text-white font-bold py-2.5 rounded-xl">সংশোধন সেভ করুন</button>
    </form>
  </div>
`;
