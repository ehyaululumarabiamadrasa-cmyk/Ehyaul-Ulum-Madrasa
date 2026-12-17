export const adminHTML = `
  <div id="admin-login-box" class="max-w-md mx-auto bg-white p-7 rounded-2xl shadow-lg border mt-6">
    <div class="text-center space-y-2 mb-5">
      <img src="logo.jpg" onerror="this.onerror=null;this.src='Logo.jpg';" class="w-16 h-16 mx-auto rounded-full border p-1 object-contain" />
      <h2 class="text-xl font-bold text-emerald-800">প্রশাসনিক লগইন</h2>
      <p class="text-xs text-slate-500">শুধুমাত্র সুপার এডমিন ও সহকারী এডমিন/শিক্ষকদের জন্য</p>
    </div>
    <form id="login-form" class="space-y-3">
      <input id="login-email" required type="email" placeholder="ইমেইল" class="w-full border rounded-xl px-3 py-2.5 text-sm" />
      <input id="login-pass" required type="password" placeholder="পাসওয়ার্ড" class="w-full border rounded-xl px-3 py-2.5 text-sm" />
      <button type="submit" class="w-full bg-emerald-700 text-white font-bold py-2.5 rounded-xl">লগইন করুন</button>
    </form>
    <p id="login-error" class="text-xs text-red-600 mt-2 text-center"></p>
    <button onclick="app.openPage('home')" class="w-full mt-3 text-xs text-slate-500 hover:underline">মূল পাতায় ফিরে যান</button>
  </div>

  <div id="admin-panel" class="hidden space-y-5">
    <div class="bg-white p-4 rounded-2xl border flex flex-wrap justify-between items-center gap-3 no-print">
      <div>
        <h2 class="text-lg font-bold text-emerald-800">এডমিন ড্যাশবোর্ড <span id="admin-role-badge" class="ml-2 text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full"></span> <span id="admin-my-status" class="ml-1 text-xs px-2 py-0.5 rounded-full"></span></h2>
        <p id="admin-user-email" class="text-xs text-slate-500"></p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button onclick="app.loadAllAdminData()" class="bg-slate-100 px-3 py-1.5 rounded-lg text-xs font-semibold">রিফ্রেশ</button>
        <button onclick="app.openAdminTab('leave')" class="bg-purple-50 text-purple-800 px-3 py-1.5 rounded-lg text-xs font-semibold">ছুটি / অ্যাক্টিভিটি</button>
        <button onclick="app.openPage('home')" class="bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-lg text-xs font-semibold">মূল পাতা</button>
        <button onclick="app.adminLogout()" class="bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold">লগআউট</button>
      </div>
    </div>

    <!-- ড্যাশবোর্ড ওভারভিউ (ক্লিকেবল কার্ড) -->
    <div id="tab-overview" class="admin-tab space-y-4">
      <div id="super-leave-alert" class="hidden bg-amber-50 border-2 border-amber-300 p-4 rounded-2xl text-xs md:text-sm space-y-1"></div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div onclick="app.openAdminTab('students')" class="cursor-pointer hover:shadow-md transition bg-white p-4 rounded-xl border hover:border-emerald-500">
          <p class="text-xs text-slate-500">মোট শিক্ষার্থী ➔</p><p id="stat-students" class="text-xl font-bold text-emerald-700">0</p>
        </div>
        <div onclick="app.openAdminTab('attendance')" class="cursor-pointer hover:shadow-md transition bg-white p-4 rounded-xl border hover:border-blue-500">
          <p class="text-xs text-slate-500">আজকের হাজিরা (উপস্থিত / অনুপস্থিত) ➔</p>
          <p class="text-lg font-bold"><span id="stat-att-p" class="text-emerald-700">0</span> / <span id="stat-att-a" class="text-red-600">0</span></p>
        </div>
        <div onclick="app.openAdminTab('teachers')" class="cursor-pointer hover:shadow-md transition bg-white p-4 rounded-xl border hover:border-blue-500">
          <p class="text-xs text-slate-500">মোট শিক্ষক (ছুটিতে: <span id="stat-leave-cnt">0</span>) ➔</p><p id="stat-teachers" class="text-xl font-bold text-blue-700">0</p>
        </div>
        <div onclick="app.openAdminTab('admissions')" class="cursor-pointer hover:shadow-md transition bg-white p-4 rounded-xl border hover:border-amber-500">
          <p class="text-xs text-slate-500">অপেক্ষমাণ ভর্তি ➔</p><p id="stat-pending-adm" class="text-xl font-bold text-amber-600">0</p>
        </div>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div onclick="app.openAdminTab('accounts')" class="cursor-pointer hover:shadow-md transition bg-emerald-50 p-4 rounded-xl border border-emerald-200"><p class="text-xs">পুরাতন স্থিতি (জের) ➔</p><p id="stat-old-net" class="text-lg font-bold text-emerald-900">৳ 0</p></div>
        <div onclick="app.openAdminTab('accounts')" class="cursor-pointer hover:shadow-md transition bg-blue-50 p-4 rounded-xl border border-blue-200"><p class="text-xs">বর্তমান আয় ➔</p><p id="stat-cur-in" class="text-lg font-bold text-blue-900">৳ 0</p></div>
        <div onclick="app.openAdminTab('accounts')" class="cursor-pointer hover:shadow-md transition bg-red-50 p-4 rounded-xl border border-red-200"><p class="text-xs">বর্তমান ব্যয় ➔</p><p id="stat-cur-out" class="text-lg font-bold text-red-900">৳ 0</p></div>
        <div onclick="app.openAdminTab('accounts')" class="cursor-pointer hover:shadow-md transition bg-amber-50 p-4 rounded-xl border border-amber-300"><p class="text-xs font-bold">মোট বর্তমান তহবিল ➔</p><p id="stat-total-net" class="text-xl font-bold text-amber-900">৳ 0</p></div>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        <div onclick="app.openAdminTab('payments')" class="cursor-pointer bg-white p-3.5 rounded-xl border hover:border-blue-400">বেতন ও দান যাচাই বাকি: <b id="stat-pending-pay" class="text-blue-700">0 টি</b> ➔</div>
        <div onclick="app.openAdminTab('corrections')" class="cursor-pointer bg-white p-3.5 rounded-xl border hover:border-emerald-400">তথ্য সংশোধন আবেদন: <b id="stat-pending-cor" class="text-amber-700">0 টি</b> ➔</div>
        <div onclick="app.openAdminTab('hostel')" class="cursor-pointer bg-white p-3.5 rounded-xl border hover:border-purple-400">হোস্টেল: <b id="stat-hostel">0</b> | দাতা: <b id="stat-donors-count">0</b> ➔</div>
        <div onclick="app.openAdminTab('messages')" class="cursor-pointer bg-white p-3.5 rounded-xl border hover:border-slate-400">নতুন বার্তা: <b id="stat-msg-count">0 টি</b> ➔</div>
      </div>
    </div>

    <!-- শিক্ষার্থী ম্যানেজমেন্ট (বিভাগ -> জামাত -> শিক্ষার্থী + সার্চ ও জেলা/থানা ফিল্টার) -->
    <div id="tab-students" class="admin-tab hidden space-y-4">
      <!-- সার্চ ও জেলা/থানা ফিল্টার বার -->
      <div class="bg-white p-4 rounded-2xl border space-y-3">
        <div class="flex flex-wrap justify-between items-center gap-2">
          <h3 class="font-bold text-emerald-800">🔍 শিক্ষার্থী অনুসন্ধান ও বিভাগ/জেলা/থানা ফিল্টার</h3>
          <span id="stu-filter-count" class="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full font-bold">মোট: ০ জন</span>
        </div>
        <div class="grid md:grid-cols-5 gap-2 text-xs">
          <input id="stu-search" oninput="app.renderFilteredStudents()" type="text" placeholder="নাম (যেমন: রমজান) বা ফরম নং..." class="border rounded-xl px-3 py-2 md:col-span-2" />
          <select id="stu-flt-div" class="border rounded-xl px-2.5 py-2 bg-white"></select>
          <select id="stu-flt-dist" class="border rounded-xl px-2.5 py-2 bg-white"></select>
          <select id="stu-flt-thana" onchange="app.renderFilteredStudents()" class="border rounded-xl px-2.5 py-2 bg-white"></select>
        </div>
        <div id="stu-global-results" class="hidden overflow-x-auto pt-2 border-t"></div>
      </div>

      <!-- স্তর ১: বিভাগ সমূহ -->
      <div id="stu-dept-view" class="bg-white p-4 rounded-2xl border space-y-4">
        <div class="flex flex-wrap justify-between items-center gap-2 border-b pb-2">
          <h3 class="font-bold text-lg text-emerald-800">📚 বিভাগ সমূহ (বিভাগে ক্লিক করে জামাত দেখুন)</h3>
          <form id="add-dept-form" class="hidden flex gap-2">
            <input id="new-dept-name" required type="text" placeholder="নতুন বিভাগের নাম..." class="border rounded-lg px-2.5 py-1.5 text-xs" />
            <button type="submit" class="bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold">+ নতুন বিভাগ যোগ করুন</button>
          </form>
        </div>
        <div id="dept-cards-grid" class="grid grid-cols-2 md:grid-cols-4 gap-3"></div>
      </div>

      <!-- স্তর ২: জামাত (শ্রেণি) সমূহ -->
      <div id="stu-class-view" class="hidden bg-white p-4 rounded-2xl border space-y-4">
        <div class="flex flex-wrap justify-between items-center gap-2 border-b pb-2">
          <div class="flex items-center gap-2">
            <button onclick="app.showDeptList()" class="bg-slate-100 hover:bg-slate-200 px-3 py-1 rounded-lg text-xs font-bold">← বিভাগ সমূহ</button>
            <h3 id="sel-dept-title" class="font-bold text-lg text-emerald-800"></h3>
          </div>
          <form id="add-class-form" class="flex gap-2">
            <input id="new-class-name" required type="text" placeholder="নতুন জামাত/শ্রেণির নাম..." class="border rounded-lg px-2.5 py-1.5 text-xs" />
            <button type="submit" class="bg-blue-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold">+ জামাত যোগ করুন</button>
          </form>
        </div>
        <div id="class-cards-grid" class="grid grid-cols-2 md:grid-cols-4 gap-3"></div>
      </div>

      <!-- স্তর ৩: নির্বাচিত জামাতের শিক্ষার্থী তালিকা ও ফর্ম -->
      <div id="stu-list-view" class="hidden bg-white p-4 rounded-2xl border space-y-4">
        <div class="flex flex-wrap justify-between items-center gap-2 border-b pb-2">
          <div class="flex items-center gap-2">
            <button onclick="app.backToClasses()" class="bg-slate-100 hover:bg-slate-200 px-3 py-1 rounded-lg text-xs font-bold">← জামাত সমূহ</button>
            <h3 id="sel-class-title" class="font-bold text-base md:text-lg text-emerald-800"></h3>
          </div>
        </div>

        <form id="student-form" class="bg-slate-50 p-4 rounded-xl border space-y-3 text-xs">
          <p class="font-bold text-emerald-900">নতুন শিক্ষার্থী যুক্ত করুন:</p>
          <div class="grid md:grid-cols-4 gap-2">
            <input id="stu-name" required type="text" placeholder="শিক্ষার্থীর নাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
            <input id="stu-father" required type="text" placeholder="পিতার নাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
            <input id="stu-mother" required type="text" placeholder="মাতার নাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
            <input id="stu-dakhila" required type="text" placeholder="ফরম নং / দাখিলা *" class="border rounded-lg px-2.5 py-2 bg-white" />
            <input id="stu-roll" required type="text" placeholder="রোল নং *" class="border rounded-lg px-2.5 py-2 bg-white" />
            <input id="stu-nid" required type="text" placeholder="জন্ম নিবন্ধন / এনআইডি নং *" class="border rounded-lg px-2.5 py-2 bg-white" />
            <input id="stu-phone" required type="tel" placeholder="অভিভাবকের মোবাইল *" class="border rounded-lg px-2.5 py-2 bg-white" />
            <select id="stu-res" class="border rounded-lg px-2.5 py-2 bg-white"><option>আবাসিক</option><option>অনাবাসিক</option><option>ডে কেয়ার</option></select>
            <select id="stu-div" required class="border rounded-lg px-2.5 py-2 bg-white"></select>
            <select id="stu-dist" required class="border rounded-lg px-2.5 py-2 bg-white"></select>
            <select id="stu-thana" required class="border rounded-lg px-2.5 py-2 bg-white"></select>
            <input id="stu-po" required type="text" placeholder="পোস্ট অফিস *" class="border rounded-lg px-2.5 py-2 bg-white" />
            <input id="stu-vill" required type="text" placeholder="গ্রাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
            <div class="flex items-center gap-3 px-2 bg-white border rounded-lg">
              <label class="flex items-center gap-1 cursor-pointer"><input type="radio" name="stu-type" value="নতুন ছাত্র" checked /> নতুন ছাত্র</label>
              <label class="flex items-center gap-1 cursor-pointer"><input type="radio" name="stu-type" value="পুরাতন ছাত্র" /> পুরাতন ছাত্র</label>
            </div>
            <div class="md:col-span-2 flex items-center gap-2 bg-white border rounded-lg px-2 py-1">
              <span class="text-slate-500">ছবি:</span>
              <input id="stu-photo" type="file" accept="image/*" class="text-xs w-full" />
            </div>
          </div>
          <button type="submit" class="bg-emerald-700 text-white px-5 py-2 rounded-xl font-bold">শিক্ষার্থী সেভ করুন</button>
        </form>

        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">ছবি ও ফরম/রোল</th><th class="p-2">নাম ও পিতা-মাতা</th><th class="p-2">ঠিকানা (বিভাগ/জেলা/থানা)</th><th class="p-2">তথ্য ও ধরন</th><th class="p-2">অ্যাকশন</th></tr></thead><tbody id="stu-list-body"></tbody></table>
        </div>
      </div>
    </div>

    <!-- শিক্ষার্থী এডিট মডাল -->
    <div id="student-edit-modal" class="fixed inset-0 bg-black/50 z-50 hidden flex items-center justify-center p-4">
      <form id="student-edit-form" class="bg-white w-full max-w-2xl rounded-2xl p-5 space-y-3 text-xs max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center border-b pb-2"><h4 class="font-bold text-base text-emerald-800">শিক্ষার্থীর তথ্য সংশোধন</h4><button type="button" onclick="document.getElementById('student-edit-modal').classList.add('hidden')" class="font-bold text-slate-500">✕</button></div>
        <input id="edit-stu-id" type="hidden" />
        <div class="grid grid-cols-2 md:grid-cols-3 gap-2">
          <div><label>নাম</label><input id="edit-stu-name" required class="w-full border rounded-lg px-2 py-1.5" /></div>
          <div><label>পিতার নাম</label><input id="edit-stu-father" required class="w-full border rounded-lg px-2 py-1.5" /></div>
          <div><label>মাতার নাম</label><input id="edit-stu-mother" class="w-full border rounded-lg px-2 py-1.5" /></div>
          <div><label>ফরম / দাখিলা নং</label><input id="edit-stu-dakhila" required class="w-full border rounded-lg px-2 py-1.5" /></div>
          <div><label>রোল নং</label><input id="edit-stu-roll" required class="w-full border rounded-lg px-2 py-1.5" /></div>
          <div><label>জন্ম নিবন্ধন/NID</label><input id="edit-stu-nid" class="w-full border rounded-lg px-2 py-1.5" /></div>
          <div><label>বিভাগ (মাদ্রাসা)</label><input id="edit-stu-dept" class="w-full border rounded-lg px-2 py-1.5" /></div>
          <div><label>জামাত / শ্রেণি</label><input id="edit-stu-class" required class="w-full border rounded-lg px-2 py-1.5" /></div>
          <div><label>মোবাইল</label><input id="edit-stu-phone" required class="w-full border rounded-lg px-2 py-1.5" /></div>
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

    <!-- শিক্ষার্থীদের হাজিরা -->
    <div id="tab-attendance" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-4">
      <h3 class="font-bold text-lg text-emerald-800">🙋 শিক্ষার্থীদের দৈনিক হাজিরা</h3>
      <div class="grid md:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-xl border text-xs">
        <input id="att-date" type="date" class="border rounded-lg px-2.5 py-2 bg-white" />
        <select id="att-dept" onchange="app.fillAttClasses()" class="border rounded-lg px-2.5 py-2 bg-white"></select>
        <select id="att-class" class="border rounded-lg px-2.5 py-2 bg-white"></select>
        <button onclick="app.loadAttSheet()" class="bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold">ছাত্র তালিকা আনুন</button>
      </div>
      <div id="att-sheet-area" class="space-y-3"></div>
      <div class="pt-3 border-t space-y-2">
        <h4 class="font-bold text-sm text-slate-700">সাম্প্রতিক হাজিরা রিপোর্ট</h4>
        <div id="att-history-body" class="space-y-1.5 text-xs"></div>
      </div>
    </div>

    <!-- শিক্ষক ম্যানেজমেন্ট ও ছুটি মনিটর -->
    <div id="tab-teachers" class="admin-tab hidden space-y-4">
      <div class="bg-white p-4 rounded-2xl border space-y-3">
        <h3 class="font-bold text-lg text-emerald-800">👨‍🏫 শিক্ষক ম্যানেজমেন্ট</h3>
        <form id="teacher-form" class="grid md:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-xl border text-xs">
          <input id="tch-name" required type="text" placeholder="শিক্ষকের নাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <input id="tch-role" required type="text" placeholder="পদবি (যেমন: মুহাদ্দিস) *" class="border rounded-lg px-2.5 py-2 bg-white" />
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

      <div class="bg-white p-4 rounded-2xl border space-y-2">
        <h4 class="font-bold text-purple-900">📅 শিক্ষকদের ছুটি ও অ্
