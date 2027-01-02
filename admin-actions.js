import { db, today, toast, askConfirm, askInput, writeAuditLog, syncFeeVerificationByPair } from "./fb.js";
import { collection, doc, addDoc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

export function compressSignPng(file, maxW = 280) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas'), scale = Math.min(1, maxW / img.width);
        canvas.width = img.width * scale; canvas.height = img.height * scale;
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = reject; img.src = e.target.result;
    };
    reader.onerror = reject; reader.readAsDataURL(file);
  });
}

export function setupAdminActions(st, ctx) {
  Object.assign(window.app, {
    editAssistantPerms: id => {
      const a = st.admins.find(x => x.id === id); if (!a) return;
      document.getElementById('ast-name').value = a.name || '';
      document.getElementById('ast-email').value = a.email || '';
      document.getElementById('ast-pass').value = '';
      document.querySelectorAll('.ast-perm-chk').forEach(c => c.checked = (a.permissions || []).includes(c.value));
      document.querySelectorAll('.ast-dept-chk').forEach(c => c.checked = (a.allowedDepts || []).includes(c.value));
      document.querySelectorAll('.ast-cls-chk').forEach(c => c.checked = (a.allowedClasses || []).includes(c.value));
      toast('অনুমতি পরিবর্তন করে সেভ চাপুন');
    },
    toggleAssistantActive: async (id, makeActive) => {
      if (!ctx.isSuper()) return;
      await updateDoc(doc(db, 'admins', id), { active: !!makeActive, updatedAt: Date.now() });
      await writeAuditLog(makeActive ? 'সহকারী এডমিন সক্রিয়' : 'সহকারী এডমিন নিষ্ক্রিয়', 'admins', id);
      toast(makeActive ? 'অ্যাডমিন সক্রিয় হয়েছে' : 'অ্যাডমিন নিষ্ক্রিয় করা হয়েছে');
      ctx.loadAll();
    },
    approveAdmission: async id => {
      const a = st.admissions.find(x => x.id === id); if (!a) return;
      const dakhila = await askInput('ভর্তি গৃহীত করতে ফরম/দাখিলা নাম্বার দিন (না চাইলে খালি রাখুন):', '', 'ফরম/দাখিলা নং');
      if (dakhila === null) return;
      const roll = dakhila ? ((await askInput('রোল নাম্বার দিন (ঐচ্ছিক):', '', 'রোল নং')) || '') : '';
      await updateDoc(doc(db, 'admissions', id), { status: 'গৃহীত' });
      if (!a.feeRecorded) {
        await addDoc(collection(db, 'accounts'), { date: today(), title: `ভর্তি ফি - ${a.name} (${a.payTrx})`, period: 'বর্তমান', type: 'আয়', amount: 1500, createdAt: Date.now() });
        await updateDoc(doc(db, 'admissions', id), { feeRecorded: true });
      }
      if (dakhila) {
        await addDoc(collection(db, 'students'), {
          name: a.name, father: a.father, mother: a.mother, dakhila, roll, deptName: a.dept, className: a.dept,
          academicYear: '২০২৬', admissionDate: today(), phone: a.phone, residenceType: a.type, studentType: 'নতুন ছাত্র',
          permAddr: a.permAddr, presAddr: a.presAddr, village: a.permVill || '', postOffice: a.permPo || '',
          geoThana: a.permThana || '', geoDist: a.permDist || '', photo: a.photo || '', bloodGroup: a.bloodGroup || '', createdAt: Date.now()
        });
      }
      await writeAuditLog('ভর্তি আবেদন অনুমোদন', 'admissions', id, `${a.name} (দাখিলা: ${dakhila || '-'})`);
      toast('ভর্তি গৃহীত হয়েছে!'); ctx.loadAll();
    },
    verifyFee: async id => {
      const f = st.fees.find(x => x.id === id); if (!f) return;
      await updateDoc(doc(db, 'fee_payments', id), { status: 'পরিশোধিত' });
      f.status = 'পরিশোধিত';
      if (!f.recorded) {
        await addDoc(collection(db, 'accounts'), { date: today(), title: `মাসিক বেতন - ${f.name} (${f.month})`, period: 'বর্তমান', type: 'আয়', amount: Number(f.amount), createdAt: Date.now() });
        await updateDoc(doc(db, 'fee_payments', id), { recorded: true });
      }
      await syncFeeVerificationByPair(f.dakhila, f.roll, st.fees);
      await writeAuditLog('মাসিক বেতন নিশ্চিত', 'fee_payments', id, `${f.name} (${f.month}) ৳${f.amount}`);
      toast('বেতন নিশ্চিত হয়েছে!'); ctx.loadAll();
    },
    verifyOnlineDon: async id => {
      const d = st.onlineDon.find(x => x.id === id); if (!d) return;
      await updateDoc(doc(db, 'online_donations', id), { status: 'গৃহীত' });
      if (!d.recorded) {
        await addDoc(collection(db, 'donors'), { date: d.date || today(), name: d.name, phone: d.phone, type: d.type, amount: Number(d.amount), createdAt: Date.now() });
        await addDoc(collection(db, 'accounts'), { date: today(), title: `${d.type} - ${d.name} (${d.trxId})`, period: 'বর্তমান', type: 'আয়', amount: Number(d.amount), createdAt: Date.now() });
        await updateDoc(doc(db, 'online_donations', id), { recorded: true });
      }
      await writeAuditLog('অনলাইন দান নিশ্চিত', 'online_donations', id, `${d.name} ৳${d.amount}`);
      toast('দান নিশ্চিত হয়েছে!'); ctx.loadAll();
    },
    setStatus: async (col, id, status) => {
      await updateDoc(doc(db, col, id), { status });
      await writeAuditLog('স্ট্যাটাস পরিবর্তন', col, id, status);
      toast('আপডেট হয়েছে'); ctx.loadAll();
    },
    delItem: async (col, id) => {
      if (!(await askConfirm('আপনি কি নিশ্চিতভাবে এটি মুছে ফেলতে চান?'))) return;
      const oldFee = col === 'fee_payments' ? st.fees.find(x => x.id === id) : null;
      await deleteDoc(doc(db, col, id));
      if (oldFee) {
        const remaining = st.fees.filter(x => x.id !== id);
        await syncFeeVerificationByPair(oldFee.dakhila, oldFee.roll, remaining);
      }
      await writeAuditLog('তথ্য মুছে ফেলা', col, id);
      toast('মুছে ফেলা হয়েছে'); await ctx.loadAll();
      if ((col === 'notices' || col === 'gallery') && ctx.reloadMedia) ctx.reloadMedia();
    }
  });
}
