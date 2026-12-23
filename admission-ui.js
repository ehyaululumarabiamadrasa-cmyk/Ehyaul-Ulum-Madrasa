export const admissionHTML = `
  <div class="bg-white p-5 md:p-8 rounded-2xl border shadow-sm space-y-6">
    <div class="border-b pb-3">
      <h2 class="text-2xl font-bold text-emerald-800">অনলাইন ভর্তি আবেদন ফর্ম</h2>
      <p class="text-xs md:text-sm text-slate-500">সঠিক তথ্য, ছবি, অঙ্গীকারনামা ও ভর্তি ফি (১৫০০ টাকা) প্রদান করে আবেদন সম্পন্ন করুন।</p>
    </div>

    <form id="admission-form" class="space-y-5 text-sm">
      <div class="grid md:grid-cols-3 gap-3">
        <div class="md:col-span-2 grid sm:grid-cols-2 gap-3">
          <input id="adm-name" required type="text" placeholder="শিক্ষার্থীর পূর্ণ নাম *" class="border rounded-xl px-3 py-2.5 sm:col-span-2" />
          <input id="adm-father" required type="text" placeholder="পিতার নাম *" class="border rounded-xl px-3 py-2.5" />
          <input id="adm-mother" required type="text" placeholder="মাতার নাম *" class="border rounded-xl px-3 py-2.5" />
          <div><label class="text-xs text-slate-500">জন্ম তারিখ *</label><input id="adm-dob" required type="date" class="w-full border rounded-xl px-3 py-2 bg-white" /></div>
          <div><label class="text-xs text-slate-500">বয়স (বছর) *</label><input id="adm-age" required type="text" placeholder="যেমন: ১২ বছর" class="w-full border rounded-xl px-3 py-2" /></div>
          <input id="adm-nationality" required type="text" value="বাংলাদেশী" placeholder="জাতীয়তা *" class="border rounded-xl px-3 py-2.5" />
          <input id="adm-phone" required type="tel" placeholder="অভিভাবকের মোবাইল নাম্বার *" class="border rounded-xl px-3 py-2.5" />
          <select id="adm-dept" class="border rounded-xl px-3 py-2.5 bg-white"><option>নূরানী বিভাগ</option><option>নাযেরা বিভাগ</option><option>হিফজ বিভাগ</option><option>কিতাব বিভাগ</option></select>
          <select id="adm-type" class="border rounded-xl px-3 py-2.5 bg-white"><option>আবাসিক (হোস্টেল)</option><option>অনাবাসিক</option><option>লিল্লাহ বোর্ডিং</option></select>
        </div>
        <div class="border rounded-2xl p-4 bg-slate-50 flex flex-col items-center justify-center text-center space-y-2">
          <img id="adm-photo-preview" src="logo.jpg" onerror="this.onerror=null;this.src='Logo.jpg';" class="w-28 h-32 object-cover rounded-xl border bg-white" />
          <label class="text-xs font-bold text-emerald-800">শিক্ষার্থীর ছবি যুক্ত করুন *</label>
          <input id="adm-photo" required type="file" accept="image/*" class="text-xs w-full" />
        </div>
      </div>

      <div class="bg-slate-50 p-4 rounded-2xl border space-y-2">
        <p class="font-bold text-slate-700">স্থায়ী ঠিকানা *</p>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-2">
          <input id="adm-perm-vill" required type="text" placeholder="গ্রাম *" class="border rounded-xl px-3 py-2 bg-white" />
          <input id="adm-perm-po" required type="text" placeholder="পোস্ট অফিস *" class="border rounded-xl px-3 py-2 bg-white" />
          <input id="adm-perm-thana" required type="text" placeholder="থানা *" class="border rounded-xl px-3 py-2 bg-white" />
          <input id="adm-perm-dist" required type="text" placeholder="জেলা *" class="border rounded-xl px-3 py-2 bg-white" />
        </div>
      </div>

      <div class="bg-slate-50 p-4 rounded-2xl border space-y-2">
        <div class="flex flex-wrap justify-between items-center gap-2"><p class="font-bold text-slate-700">বর্তমান ঠিকানা *</p><label class="text-xs flex items-center gap-1.5 cursor-pointer text-emerald-700 font-semibold"><input type="checkbox" id="adm-same-addr" onchange="app.copyPermAddr()" /> স্থায়ী ঠিকানার অনুরূপ</label></div>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-2">
          <input id="adm-pres-vill" required type="text" placeholder="গ্রাম *" class="border rounded-xl px-3 py-2 bg-white" />
          <input id="adm-pres-po" required type="text" placeholder="পোস্ট অফিস *" class="border rounded-xl px-3 py-2 bg-white" />
          <input id="adm-pres-thana" required type="text" placeholder="থানা *" class="border rounded-xl px-3 py-2 bg-white" />
          <input id="adm-pres-dist" required type="text" placeholder="জেলা *" class="border rounded-xl px-3 py-2 bg-white" />
        </div>
      </div>

      <div class="bg-emerald-50/70 p-4 md:p-5 rounded-2xl border border-emerald-200 space-y-3">
        <h3 class="font-bold text-base text-emerald-900 underline">শিক্ষার্থীর অঙ্গীকারনামা</h3>
        <p class="text-xs md:text-sm text-slate-700 leading-relaxed">
          আমি <b class="adm-fill-name">............................................</b> এই মর্মে অঙ্গীকার করছি যে, একমাত্র আল্লাহর সন্তুষ্টির জন্য দীনি ইলম শিক্ষা করব। মাদরাসার সকল নিয়ম-কানুন মেনে চলব এবং কুরআন-সুন্নাহর পরিপন্থী কোন কাজ করব না। লেবাসে, চলনে-বলনে সুন্নাহর পূর্ণ অনুসরণ করব। শিক্ষারত অবস্থায় কোন রাজনৈতিক সংগঠনে যুক্ত হব না বা মিছিল-মিটিংয়ে অংশগ্রহণ করব না। মোবাইল-ফোনসহ মাদরাসার লিখিত ও মৌখিক নিষেধাজ্ঞার আওতাভুক্ত সকল জিনিস ব্যবহার হতে সম্পূর্ণ বিরত থাকব। নিজেকে একজন দীনের প্রকৃত আলেম, হাফেজ, দীন ও দেশের যোগ্য খাদেম হিসেবে গড়ে তুলতে শিক্ষকবৃন্দের সকল আদেশ-নির্দেশনা সন্তুষ্টচিত্তে মেনে চলব। মাদরাসার নিয়ম-কানুন ও দীনি চেতনা পরিপন্থী কোন কাজ আমার দ্বারা সংগঠিত হলে কর্তৃপক্ষের যেকোন সিদ্ধান্ত মেনে নিতে বাধ্য থাকব।
        </p>
        <div class="grid sm:grid-cols-2 gap-2"><input id="adm-stu-sign" required type="text" placeholder="শিক্ষার্থীর স্বাক্ষর (পূর্ণ নাম লিখুন) *" class="border rounded-xl px-3 py-2 bg-white" /><input id="adm-stu-date" required type="date" class="border rounded-xl px-3 py-2 bg-white" /></div>
        <label class="flex items-center gap-2 text-xs font-bold text-emerald-900 cursor-pointer"><input type="checkbox" required /> আমি উপরের অঙ্গীকারনামা পড়েছি এবং সম্পূর্ণ মেনে চলতে অঙ্গীকার করছি।</label>
      </div>

      <div class="bg-blue-50/70 p-4 md:p-5 rounded-2xl border border-blue-200 space-y-3">
        <h3 class="font-bold text-base text-blue-900 underline">অভিভাবকের প্রতিশ্রুতি</h3>
        <p class="text-xs md:text-sm text-slate-700 leading-relaxed">
          আমি এই মর্মে প্রতিশ্রুতি দিচ্ছি যে, অভিভাবক হিসেবে আমার উপর অর্পিত দায়িত্ব সঠিকভাবে পালন করব। আমার সন্তানের উন্নতিকল্পে মাদরাসা থেকে যে নসিহত প্রদান করা হবে, আমি তা পালনে সদাসচেষ্ট থাকব। মাদরাসার সাথে নিয়মিত যোগাযোগ ও সন্তানের পড়াশোনার যথাযথ খোঁজ খবর রাখব। অভিভাবক মজলিসগুলোতে নিয়মিত উপস্থিত থাকব। কোনো কারণে না আসতে পারলে কর্তৃপক্ষকে আগেই অবহিত করব। ছুটি ও খোলার সঠিক সময়ে যথা নিয়মে শিক্ষার্থীকে নিয়ে যাব এবং পৌঁছিয়ে দিব। মাদরাসায় প্রবেশকালে মহিলা অভিভাবকগণ অবশ্যই পর্দা পরা করব। মাদরাসার একজন হিতাকাঙ্ক্ষী হিসেবে এর সার্বিক উন্নতির জন্য যথাসাধ্য চেষ্টা করব। মাদরাসা কর্তৃক নির্ধারিত মাসিক বেতন প্রতি মাসের ৫ তারিখের মধ্যে পরিশোধ করব। মাদরাসাতে অবস্থানকালীন শিক্ষার্থীর আবাসিক, অনাবাসিক বা প্রাকৃতিক দুর্ঘটনার জন্য কর্তৃপক্ষকে কোন অবস্থাতেই দায়ী করব না। মাদরাসার আদর্শ ও নিয়ম-কানুনের পরিপন্থী কোন আচরণ আমার কিংবা আমার সন্তান থেকে পাওয়া গেলে কর্তৃপক্ষের যেকোন সিদ্ধান্ত চূড়ান্ত বলে মেনে নেব। কোন বিষয়ে অভিযোগ থাকলে সংশ্লিষ্ট শিক্ষক/কর্মচারী/অভিভাবক এর নিকট কৈফিয়ত না চেয়ে নির্ধারিত দায়িত্বশীল বা সরাসরি মুহতামিম সাহেবকে জানাব এবং তার সিদ্ধান্ত মেনে নিতে বাধ্য থাকব।
        </p>
        <input id="adm-guard-sign" required type="text" placeholder="অভিভাবকের স্বাক্ষর (পূর্ণ নাম লিখুন) *" class="w-full sm:w-1/2 border rounded-xl px-3 py-2 bg-white" />
        <label class="flex items-center gap-2 text-xs font-bold text-blue-900 cursor-pointer"><input type="checkbox" required /> আমি উপরের অভিভাবকের প্রতিশ্রুতি মেনে চলতে সম্মত আছি।</label>
      </div>

      <div class="bg-amber-50 p-4 md:p-5 rounded-2xl border-2 border-amber-300 space-y-3">
        <h3 class="font-bold text-lg text-amber-900">ভর্তি ফি প্রদান করুন: ১,৫০০ টাকা মাত্র</h3>
        <p class="text-xs text-slate-700">নিচের যেকোনো নম্বর বা ব্যাংক একাউন্টে <b>১৫০০ টাকা</b> পাঠিয়ে নিচে প্রেরকের তথ্য ও TrxID/রেফারেন্স লিখুন:</p>
        <div class="grid md:grid-cols-3 gap-2 text-xs">
          <div class="bg-white p-2.5 rounded-xl border flex justify-between items-center"><span><b>বিকাশ:</b> <span class="pay-bkash">সেটিংস থেকে যোগ করুন</span></span><button type="button" onclick="app.copyPay('bkash')" class="bg-pink-600 text-white px-2 py-1 rounded">কপি</button></div>
          <div class="bg-white p-2.5 rounded-xl border flex justify-between items-center"><span><b>নগদ:</b> <span class="pay-nagad">সেটিংস থেকে যোগ করুন</span></span><button type="button" onclick="app.copyPay('nagad')" class="bg-orange-600 text-white px-2 py-1 rounded">কপি</button></div>
          <div class="bg-white p-2.5 rounded-xl border flex justify-between items-center"><span><b>রকেট:</b> <span class="pay-rocket">সেটিংস থেকে যোগ করুন</span></span><button type="button" onclick="app.copyPay('rocket')" class="bg-purple-700 text-white px-2 py-1 rounded">কপি</button></div>
        </div>
        <div class="bg-white p-2.5 rounded-xl border flex flex-wrap justify-between items-center gap-2 text-xs">
          <span><b>🏦 ব্যাংক একাউন্ট:</b> <span class="pay-bank-info">ব্যাংক একাউন্ট সেটিংস থেকে যোগ করুন</span></span>
          <button type="button" onclick="app.copyPay('bank')" class="bg-blue-700 text-white px-2.5 py-1 rounded font-semibold">একাউন্ট নং কপি</button>
        </div>
        <div class="grid md:grid-cols-3 gap-2">
          <select id="adm-pay-method" class="border rounded-xl px-3 py-2 bg-white"><option>বিকাশ (bKash)</option><option>নগদ (Nagad)</option><option>রকেট (Rocket)</option><option>ব্যাংক ট্রান্সফার (Bank)</option></select>
          <input id="adm-pay-sender" required type="text" placeholder="যে নম্বর/একাউন্ট থেকে পাঠিয়েছেন *" class="border rounded-xl px-3 py-2 bg-white" />
          <input id="adm-pay-trx" required type="text" placeholder="ট্রানজেকশন আইডি (TrxID/রেফারেন্স) *" class="border rounded-xl px-3 py-2 bg-white" />
        </div>
      </div>

      <button type="submit" class="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3.5 rounded-2xl text-base shadow-lg">ভর্তির আবেদন ও ফি জমা দিন</button>
    </form>
    <div id="adm-receipt"></div>
  </div>
`;
