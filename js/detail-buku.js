
/* RUANG BACA — detail-buku.js (detail-buku.html) */
(function () {
  let bookId = null;

  function myProgress() {
    const u = RB.currentUser();
    return u ? (RB.progressOf(u.id)[bookId] || null) : null;
  }

  function draw() {
    const book = RB.getBook(bookId);
    if (!book) {
      document.getElementById('detailWrap').innerHTML = `<div class="empty">Buku tidak ditemukan. <a href="katalog.html" style="color:var(--accent)">Kembali ke katalog</a>.</div>`;
      return;
    }
    const user = RB.currentUser();
    const prog = myProgress();
    const liked = user && RB.likesOf(user.id).includes(book.id);
    const isFisik = book.koleksi === 'fisik';
    const copies = isFisik ? (RB.store.get('rb_copies', {})[book.id] || []) : [];
    const tersedia = copies.filter(c => c.status === 'tersedia').length;

    document.getElementById('detailWrap').innerHTML = `
      <div class="detail">
        <div>${RBApp.coverHTML(book)}</div>
        <div>
          <span class="kicker">${RB.esc(RB.genreName(book.genre))} · ${isFisik ? 'Koleksi Fisik' : 'Koleksi Digital'}</span>
          <h1 class="section-title" style="margin-top:.4rem">${RB.esc(book.judul)}</h1>
          <p class="muted">${RB.esc(book.deskripsi)}</p>
          <div class="hook">"${RB.esc(book.hook)}"</div>
          <div class="stat-grid">
            <div class="stat"><b>${book.halaman}</b><span>Halaman</span></div>
            <div class="stat"><b>❤️ ${book.suka}</b><span>Suka</span></div>
            <div class="stat"><b>✅ ${book.selesaiDibaca}</b><span>Pembaca Selesai</span></div>
            <div class="stat"><b>${RB.esc(book.estimasi)}</b><span>Estimasi Baca</span></div>
          </div>
          <div class="chips" style="margin-bottom:1rem">
            <span class="chip">Mood: ${RB.esc(book.mood)}</span>
            <span class="chip solid">ID: ${RB.esc(book.id)}</span>
          </div>
          ${!isFisik ? `
          <div class="card-actions" style="max-width:420px">
            <a class="btn btn-primary" href="baca-buku.html?id=${encodeURIComponent(book.id)}">
              ${prog && prog.done ? 'Baca Ulang 📖' : prog ? 'Lanjutkan Membaca →' : 'Mulai Membaca'}
            </a>
            <button class="like-btn ${liked ? 'liked' : ''}" data-like="${RB.esc(book.id)}" style="width:48px;height:48px">❤</button>
          </div>
          ${prog ? `<p class="muted" style="margin-top:.7rem;font-size:.85rem">Kemajuanmu: halaman ${prog.page} dari ${prog.total} ${prog.done ? '· <b style="color:var(--ok)">Selesai dibaca ✅</b>' : ''}</p>` : ''}
          ` : `
          <div class="panel" style="margin-top:.4rem">
            <div class="stock-grid">
              <div class="stock"><b>${copies.length}</b><span>Total Eksemplar</span></div>
              <div class="stock"><b>${tersedia}</b><span>Tersedia</span></div>
              <div class="stock"><b>${copies.length - tersedia}</b><span>Dipinjam</span></div>
            </div>
            <a class="btn btn-primary" href="buku-fisik.html#${encodeURIComponent(book.id)}">Ajukan Peminjaman →</a>
          </div>`}
        </div>
      </div>
      <div class="panel" style="margin-top:2rem">
        <span class="kicker">Fakta Menarik</span>
        <p style="margin-top:.5rem;font-family:'Fraunces',serif;font-size:1.1rem">${RB.esc(book.fakta)}</p>
      </div>
      <div id="commentSection" style="margin-top:2.4rem">
        <h2 class="section-title">Komentar Pembaca</h2>
        <div id="commentList"></div>
        <div id="commentFormWrap" style="margin-top:1.2rem"></div>
      </div>`;
    drawComments();
  }

  function drawComments() {
    const list = RB.store.get('rb_comments', []).filter(c => c.bookId === bookId)
      .sort((a, b) => new Date(b.waktu) - new Date(a.waktu));
    const user = RB.currentUser();
    document.getElementById('commentList').innerHTML = list.length
      ? list.map(c => `
        <div class="comment" data-cid="${RB.esc(c.id)}">
          <div class="head">
            <span class="avatar" style="width:28px;height:28px;font-size:.75rem">${RB.esc(c.nama.charAt(0).toUpperCase())}</span>
            <b>${RB.esc(c.nama)}</b>
            <time>${RB.timeAgo(c.waktu)}</time>
            ${c.diedit ? '<span class="chip">diedit</span>' : ''}
          </div>
          <p class="c-text">${RB.esc(c.teks)}</p>
          ${user && user.id === c.userId ? `
          <div class="acts">
            <button class="btn btn-ghost btn-sm" data-edit="${RB.esc(c.id)}">Edit</button>
            <button class="btn btn-danger btn-sm" data-del="${RB.esc(c.id)}">Hapus</button>
          </div>` : ''}
        </div>`).join('')
      : `<div class="empty">Belum ada komentar. Jadilah yang pertama berbagi pendapat.</div>`;

    const wrap = document.getElementById('commentFormWrap');
    if (user) {
      wrap.innerHTML = `
        <form id="commentForm">
          <label for="commentText">Tulis komentar sebagai <b>${RB.esc(user.nama)}</b></label>
          <textarea id="commentText" rows="3" maxlength="500" placeholder="Apa pendapatmu tentang buku ini?" required></textarea>
          <div class="form-error" id="commentError"></div>
          <button class="btn btn-primary" style="margin-top:.6rem" type="submit">Kirim Komentar</button>
        </form>`;
      document.getElementById('commentForm').addEventListener('submit', e => {
        e.preventDefault();
        const teks = document.getElementById('commentText').value.trim();
        if (teks.length < 3) { document.getElementById('commentError').textContent = 'Komentar minimal 3 karakter.'; return; }
        const all = RB.store.get('rb_comments', []);
        all.push({ id: RB.uid('cmt'), bookId, userId: user.id, nama: user.nama, teks, waktu: new Date().toISOString(), diedit: false });
        RB.store.set('rb_comments', all);
        RB.logActivity(user.nama + ' berkomentar pada "' + RB.getBook(bookId).judul + '"');
        RB.toast('Komentar terkirim.');
        drawComments();
      });
    } else {
      wrap.innerHTML = `<p class="muted"><a href="login.html" style="color:var(--accent);font-weight:600">Masuk</a> untuk menulis komentar.</p>`;
    }
  }

  document.addEventListener('click', e => {
    const del = e.target.closest('[data-del]');
    if (del) {
      if (!confirm('Hapus komentar ini?')) return;
      const all = RB.store.get('rb_comments', []).filter(c => c.id !== del.dataset.del);
      RB.store.set('rb_comments', all);
      RB.toast('Komentar dihapus.'); drawComments();
    }
    const edit = e.target.closest('[data-edit]');
    if (edit) {
      const box = edit.closest('.comment');
      const p = box.querySelector('.c-text');
      const old = p.textContent;
      p.innerHTML = '';
      const ta = document.createElement('textarea');
      ta.rows = 3; ta.value = old; ta.style.marginTop = '.4rem';
      p.appendChild(ta);
      const save = document.createElement('button');
      save.className = 'btn btn-primary btn-sm'; save.style.marginTop = '.5rem'; save.textContent = 'Simpan';
      save.onclick = () => {
        const v = ta.value.trim();
        if (v.length < 3) { RB.toast('Komentar minimal 3 karakter.'); return; }
        const all = RB.store.get('rb_comments', []);
        const c = all.find(x => x.id === edit.dataset.edit);
        if (c) { c.teks = v; c.diedit = true; c.waktu = new Date().toISOString(); RB.store.set('rb_comments', all); }
        RB.toast('Komentar diperbarui.'); drawComments();
      };
      p.appendChild(document.createElement('br')); p.appendChild(save);
      ta.focus();
    }
  });

  document.addEventListener('rb:likes-changed', () => bookId && draw());

  document.addEventListener('DOMContentLoaded', () => {
    bookId = new URLSearchParams(location.search).get('id');
    if (!RB.getBook(bookId)) { location.href = 'katalog.html'; return; }
    draw();
  });
})();
