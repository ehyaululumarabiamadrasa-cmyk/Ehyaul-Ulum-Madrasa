import { db, toast, openPhotoCropper } from "./fb.js";
import { initGeoCascade } from "./bd-geo.js";
import { doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

export function setupStudentEdit(st, ctx) {
  let editStuPhoto = '';
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v ?? ''; };

  document.getElementById('edit-stu-photo')?.addEventListener('change', e => {
    if (e.target.files[0]) openPhotoCropper(e.target.files[0], url => {
      editStuPhoto = url;
      const p = document.getElementById('edit-stu-photo-prev');
      if (p) { p.src = url; p.classList.remove('hidden'); }
      toast('ছবি ক্রপ হয়েছে!');
    });
  });

  document.getElementById('student-edit-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const upd = {
      name: ctx.val('edit-stu-name'), father: ctx.val('edit-stu-father'), mother: ctx.val('edit-stu-mother'),
      dob: ctx.val('edit-stu-dob'), dakhila: ctx.val('edit-stu-dakhila'), roll: ctx.val('edit-stu-roll'),
      academicYear: ctx.val('edit-stu-year') || '২০২৬', admissionDate: ctx.val('edit-stu-adm-date'),
      monthlyFee: ctx.val('edit-stu-fee'), bloodGroup: ctx.val('edit-stu-blood'), nidOrBirth: ctx.val('edit-stu-nid'),
      deptName: ctx.val('edit-stu-dept'), className: ctx.val('edit-stu-class'), phone: ctx.val('edit-stu-phone'),
      geoDiv: ctx.val('edit-stu-div'), geoDist: ctx.val('edit-stu-dist'), geoThana: ctx.val('edit-stu-thana'),
      postOffice: ctx.val('edit-stu-po'), village: ctx.val('edit-stu-vill'),
      residenceType: ctx.val('edit-stu-res'), studentType: ctx.val('edit-stu-type'),
      gatePassTime: ctx.val('edit-stu-gate-pass'),
      presAddr: `${ctx.val('edit-stu-vill')}, ${ctx.val('edit-stu-thana')}, ${ctx.val('edit-stu-dist')}`
    };
    if (editStuPhoto) upd.photo = editStuPhoto;
    await updateDoc(doc(db, 'students', ctx.val('edit-stu-id')), upd);
    editStuPhoto = '';
    document.getElementById('student-edit-modal')?.classList.add('hidden');
    toast('সংশোধিত হয়েছে!');
    ctx.loadAll();
  });

  Object.assign(window.app, {
    editStudent: id => {
      const s = st.students.find(x => x.id === id);
      if (!s) { toast('শিক্ষার্থীর তথ্য পাওয়া যায়নি', true); return; }
      editStuPhoto = '';
      ['id','name','father','mother','dob','dakhila','roll'].forEach(k => setVal('edit-stu-' + k, s[k] || ''));
      setVal('edit-stu-year', s.academicYear || '২০২৬');
      setVal('edit-stu-adm-date', s.admissionDate || '');
      setVal('edit-stu-fee', s.monthlyFee || '');
      setVal('edit-stu-blood', s.bloodGroup || '');
      setVal('edit-stu-nid', s.nidOrBirth || '');
      setVal('edit-stu-dept', s.deptName || '');
      setVal('edit-stu-class', s.className || '');
      setVal('edit-stu-phone', s.phone || '');
      setVal('edit-stu-po', s.postOffice || '');
      setVal('edit-stu-vill', s.village || '');
      setVal('edit-stu-res', s.residenceType || 'আবাসিক');
      setVal('edit-stu-type', s.studentType || 'নতুন ছাত্র');
      setVal('edit-stu-gate-pass', s.gatePassTime || '');
      const prev = document.getElementById('edit-stu-photo-prev');
      if (prev) { if (s.photo) { prev.src = s.photo; prev.classList.remove('hidden'); } else prev.classList.add('hidden'); }
      initGeoCascade('edit-stu-div', 'edit-stu-dist', 'edit-stu-thana');
      const dEl = document.getElementById('edit-stu-div'), diEl = document.getElementById('edit-stu-dist'), thEl = document.getElementById('edit-stu-thana');
      if (dEl && s.geoDiv) { dEl.value = s.geoDiv; if (dEl.onchange) dEl.onchange(); }
      if (diEl && s.geoDist) { diEl.value = s.geoDist; if (diEl.onchange) diEl.onchange(); }
      if (thEl && s.geoThana) thEl.value = s.geoThana;
      document.getElementById('student-edit-modal')?.classList.remove('hidden');
    },
    editByDakhila: dak => {
      const s = st.students.find(x => String(x.dakhila).trim() === String(dak).trim());
      if (!s) { toast('এই ফরম/দাখিলার ছাত্র নেই!', true); return; }
      window.app.editStudent(s.id);
    }
  });
}
