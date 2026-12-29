export const adminStuModalsHTML = `
  <div id="promote-modal" class="fixed inset-0 bg-black/50 z-50 hidden flex items-center justify-center p-4">
    <form id="promote-form" class="bg-white w-full max-w-md rounded-2xl p-5 space-y-3 text-xs max-h-[90vh] overflow-y-auto">
      <div class="flex justify-between items-center border-b pb-2"><h4 id="prom-title" class="font-bold text-base text-purple-900">নতুন শ্রেণিতে / বিভাগে প্রমোশন</h4><button type="button" onclick="document.getElementById('promote-modal').classList.add('hidden')" class="font-bold text-slate-500">✕</button></div>
      <div id="prom-checklist" class="max-h-40 overflow-y-auto space-y-1 bg-slate-50 p-2 rounded-xl border"></div>
      <div class="grid grid-cols-2 gap-2">
        <div><label>নতুন বিভাগ *</label><select id="prom-dept" onchange="app.fillPromClasses()" required class="w-full border rounded-lg px-2 py-2 bg-white mt-0.5"></select></div>
        <div><label>নতুন জামাত *</label><select id="prom-class" required class="w-full border rounded-lg px-2 py-2 bg-white mt-0.5"></select></div>
        <div><label>নতুন শিক্ষাবর্ষ *</label><input id="prom-year" required value="২০২৭" class="w-full border rounded-lg px-2 py-2 mt-0.5" /></div>
        <div id="prom-roll-wrap"><label>নতুন রোল (ঐচ্ছিক)</label><input id="prom-roll" class="w-full border rounded-lg px-2 py-2 mt-0.5" /></div>
      </div>
      <label class="flex items-center gap-2 font-semibold text-emerald-800"><input id="prom-mark-old" type="checkbox" checked /> পুরাতন ছাত্র হিসেবে চিহ্নিত করুন</label>
      <button type="submit" class="w-full bg-purple-700 text-white font-bold py-2.5 rounded-xl">প্রমোশন নিশ্চিত করুন</button>
    </form>
  </div>

  <div id="depart-modal" class="fixed inset-0 bg-black/50 z-50 hidden flex items-center justify-center p-4">
    <form id="depart-form" class="bg-white w-full max-w-md rounded-2xl p-5 space-y-3 text-xs">
      <div class="flex justify-between items-center border-b pb-2"><h4 id="dep-title" class="font-bold text-base text-emerald-900">বিদায়ী / কর্তনকৃত ছাত্র</h4><button type="button" onclick="document.getElementById('depart-modal').classList.add('hidden')" class="font-bold text-slate-500">✕</button></div>
      <input id="dep-mode" type="hidden" /><input id="dep-stu-id" type="hidden" />
      <p id="dep-stu-lbl" class="p-2 bg-slate-50 border rounded-xl font-bold text-slate-800 hidden"></p>
      <div id="dep-pick-wrap" class="hidden"><label>শিক্ষার্থী নির্বাচন করুন *</label><select id="dep-stu-pick" class="w-full border rounded-lg px-2.5 py-2 bg-white mt-0.5"></select></div>
      <div><label id="dep-date-lbl">তারিখ *</label><input id="dep-date" required type="date" class="w-full border rounded-lg px-2.5 py-2 mt-0.5 bg-white" /></div>
      <div><label id="dep-dur-lbl">মাদ্রাসায় কতদিন পড়াশোনা করেছে *</label><input id="dep-dur" required type="text" placeholder="যেমন: ২০২২ থেকে ২০২৬ (৪ বছর)" class="w-full border rounded-lg px-2.5 py-2 mt-0.5" /></div>
      <div><label>মন্তব্য / বিস্তারিত (ঐচ্ছিক)</label><input id="dep-note" type="text" placeholder="যেমন: সম্মানে বিদায় / অন্য মাদ্রাসায় গমন" class="w-full border rounded-lg px-2.5 py-2 mt-0.5" /></div>
      <button type="submit" class="w-full bg-emerald-700 text-white font-bold py-2.5 rounded-xl">তালিকায় সংরক্ষণ করুন</button>
    </form>
  </div>

  <div id="student-edit-modal" class="fixed inset-0 bg-black/50 z-50 hidden flex items-center justify-center p-4">
    <form id="student-edit-form" class="bg-white w-full max-w-2xl rounded-2xl p-5 space-y-3 text-xs max-h-[90vh] overflow-y-auto">
      <div class="flex justify-between items-center border-b pb-2"><h4 class="font-bold text-base text-emerald-800">শিক্ষার্থীর তথ্য ও ছবি সংশোধন</h4><button type="button" onclick="document.getElementById('student-edit-modal').classList.add('hidden')" class="font-bold text-slate-500">✕</button></div>
      <input id="edit-stu-id" type="hidden" />
      <div class="grid grid-cols-2 md:grid-cols-3 gap-2">
        <div><label>নাম</label><input id="edit-stu-name" required class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>পিতার নাম</label><input id="edit-stu-father" required class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>মাতার নাম</label><input id="edit-stu-mother" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>জন্ম তারিখ</label><input id="edit-stu-dob" type="date" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>ফরম / দাখিলা নং</label><input id="edit-stu-dakhila" required class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>রোল নং (ঐচ্ছিক)</label><input id="edit-stu-roll" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>শিক্ষাবর্ষ</label><input id="edit-stu-year" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>ভর্তির তারিখ</label><input id="edit-stu-adm-date" type="date" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>নির্ধারিত বেতন</label><input id="edit-stu-fee" class="w-full border rounded-lg px-2 py-1.5" /></div>
        <div><label>রক্তের গ্রুপ</label><select id="edit-stu-blood" class="w-full border rounded-lg px-2 py-1.5 bg-white"><option value="">নেই</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>O+</option><option>O-</option><option>AB+</option><option>AB-</option></select></div>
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
        <div class="col-span-2 md:col-span-3"><label class="text-amber-800 font-bold">🚪 গেট পাশের সময় (এই ছাত্রের জন্য আলাদা — খালি রাখলে সাধারণ নিয়ম)</label><input id="edit-stu-gate-pass" placeholder="যেমন: প্রতি বৃহস্পতিবার বিকাল ৪:০০ - ৫:০০" class="w-full border rounded-lg px-2 py-1.5 bg-amber-50/40" /></div>
        <div class="col-span-2 md:col-span-3 flex items-center gap-2"><img id="edit-stu-photo-prev" class="w-10 h-12 object-cover rounded border hidden" /><div class="flex-1"><label>ছবি পরিবর্তন ও ক্রপ</label><input id="edit-stu-photo" type="file" accept="image/*" class="w-full border rounded-lg px-2 py-1" /></div></div>
      </div>
      <button type="submit" class="w-full bg-emerald-700 text-white font-bold py-2.5 rounded-xl">সংশোধন সেভ করুন</button>
    </form>
  </div>
`;
