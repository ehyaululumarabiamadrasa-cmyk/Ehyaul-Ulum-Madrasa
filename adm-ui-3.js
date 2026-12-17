export const admUI3 = `
    <div id="tab-media" class="admin-tab hidden space-y-5">
      <div class="bg-white p-4 rounded-2xl border space-y-3">
        <h3 class="font-bold text-emerald-800">📢 মাদ্রাসার নতুন বিজ্ঞপ্তি প্রকাশ</h3>
        <form id="notice-form" class="grid md:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-xl border text-xs">
          <input id="not-date" required type="date" class="border rounded-lg px-2.5 py-2 bg-white" />
          <input id="not-title" required type="text" placeholder="বিজ্ঞপ্তির শিরোনাম *" class="border rounded-lg px-2.5 py-2 md:col-span-2" />
          <button type="submit" class="bg-emerald-700 text-white px-3 py-2 rounded-lg font-bold">প্রকাশ করুন</button>
          <textarea id="not-body" required rows="2" placeholder="বিস্তারিত... *" class="border rounded-lg px-2.5 py-2 md:col-span-4"></textarea>
        </form>
        <div id="not-list-body" class="space-y-2 text-xs"></div>
      </div>
      <div class="bg-white p-4 rounded-2xl border space-y-3">
        <h3 class="font-bold text-emerald-800">📸 হোম পেজের ছবি যুক্ত করুন</h3>
        <form id="gallery-form" class="grid md:grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl border text-xs items-center">
          <input id="gal-title" required type="text" placeholder="ছবির ক্যাপশন *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <input id="gal-photo" required type="file" accept="image/*" class="border rounded-lg px-2 py-1.5 bg-white" />
          <button type="submit" class="bg-blue-700 text-white px-3 py-2 rounded-lg font-bold">আপলোড</button>
        </form>
        <div id="gal-list-body" class="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs"></div>
      </div>
    </div>

    <div id="tab-admissions" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-3"><h3 class="font-bold text-emerald-800">অনলাইন ভর্তির আবেদনসমূহ</h3><div id="adm-list-body" class="space-y-3 text-xs"></div></div>
    <div id="tab-payments" class="admin-tab hidden space-y-4">
      <div class="bg-white p-4 rounded-2xl border space-y-2"><h3 class="font-bold text-blue-900">মাসিক বেতন যাচাই</h3><div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">নাম</th><th class="p-2">মাস/শ্রেণি</th><th class="p-2">টাকা/TrxID</th><th class="p-2">অবস্থা</th><th class="p-2">অ্যাকশন</th></tr></thead><tbody id="fee-adm-body"></tbody></table></div></div>
      <div class="bg-white p-4 rounded-2xl border space-y-2"><h3 class="font-bold text-emerald-800">অনলাইন দান যাচাই</h3><div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">দাতা</th><th class="p-2">খাত</th><th class="p-2">টাকা/TrxID</th><th class="p-2">অবস্থা</th><th class="p-2">অ্যাকশন</th></tr></thead><tbody id="don-adm-body"></tbody></table></div></div>
    </div>
    <div id="tab-corrections" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-3"><h3 class="font-bold text-emerald-800">তথ্য সংশোধন আবেদনসমূহ</h3><div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">নাম ও ফরম/রোল</th><th class="p-2">ভুল ও সঠিক তথ্য</th><th class="p-2">মোবাইল</th><th class="p-2">অবস্থা</th><th class="p-2">অ্যাকশন</th></tr></thead><tbody id="cor-list-body"></tbody></table></div></div>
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
      <h3 class="font-bold text-lg text-blue-900">🔑 সহকারী এডমিন ও বিস্তারিত অনুমতি নির্ধারণ</h3>
      <form id="assistant-form" class="bg-blue-50 p-4 rounded-xl border border-blue-200 space-y-3 text-xs">
        <div class="grid md:grid-cols-3 gap-2">
          <input id="ast-name" required type="text" placeholder="সহকারী এডমিনের নাম *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <input id="ast-email" required type="email" placeholder="ইমেইল *" class="border rounded-lg px-2.5 py-2 bg-white" />
          <input id="ast-pass" type="password" minlength="6" placeholder="পাসওয়ার্ড (নতুন হলে দিন)" class="border rounded-lg px-2.5 py-2 bg-white" />
        </div>
        <div class="bg-white p-3 rounded-xl border space-y-2"><p class="font-bold text-slate-700">তিনি কোন কোন বিষয় দেখতে পাবেন টিক দিন:</p><div id="ast-perm-boxes" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2"></div></div>
        <button type="submit" class="bg-blue-700 text-white px-5 py-2 rounded-xl font-bold">সহকারী এডমিন সেভ / অনুমতি আপডেট করুন</button>
      </form>
      <div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-100 border-b"><th class="p-2">নাম ও ইমেইল</th><th class="p-2">অনুমোদিত বিষয়সমূহ</th><th class="p-2">অবস্থা</th><th class="p-2">অ্যাকশন</th></tr></thead><tbody id="ast-list-body"></tbody></table></div>
    </div>

    <div id="tab-settings" class="admin-tab hidden bg-white p-4 rounded-2xl border space-y-3">
      <h3 class="font-bold text-emerald-800">সেটিংস ও পেমেন্ট নম্বর</h3>
      <form id="settings-form" class="space-y-2.5 text-xs md:text-sm">
        <div class="grid md:grid-cols-4 gap-2"><input id="set-bkash" type="text" placeholder="বিকাশ নম্বর" class="border rounded-xl px-3 py-2" /><input id="set-nagad" type="text" placeholder="নগদ নম্বর" class="border rounded-xl px-3 py-2" /><input id="set-rocket" type="text" placeholder="রকেট নম্বর" class="border rounded-xl px-3 py-2" /><input id="set-paylink" type="url" placeholder="পেমেন্ট লিংক" class="border rounded-xl px-3 py-2" /></div>
        <div class="grid md:grid-cols-3 gap-2"><input id="set-address" type="text" placeholder="ঠিকানা" class="border rounded-xl px-3 py-2" /><input id="set-phone" type="text" placeholder="মোবাইল" class="border rounded-xl px-3 py-2" /><input id="set-email" type="email" placeholder="ইমেইল" class="border rounded-xl px-3 py-2" /></div>
        <div class="grid md:grid-cols-2 gap-2"><input id="set-fb" type="url" placeholder="ফেসবুক লিংক" class="border rounded-xl px-3 py-2" /><input id="set-wa" type="text" placeholder="হোয়াটসঅ্যাপ (880...)" class="border rounded-xl px-3 py-2" /></div>
        <textarea id="set-about" rows="2" placeholder="মাদ্রাসা সম্পর্কে" class="w-full border rounded-xl px-3 py-2"></textarea>
        <div class="grid md:grid-cols-2 gap-2"><textarea id="set-departments" rows="3" placeholder="বিভাগসমূহ" class="border rounded-xl px-3 py-2"></textarea><textarea id="set-committee" rows="3" placeholder="পরিচালনা কমিটি" class="border rounded-xl px-3 py-2"></textarea></div>
        <button type="submit" class="bg-emerald-700 text-white font-bold px-5 py-2 rounded-xl">সেটিংস সেভ করুন</button>
      </form>
    </div>
`;
