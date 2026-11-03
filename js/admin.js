
/* ============================================================
   RUANG BACA — admin.js (semua halaman admin/)
   Satu file untuk: login admin, dashboard, kelola buku,
   kelola pengguna, kelola komentar, kelola peminjaman.
   Proteksi halaman: hanya boleh diakses setelah login admin.
============================================================ */
(function () {
  const DURASI = 7, DENDA_HARI = 2000, DENDA_RUSAK = 50000;

  function adminIn() { return sessionStorage.getItem('rb_admin_session') === '1'; }
  function guard() {
    const page = document.body.dataset.page;
    if (page === 'login') return; // halaman login bebas
    if (!adminIn()) { location.href = 'login.html'; }
  }
  function logAct(teks) { RB.logActivity(teks); }

  // ---------- Sidebar ----------
  function buildSide(active) {
    const el = document.getElementById('adminSide');
    if (!el) return;
    const items = [
      ['dashboard.html', 'Dashboard', '📊'],
      ['kelola-buku.html', 'Kelola Buku', '📚'],
      ['kelola-pengguna.html', 'Kelola Pengguna', '👥'],
      ['kelola-komentar.html', 'Kelola Komentar', '💬'],
      ['peminjaman.html', 'Peminjaman', '🔄'],
    ];
    el.innerHTML = `
      <a class="logo" href="dashboard.html"><span class="dot"></span>RUANG BACA</a>
      <small style="padding:0 .9rem .8rem;color:#A8A9AC;font-size:.72rem;letter-spacing:.18em">PANEL ADMIN</small>
      ${items.map(i => `<a href="${i[0]}" class="${active === i[0] ? 'active' : ''}">${i[2]} ${i[1]}</a>`).join('')}
      <a href="../index.html" style="margin-top:auto">🏠 Lihat Situs</a>
      <a href="#" id="adminLogout">🚪 Keluar Admin</a>`;
    el.querySelector('#adminLogout').onclick = e => {
      e.preventDefault();
      if (confirm('Keluar dari panel admin?')) { sessionStorage.removeItem('rb_admin_session'); location.href = 'login.html'; }
    };
    const burger = document.querySelector('.admin-burger');
    if (burger) burger.onclick = () => el.classList.toggle('open');
  }
  function topbar(title, extra) {
    return `<div class="admin-top">
      <h1 style="margin:0">${title}</h1>
      <div style="display:flex;gap:.5rem;align-items:center">
        <button class="icon-btn theme-toggle" onclick="RBApp.toggleTheme()">🌙</button>
        ${extra || ''}
      </div></div>`;
  }
  function openModal(html) {
    let back = document.getElementById('modalBack');
    if (!back) { back = document.createElement('div'); back.id = 'modalBack'; back.className = 'modal-back';
      back.addEventListener('click', e => { if (e.target === back) back.classList.remove('open'); });
      document.body.appendChild(back); }
    back.innerHTML = `<div class="modal">${html}</div>`;
    back.classList.add('open');
    const c = back.querySelector('[data-close]'); if (c) c.onclick = () => back.classList.remove('open');
    return back;
  }
  const badge = s => ({
    pending: '<span class="status-badge status-antre">⏳ Pending</span>',
    ditolak: '<span class="status-badge status-kosong">❌ Ditolak</span>',
    aktif: '<span class="status-badge status-tersedia">📖 Aktif</span>',
    selesai: '<span class="status-badge status-tersedia">✅ Selesai</span>',
    antre: '<span class="status-badge status-antre">🕐 Antre</span>',
    aktif_akun: '<span class="status-badge status-tersedia">Aktif</span>',
    diblokir: '<span class="status-badge status-kosong">Diblokir</span>',
  }[s] || s);

  /* ================= LOGIN ADMIN ================= */
  function pageLogin() {
    const form = document.getElementById('adminLoginForm');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const err = document.getElementById('adminError');
      const adm = RB.store.get('rb_admin', { user: 'admin', pass: RB.hash('admin123') });
      if (form.username.value.trim() === adm.user && RB.hash(form.password.value) === adm.pass) {
        sessionStorage.setItem('rb_admin_session', '1');
        logAct('Admin masuk ke panel');
        location.href = 'dashboard.html';
      } else err.textContent = 'Username atau kata sandi admin salah.';
    });
  }

  /* ================= DASHBOARD ================= */
  function pageDashboard() {
    const users = RB.users();
    const books = RB.books();
    const dig = books.filter(b => b.koleksi === 'digital');
    const fis = books.filter(b => b.koleksi === 'fisik');
    const comments = RB.store.get('rb_comments', []);
    const loans = RB.store.get('rb_loans', []);
    const likes = Object.values(RB.store.get('rb_likes', {})).reduce((a, arr) => a + arr.length, 0);
    const stats = [
      ['👥', users.length, 'Pengguna Terdaftar'],
      ['📖', dig.length, 'Buku Digital'],
      ['📚', fis.length, 'Buku Fisik'],
      ['✅', books.reduce((a, b) => a + (b.selesaiDibaca || 0), 0), 'Pembaca Selesai'],
      ['❤️', likes, 'Total Suka'],
      ['💬', comments.length, 'Komentar'],
      ['⏳', loans.filter(l => l.status === 'pending').length, 'Permohonan Pending'],
      ['📖', loans.filter(l => l.status === 'aktif').length, 'Pinjaman Aktif'],
    ];
    const acts = RB.store.get('rb_activity', []).slice(0, 8);
    document.getElementById('adminMain').innerHTML = topbar('Dashboard') + `
      <div class="stat-cards">${stats.map(s => `<div class="stat-card"><span class="ic">${s[0]}</span><div class="num">${s[1]}</div><span>${s[2]}</span></div>`).join('')}</div>
      <div class="panel">
        <span class="kicker">Aktivitas Terbaru</span>
        <div class="activity" style="margin-top:.8rem">
          ${acts.length ? acts.map(a => `<div><span>${RB.esc(a.teks)}</span><time>${RB.timeAgo(a.waktu)}</time></div>`).join('')
            : '<div class="empty">Belum ada aktivitas tercatat.</div>'}
        </div>
      </div>`;
  }

  /* ================= KELOLA BUKU ================= */
  function bookFormHTML(b) {
    b = b || {};
    const genres = RB.store.get('rb_genres', GENRES);
    return `
      <h3>${b.id ? 'Edit Buku' : 'Tambah Buku'}</h3>
      <form id="bookForm" class="form-grid">
        <div class="full"><label>Judul Buku</label><input name="judul" required value="${RB.esc(b.judul || '')}"></div>
        <div class="full"><label>Deskripsi</label><textarea name="deskripsi" rows="2" required>${RB.esc(b.deskripsi || '')}</textarea></div>
        <div><label>Genre</label><select name="genre">${genres.map(g => `<option value="${g.id}" ${b.genre === g.id ? 'selected' : ''}>${RB.esc(g.nama)}</option>`).join('')}</select></div>
        <div><label>Jenis Koleksi</label><select name="koleksi">
          <option value="digital" ${b.koleksi !== 'fisik' ? 'selected' : ''}>Digital</option>
          <option value="fisik" ${b.koleksi === 'fisik' ? 'selected' : ''}>Fisik</option></select></div>
        <div><label>Jumlah Halaman</label><input name="halaman" type="number" min="1" value="${b.halaman || 80}" required></div>
        <div><label>Estimasi Baca</label><input name="estimasi" value="${RB.esc(b.estimasi || '1j 30m')}" required></div>
        <div><label>Book Mood</label><input name="mood" value="${RB.esc(b.mood || 'Penasaran')}" required></div>
        <div><label>Gaya Sampul (g1–g15)</label><input name="g" value="${RB.esc(b.g || 'g1')}" pattern="g([1-9]|1[0-5])" title="g1 sampai g15"></div>
        <div class="full"><label>Kalimat Penasaran (hook)</label><input name="hook" value="${RB.esc(b.hook || '')}" required></div>
        <div class="full"><label>Fakta Menarik</label><input name="fakta" value="${RB.esc(b.fakta || '')}" required></div>
        ${b.koleksi === 'fisik' || (!b.id) ? `
        <div><label>Jumlah Eksemplar (fisik)</label><input name="eksemplar" type="number" min="1" value="${b.eksemplar || 3}"></div>` : ''}
        <div class="full actions" style="margin-top:1rem">
          <button type="submit" class="btn btn-primary">Simpan</button>
          <button type="button" class="btn btn-ghost" data-close>Batal</button>
        </div>
      </form>`;
  }

  function pageBooks() {
    const main = document.getElementById('adminMain');
    function draw() {
      const books = RB.books();
      main.innerHTML = topbar('Kelola Buku', `<button class="btn btn-primary btn-sm" id="addBook">+ Tambah Buku</button>`) + `
        <div class="table-scroll"><table>
          <thead><tr><th>ID</th><th>Judul</th><th>Genre</th><th>Koleksi</th><th>Hal.</th><th>❤️</th><th>Selesai</th><th>Eksemplar</th><th>Aksi</th></tr></thead>
          <tbody>${books.map(b => {
            const copies = (RB.store.get('rb_copies', {})[b.id] || []);
            return `<tr>
              <td>${RB.esc(b.id)}</td><td><b>${RB.esc(b.judul)}</b></td>
              <td>${RB.esc(RB.genreName(b.genre))}</td>
              <td>${b.koleksi === 'fisik' ? '📚 Fisik' : '📖 Digital'}</td>
              <td>${b.halaman}</td><td>${b.suka}</td><td>${b.selesaiDibaca}</td>
              <td>${b.koleksi === 'fisik' ? copies.map(c => `${RB.esc(c.id.split('-E')[1])}:${c.status === 'tersedia' ? '🟢' : c.status === 'dipinjam' ? '🟡' : '🔴'}`).join(' ') || '-' : '-'}</td>
              <td style="white-space:nowrap">
                <button class="btn btn-outline btn-sm" data-edit="${RB.esc(b.id)}">Edit</button>
                <button class="btn btn-danger btn-sm" data-del="${RB.esc(b.id)}">Hapus</button>
              </td></tr>`;
          }).join('')}</tbody></table></div>
        <p class="muted" style="margin-top:.8rem;font-size:.8rem">Kode eksemplar: 🟢 tersedia · 🟡 dipinjam · 🔴 rusak/hilang (ID unik per eksemplar).</p>`;

      main.querySelector('#addBook').onclick = () => bookModal(null);
      main.querySelectorAll('[data-edit]').forEach(btn => btn.onclick = () => bookModal(RB.getBook(btn.dataset.edit)));
      main.querySelectorAll('[data-del]').forEach(btn => btn.onclick = () => {
        const b = RB.getBook(btn.dataset.del);
        if (!confirm('Hapus buku "' + b.judul + '"? Komentar & progres terkait juga tidak akan tampil.')) return;
        RB.saveBooks(RB.books().filter(x => x.id !== b.id));
        RB.store.set('rb_comments', RB.store.get('rb_comments', []).filter(c => c.bookId !== b.id));
        logAct('Admin menghapus buku "' + b.judul + '"');
        RB.toast('Buku dihapus.'); draw();
      });
    }

    function bookModal(b) {
      const back = openModal(bookFormHTML(b));
      const form = back.querySelector('#bookForm');
      form.addEventListener('submit', e => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(form).entries());
        const books = RB.books();
        if (b && b.id) {
          const i = books.findIndex(x => x.id === b.id);
          const eksemplar = parseInt(f.eksemplar || b.eksemplar || 3);
          books[i] = { ...b, judul: f.judul, deskripsi: f.deskripsi, genre: f.genre,
            halaman: +f.halaman, estimasi: f.estimasi, mood: f.mood, g: f.g, hook: f.hook, fakta: f.fakta,
            eksemplar, koleksi: f.koleksi };
          syncCopies(b.id, eksemplar);
          logAct('Admin mengedit buku "' + f.judul + '"');
        } else {
          const id = (f.koleksi === 'fisik' ? 'RB-F' : 'RB-D') + String(books.length + 1).padStart(2, '0');
          const eksemplar = parseInt(f.eksemplar || 3);
          books.push({ id, judul: f.judul, deskripsi: f.deskripsi, genre: f.genre, koleksi: f.koleksi,
            halaman: +f.halaman, estimasi: f.estimasi, mood: f.mood, g: f.g, hook: f.hook, fakta: f.fakta,
            suka: 0, selesaiDibaca: 0, eksemplar, isi: [] });
          syncCopies(id, eksemplar);
          logAct('Admin menambah buku "' + f.judul + '"');
        }
        RB.saveBooks(books);
        back.classList.remove('open');
        RB.toast('Buku tersimpan.'); draw();
      });
    }
    // Sinkronkan jumlah eksemplar (tambah yang kurang, jangan hapus yang dipinjam)
    function syncCopies(bookId, total) {
      const all = RB.store.get('rb_copies', {});
      const arr = all[bookId] || [];
      while (arr.length < total) arr.push({ id: bookId + '-E' + String(arr.length + 1).padStart(2, '0'), status: 'tersedia' });
      all[bookId] = arr;
      RB.store.set('rb_copies', all);
    }
    draw();
  }

  /* ================= KELOLA PENGGUNA ================= */
  function pageUsers() {
    const main = document.getElementById('adminMain');
    function draw() {
      const users = RB.users();
      main.innerHTML = topbar('Kelola Pengguna') + `
        <div class="table-scroll"><table>
          <thead><tr><th>Nama</th><th>Nomor HP</th><th>Email</th><th>Buku Selesai</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>${users.map(u => {
            const done = Object.values(RB.progressOf(u.id)).filter(v => v.done).length;
            return `<tr>
              <td><b>${RB.esc(u.nama)}</b></td><td>${RB.esc(u.hp)}</td>
              <td>${RB.esc(u.email || '—')}</td><td>${done} buku</td>
              <td>${badge(u.status === 'diblokir' ? 'diblokir' : 'aktif_akun')}</td>
              <td style="white-space:nowrap">
                <button class="btn btn-outline btn-sm" data-view="${RB.esc(u.id)}">Riwayat</button>
                <button class="btn ${u.status === 'diblokir' ? 'btn-primary' : 'btn-danger'} btn-sm" data-block="${RB.esc(u.id)}">${u.status === 'diblokir' ? 'Buka Blokir' : 'Blokir'}</button>
              </td></tr>`;
          }).join('') || '<tr><td colspan="6" class="empty">Belum ada pengguna terdaftar.</td></tr>'}</tbody></table></div>`;

      main.querySelectorAll('[data-view]').forEach(btn => btn.onclick = () => {
        const u = RB.users().find(x => x.id === btn.dataset.view);
        const prog = Object.entries(RB.progressOf(u.id));
        const loans = RB.store.get('rb_loans', []).filter(l => l.userId === u.id);
        openModal(`
          <h3>Riwayat: ${RB.esc(u.nama)}</h3>
          <p class="muted">Membaca selesai: ${prog.filter(([, v]) => v.done).length} buku</p>
          ${prog.map(([bid, v]) => { const b = RB.getBook(bid); return b ? `<div class="list-row"><span>${RB.esc(b.judul)} <small class="muted">(${v.done ? 'selesai' : 'hal. ' + v.page})</small></span></div>` : ''; }).join('') || '<div class="empty">Belum ada riwayat membaca.</div>'}
          <p class="muted" style="margin-top:1rem">Peminjaman: ${loans.length} kali</p>
          <div class="actions"><button class="btn btn-ghost" data-close>Tutup</button></div>`);
      });
      main.querySelectorAll('[data-block]').forEach(btn => btn.onclick = () => {
        const list = RB.users();
        const u = list.find(x => x.id === btn.dataset.block);
        u.status = u.status === 'diblokir' ? 'aktif' : 'diblokir';
        RB.saveUsers(list);
        logAct('Admin ' + (u.status === 'diblokir' ? 'memblokir' : 'membuka blokir') + ' pengguna ' + u.nama);
        RB.toast('Status akun diperbarui.'); draw();
      });
    }
    draw();
  }

  /* ================= KELOLA KOMENTAR ================= */
  function pageComments() {
    const main = document.getElementById('adminMain');
    function draw() {
      const comments = RB.store.get('rb_comments', []).sort((a, b) => new Date(b.waktu) - new Date(a.waktu));
      main.innerHTML = topbar('Kelola Komentar', `<span class="chip solid">${comments.length} komentar</span>`) + `
        <div class="table-scroll"><table>
          <thead><tr><th>Pengguna</th><th>Buku</th><th>Komentar</th><th>Waktu</th><th>Aksi</th></tr></thead>
          <tbody>${comments.map(c => `<tr>
            <td><b>${RB.esc(c.nama)}</b></td>
            <td>${RB.esc(RB.getBook(c.bookId)?.judul || c.bookId)}</td>
            <td style="max-width:340px">${RB.esc(c.teks)}</td>
            <td>${RB.timeAgo(c.waktu)}</td>
            <td><button class="btn btn-danger btn-sm" data-del="${RB.esc(c.id)}">Hapus</button></td>
          </tr>`).join('') || '<tr><td colspan="5" class="empty">Belum ada komentar.</td></tr>'}</tbody></table></div>`;
      main.querySelectorAll('[data-del]').forEach(btn => btn.onclick = () => {
        if (!confirm('Hapus komentar ini?')) return;
        RB.store.set('rb_comments', RB.store.get('rb_comments', []).filter(c => c.id !== btn.dataset.del));
        logAct('Admin menghapus sebuah komentar');
        RB.toast('Komentar dihapus.'); draw();
      });
    }
    draw();
  }

  /* ================= PEMINJAMAN ================= */
  function pageLoans() {
    const main = document.getElementById('adminMain');
    function copiesOf(id) { return RB.store.get('rb_copies', {})[id] || []; }
    function saveCopies(id, arr) { const all = RB.store.get('rb_copies', {}); all[id] = arr; RB.store.set('rb_copies', all); }
    function loanBy(id) { return RB.store.get('rb_loans', []).find(l => l.id === id); }
    function saveLoan(l) { const all = RB.store.get('rb_loans', []); const i = all.findIndex(x => x.id === l.id); all[i] = l; RB.store.set('rb_loans', all); }

    function draw() {
      const loans = RB.store.get('rb_loans', []).sort((a, b) => new Date(b.tanggalPengajuan) - new Date(a.tanggalPengajuan));
      const queues = RB.store.get('rb_queue', []);
      const pend = loans.filter(l => l.status === 'pending');
      const aktif = loans.filter(l => l.status === 'aktif');
      const selesai = loans.filter(l => ['selesai', 'ditolak'].includes(l.status));

      const row = l => `<tr>
        <td><b>${RB.esc(l.judul)}</b><br><small class="muted">${RB.esc(l.id)} · via ${RB.esc(l.via || 'website')}</small></td>
        <td>${RB.esc(l.nama)}</td>
        <td>${RB.fmtDate(l.tanggalPengajuan)}</td>
        <td>${l.tanggalPinjam ? RB.fmtDate(l.tanggalPinjam) + '<br><small class="muted">⏰ ' + RB.fmtDate(l.jatuhTempo) + '</small>' : '—'}</td>
        <td>${l.eksemplarId ? RB.esc(l.eksemplarId) : '—'}</td>
        <td>${l.denda > 0 ? 'Rp' + l.denda.toLocaleString('id-ID') + (l.dendaLunas ? ' (lunas)' : ' <b style="color:var(--danger)">belum</b>') : '—'}</td>
        <td>${badge(l.status)}${l.status === 'ditolak' ? `<br><small style="color:var(--danger)">${RB.esc(l.alasanTolak || '')}</small>` : ''}</td>
        <td style="white-space:nowrap">
          ${l.status === 'pending' ? `
            <button class="btn btn-primary btn-sm" data-ok="${RB.esc(l.id)}">Setujui</button>
            <button class="btn btn-danger btn-sm" data-no="${RB.esc(l.id)}">Tolak</button>` : ''}
          ${l.status === 'aktif' ? `
            <button class="btn btn-outline btn-sm" data-ret="${RB.esc(l.id)}">Catat Pengembalian</button>` : ''}
          ${l.denda > 0 && !l.dendaLunas ? `<button class="btn btn-ghost btn-sm" data-pay="${RB.esc(l.id)}">Tandai Lunas</button>` : ''}
        </td></tr>`;

      main.innerHTML = topbar('Kelola Peminjaman') + `
        <div class="panel" style="margin-bottom:1.4rem">
          <span class="kicker">Permohonan Menunggu (${pend.length})</span>
          ${pend.length ? `<div class="table-scroll" style="margin-top:.7rem;border:none"><table>
            <thead><tr><th>Buku</th><th>Pengaju</th><th>Diajukan</th><th>Pinjam/Jatuh Tempo</th><th>Eksemplar</th><th>Denda</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>${pend.map(row).join('')}</tbody></table></div>` : '<div class="empty">Tidak ada permohonan pending.</div>'}
        </div>
        <div class="panel" style="margin-bottom:1.4rem">
          <span class="kicker">Pinjaman Aktif (${aktif.length})</span>
          ${aktif.length ? `<div class="table-scroll" style="margin-top:.7rem;border:none"><table>
            <thead><tr><th>Buku</th><th>Peminjam</th><th>Diajukan</th><th>Pinjam/Jatuh Tempo</th><th>Eksemplar</th><th>Denda</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>${aktif.map(row).join('')}</tbody></table></div>` : '<div class="empty">Tidak ada pinjaman aktif.</div>'}
        </div>
        <div class="panel" style="margin-bottom:1.4rem">
          <span class="kicker">Antrean (${queues.length})</span>
          ${queues.length ? `<div class="table-scroll" style="margin-top:.7rem;border:none"><table>
            <thead><tr><th>Buku</th><th>Pengantre</th><th>Waktu</th><th>Aksi</th></tr></thead>
            <tbody>${queues.map((q, i) => `<tr>
              <td><b>${RB.esc(RB.getBook(q.bookId)?.judul || q.bookId)}</b></td>
              <td>${RB.esc(q.nama)}</td><td>Posisi ${i + 1} · ${RB.timeAgo(q.waktu)}</td>
              <td><button class="btn btn-danger btn-sm" data-unqueue="${RB.esc(q.id)}">Keluarkan</button></td></tr>`).join('')}</tbody></table></div>`
            : '<div class="empty">Antrean kosong.</div>'}
        </div>
        <div class="panel">
          <span class="kicker">Riwayat Selesai / Ditolak (${selesai.length})</span>
          ${selesai.length ? `<div class="table-scroll" style="margin-top:.7rem;border:none"><table>
            <thead><tr><th>Buku</th><th>Pengaju</th><th>Diajukan</th><th>Pinjam/Jatuh Tempo</th><th>Eksemplar</th><th>Denda</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>${selesai.map(row).join('')}</tbody></table></div>` : '<div class="empty">Belum ada riwayat.</div>'}
        </div>
        <p class="muted" style="margin-top:.8rem;font-size:.8rem">Aturan: pinjam ${DURASI} hari · denda telat Rp${DENDA_HARI.toLocaleString('id-ID')}/hari · rusak/hilang Rp${DENDA_RUSAK.toLocaleString('id-ID')}. Menyetujui otomatis menugaskan eksemplar tersedia.</p>`;

      // Setujui
      main.querySelectorAll('[data-ok]').forEach(btn => btn.onclick = () => {
        const l = loanBy(btn.dataset.ok);
        const copies = copiesOf(l.bookId);
        const free = copies.find(c => c.status === 'tersedia');
        if (!free) { RB.toast('Stok kosong! Pengaju sebaiknya diarahkan ke antrean.'); return; }
        const now = new Date();
        const due = new Date(now); due.setDate(due.getDate() + DURASI);
        l.status = 'aktif'; l.eksemplarId = free.id;
        l.tanggalPinjam = now.toISOString(); l.jatuhTempo = due.toISOString();
        free.status = 'dipinjam'; saveCopies(l.bookId, copies);
        saveLoan(l);
        logAct('Admin menyetujui pinjaman "' + l.judul + '" (' + l.nama + ')');
        RB.toast('Peminjaman disetujui: ' + free.id); draw();
      });

      // Tolak (wajib alasan)
      main.querySelectorAll('[data-no]').forEach(btn => btn.onclick = () => {
        const l = loanBy(btn.dataset.no);
        const back = openModal(`
          <h3>Tolak Permohonan</h3>
          <p class="muted">${RB.esc(l.judul)} — ${RB.esc(l.nama)}</p>
          <label for="reason">Alasan penolakan (wajib)</label>
          <textarea id="reason" rows="3" required placeholder="Contoh: stok habis, data pengaju belum lengkap"></textarea>
          <div class="actions">
            <button class="btn btn-danger" id="confirmNo">Tolak Permohonan</button>
            <button class="btn btn-ghost" data-close>Batal</button>
          </div>`);
        back.querySelector('#confirmNo').onclick = () => {
          const r = back.querySelector('#reason').value.trim();
          if (r.length < 5) { RB.toast('Alasan penolakan wajib diisi (min. 5 karakter).'); return; }
          l.status = 'ditolak'; l.alasanTolak = r;
          saveLoan(l);
          logAct('Admin menolak pinjaman "' + l.judul + '" (' + l.nama + '): ' + r);
          back.classList.remove('open');
          RB.toast('Permohonan ditolak.'); draw();
        };
      });

      // Pengembalian + kondisi buku
      main.querySelectorAll('[data-ret]').forEach(btn => btn.onclick = () => {
        const l = loanBy(btn.dataset.ret);
        const back = openModal(`
          <h3>Catat Pengembalian</h3>
          <p class="muted">${RB.esc(l.judul)} — ${RB.esc(l.nama)} · ${RB.esc(l.eksemplarId || '')}</p>
          <label for="cond">Kondisi buku saat kembali</label>
          <select id="cond">
            <option value="baik">Baik (normal)</option>
            <option value="rusak">Rusak → denda Rp${DENDA_RUSAK.toLocaleString('id-ID')}</option>
            <option value="hilang">Hilang → ganti rugi Rp${DENDA_RUSAK.toLocaleString('id-ID')}</option>
          </select>
          <div class="actions">
            <button class="btn btn-primary" id="confirmRet">Simpan Pengembalian</button>
            <button class="btn btn-ghost" data-close>Batal</button>
          </div>`);
        back.querySelector('#confirmRet').onclick = () => {
          const cond = back.querySelector('#cond').value;
          const copies = copiesOf(l.bookId);
          const c = copies.find(x => x.id === l.eksemplarId);
          // Denda keterlambatan
          let denda = 0;
          const lateDays = Math.max(0, Math.floor((Date.now() - new Date(l.jatuhTempo)) / 864e5));
          if (lateDays > 0) denda += lateDays * DENDA_HARI;
          if (cond === 'rusak' || cond === 'hilang') denda += DENDA_RUSAK;
          l.status = 'selesai'; l.kondisiKembali = cond; l.denda = denda; l.dendaLunas = denda === 0;
          if (c) c.status = cond === 'hilang' ? 'hilang' : cond === 'rusak' ? 'rusak' : 'tersedia';
          saveCopies(l.bookId, copies);
          saveLoan(l);
          // Promosikan antrean pertama bila ada eksemplar bekas
          promoteQueue(l.bookId);
          logAct('Admin mencatat pengembalian "' + l.judul + '" (kondisi: ' + cond + (denda ? ', denda Rp' + denda.toLocaleString('id-ID') : '') + ')');
          back.classList.remove('open');
          RB.toast('Pengembalian tercatat.' + (denda ? ' Denda Rp' + denda.toLocaleString('id-ID') : '')); draw();
        };
      });

      // Tandai denda lunas
      main.querySelectorAll('[data-pay]').forEach(btn => btn.onclick = () => {
        const l = loanBy(btn.dataset.pay);
        l.dendaLunas = true; saveLoan(l);
        logAct('Denda "' + l.judul + '" (' + l.nama + ') ditandai lunas');
        RB.toast('Denda ditandai lunas.'); draw();
      });

      // Keluarkan dari antrean
      main.querySelectorAll('[data-unqueue]').forEach(btn => btn.onclick = () => {
        RB.store.set('rb_queue', RB.store.get('rb_queue', []).filter(q => q.id !== btn.dataset.unqueue));
        RB.toast('Dikeluarkan dari antrean.'); draw();
      });
    }

    // Jika ada eksemplar tersedia baru, konversi antrean tertua menjadi pending
    function promoteQueue(bookId) {
      const copies = copiesOf(bookId);
      const free = copies.filter(c => c.status === 'tersedia').length;
      const q = RB.store.get('rb_queue', []).filter(x => x.bookId === bookId);
      if (!free || !q.length) return;
      const first = q[0];
      const loans = RB.store.get('rb_loans', []);
      loans.push({
        id: RB.uid('loan'), userId: first.userId, nama: first.nama, bookId,
        judul: RB.getBook(bookId)?.judul || bookId,
        tanggalPengajuan: new Date().toISOString(),
        status: 'pending', via: 'antrean-otomatis', alasanTolak: null,
        tanggalPinjam: null, jatuhTempo: null, eksemplarId: null,
        denda: 0, dendaLunas: true, kondisiKembali: null,
      });
      RB.store.set('rb_loans', loans);
      RB.store.set('rb_queue', RB.store.get('rb_queue', []).filter(x => x.id !== first.id));
      logAct('Antrean "' + first.nama + '" dipromosikan menjadi permohonan untuk buku ' + bookId);
    }
    draw();
  }

  /* ================= INIT ================= */
  document.addEventListener('DOMContentLoaded', () => {
    RBApp.applyTheme();
    const page = document.body.dataset.page;
    guard();
    const side = document.getElementById('adminSide');
    if (side && page !== 'login') {
      const here = location.pathname.split('/').pop();
      buildSide(here);
    }
    if (page === 'login') pageLogin();
    if (page === 'dashboard') pageDashboard();
    if (page === 'buku') pageBooks();
    if (page === 'pengguna') pageUsers();
    if (page === 'komentar') pageComments();
    if (page === 'peminjaman') pageLoans();
  });
})();
