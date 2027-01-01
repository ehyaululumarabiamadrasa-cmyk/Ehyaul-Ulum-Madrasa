import { adminStudentsHTML } from "./admin-stu-ui.js";
import { adminTabsHTML } from "./admin-tabs-ui.js";
import { adminPaymentsHTML } from "./admin-pay-ui.js";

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
    <div class="bg-white p-4 rounded-2xl border shadow-sm space-y-3 no-print">
      <div class="flex flex-wrap justify-between items-center gap-2">
        <div>
          <h2 class="text-lg font-bold text-emerald-800">এডমিন ড্যাশবোর্ড <span id="admin-role-badge" class="ml-1.5 text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full"></span> <span id="admin-my-status" class="ml-1 text-xs px-2 py-0.5 rounded-full"></span></h2>
          <p id="admin-user-email" class="text-xs text-slate-500"></p>
        </div>
        <button onclick="document.getElementById('adm-quick-bar').classList.toggle('hidden')" class="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm">⚡ দ্রুত অপশন ▼</button>
      </div>
      <div id="adm-quick-bar" class="hidden pt-2 border-t grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <button onclick="app.loadAllAdminData()" class="bg-slate-100 hover:bg-slate-200 py-2 rounded-xl font-semibold">🔄 রিফ্রেশ</button>
        <button onclick="app.openAdminTab('leave')" class="bg-purple-50 hover:bg-purple-100 text-purple-800 py-2 rounded-xl font-semibold">⏸️ হাজিরা ও ছুটি</button>
        <button onclick="app.openPage('home')" class="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 py-2 rounded-xl font-semibold">🏠 মূল পাতা</button>
        <button onclick="app.adminLogout()" class="bg-red-600 hover:bg-red-700 text-white py-2 rounded-xl font-semibold">🚪 লগআউট</button>
      </div>
    </div>

    <div id="tab-overview" class="admin-tab space-y-4">
      <div id="super-leave-alert" class="hidden bg-amber-50 border-2 border-amber-300 p-4 rounded-2xl text-xs md:text-sm space-y-1"></div>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div onclick="app.openAdminTab('students')" class="cursor-pointer hover:shadow-md transition bg-white p-4 rounded-2xl border hover:border-emerald-500"><p class="text-xs text-slate-500">মোট শিক্ষার্থী ➔</p><p id="stat-students" class="text-xl font-bold text-emerald-700">0</p></div>
        <div onclick="app.openAdminTab('attendance')" class="cursor-pointer hover:shadow-md transition bg-white p-4 rounded-2xl border hover:border-blue-500"><p class="text-xs text-slate-500">আজকের হাজিরা (উপস্থিত / অনুপস্থিত) ➔</p><p class="text-lg font-bold"><span id="stat-att-p" class="text-emerald-700">0</span> / <span id="stat-att-a" class="text-red-600">0</span></p></div>
        <div onclick="app.openAdminTab('teachers')" class="cursor-pointer hover:shadow-md transition bg-white p-4 rounded-2xl border hover:border-blue-500"><p class="text-xs text-slate-500">মোট শিক্ষক (ছুটিতে: <span id="stat-leave-cnt">0</span>) ➔</p><p id="stat-teachers" class="text-xl font-bold text-blue-700">0</p></div>
        <div onclick="app.openAdminTab('admissions')" class="cursor-pointer hover:shadow-md transition bg-white p-4 rounded-2xl border hover:border-amber-500"><p class="text-xs text-slate-500">অপেক্ষমাণ ভর্তি ➔</p><p id="stat-pending-adm" class="text-xl font-bold text-amber-600">0</p></div>
      </div>
      <div id="ov-accounts-row" class="hidden grid grid-cols-2 md:grid-cols-4 gap-3">
        <div onclick="app.openAdminTab('accounts')" class="cursor-pointer hover:shadow-md transition bg-emerald-50 p-4 rounded-2xl border border-emerald-200"><p class="text-xs">পুরাতন স্থিতি (জের) ➔</p><p id="stat-old-net" class="text-lg font-bold text-emerald-900">৳ 0</p></div>
        <div onclick="app.openAdminTab('accounts')" class="cursor-pointer hover:shadow-md transition bg-blue-50 p-4 rounded-2xl border border-blue-200"><p class="text-xs">বর্তমান আয় ➔</p><p id="stat-cur-in" class="text-lg font-bold text-blue-900">৳ 0</p></div>
        <div onclick="app.openAdminTab('accounts')" class="cursor-pointer hover:shadow-md transition bg-red-50 p-4 rounded-2xl border border-red-200"><p class="text-xs">বর্তমান ব্যয় ➔</p><p id="stat-cur-out" class="text-lg font-bold text-red-900">৳ 0</p></div>
        <div onclick="app.openAdminTab('accounts')" class="cursor-pointer hover:shadow-md transition bg-amber-50 p-4 rounded-2xl border border-amber-300"><p class="text-xs font-bold">মোট বর্তমান তহবিল ➔</p><p id="stat-total-net" class="text-xl font-bold text-amber-900">৳ 0</p></div>
      </div>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        <div onclick="app.openAdminTab('payments')" class="cursor-pointer bg-white p-3.5 rounded-2xl border hover:border-blue-400">বেতন ও দান যাচাই বাকি: <b id="stat-pending-pay" class="text-blue-700">0 টি</b> ➔</div>
        <div onclick="app.openAdminTab('corrections')" class="cursor-pointer bg-white p-3.5 rounded-2xl border hover:border-amber-400">তথ্য সংশোধন আবেদন: <b id="stat-pending-cor" class="text-amber-700">0 টি</b> ➔</div>
        <div onclick="app.openAdminTab('hostel')" class="cursor-pointer bg-white p-3.5 rounded-2xl border hover:border-emerald-400">হোস্টেল: <b id="stat-hostel">0</b> | দাতা: <b id="stat-donors-count">0</b> ➔</div>
        <div onclick="app.openAdminTab('messages')" class="cursor-pointer bg-white p-3.5 rounded-2xl border hover:border-slate-400">নতুন বার্তা: <b id="stat-msg-count">0 টি</b> ➔</div>
      </div>
    </div>

    ${adminStudentsHTML}
    ${adminTabsHTML}
    ${adminPaymentsHTML}

    <div id="tab-media" class="admin-tab hidden space-y-5">
      <div class="bg-white p-4 rounded-2xl border space-y-3"><h3 class="font-bold text-emerald-800">📢 নতুন বিজ্ঞপ্তি প্রকাশ</h3><form id="notice-form" class="grid md:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-xl border text-xs"><input id="not-date" required type="date" class="border rounded-lg px-2.5 py-2 bg-white" /><input id="not-title" required type="text" placeholder="শিরোনাম *" class="border rounded-lg px-2.5 py-2 md:col-span-2 bg-white" /><button type="submit" class="bg-emerald-700 text-white px-3 py-2 rounded-lg font-bold">প্রকাশ করুন</button><textarea id="not-body" required rows="2" placeholder="বিস্তারিত... *" class="border rounded-lg px-2.5 py-2 md:col-span-4 bg-white"></textarea><div class="md:col-span-2 flex items-center gap-2 bg-white border rounded-lg px-2 py-1.5"><span class="text-slate-600 whitespace-nowrap font-semibold">PDF:</span><input id="not-pdf" type="file" accept="application/pdf" class="text-xs w-full" /></div><input id="not-pdf-url" type="url" placeholder="অথবা Drive লিংক" class="border rounded-lg px-2.5 py-2 md:col-span-2 bg-white" /></form><div id="not-list-body" class="space-y-2 text-xs"></div></div>
      <div class="bg-white p-4 rounded-2xl border space-y-3"><h3 class="font-bold text-emerald-800">📸 ফটো গ্যালারি</h3><form id="gallery-form" class="grid md:grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl border text-xs items-center"><input id="gal-title" required type="text" placeholder="ক্যাপশন *" class="border rounded-lg px-2.5 py-2 bg-white" /><input id="gal-photo" required type="file" accept="image/*" class="border rounded-lg px-2 py-1.5 bg-white" /><button type="submit" class="bg-blue-700 text-white px-3 py-2 rounded-lg font-bold">আপলোড</button></form><div id="gal-list-body" class="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs"></div></div>
    </div>

    <div id="tab-admissions" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-3"><h3 class="font-bold text-emerald-800">অনলাইন ভর্তির আবেদনসমূহ</h3><div id="adm-list-body" class="space-y-3 text-xs"></div></div>
    <div id="tab-corrections" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-3"><h3 class="font-bold text-emerald-800">তথ্য সংশোধন আবেদন</h3><div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">নাম ও ফরম/রোল</th><th class="p-2">ভুল ও সঠিক তথ্য</th><th class="p-2">মোবাইল</th><th class="p-2">অবস্থা</th><th class="p-2">অ্যাকশন</th></tr></thead><tbody id="cor-list-body"></tbody></table></div></div>
    <div id="tab-accounts" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-3">
      <div class="flex flex-wrap justify-between gap-2"><h3 class="font-bold text-emerald-800">পুরাতন ও বর্তমান হিসাব-নিকাশ</h3><div class="flex gap-2 no-print"><select id="acc-filter" onchange="app.renderAccounts()" class="border rounded-lg px-2 py-1 text-xs"><option value="সব">সব</option><option value="বর্তমান">বর্তমান</option><option value="পুরাতন">পুরাতন</option></select><button onclick="window.print()" class="bg-slate-700 text-white px-3 py-1 rounded-lg text-xs">প্রিন্ট</button></div></div>
      <form id="account-form" class="grid md:grid-cols-6 gap-2 bg-slate-50 p-3 rounded-xl border no-print"><input id="acc-date" required type="date" class="border rounded-lg px-2 py-1.5 text-xs bg-white" /><input id="acc-title" required type="text" placeholder="বিবরণ *" class="border rounded-lg px-2 py-1.5 text-xs md:col-span-2" /><select id="acc-period" class="border rounded-lg px-2 py-1.5 text-xs bg-white"><option value="বর্তমান">বর্তমান</option><option value="পুরাতন">পুরাতন</option></select><select id="acc-type" class="border rounded-lg px-2 py-1.5 text-xs bg-white"><option value="আয়">আয়</option><option value="ব্যয়">ব্যয়</option></select><div class="flex gap-1"><input id="acc-amount" required type="number" min="1" placeholder="টাকা *" class="w-full border rounded-lg px-2 py-1.5 text-xs" /><button type="submit" class="bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold">যোগ</button></div></form>
      <div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">তারিখ</th><th class="p-2">সময়</th><th class="p-2">বিবরণ</th><th class="p-2">ধরন</th><th class="p-2">টাকা</th><th class="p-2 no-print">মুছুন</th></tr></thead><tbody id="acc-list-body"></tbody></table></div>
    </div>
    <div id="tab-hostel" class="admin-tab hidden space-y-4">
      <div class="bg-white p-4 rounded-2xl border space-y-3"><h3 class="font-bold text-emerald-800">হোস্টেল</h3><form id="hostel-form" class="grid md:grid-cols-5 gap-2 bg-slate-50 p-3 rounded-xl border"><input id="hos-name" required type="text" placeholder="নাম *" class="border rounded-lg px-2 py-1.5 text-xs" /><input id="hos-dakhila" required type="text" placeholder="ফরম/দাখিলা *" class="border rounded-lg px-2 py-1.5 text-xs" /><input id="hos-room" required type="text" placeholder="রুম/সিট *" class="border rounded-lg px-2 py-1.5 text-xs" /><input id="hos-fee" required type="text" placeholder="ফি/লিল্লাহ *" class="border rounded-lg px-2 py-1.5 text-xs" /><button type="submit" class="bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold">যোগ</button></form><div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">নাম</th><th class="p-2">রুম</th><th class="p-2">ফি</th><th class="p-2">মুছুন</th></tr></thead><tbody id="hos-list-body"></tbody></table></div></div>
      <div class="bg-white p-4 rounded-2xl border space-y-3"><h3 class="font-bold text-emerald-800">সরাসরি দাতা তালিকা</h3><form id="donor-form" class="grid md:grid-cols-6 gap-2 bg-slate-50 p-3 rounded-xl border"><input id="don-date" required type="date" class="border rounded-lg px-2 py-1.5 text-xs bg-white" /><input id="don-name" required type="text" placeholder="নাম *" class="border rounded-lg px-2 py-1.5 text-xs" /><input id="don-phone" type="tel" placeholder="মোবাইল" class="border rounded-lg px-2 py-1.5 text-xs" /><select id="don-type" class="border rounded-lg px-2 py-1.5 text-xs bg-white"><option>আজীবন দাতা</option><option>মাসিক চাঁদা</option><option>এককালীন দান</option></select><input id="don-amount" required type="number" min="1" placeholder="টাকা *" class="border rounded-lg px-2 py-1.5 text-xs" /><button type="submit" class="bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold">যোগ</button></form><div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">তারিখ</th><th class="p-2">নাম</th><th class="p-2">মোবাইল</th><th class="p-2">ধরন</th><th class="p-2">টাকা</th><th class="p-2">মুছুন</th></tr></thead><tbody id="don-list-body"></tbody></table></div></div>
    </div>
    <div id="tab-messages" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-3"><h3 class="font-bold text-emerald-800">বার্তাসমূহ</h3><div id="msg-list-body" class="space-y-2"></div></div>
    <div id="tab-admins" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-4">
      <h3 class="font-bold text-lg text-blue-900">🔑 সহকারী এডমিন ও বিভাগ/জামাত অনুমতি (সুপার এডমিন)</h3>
      <form id="assistant-form" class="bg-blue-50 p-4 rounded-xl border border-blue-200 space-y-3 text-xs">
        <div class="grid md:grid-cols-3 gap-2"><input id="ast-name" required type="text" placeholder="নাম *" class="border rounded-lg px-2.5 py-2 bg-white" /><input id="ast-email" required type="email" placeholder="ইমেইল *" class="border rounded-lg px-2.5 py-2 bg-white" /><input id="ast-pass" type="password" minlength="6" placeholder="পাসওয়ার্ড (নতুন হলে দিন)" class="border rounded-lg px-2.5 py-2 bg-white" /></div>
        <div class="bg-white p-3 rounded-xl border space-y-2"><p class="font-bold text-slate-700">১. কোন কোন মেনু দেখতে পাবেন:</p><div id="ast-perm-boxes" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2"></div></div>
        <div class="grid md:grid-cols-2 gap-2"><div class="bg-white p-3 rounded-xl border space-y-1.5"><p class="font-bold text-emerald-800">২. অনুমোদিত বিভাগ:</p><div id="ast-dept-boxes" class="grid grid-cols-2 gap-1.5"></div></div><div class="bg-white p-3 rounded-xl border space-y-1.5"><p class="font-bold text-blue-800">৩. অনুমোদিত জামাত:</p><div id="ast-class-boxes" class="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto"></div></div></div>
        <button type="submit" class="bg-blue-700 text-white px-5 py-2 rounded-xl font-bold">সহকারী এডমিন সেভ করুন</button>
      </form>
      <div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">নাম ও ইমেইল</th><th class="p-2">অনুমোদিত বিষয় ও এলাকা</th><th class="p-2">অবস্থা</th><th class="p-2">অ্যাকশন</th></tr></thead><tbody id="ast-list-body"></tbody></table></div>
    </div>

    <div id="tab-settings" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-3">
      <h3 class="font-bold text-emerald-800">সেটিংস, একাধিক ব্যাংক একাউন্ট ও স্বাক্ষর</h3>
      <form id="settings-form" class="space-y-3 text-xs md:text-sm">
        <div class="grid md:grid-cols-4 gap-2"><input id="set-bkash" type="text" placeholder="বিকাশ নম্বর" class="border rounded-xl px-3 py-2" /><input id="set-nagad" type="text" placeholder="নগদ নম্বর" class="border rounded-xl px-3 py-2" /><input id="set-rocket" type="text" placeholder="রকেট নম্বর" class="border rounded-xl px-3 py-2" /><input id="set-paylink" type="url" placeholder="পেমেন্ট লিংক" class="border rounded-xl px-3 py-2" /></div>
        <div class="bg-blue-50/70 p-3 rounded-xl border border-blue-200 space-y-2 text-xs">
          <p class="font-bold text-blue-900">🏦 একাধিক ব্যাংক একাউন্ট যোগ করুন:</p>
          <div class="grid md:grid-cols-5 gap-2"><input id="set-bank-name" type="text" placeholder="ব্যাংকের নাম ও শাখা" class="border rounded-xl px-2.5 py-2 bg-white" /><input id="set-bank-title" type="text" placeholder="একাউন্টের নাম" class="border rounded-xl px-2.5 py-2 bg-white" /><input id="set-bank-no" type="text" placeholder="একাউন্ট নম্বর" class="border rounded-xl px-2.5 py-2 bg-white" /><input id="set-bank-routing" type="text" placeholder="রাউটিং (ঐচ্ছিক)" class="border rounded-xl px-2.5 py-2 bg-white" /><button type="button" onclick="app.addBankAcc()" class="bg-blue-700 text-white font-bold rounded-xl px-3 py-2">+ ব্যাংক যোগ</button></div>
          <div id="set-banks-list" class="space-y-1"></div>
        </div>
        <div class="grid md:grid-cols-3 gap-2"><input id="set-address" type="text" placeholder="ঠিকানা" class="border rounded-xl px-3 py-2" /><input id="set-phone" type="text" placeholder="মোবাইল" class="border rounded-xl px-3 py-2" /><input id="set-email" type="email" placeholder="ইমেইল" class="border rounded-xl px-3 py-2" /></div>
        <div class="grid md:grid-cols-2 gap-2"><input id="set-fb" type="url" placeholder="ফেসবুক পেজ লিংক" class="border rounded-xl px-3 py-2" /><input id="set-wa" type="text" placeholder="হোয়াটসঅ্যাপ (880...)" class="border rounded-xl px-3 py-2" /></div>
        <div><label class="text-xs font-bold text-amber-800">🚪 গেট পাশের সাধারণ সময় (আইডি কার্ড ব্যাক পার্ট):</label><textarea id="set-gate-pass" rows="2" placeholder="বৃহস্পতিবার বিকাল ৪:০০ - সন্ধ্যা ৬:০০" class="w-full border rounded-xl px-3 py-2 mt-1 bg-amber-50/40"></textarea></div>
        <div class="grid md:grid-cols-2 gap-2">
          <div class="bg-slate-50 p-3 rounded-xl border space-y-2 text-xs"><div class="flex items-center gap-2"><img id="set-sign-preview" class="h-10 object-contain hidden border rounded bg-white p-0.5" /><span id="set-sign-empty" class="text-slate-500">প্রিন্সিপালের স্বাক্ষর:</span></div><div class="flex items-center gap-2"><input id="set-sign-file" type="file" accept="image/*" class="w-full" /><button type="button" onclick="app.clearPrincipalSign()" class="bg-red-100 text-red-700 px-2 py-1 rounded font-bold">মুছুন</button></div></div>
          <div class="bg-slate-50 p-3 rounded-xl border space-y-2 text-xs"><div class="flex items-center gap-2"><img id="set-edusign-preview" class="h-10 object-contain hidden border rounded bg-white p-0.5" /><span id="set-edusign-empty" class="text-slate-500">শিক্ষা পরিচালকের স্বাক্ষর:</span></div><div class="flex items-center gap-2"><input id="set-edusign-file" type="file" accept="image/*" class="w-full" /><button type="button" onclick="app.clearEduSign()" class="bg-red-100 text-red-700 px-2 py-1 rounded font-bold">মুছুন</button></div></div>
        </div>
        <textarea id="set-about" rows="2" placeholder="মাদ্রাসা সম্পর্কে" class="w-full border rounded-xl px-3 py-2"></textarea>
        <div class="grid md:grid-cols-2 gap-2"><textarea id="set-departments" rows="3" placeholder="বিভাগসমূহ" class="border rounded-xl px-3 py-2"></textarea><textarea id="set-committee" rows="3" placeholder="পরিচালনা কমিটি" class="border rounded-xl px-3 py-2"></textarea></div>
        <button type="submit" class="bg-emerald-700 text-white font-bold px-5 py-2 rounded-xl">সেটিংস সেভ করুন</button>
      </form>
    </div>
  </div>
`;
