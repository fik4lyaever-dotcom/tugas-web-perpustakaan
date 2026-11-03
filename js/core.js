
/* ============================================================
   RUANG BACA — core.js
   Fondasi bersama: penyimpanan, utilitas, autentikasi.
   Load urutan: core.js -> data.js -> app.js -> halaman.js
============================================================ */
window.RB = (function () {
  // ---------- Penyimpanan terpusat ----------
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
      catch (e) { return fallback; }
    },
    set(key, value) { localStorage.setItem(key, JSON.stringify(value)); },
  };

  // ---------- Util ----------
  function uid(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
  function esc(s) {
    const d = document.createElement('div');
    d.textContent = s == null ? '' : String(s);
    return d.innerHTML;
  }
  function hash(str) { // hash sederhana untuk simulasi (BUKAN keamanan sungguhan)
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  }
  function timeAgo(iso) {
    const diff = Date.now() - new Date(iso).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'baru saja';
    if (m < 60) return m + ' menit lalu';
    const h = Math.floor(m / 60);
    if (h < 24) return h + ' jam lalu';
    const d = Math.floor(h / 24);
    if (d === 1) return 'kemarin';
    if (d < 30) return d + ' hari lalu';
    return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function fmtDate(iso) {
    return new Date(iso).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }
  function toast(msg) {
    let t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2600);
  }
  function logActivity(teks) {
    const acts = store.get('rb_activity', []);
    acts.unshift({ waktu: new Date().toISOString(), teks });
    store.set('rb_activity', acts.slice(0, 50));
  }

  // ---------- Autentikasi pengguna ----------
  function users() { return store.get('rb_users', []); }
  function saveUsers(u) { store.set('rb_users', u); }
  function currentUser() {
    const id = sessionStorage.getItem('rb_session');
    if (!id) return null;
    return users().find(u => u.id === id && u.status !== 'diblokir') || null;
  }
  function isHpValid(hp) {
    return /^(\+62|62|0)8\d{7,11}$/.test((hp || '').replace(/[\s-]/g, ''));
  }
  function normalizeHp(hp) {
    let h = (hp || '').replace(/[\s-]/g, '');
    if (h.startsWith('0')) h = '62' + h.slice(1);
    else if (h.startsWith('+62')) h = h.slice(1);
    return h;
  }
  function register({ nama, hp, email, password }) {
    const list = users();
    const norm = normalizeHp(hp);
    if (list.some(u => u.hp === norm)) return { ok: false, msg: 'Nomor HP sudah terdaftar. Satu nomor HP hanya untuk satu akun.' };
    const user = {
      id: uid('usr'), nama: nama.trim(), hp: norm,
      email: (email || '').trim(), pass: hash(password + '::' + norm),
      status: 'aktif', createdAt: new Date().toISOString(),
    };
    list.push(user); saveUsers(list);
    logActivity('Pengguna baru mendaftar: ' + user.nama);
    return { ok: true, user };
  }
  function login(hp, password) {
    const norm = normalizeHp(hp);
    const u = users().find(x => x.hp === norm);
    if (!u) return { ok: false, msg: 'Nomor HP belum terdaftar.' };
    if (u.pass !== hash(password + '::' + norm)) return { ok: false, msg: 'Kata sandi salah.' };
    if (u.status === 'diblokir') return { ok: false, msg: 'Akun ini diblokir. Hubungi admin.' };
    sessionStorage.setItem('rb_session', u.id);
    return { ok: true, user: u };
  }
  function logout() {
    sessionStorage.removeItem('rb_session');
    location.href = 'index.html';
  }
  function requireLogin(redirect) { // paksa login, kembali ke halaman semula
    if (currentUser()) return true;
    sessionStorage.setItem('rb_after_login', redirect || location.pathname.split('/').pop());
    location.href = 'login.html';
    return false;
  }

  // ---------- Data buku ----------
  function books() { return store.get('rb_books', []); }
  function saveBooks(b) { store.set('rb_books', b); }
  function getBook(id) { return books().find(b => b.id === id); }
  function genreName(id) {
    const g = store.get('rb_genres', GENRES).find(g => g.id === id);
    return g ? g.nama : id;
  }

  // ---------- Suka ----------
  function likesOf(userId) { return store.get('rb_likes', {})[userId] || []; }
  function toggleLike(userId, bookId) {
    const all = store.get('rb_likes', {});
    const arr = all[userId] || [];
    const booksData = books();
    const book = booksData.find(b => b.id === bookId);
    if (!book) return;
    const i = arr.indexOf(bookId);
    if (i >= 0) { arr.splice(i, 1); book.suka = Math.max(0, book.suka - 1); }
    else { arr.push(bookId); book.suka += 1; }
    all[userId] = arr;
    store.set('rb_likes', all);
    saveBooks(booksData);
    return i < 0; // true = sekarang disukai
  }

  // ---------- Progres membaca ----------
  function progressOf(userId) { return store.get('rb_progress', {})[userId] || {}; }
  function saveProgress(userId, bookId, page, total, done) {
    const all = store.get('rb_progress', {});
    const mine = all[userId] || {};
    const prev = mine[bookId];
    // Pembaca selesai hanya dihitung SEKALI per akun per buku
    if (done && prev && prev.done) done = true; // tetap true
    mine[bookId] = { page, total, done: !!(done || (prev && prev.done)), updatedAt: new Date().toISOString() };
    all[userId] = mine;
    store.set('rb_progress', all);
    // Hitung pembaca selesai global: sekali per akun
    if (mine[bookId].done && !(prev && prev.done)) {
      const booksData = books();
      const b = booksData.find(x => x.id === bookId);
      if (b) { b.selesaiDibaca = (b.selesaiDibaca || 0) + 1; saveBooks(booksData); }
    }
  }

  return { store, uid, esc, hash, timeAgo, fmtDate, toast, logActivity,
           users, saveUsers, currentUser, register, login, logout, requireLogin,
           isHpValid, normalizeHp, books, saveBooks, getBook, genreName,
           likesOf, toggleLike, progressOf, saveProgress };
})();
