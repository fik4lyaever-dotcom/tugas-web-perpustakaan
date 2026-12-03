
/* ============================================================
   RUANG BACA — app.js
   Navbar, footer, tema, kartu buku, Discovery of the Day,
   Fun Fact, Reading Journey. Load setelah core.js & data.js
============================================================ */
(function () {
  const { esc } = RB;

  // ---------- Tema ----------
  function applyTheme() {
    const t = RB.store.get('rb_theme', 'light');
    document.documentElement.setAttribute('data-theme', t);
    document.querySelectorAll('.theme-toggle').forEach(b => {
      b.textContent = t === 'dark' ? '☀️' : '🌙';
      b.title = t === 'dark' ? 'Mode terang' : 'Mode gelap';
    });
  }
  function toggleTheme() {
    const t = RB.store.get('rb_theme', 'light') === 'dark' ? 'light' : 'dark';
    RB.store.set('rb_theme', t);
    applyTheme();
  }

  // ---------- Navbar & Footer ----------
  const NAV_ITEMS = [
    { href: 'index.html', label: 'Home' },
    { href: 'katalog.html', label: 'Katalog' },
    { href: 'buku-fisik.html', label: 'Buku Fisik' },
    { href: 'about.html', label: 'About' },
  ];
  function buildNav() {
    const el = document.getElementById('navbar');
    if (!el) return;
    const here = location.pathname.split('/').pop() || 'index.html';
    const user = RB.currentUser();
    el.className = 'navbar';
    el.innerHTML = `
      <div class="nav-inner">
        <a class="logo" href="index.html"><span class="dot"></span>RUANG BACA</a>
        <nav class="nav-links" id="navLinks">
          ${NAV_ITEMS.map(n => `<a href="${n.href}" class="${here === n.href ? 'active' : ''}">${n.label}</a>`).join('')}
        </nav>
        <div class="nav-actions">
          <button class="icon-btn theme-toggle" onclick="RBApp.toggleTheme()">🌙</button>
          ${user
            ? `<a class="user-chip" href="profil.html"><span class="avatar">${esc(user.nama.charAt(0).toUpperCase())}</span><span class="chip-name">${esc(user.nama.split(' ')[0])}</span></a>`
            : `<a class="btn btn-primary btn-sm" href="login.html">Masuk</a>`}
          <button class="icon-btn burger" onclick="document.getElementById('navLinks').classList.toggle('open')">☰</button>
        </div>
      </div>`;
  }
  function buildFooter() {
    const el = document.getElementById('footer');
    if (!el) return;
    el.innerHTML = `
      <div class="foot-inner">
        <div>
          <a class="logo" href="index.html" style="margin-bottom:.7rem"><span class="dot"></span>RUANG BACA</a>
          <p class="muted" style="font-size:.88rem;max-width:22rem">Dunia Menyimpan Lebih Banyak Rahasia. Your World of Knowledge. Perpustakaan digital dan fisik untuk siapa saja yang ingin tahu.</p>
        </div>
        <div>
          <h4>Jelajah</h4>
          <a href="katalog.html">Katalog Buku</a>
          <a href="buku-fisik.html">Buku Fisik</a>
          <a href="about.html">Tentang Kami</a>
          <a href="aturan.html">Aturan Perpustakaan</a>
        </div>
        <div>
          <h4>Akun</h4>
          <a href="login.html">Masuk</a>
          <a href="register.html">Daftar</a>
          <a href="profil.html">Profil Saya</a>
        </div>
      </div>
      <div class="foot-bottom">© 2026 RUANG BACA · Dibuat oleh Andi Mulia — Universitas Nahdlatul Ulama Sulawesi Tenggara · Proyek Tugas Perkuliahan</div>`;
  }

  // ---------- Sampul ilustrasi (CSS gradient per buku) ----------
  function coverHTML(book, extraClass) {
    return `<div class="cover ${book.g || 'g1'} ${extraClass || ''}">
      <span class="cid">${esc(book.id)}</span>
      <span class="ct">${esc(book.judul)}</span>
      <span class="cg">${esc(RB.genreName(book.genre))}</span>
    </div>`;
  }

  // ---------- Kartu buku (dipakai Home & Katalog) ----------
  function bookCardHTML(book, opts) {
    opts = opts || {};
    const user = RB.currentUser();
    const liked = user && RB.likesOf(user.id).includes(book.id);
    return `
    <article class="book-card" data-id="${esc(book.id)}">
      <a href="detail-buku.html?id=${encodeURIComponent(book.id)}">${coverHTML(book)}</a>
      <div class="book-body">
        <div class="chips">
          <span class="chip solid">${esc(RB.genreName(book.genre))}</span>
          <span class="chip">${book.koleksi === 'fisik' ? 'Fisik' : 'Digital'}</span>
        </div>
        <h3>${esc(book.judul)}</h3>
        <p class="desc">${esc(book.deskripsi)}</p>
        <div class="meta-line">
          <span>❤️ ${book.suka}</span><span>✅ ${book.selesaiDibaca} selesai</span><span>⏱ ${esc(book.estimasi)}</span>
        </div>
        <div class="card-actions">
          <a class="btn btn-outline btn-sm" href="detail-buku.html?id=${encodeURIComponent(book.id)}">Detail</a>
          <button class="like-btn ${liked ? 'liked' : ''}" data-like="${esc(book.id)}" title="Suka">❤</button>
        </div>
      </div>
    </article>`;
  }

  // Delegasi tombol suka di seluruh halaman
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-like]');
    if (!btn) return;
    const user = RB.currentUser();
    if (!user) { RB.requireLogin(location.pathname.split('/').pop() + location.search); return; }
    const liked = RB.toggleLike(user.id, btn.dataset.like);
    btn.classList.toggle('liked', liked);
    RB.toast(liked ? 'Ditambahkan ke buku favorit ❤' : 'Dihapus dari favorit');
    document.dispatchEvent(new CustomEvent('rb:likes-changed'));
  });

  // ---------- Discovery of the Day ----------
  function renderDiscovery(elId) {
    const el = document.getElementById(elId);
    if (!el) return;
    const all = RB.books();
    if (!all.length) return;
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 864e5);
    const book = all[dayOfYear % all.length];
    el.innerHTML = `
      <div class="panel discovery">
        <a href="detail-buku.html?id=${encodeURIComponent(book.id)}">${coverHTML(book)}</a>
        <div>
          <span class="kicker">Discovery of the Day</span>
          <h2 class="section-title" style="margin-top:.4rem">${esc(book.judul)}</h2>
          <p class="muted">${esc(book.deskripsi)}</p>
          <p style="font-style:italic;color:var(--ink-soft);margin:.8rem 0 1rem">"${esc(book.hook)}"</p>
          <a class="btn btn-primary" href="detail-buku.html?id=${encodeURIComponent(book.id)}">Lihat Detail Buku</a>
        </div>
      </div>`;
  }

  // ---------- Fun Fact bergantian ----------
  function renderFunFact(elId) {
    const el = document.getElementById(elId);
    if (!el) return;
    let i = Math.floor(Date.now() / 8000) % FUN_FACTS.length;
    const draw = () => { el.textContent = FUN_FACTS[i]; };
    draw();
    setInterval(() => { i = (i + 1) % FUN_FACTS.length; draw(); }, 8000);
  }

  // ---------- Reading Journey ----------
  const JOURNEY = [
    { min: 1, ico: '🌱', nama: 'Pembaca Pemula' },
    { min: 3, ico: '📖', nama: 'Pengejar Rahasia' },
    { min: 5, ico: '🔭', nama: 'Penjelajah Wawasan' },
    { min: 8, ico: '🏛️', nama: 'Kurator Pengetahuan' },
    { min: 12, ico: '🌌', nama: 'Penjaga RUANG BACA' },
  ];
  function journeyBadgesHTML(doneCount) {
    return JOURNEY.map(j => `
      <div class="badge-journey ${doneCount >= j.min ? 'unlocked' : 'locked'}" title="Selesaikan ${j.min} buku">
        <div class="ico">${doneCount >= j.min ? j.ico : '🔒'}</div>
        <b>${esc(j.nama)}</b>
        <small class="muted">${j.min} buku</small>
      </div>`).join('');
  }

  // ---------- Dekorasi abstrak (garis lengkung) ----------
  function injectDeco() {
    if (document.querySelector('.deco')) return;
    const d = document.createElement('div');
    d.className = 'deco';
    d.innerHTML = `
      <svg class="c1" viewBox="0 0 400 400" fill="none">
        <path d="M-20 200 C 100 80, 300 320, 420 120" stroke="var(--accent)" stroke-width="1.4"/>
        <path d="M-20 240 C 120 120, 280 360, 420 160" stroke="var(--grey)" stroke-width="1.2" stroke-dasharray="6 7"/>
        <circle cx="330" cy="140" r="7" fill="var(--accent)"/>
      </svg>
      <svg class="c2" viewBox="0 0 400 400" fill="none">
        <path d="M420 180 C 300 300, 100 60, -20 260" stroke="var(--accent)" stroke-width="1.4"/>
        <circle cx="80" cy="250" r="26" stroke="var(--grey)" stroke-width="1.2"/>
        <circle cx="80" cy="250" r="5" fill="var(--accent)"/>
      </svg>`;
    document.body.prepend(d);
  }

  // ---------- Init global ----------
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme();
    injectDeco();
    buildNav();
    buildFooter();
  });

  window.RBApp = { toggleTheme, coverHTML, bookCardHTML, renderDiscovery, renderFunFact, journeyBadgesHTML, JOURNEY, applyTheme };
})();
