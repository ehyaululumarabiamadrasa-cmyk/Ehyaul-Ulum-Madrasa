export const pubFormsHTML = `
  <div id="page-fees" class="pub-page hidden bg-white p-6 rounded-2xl border shadow-sm space-y-5">
    <h2 class="text-2xl font-bold text-emerald-800 border-b pb-2">শিক্ষার্থীর মাসিক বেতন ও বোর্ডিং ফি প্রদান</h2>
    <div class="bg-blue-50 border border-blue-200 p-4 rounded-2xl space-y-2 text-sm">
      <p class="font-bold text-blue-900">পেমেন্ট নম্বরসমূহ (প্রতি মাসের ৫ তারিখের মধ্যে পরিশোধ করুন):</p>
      <div class="grid md:grid-cols-3 gap-2">
        <div class="bg-white p-2.5 rounded-xl border flex justify-between items-center"><span><b>বিকাশ:</b> <span class="pay-bkash">সেটিংস থেকে যোগ করুন</span></span><button type="button" onclick="app.copyPay('bkash')" class="text-xs bg-pink-600 text-white px-2 py-1 rounded">কপি</button></div>
        <div class="bg-white p-2.5 rounded-xl border flex justify-between items-center"><span><b>নগদ:</b> <span class="pay-nagad">সেটিংস থেকে যোগ করুন</span></span><button type="button" onclick="app.copyPay('nagad')" class="text-xs bg-orange-600 text-white px-2 py-1 rounded">কপি</button></div>
        <div class="bg-white p-2.5 rounded-xl border flex justify-between items-center"><span><b>রকেট:</b> <span class="pay-rocket">সেটিংস থেকে যোগ করুন</span></span><button type="button" onclick="app.copyPay('rocket')" class="text-xs bg-purple-700 text-white px-2 py-1 rounded">কপি</button></div>
      </div>
    </div>
    <form id="fee-form" class="grid md:grid-cols-2 gap-3 text-sm">
      <input id="fee-name" required type="text" placeholder="শিক্ষার্থীর নাম *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="fee-dakhila" required type="text" placeholder="ফরম / দাখিলা নাম্বার *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="fee-roll" required type="text" placeholder="রোল নাম্বার *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="fee-class" required type="text" placeholder="বিভাগ / জামাত *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="fee-month" required type="text" placeholder="মাসের নাম ও সাল (যেমন: ডিসেম্বর ২০২৬) *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="fee-amount" required type="number" min="1" placeholder="টাকার পরিমাণ *" class="border rounded-xl px-3.5 py-2.5" />
      <select id="fee-method" class="border rounded-xl px-3.5 py-2.5 bg-white"><option>বিকাশ (bKash)</option><option>নগদ (Nagad)</option><option>রকেট (Rocket)</option></select>
      <input id="fee-sender" required type="tel" placeholder="প্রেরকের মোবাইল নম্বর *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="fee-trx" required type="text" placeholder="ট্রানজেকশন আইডি (TrxID) *" class="border rounded-xl px-3.5 py-2.5 md:col-span-2" />
      <button type="submit" class="md:col-span-2 bg-blue-700 hover:bg-blue-800 text-white font-bold py-3 rounded-xl shadow">মাসিক বেতন জমা দিন</button>
    </form>
    <div id="fee-receipt"></div>
    <div class="pt-4 border-t space-y-3 no-print">
      <h3 class="font-bold text-slate-800">বেতন জমার অবস্থা যাচাই করুন</h3>
      <div class="grid md:grid-cols-3 gap-2">
        <input id="fee-chk-roll" type="text" placeholder="রোল নাম্বার" class="border rounded-xl px-3 py-2 text-sm" />
        <input id="fee-chk-dakhila" type="text" placeholder="ফরম / দাখিলা নাম্বার" class="border rounded-xl px-3 py-2 text-sm" />
        <button onclick="app.checkFeeStatus()" class="bg-slate-800 text-white rounded-xl px-4 py-2 text-sm font-bold">যাচাই করুন</button>
      </div>
      <div id="fee-status-out" class="text-sm"></div>
    </div>
  </div>

  <div id="page-admission" class="pub-page hidden"></div>

  <div id="page-correction" class="pub-page hidden bg-white p-6 rounded-2xl border shadow-sm space-y-4">
    <h2 class="text-2xl font-bold text-emerald-800 border-b pb-2">শিক্ষার্থীর ভুল তথ্য সংশোধনের আবেদন</h2>
    <p class="text-xs md:text-sm text-slate-600">নামের বানান, পিতা-মাতার নাম, জন্ম তারিখ বা অন্য কোনো তথ্য ভুল থাকলে নিচের ফর্মটি পূরণ করে আবেদন করুন।</p>
    <form id="correction-form" class="grid md:grid-cols-2 gap-3 text-sm">
      <input id="cor-name" required type="text" placeholder="শিক্ষার্থীর বর্তমান নাম *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="cor-dakhila" required type="text" placeholder="ফরম / দাখিলা নাম্বার *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="cor-roll" required type="text" placeholder="রোল নাম্বার *" class="border rounded-xl px-3.5 py-2.5" />
      <select id="cor-field" class="border rounded-xl px-3.5 py-2.5 bg-white">
        <option>শিক্ষার্থীর নাম</option><option>পিতার নাম</option><option>মাতার নাম</option><option>জন্ম নিবন্ধন / এনআইডি</option><option>ঠিকানা</option><option>অভিভাবকের মোবাইল</option><option>বিভাগ / শ্রেণি</option><option>অন্যান্য তথ্য</option>
      </select>
      <input id="cor-wrong" required type="text" placeholder="বর্তমানে ভুল যা লেখা আছে *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="cor-correct" required type="text" placeholder="সঠিক তথ্য যা হবে *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="cor-phone" required type="tel" placeholder="যোগাযোগের মোবাইল নাম্বার *" class="border rounded-xl px-3.5 py-2.5" />
      <input id="cor-note" type="text" placeholder="কারণ বা মন্তব্য (ঐচ্ছিক)" class="border rounded-xl px-3.5 py-2.5" />
      <button type="submit" class="md:col-span-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl">সংশোধন আবেদন জমা দিন</button>
    </form>
  </div>

  <div id="page-contact" class="pub-page hidden grid md:grid-cols-2 gap-6 bg-gradient-to-r from-emerald-900 to-blue-950 text-white p-6 md:p-8 rounded-3xl shadow-lg">
    <div class="space-y-3">
      <h2 class="text-2xl font-bold text-amber-300">যোগাযোগ ও সোশ্যাল মিডিয়া</h2>
      <p class="text-sm text-emerald-100"><b>ঠিকানা:</b> <span id="pub-address">বন্দর, চট্টগ্রাম, বাংলাদেশ</span></p>
      <p class="text-sm text-emerald-100"><b>মোবাইল:</b> <span id="pub-phone">সেটিংস থেকে যোগ করুন</span></p>
      <p class="text-sm text-emerald-100"><b>ইমেইল:</b> <span id="pub-email">info@ehyaululum.edu.bd</span></p>
      <div class="flex flex-wrap gap-3 pt-2">
        <a id="pub-fb" href="https://facebook.com" target="_blank" class="bg-blue-600 px-4 py-2 rounded-xl text-sm font-bold">সরাসরি ফেসবুক পেজ</a>
        <a id="pub-wa" href="https://wa.me/8801700000000" target="_blank" class="bg-green-500 text-slate-900 px-4 py-2 rounded-xl text-sm font-bold">সরাসরি হোয়াটসঅ্যাপ</a>
      </div>
    </div>
    <form id="contact-form" class="space-y-2.5 bg-white/10 p-4 rounded-2xl border border-white/15">
      <h3 class="font-bold">মাদ্রাসা কর্তৃপক্ষকে বার্তা পাঠান</h3>
      <input id="msg-name" required type="text" placeholder="আপনার নাম *" class="w-full rounded-xl px-3 py-2 text-sm text-slate-900" />
      <input id="msg-phone" required type="tel" placeholder="মোবাইল নাম্বার *" class="w-full rounded-xl px-3 py-2 text-sm text-slate-900" />
      <textarea id="msg-text" required rows="3" placeholder="আপনার বার্তা লিখুন... *" class="w-full rounded-xl px-3 py-2 text-sm text-slate-900"></textarea>
      <button type="submit" class="bg-amber-400 text-slate-900 font-bold px-5 py-2 rounded-xl text-sm">বার্তা প্রেরণ করুন</button>
    </form>
  </div>
`;
