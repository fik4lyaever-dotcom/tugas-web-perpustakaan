
/* RUANG BACA — profil.js (profil.html) */
(function () {
  function finishedBooks(userId) {
    const prog = RB.progressOf(userId);
    return Object.entries(prog).filter(([, v]) => v.done).map(([bid]) => RB.getBook(bid)).filter(Boolean);
  }

  function draw() {
    const user = RB.currentUser();
    if (!user) { RB.requireLogin('profil.html'); return; }
    document.getElementById('profileWrap').innerHTML = `
      <div class="panel">
        <div class="profile-head">
          <span class="avatar">${RB.esc(user.nama.charAt(0).toUpperCase())}</span>
          <div>
            <h1 class="section-title" style="margin:0">${RB.esc(user.nama)}</h1>
            <p class="muted">${RB.esc(user.hp)}${user.email ? ' · ' + RB.esc(user.email) : ''}</p>
          </div>
          <button class="btn btn-danger btn-sm" id="btnLogout" style="margin-left:auto">Keluar</button>
        </div>
      </div>

      <div class="panel" style="margin-top:1.4rem">
        <span class="kicker">Reading Journey</span>
        <p class="muted" style="margin-top:.4rem">Penghargaan berdasarkan jumlah buku yang kamu selesaikan.</p>
        <div class="journey">${RBApp.journeyBadgesHTML(finishedBooks(user.id).length)}</div>
      </div>

      <div class="panel" style="margin-top:1.4rem">
        <span class="kicker">Buku Favorit</span>
        <div id="favList"></div>
      </div>

      <div class="panel" style="margin-top:1.4rem">
        <span class="kicker">Riwayat & Progress Membaca</span>
        <div id="readList"></div>
      </div>

      <div class="panel" style="margin-top:1.4rem">
        <span class="kicker">Peminjaman Buku Fisik</span>
        <div id="loanList"></div>
      </div>

      <div class="panel" style="margin-top:1.4rem">
        <span class="kicker">Antrean Peminjaman</span>
        <div id="queueList"></div>
      </div>`;

    document.getElementById('btnLogout').onclick = () => { if (confirm('Keluar dari akun?')) RB.logout(); };

    // Favorit
    const favs = RB.likesOf(user.id).map(id => RB.getBook(id)).filter(Boolean);
    document.getElementById('favList').innerHTML = favs.length
      ? favs.map(b => `<div class="list-row"><span><b>${RB.esc(b.judul)}</b> <span class="muted">· ${RB.esc(RB.genreName(b.genre))}</span></span><a class="btn btn-ghost btn-sm" href="detail-buku.html?id=${encodeURIComponent(b.id)}">Buka</a></div>`).join('')
      : `<div class="empty">Belum ada buku favorit. Tekan tombol ❤ di katalog untuk menambahkan.</div>`;

    // Riwayat membaca
    const prog = RB.progressOf(user.id);
    const entries = Object.entries(prog).sort((a, b) => new Date(b[1].updatedAt) - new Date(a[1].updatedAt));
    document.getElementById('readList').innerHTML = entries.length
      ? entries.map(([bid, v]) => {
          const b = RB.getBook(bid); if (!b) return '';
          const pct = Math.round(((v.done ? v.total : v.page) / v.total) * 100);
          return `<div class="list-row">
            <span style="flex:1;min-width:200px"><b>${RB.esc(b.judul)}</b><br>
              <small class="muted">Halaman ${v.page}/${v.total} · diperbarui ${RB.timeAgo(v.updatedAt)}</small>
              <div class="progress" style="margin-top:.4rem;max-width:260px"><div style="width:${pct}%"></div></div>
            </span>
            ${v.done ? '<span class="status-badge status-tersedia">✅ Selesai</span>'
                     : `<a class="btn btn-primary btn-sm" href="baca-buku.html?id=${encodeURIComponent(bid)}">Lanjutkan</a>`}
          </div>`;
        }).join('')
      : `<div class="empty">Belum ada riwayat membaca. Mulailah dari <a href="katalog.html" style="color:var(--accent)">Katalog</a>.</div>`;

    // Peminjaman
    const loans = RB.store.get('rb_loans', []).filter(l => l.userId === user.id)
      .sort((a, b) => new Date(b.tanggalPengajuan) - new Date(a.tanggalPengajuan));
    const badge = { pending: '<span class="status-badge status-antre">⏳ Menunggu Admin</span>',
                    ditolak: '<span class="status-badge status-kosong">❌ Ditolak</span>',
                    aktif: '<span class="status-badge status-tersedia">📖 Sedang Dipinjam</span>',
                    'kembali-pending': '<span class="status-badge status-antre">⏳ Menunggu Konfirmasi Pengembalian</span>',
                    selesai: '<span class="status-badge status-tersedia">✅ Selesai</span>' };
    document.getElementById('loanList').innerHTML = loans.length
      ? loans.map(l => `<div class="list-row">
          <span style="flex:1;min-width:220px"><b>${RB.esc(l.judul)}</b> <small class="muted">(${RB.esc(l.eksemplarId || '')})</small><br>
            <small class="muted">Diajukan ${RB.fmtDate(l.tanggalPengajuan)} · via ${RB.esc(l.via || 'website')}</small>
            ${(l.status === 'aktif' || l.status === 'kembali-pending') ? `<br><small>📅 Pinjam ${RB.fmtDate(l.tanggalPinjam)} · ⏰ Jatuh tempo ${RB.fmtDate(l.jatuhTempo)}</small>` : ''}
            ${l.status === 'kembali-pending' ? `<br><small>↩️ Pengembalian diajukan ${RB.fmtDate(l.tanggalPengajuanKembali)} — menunggu konfirmasi admin/dosen. Serahkan buku fisik ke petugas.</small>` : ''}
            ${l.status === 'aktif' && l.alasanTolakKembali ? `<br><small style="color:var(--danger)">Pengajuan pengembalian ditolak: ${RB.esc(l.alasanTolakKembali)}</small>` : ''}
            ${l.status === 'ditolak' ? `<br><small style="color:var(--danger)">Alasan: ${RB.esc(l.alasanTolak || '-')}</small>` : ''}
            ${l.denda > 0 ? `<br><small style="color:var(--warn)">Denda: Rp${l.denda.toLocaleString('id-ID')} ${l.dendaLunas ? '(lunas)' : '(belum dibayar)'}</small>` : ''}
          </span>
          <span style="display:flex;flex-direction:column;align-items:flex-end;gap:.5rem">
            ${badge[l.status] || l.status}
            ${l.status === 'aktif' ? `<button class="btn btn-primary btn-sm" data-return="${RB.esc(l.id)}">↩️ Kembalikan Buku</button>` : ''}
          </span>
        </div>`).join('')
      : `<div class="empty">Belum ada riwayat peminjaman. Lihat koleksi <a href="buku-fisik.html" style="color:var(--accent)">Buku Fisik</a>.</div>`;

    // Ajukan pengembalian (butuh konfirmasi admin/dosen)
    document.querySelectorAll('[data-return]').forEach(btn => btn.onclick = () => {
      const all = RB.store.get('rb_loans', []);
      const l = all.find(x => x.id === btn.dataset.return && x.userId === user.id);
      if (!l || l.status !== 'aktif') { RB.toast('Pinjaman ini tidak bisa diajukan pengembaliannya.'); draw(); return; }
      if (!confirm('Ajukan pengembalian buku "' + l.judul + '"?\n\nPengembalian baru sah setelah dikonfirmasi admin/dosen.')) return;
      l.status = 'kembali-pending';
      l.tanggalPengajuanKembali = new Date().toISOString();
      l.alasanTolakKembali = null;
      RB.store.set('rb_loans', all);
      RB.logActivity(user.nama + ' mengajukan pengembalian "' + l.judul + '"');
      RB.toast('Pengajuan pengembalian terkirim. Menunggu konfirmasi admin/dosen.');
      draw();
    });

    // Antrean
    const queues = RB.store.get('rb_queue', []).filter(q => q.userId === user.id);
    document.getElementById('queueList').innerHTML = queues.length
      ? queues.map((q, i) => `<div class="list-row"><span><b>${RB.esc(RB.getBook(q.bookId)?.judul || q.bookId)}</b> <small class="muted">· posisi antrean ${i + 1}</small></span>
          <span class="status-badge status-antre">🕐 Antre</span></div>`).join('')
      : `<div class="empty">Tidak ada antrean aktif.</div>`;
  }

  document.addEventListener('DOMContentLoaded', draw);
})();
