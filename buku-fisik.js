
/* RUANG BACA — buku-fisik.js (buku-fisik.html)
   Koleksi fisik + dua jalur pengajuan: via website (admin menyetujui)
   dan via WhatsApp (admin tetap mengonfirmasi manual). */
(function () {
  const WA_ADMIN = '6282189772017'; // nomor internasional tanpa '+'
  const DURASI_PINJAM = 7;          // hari
  const DENDA_PER_HARI = 2000;
  const DENDA_RUSAK_HILANG = 50000;

  function copiesOf(bookId) { return RB.store.get('rb_copies', {})[bookId] || []; }
  function tersedia(bookId) { return copiesOf(bookId).filter(c => c.status === 'tersedia').length; }
  function queueOf(bookId) { return RB.store.get('rb_queue', []).filter(q => q.bookId === bookId); }
  function activeLoan(userId) { return RB.store.get('rb_loans', []).find(l => l.userId === userId && (l.status === 'aktif' || l.status === 'kembali-pending')); }
  function unpaidFine(userId) { return RB.store.get('rb_loans', []).some(l => l.userId === userId && l.denda > 0 && !l.dendaLunas); }
  function etaText(book) {
    const t = tersedia(book.id);
    if (t > 0) return 'Siap dipinjam sekarang';
    const aktif = RB.store.get('rb_loans', []).filter(l => l.bookId === book.id && (l.status === 'aktif' || l.status === 'kembali-pending'));
    if (!aktif.length) return 'Menunggu stok';
    const nearest = aktif.map(l => new Date(l.jatuhTempo)).sort((a, b) => a - b)[0];
    return 'Perkiraan tersedia ' + RB.fmtDate(nearest.toISOString());
  }

  function statusBadge(book) {
    const t = tersedia(book.id);
    const q = queueOf(book.id).length;
    if (t > 0) return `<span class="status-badge status-tersedia">● Tersedia (${t} eksemplar)</span>`;
    if (q > 0) return `<span class="status-badge status-antre">● Antre ${q} orang</span>`;
    return `<span class="status-badge status-kosong">● Stok habis</span>`;
  }

  function draw() {
    const books = RB.books().filter(b => b.koleksi === 'fisik');
    document.getElementById('fisikGrid').innerHTML = books.map(b => {
      const copies = copiesOf(b.id);
      return `
      <article class="book-card" id="${RB.esc(b.id)}">
        <a href="detail-buku.html?id=${encodeURIComponent(b.id)}">${RBApp.coverHTML(b)}</a>
        <div class="book-body">
          <div class="chips">
            <span class="chip solid">${RB.esc(RB.genreName(b.genre))}</span>
            <span class="chip">Mood: ${RB.esc(b.mood)}</span>
          </div>
          <h3>${RB.esc(b.judul)}</h3>
          <p class="desc">${RB.esc(b.deskripsi)}</p>
          ${statusBadge(b)}
          <div class="stock-grid">
            <div class="stock"><b>${copies.length}</b><span>Total</span></div>
            <div class="stock"><b>${tersedia(b.id)}</b><span>Tersedia</span></div>
            <div class="stock"><b>${copies.length - tersedia(b.id)}</b><span>Dipinjam</span></div>
            <div class="stock"><b>${queueOf(b.id).length}</b><span>Antre</span></div>
          </div>
          <p class="muted" style="font-size:.8rem">⏳ ${etaText(b)}</p>
          <div class="card-actions">
            <a class="btn btn-outline btn-sm" href="detail-buku.html?id=${encodeURIComponent(b.id)}">Detail</a>
            <button class="btn btn-primary btn-sm" data-apply="${RB.esc(b.id)}">Ajukan Peminjaman</button>
          </div>
        </div>
      </article>`;
    }).join('');
  }

  // ---------- Modal ----------
  function openModal(html) {
    let back = document.getElementById('modalBack');
    if (!back) {
      back = document.createElement('div');
      back.id = 'modalBack'; back.className = 'modal-back';
      back.addEventListener('click', e => { if (e.target === back) back.classList.remove('open'); });
      document.body.appendChild(back);
    }
    back.innerHTML = `<div class="modal">${html}</div>`;
    back.classList.add('open');
    const close = back.querySelector('[data-close]');
    if (close) close.onclick = () => back.classList.remove('open');
    return back;
  }

  function rulesHTML() {
    return `
      <div class="note-box">
        <b>Aturan peminjaman:</b>
        <ul style="margin:.4rem 0 0 1.1rem;line-height:1.7">
          <li>Durasi pinjam ${DURASI_PINJAM} hari sejak disetujui admin.</li>
          <li>Denda keterlambatan Rp${DENDA_PER_HARI.toLocaleString('id-ID')}/hari.</li>
          <li>Buku rusak/hilang: ganti rugi Rp${DENDA_RUSAK_HILANG.toLocaleString('id-ID')}.</li>
          <li>Pengguna dengan pinjaman aktif atau denda belum lunas tidak dapat meminjam lagi (tetap boleh mengantre).</li>
          <li>Persetujuan akhir selalu oleh admin — mengajukan bukan berarti otomatis disetujui.</li>
          <li>Mengembalikan lebih awal: tekan <b>Kembalikan Buku</b> di Profil, lalu pengembalian dikonfirmasi admin/dosen.</li>
        </ul>
      </div>`;
  }

  // ---------- Alur pengajuan ----------
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-apply]');
    if (!btn) return;
    const book = RB.getBook(btn.dataset.apply);
    const user = RB.currentUser();
    if (!user) { RB.requireLogin('buku-fisik.html#' + book.id); return; }
    const t = tersedia(book.id);
    const alreadyQueued = queueOf(book.id).some(q => q.userId === user.id);
    const loan = activeLoan(user.id);

    // Langkah 2: baca aturan + pilih jalur pengajuan
    openModal(`
      <h3>Ajukan Peminjaman</h3>
      <p class="muted"><b>${RB.esc(book.judul)}</b> · ${RB.esc(book.id)}</p>
      ${loan ? `<div class="note-box" style="border-left:4px solid var(--warn)">Kamu masih memiliki pinjaman aktif. Kamu tidak bisa meminjam lagi, tetapi <b>boleh mengantre</b> untuk buku ini.</div>` : ''}
      ${unpaidFine(user.id) ? `<div class="note-box" style="border-left:4px solid var(--danger)">Kamu memiliki denda yang belum dibayar. Lunasi denda di profil sebelum meminjam.</div>` : ''}
      ${rulesHTML()}
      <p style="margin-top:1rem;font-weight:600">Pilih cara pengajuan:</p>
      <div class="actions" style="justify-content:stretch;flex-direction:column">
        <button class="btn btn-primary" id="mWebsite" ${unpaidFine(user.id) ? 'disabled' : ''}>1️⃣ Ajukan melalui Website</button>
        <button class="btn btn-wa" id="mWa">2️⃣ Ajukan melalui WhatsApp Admin</button>
        <button class="btn btn-ghost" data-close>Batal</button>
      </div>`);

    document.getElementById('mWebsite').onclick = () => {
      if (unpaidFine(user.id)) return;
      if (t === 0) {
        // Antrean: pengguna hanya-antre TETAP BOLEH mengantre
        if (alreadyQueued) { RB.toast('Kamu sudah ada di antrean buku ini.'); return; }
        const q = RB.store.get('rb_queue', []);
        q.push({ id: RB.uid('ant'), bookId: book.id, userId: user.id, nama: user.nama, waktu: new Date().toISOString(), status: 'antre' });
        RB.store.set('rb_queue', q);
        RB.logActivity(user.nama + ' mengantre buku fisik "' + book.judul + '"');
        openModal(`
          <h3>✅ Masuk Antrean</h3>
          <p>Stok sedang habis. Kamu terdaftar di antrean posisi <b>${queueOf(book.id).length}</b> untuk <b>${RB.esc(book.judul)}</b>.</p>
          <p class="muted" style="margin-top:.5rem">Estimasi ketersediaan: ${etaText(book)}. Pantau statusnya di halaman Profil.</p>
          <div class="actions"><a class="btn btn-primary" href="profil.html">Lihat Profil</a><button class="btn btn-ghost" data-close>Tutup</button></div>`);
      } else if (loan) {
        RB.toast('Selesaikan pinjaman aktifmu dulu untuk mengajukan peminjaman baru.');
      } else {
        // Pengajuan via website -> pending, menunggu admin
        const loans = RB.store.get('rb_loans', []);
        loans.push({
          id: RB.uid('loan'), userId: user.id, nama: user.nama, bookId: book.id,
          judul: book.judul, tanggalPengajuan: new Date().toISOString(),
          status: 'pending', via: 'website', alasanTolak: null,
          tanggalPinjam: null, jatuhTempo: null, eksemplarId: null,
          denda: 0, dendaLunas: true, kondisiKembali: null,
        });
        RB.store.set('rb_loans', loans);
        RB.logActivity(user.nama + ' mengajukan pinjaman "' + book.judul + '" via website');
        openModal(`
          <h3>📨 Permohonan Terkirim</h3>
          <p>Pengajuanmu untuk <b>${RB.esc(book.judul)}</b> tercatat dengan status <b>menunggu persetujuan admin</b>.</p>
          <p class="muted" style="margin-top:.5rem">Admin akan memeriksa stok eksemplar terlebih dahulu. Jika disetujui, tanggal pinjam dan jatuh tempo akan tampil di halaman Profil.</p>
          <div class="actions"><a class="btn btn-primary" href="profil.html">Lihat Status</a><button class="btn btn-ghost" data-close>Tutup</button></div>`);
      }
    };

    document.getElementById('mWa').onclick = () => {
      // Langkah: formulir WhatsApp — data akun & buku terisi otomatis
      openModal(`
        <h3>📱 Ajukan via WhatsApp</h3>
        <p class="muted">Data berikut diambil otomatis dari akunmu dan buku yang dipilih:</p>
        <form id="waForm">
          <label>Nama Pengguna</label>
          <input value="${RB.esc(user.nama)}" readonly>
          <label>Nomor HP</label>
          <input value="${RB.esc(user.hp)}" readonly>
          <label>Judul Buku</label>
          <input value="${RB.esc(book.judul)}" readonly>
          <label>ID Buku</label>
          <input value="${RB.esc(book.id)}" readonly>
          <label for="waCatatan">Catatan tambahan (opsional)</label>
          <textarea id="waCatatan" rows="2" placeholder="Contoh: ingin mengambil buku akhir pekan ini"></textarea>
        </form>
        <div class="note-box" style="border-left:4px solid #25D366">
          ⚠️ Mengirim pesan WhatsApp <b>belum berarti</b> peminjaman disetujui. Admin tetap memeriksa stok dan
          <b>konfirmasi akhir dilakukan oleh admin</b>. Setelah disetujui, status peminjaman dicatat dalam sistem website.
          Kamu akan diarahkan ke WhatsApp untuk memeriksa dan <b>mengirim pesan sendiri</b>.
        </div>
        <div class="actions">
          <button class="btn btn-wa" id="waSend">Buka WhatsApp →</button>
          <button class="btn btn-ghost" data-close>Batal</button>
        </div>`);

      document.getElementById('waSend').onclick = () => {
        const catatan = document.getElementById('waCatatan').value.trim();
        const lines = [
          'Halo Admin RUANG BACA,',
          'Saya ingin mengajukan peminjaman buku fisik:',
          '',
          '• Nama: ' + user.nama,
          '• No. HP: ' + user.hp,
          '• Judul Buku: ' + book.judul,
          '• ID Buku: ' + book.id,
          '• Tanggal Pengajuan: ' + new Date().toLocaleDateString('id-ID'),
        ];
        if (catatan) lines.push('• Catatan: ' + catatan);
        lines.push('', 'Mohon konfirmasi ketersediaan buku. Terima kasih.');
        const url = 'https://wa.me/' + WA_ADMIN + '?text=' + encodeURIComponent(lines.join('\n'));
        // PENTING: tidak mengurangi stok otomatis; approval tetap lewat admin
        window.open(url, '_blank');
        RB.toast('Membuka WhatsApp. Pastikan kamu menekan tombol kirim di sana.');
      };
    };
  });

  document.addEventListener('DOMContentLoaded', () => {
    draw();
    // jika datang dari detail buku (#RB-Fxx), sorot kartunya
    const hash = decodeURIComponent(location.hash.slice(1));
    if (hash) setTimeout(() => {
      const el = document.getElementById(hash);
      if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.style.outline = '3px solid var(--accent)'; el.style.outlineOffset = '4px'; }
    }, 150);
  });
})();
