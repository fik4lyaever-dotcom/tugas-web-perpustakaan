
/* RUANG BACA — pembaca.js (baca-buku.html)
   Sistem baca halaman: navigasi, progress bar, progres tersimpan
   otomatis, pembaca selesai hanya dihitung sekali per akun. */
(function () {
  let bookId = null, book = null, page = 0;

  function save() {
    const total = book.isi.length;
    const done = page === total - 1;
    RB.saveProgress(RB.currentUser().id, bookId, page + 1, total, done);
  }

  function draw() {
    const total = book.isi.length;
    document.getElementById('readerWrap').innerHTML = `
      <div class="reader">
        <div class="reader-top">
          <a class="btn btn-ghost btn-sm" href="detail-buku.html?id=${encodeURIComponent(bookId)}">← Kembali ke Detail</a>
          <span class="chip solid">${RB.esc(book.judul)}</span>
        </div>
        <span class="kicker">Halaman ${page + 1} dari ${total}</span>
        <h2 class="section-title" style="margin-top:.3rem">${RB.esc(book.judul)}</h2>
        <div class="progress"><div style="width:${((page + 1) / total) * 100}%"></div></div>
        <div class="page-text">${RB.esc(book.isi[page])}</div>
        ${page === total - 1 ? `
          <div class="panel" style="margin-top:1.5rem;text-align:center">
            <div style="font-size:2rem">🎉</div>
            <p class="funfact" style="margin:.6rem 0 1rem">${RB.esc(DONE_QUOTES[Math.floor(Math.random() * DONE_QUOTES.length)])}</p>
            <div class="chips" style="justify-content:center">
              <span class="chip solid">+1 buku selesai</span><span class="chip">Lihat perjalananmu di Profil</span>
            </div>
          </div>` : ''}
        <div class="reader-bar">
          <button class="btn btn-outline" id="btnPrev" ${page === 0 ? 'disabled' : ''}>← Sebelumnya</button>
          <span class="muted">Hal. ${page + 1} / ${total}</span>
          <button class="btn btn-primary" id="btnNext" ${page === total - 1 ? 'disabled' : ''}>Berikutnya →</button>
        </div>
      </div>`;
    const prev = document.getElementById('btnPrev');
    const next = document.getElementById('btnNext');
    if (prev) prev.onclick = () => { if (page > 0) { page--; save(); draw(); window.scrollTo(0, 0); } };
    if (next) next.onclick = () => { if (page < total - 1) { page++; save(); draw(); window.scrollTo(0, 0); } };
  }

  document.addEventListener('DOMContentLoaded', () => {
    bookId = new URLSearchParams(location.search).get('id');
    book = RB.getBook(bookId);
    if (!book || book.koleksi !== 'fisik' && !book.isi.length) { location.href = 'katalog.html'; return; }
    if (!book.isi || !book.isi.length) { location.href = 'detail-buku.html?id=' + encodeURIComponent(bookId); return; }
    if (!RB.requireLogin('baca-buku.html?id=' + bookId)) return;
    const prog = RB.progressOf(RB.currentUser().id)[bookId];
    page = prog ? Math.min(prog.page - 1, book.isi.length - 1) : 0;
    if (prog && prog.done) page = book.isi.length - 1; // baca ulang tetap dihitung sekali
    draw();
  });
})();
