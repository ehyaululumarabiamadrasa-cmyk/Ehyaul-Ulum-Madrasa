export const adminHTML = `
  <div id="admin-login-box" class="max-w-md mx-auto bg-white p-7 rounded-2xl shadow-lg border mt-6">
    <div class="text-center space-y-2 mb-5">
      <img src="logo.jpg" onerror="this.onerror=null; this.src='logo.png';" class="w-16 h-16 mx-auto rounded-full border p-1 object-contain" />
      <h2 class="text-xl font-bold text-emerald-800">এডমিন লগইন</h2>
      <p class="text-xs text-slate-500">ড্যাশবোর্ড দেখতে এডমিন ইমেইল ও পাসওয়ার্ড দিন</p>
    </div>
    <form id="login-form" class="space-y-3">
      <input id="login-email" required type="email" placeholder="ইমেইল" class="w-full border rounded-xl px-3 py-2.5 text-sm" />
      <input id="login-pass" required type="password" placeholder="পাসওয়ার্ড" class="w-full border rounded-xl px-3 py-2.5 text-sm" />
      <button type="submit" class="w-full bg-emerald-700 text-white font-bold py-2.5 rounded-xl">লগইন করুন</button>
    </form>
    <p id="login-error" class="text-xs text-red-600 mt-2 text-center"></p>
    <button onclick="app.switchView('public')" class="w-full mt-3 text-xs text-slate-500 hover:underline">পাবলিক ওয়েবসাইটে ফিরে যান</button>
  </div>

  <div id="admin-panel" class="hidden space-y-5">
    <div class="bg-white p-4 rounded-2xl border flex flex-wrap justify-between items-center gap-3 no-print">
      <div><h2 class="text-lg font-bold text-emerald-800">এডমিন ড্যাশবোর্ড</h2><p id="admin-user-email" class="text-xs text-slate-500"></p></div>
      <div class="flex gap-2">
        <button onclick="app.loadAllAdminData()" class="bg-slate-100 px-3 py-1.5 rounded-lg text-xs font-semibold">রিফ্রেশ</button>
        <button onclick="app.adminLogout()" class="bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold">লগআউট</button>
      </div>
    </div>

    <div class="flex overflow-x-auto gap-2 pb-1 no-print" id="admin-tabs">
      <button data-tab="overview" onclick="app.showTab('overview')" class="tab-btn whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-700 text-white">ড্যাশবোর্ড</button>
      <button data-tab="admissions" onclick="app.showTab('admissions')" class="tab-btn whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border">ভর্তি <span id="badge-adm" class="ml-1 bg-amber-400 text-slate-900 px-1.5 rounded-full">0</span></button>
      <button data-tab="accounts" onclick="app.showTab('accounts')" class="tab-btn whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border">হিসাব-নিকাশ</button>
      <button data-tab="students" onclick="app.showTab('students')" class="tab-btn whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border">শিক্ষার্থী</button>
      <button data-tab="teachers" onclick="app.showTab('teachers')" class="tab-btn whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border">শিক্ষক</button>
      <button data-tab="hostel" onclick="app.showTab('hostel')" class="tab-btn whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border">হোস্টেল</button>
      <button data-tab="donors" onclick="app.showTab('donors')" class="tab-btn whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border">দাতা ও চাঁদা</button>
      <button data-tab="results" onclick="app.showTab('results')" class="tab-btn whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border">ফলাফল</button>
      <button data-tab="messages" onclick="app.showTab('messages')" class="tab-btn whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border">বার্তা <span id="badge-msg" class="ml-1 bg-blue-100 text-blue-800 px-1.5 rounded-full">0</span></button>
      <button data-tab="settings" onclick="app.showTab('settings')" class="tab-btn whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border">সেটিংস</button>
    </div>

    <div id="tab-overview" class="admin-tab space-y-4">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div class="bg-white p-4 rounded-xl border"><p class="text-xs text-slate-500">মোট শিক্ষার্থী</p><p id="stat-students" class="text-xl font-bold text-emerald-700">0</p></div>
        <div class="bg-white p-4 rounded-xl border"><p class="text-xs text-slate-500">মোট শিক্ষক</p><p id="stat-teachers" class="text-xl font-bold text-blue-700">0</p></div>
        <div class="bg-white p-4 rounded-xl border"><p class="text-xs text-slate-500">হোস্টেল আবাসিক</p><p id="stat-hostel" class="text-xl font-bold text-purple-700">0</p></div>
        <div class="bg-white p-4 rounded-xl border"><p class="text-xs text-slate-500">অপেক্ষমাণ আবেদন</p><p id="stat-pending" class="text-xl font-bold text-amber-600">0</p></div>
      </div>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div class="bg-emerald-50 p-4 rounded-xl border border-emerald-200"><p class="text-xs">পুরাতন স্থিতি (জের)</p><p id="stat-old-net" class="text-lg font-bold text-emerald-900">৳ 0</p></div>
        <div class="bg-blue-50 p-4 rounded-xl border border-blue-200"><p class="text-xs">বর্তমান আয়</p><p id="stat-cur-in" class="text-lg font-bold text-blue-900">৳ 0</p></div>
        <div class="bg-red-50 p-4 rounded-xl border border-red-200"><p class="text-xs">বর্তমান ব্যয়</p><p id="stat-cur-out" class="text-lg font-bold text-red-900">৳ 0</p></div>
        <div class="bg-amber-50 p-4 rounded-xl border border-amber-300"><p class="text-xs font-bold">মোট বর্তমান তহবিল</p><p id="stat-total-net" class="text-xl font-bold text-amber-900">৳ 0</p></div>
      </div>
      <div class="bg-white p-4 rounded-xl border text-sm">তালিকাভুক্ত দাতা: <strong id="stat-donors-count">0 জন</strong> | মোট সংগৃহীত দান/চাঁদা: <strong id="stat-donors-sum" class="text-emerald-700">৳ 0</strong></div>
    </div>

    <div id="tab-admissions" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-3">
      <h3 class="font-bold text-emerald-800">অনলাইন ভর্তির আবেদনসমূহ</h3>
      <div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">নাম ও পিতা</th><th class="p-2">বিভাগ/ধরন</th><th class="p-2">মোবাইল/ঠিকানা</th><th class="p-2">অবস্থা</th><th class="p-2">অ্যাকশন</th></tr></thead><tbody id="adm-list-body"></tbody></table></div>
    </div>

    <div id="tab-accounts" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-3">
      <div class="flex flex-wrap justify-between gap-2">
        <h3 class="font-bold text-emerald-800">পুরাতন ও বর্তমান হিসাব-নিকাশ</h3>
        <div class="flex gap-2 no-print">
          <select id="acc-filter" onchange="app.renderAccounts()" class="border rounded-lg px-2 py-1 text-xs"><option value="সব">সব হিসাব</option><option value="বর্তমান">বর্তমান</option><option value="পুরাতন">পুরাতন</option></select>
          <button onclick="window.print()" class="bg-slate-700 text-white px-3 py-1 rounded-lg text-xs">প্রিন্ট</button>
        </div>
      </div>
      <form id="account-form" class="grid md:grid-cols-6 gap-2 bg-slate-50 p-3 rounded-xl border no-print">
        <input id="acc-date" required type="date" class="border rounded-lg px-2 py-1.5 text-xs bg-white" />
        <input id="acc-title" required type="text" placeholder="বিবরণ/খাত *" class="border rounded-lg px-2 py-1.5 text-xs md:col-span-2" />
        <select id="acc-period" class="border rounded-lg px-2 py-1.5 text-xs bg-white"><option value="বর্তমান">বর্তমান হিসাব</option><option value="পুরাতন">পুরাতন হিসাব</option></select>
        <select id="acc-type" class="border rounded-lg px-2 py-1.5 text-xs bg-white"><option value="আয়">আয় (+)</option><option value="ব্যয়">ব্যয় (-)</option></select>
        <div class="flex gap-1"><input id="acc-amount" required type="number" min="1" placeholder="টাকা *" class="w-full border rounded-lg px-2 py-1.5 text-xs" /><button type="submit" class="bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold">যোগ</button></div>
      </form>
      <div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">তারিখ</th><th class="p-2">সময়</th><th class="p-2">বিবরণ</th><th class="p-2">ধরন</th><th class="p-2">টাকা</th><th class="p-2 no-print">মুছুন</th></tr></thead><tbody id="acc-list-body"></tbody></table></div>
    </div>

    <div id="tab-students" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-3">
      <div class="flex flex-wrap justify-between gap-2"><h3 class="font-bold text-emerald-800">শিক্ষার্থী ম্যানেজমেন্ট</h3><input id="stu-search" oninput="app.renderStudents()" type="text" placeholder="নাম/দাখিলা খুঁজুন" class="border rounded-lg px-2.5 py-1 text-xs" /></div>
      <form id="student-form" class="grid md:grid-cols-6 gap-2 bg-slate-50 p-3 rounded-xl border">
        <input id="stu-name" required type="text" placeholder="নাম *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <input id="stu-father" required type="text" placeholder="পিতা *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <input id="stu-dakhila" required type="text" placeholder="দাখিলা *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <input id="stu-roll" required type="text" placeholder="রোল *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <input id="stu-class" required type="text" placeholder="বিভাগ/জামাত *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <div class="flex gap-1"><input id="stu-phone" required type="tel" placeholder="মোবাইল *" class="w-full border rounded-lg px-2 py-1.5 text-xs" /><button type="submit" class="bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold">যোগ</button></div>
      </form>
      <div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">দাখিলা/রোল</th><th class="p-2">নাম ও পিতা</th><th class="p-2">বিভাগ</th><th class="p-2">মোবাইল</th><th class="p-2">মুছুন</th></tr></thead><tbody id="stu-list-body"></tbody></table></div>
    </div>

    <div id="tab-teachers" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-3">
      <h3 class="font-bold text-emerald-800">শিক্ষক ম্যানেজমেন্ট</h3>
      <form id="teacher-form" class="grid md:grid-cols-5 gap-2 bg-slate-50 p-3 rounded-xl border">
        <input id="tch-name" required type="text" placeholder="শিক্ষকের নাম *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <input id="tch-role" required type="text" placeholder="পদবি *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <input id="tch-phone" required type="tel" placeholder="মোবাইল *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <input id="tch-salary" required type="number" placeholder="বেতন *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <button type="submit" class="bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold">যোগ করুন</button>
      </form>
      <div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">নাম</th><th class="p-2">পদবি</th><th class="p-2">মোবাইল</th><th class="p-2">বেতন</th><th class="p-2">মুছুন</th></tr></thead><tbody id="tch-list-body"></tbody></table></div>
    </div>

    <div id="tab-hostel" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-3">
      <h3 class="font-bold text-emerald-800">হোস্টেল ব্যবস্থাপনা</h3>
      <form id="hostel-form" class="grid md:grid-cols-5 gap-2 bg-slate-50 p-3 rounded-xl border">
        <input id="hos-name" required type="text" placeholder="নাম *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <input id="hos-dakhila" required type="text" placeholder="দাখিলা *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <input id="hos-room" required type="text" placeholder="রুম ও সিট *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <input id="hos-fee" required type="text" placeholder="ফি / লিল্লাহ *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <button type="submit" class="bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold">সিট দিন</button>
      </form>
      <div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">নাম (দাখিলা)</th><th class="p-2">রুম/সিট</th><th class="p-2">ফি/ধরন</th><th class="p-2">মুছুন</th></tr></thead><tbody id="hos-list-body"></tbody></table></div>
    </div>

    <div id="tab-donors" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-3">
      <h3 class="font-bold text-emerald-800">দাতা ও চাঁদা ম্যানেজমেন্ট</h3>
      <form id="donor-form" class="grid md:grid-cols-6 gap-2 bg-slate-50 p-3 rounded-xl border">
        <input id="don-date" required type="date" class="border rounded-lg px-2 py-1.5 text-xs bg-white" />
        <input id="don-name" required type="text" placeholder="দাতার নাম *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <input id="don-phone" type="tel" placeholder="মোবাইল" class="border rounded-lg px-2 py-1.5 text-xs" />
        <select id="don-type" class="border rounded-lg px-2 py-1.5 text-xs bg-white"><option>আজীবন দাতা</option><option>মাসিক চাঁদা</option><option>এককালীন দান</option><option>সাদাকা/যাকাত</option></select>
        <input id="don-amount" required type="number" min="1" placeholder="টাকা *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <button type="submit" class="bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold">যোগ</button>
      </form>
      <div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">তারিখ</th><th class="p-2">নাম</th><th class="p-2">মোবাইল</th><th class="p-2">ধরন</th><th class="p-2">টাকা</th><th class="p-2">মুছুন</th></tr></thead><tbody id="don-list-body"></tbody></table></div>
    </div>

    <div id="tab-results" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-3">
      <h3 class="font-bold text-emerald-800">পরীক্ষার ফলাফল প্রকাশ</h3>
      <form id="result-form" class="grid md:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-xl border">
        <input id="res-exam" required type="text" placeholder="পরীক্ষার নাম *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <input id="res-name" required type="text" placeholder="শিক্ষার্থীর নাম *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <input id="res-roll" required type="text" placeholder="রোল *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <input id="res-dakhila" required type="text" placeholder="দাখিলা *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <input id="res-class" required type="text" placeholder="বিভাগ/জামাত *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <input id="res-marks" required type="text" placeholder="নম্বর (৪৫০/৫০০) *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <input id="res-grade" required type="text" placeholder="গ্রেড (মুমতায) *" class="border rounded-lg px-2 py-1.5 text-xs" />
        <div class="flex gap-1"><select id="res-status" class="w-full border rounded-lg px-2 py-1.5 text-xs bg-white"><option>উত্তীর্ণ</option><option>অনুত্তীর্ণ</option></select><button type="submit" class="bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold">প্রকাশ</button></div>
      </form>
      <div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">পরীক্ষা/শ্রেণি</th><th class="p-2">নাম</th><th class="p-2">রোল ও দাখিলা</th><th class="p-2">নম্বর/গ্রেড</th><th class="p-2">ফলাফল</th><th class="p-2">মুছুন</th></tr></thead><tbody id="res-list-body"></tbody></table></div>
    </div>

    <div id="tab-messages" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-3">
      <h3 class="font-bold text-emerald-800">ভিজিটরদের বার্তাসমূহ</h3>
      <div id="msg-list-body" class="space-y-2"></div>
    </div>

    <div id="tab-settings" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-3">
      <h3 class="font-bold text-emerald-800">ওয়েবসাইটের তথ্য ও সোশ্যাল লিংক সেটিংস</h3>
      <form id="settings-form" class="space-y-2.5 text-xs md:text-sm">
        <div class="grid md:grid-cols-3 gap-2">
          <input id="set-address" type="text" placeholder="পূর্ণ ঠিকানা" class="border rounded-xl px-3 py-2" />
          <input id="set-phone" type="text" placeholder="মোবাইল নাম্বার" class="border rounded-xl px-3 py-2" />
          <input id="set-email" type="email" placeholder="ইমেইল" class="border rounded-xl px-3 py-2" />
        </div>
        <div class="grid md:grid-cols-2 gap-2">
          <input id="set-fb" type="url" placeholder="ফেসবুক পেজ লিংক (https://...)" class="border rounded-xl px-3 py-2" />
          <input id="set-wa" type="text" placeholder="হোয়াটসঅ্যাপ নাম্বার (৮৮০ সহ: 88017...)" class="border rounded-xl px-3 py-2" />
        </div>
        <textarea id="set-about" rows="2" placeholder="মাদ্রাসা সম্পর্কে" class="w-full border rounded-xl px-3 py-2"></textarea>
        <div class="grid md:grid-cols-2 gap-2">
          <textarea id="set-departments" rows="3" placeholder="বিভাগসমূহ" class="border rounded-xl px-3 py-2"></textarea>
          <textarea id="set-committee" rows="3" placeholder="পরিচালনা কমিটি" class="border rounded-xl px-3 py-2"></textarea>
        </div>
        <textarea id="set-admission" rows="2" placeholder="ভর্তি সংক্রান্ত তথ্য" class="w-full border rounded-xl px-3 py-2"></textarea>
        <button type="submit" class="bg-emerald-700 text-white font-bold px-5 py-2 rounded-xl">সেটিংস সেভ করুন</button>
      </form>
    </div>
  </div>
`;
