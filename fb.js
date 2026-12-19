import { initializeApp, deleteApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, getDocs } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

export const firebaseConfig = {
  apiKey: "AIzaSyARYK618UPQuh7IsgQJ0G3C8AJZCd94Odo",
  authDomain: "ehyaul-ulum-arabia-madrasa.firebaseapp.com",
  projectId: "ehyaul-ulum-arabia-madrasa",
  storageBucket: "ehyaul-ulum-arabia-madrasa.firebasestorage.app",
  messagingSenderId: "217725756907",
  appId: "1:217725756907:web:f9d50d7158a4a7f32b65ae"
};

export const SUPER_ADMIN = "ehyaululumarabiamadrasa@gmail.com";
export const fbApp = initializeApp(firebaseConfig);
export const auth = getAuth(fbApp);
export const db = getFirestore(fbApp);

export const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
export const fmt = n => Number(n || 0).toLocaleString('bn-BD');
export const today = () => new Date().toISOString().split('T')[0];

export function toast(msg, err = false) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `fixed bottom-5 right-5 z-50 px-5 py-3 rounded-xl shadow-lg text-white text-sm font-semibold no-print ${err ? 'bg-red-600' : 'bg-emerald-700'}`;
  setTimeout(() => el.classList.add('hidden'), 3500);
}

export async function fetchCol(name) {
  const snap = await getDocs(collection(db, name));
  const arr = []; snap.forEach(d => arr.push({ id: d.id, ...d.data() }));
  return arr.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export async function createSecondaryAuthUser(email, password) {
  const secApp = initializeApp(firebaseConfig, "Sec_" + Date.now());
  const secAuth = getAuth(secApp);
  try { await createUserWithEmailAndPassword(secAuth, email, password); await signOut(secAuth); }
  finally { await deleteApp(secApp); }
}

export function compressPhoto(file, maxW = 240) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas'), scale = Math.min(1, maxW / img.width);
        canvas.width = img.width * scale; canvas.height = img.height * scale;
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.75));
      };
      img.onerror = reject; img.src = e.target.result;
    };
    reader.onerror = reject; reader.readAsDataURL(file);
  });
}

let cropInst = null, cropCb = null;
export function openPhotoCropper(file, callback) {
  if (!file) return;
  if (!window.Cropper) { compressPhoto(file, 260).then(callback); return; }
  cropCb = callback;
  const reader = new FileReader();
  reader.onload = e => {
    const img = document.getElementById('crop-target-img');
    img.src = e.target.result;
    document.getElementById('crop-modal').classList.remove('hidden');
    if (cropInst) cropInst.destroy();
    cropInst = new window.Cropper(img, { aspectRatio: 0.8, viewMode: 1, autoCropArea: 0.9 });
  };
  reader.readAsDataURL(file);
}

setTimeout(() => {
  if (!window.app) return;
  window.app._cropRatio = r => cropInst && cropInst.setAspectRatio(r);
  window.app._cropRot = d => cropInst && cropInst.rotate(d);
  window.app._cropClose = () => { document.getElementById('crop-modal').classList.add('hidden'); if (cropInst) { cropInst.destroy(); cropInst = null; } };
  window.app._cropSave = () => {
    if (!cropInst || !cropCb) return;
    const dataUrl = cropInst.getCroppedCanvas({ width: 300, maxWidth: 400, maxHeight: 480 }).toDataURL('image/jpeg', 0.78);
    cropCb(dataUrl);
    window.app._cropClose();
  };
}, 300);
