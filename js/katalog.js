
/* RUANG BACA — katalog.js (katalog.html) */
(function () {
  let state = { q: '', genre: 'semua', koleksi: 'semua', sort: 'populer' };

  function readUrl() {
    const p = new URLSearchParams(location.search);
    if (p.get('genre')) state.genre = p.get('genre');
    if (p.get('koleksi')) state.koleksi = p.get('koleksi');
  }

  function filtered() {
    let list = RB.books();
    if (state.koleksi === 'digital') list = list.filter(b => b.koleksi === 'digital');
    if (state.koleksi === 'fisik') list = list.filter(b => b.koleksi === 'fisik');
    if (state.genre !== 'semua') list = list.filter(b => b.genre === state.genre);
    if (state.q) {
      const q = state.q.toLowerCase();
      list = list.filter(b => (b.judul + ' ' + b.deskripsi + ' ' + RB.genreName(b.genre)).toLowerCase().includes(q));
    }
    const s = state.sort;
    if (s === 'judul') list.sort((a, b) => a.judul.localeCompare(b.judul));
    else if (s === 'halaman') list.sort((a, b) => a.halaman - b.halaman);
    else if (s === 'selesai') list.sort((a, b) => b.selesaiDibaca - a.selesaiDibaca);
    else list.sort((a, b) => b.suka - a.suka);
    return list;
  }

  function draw() {
    const list = filtered();
    const grid = document.getElementById('katalogGrid');
    document.getElementById('katalogCount').textContent = list.length + ' buku ditemukan';
    grid.innerHTML = list.length
      ? list.map(b => RBApp.bookCardHTML(b)).join('')
      : `<div class="empty" style="grid-column:1/-1">Tidak ada buku yang cocok. Coba kata kunci atau filter lain.</div>`;
  }

  function drawPills() {
    document.querySelectorAll('#genrePills .pill').forEach(p => p.classList.toggle('active', p.dataset.v === state.genre));
    document.querySelectorAll('#koleksiPills .pill').forEach(p => p.classList.toggle('active', p.dataset.v === state.koleksi));
  }

  document.addEventListener('DOMContentLoaded', () => {
    readUrl();
    // Genre pills
    const genres = RB.store.get('rb_genres', GENRES);
    document.getElementById('genrePills').innerHTML =
      `<button class="pill" data-v="semua">Semua Genre</button>` +
      genres.map(g => `<button class="pill" data-v="${g.id}">${RB.esc(g.nama)}</button>`).join('');
    document.getElementById('genrePills').addEventListener('click', e => {
      const p = e.target.closest('.pill'); if (!p) return;
      state.genre = p.dataset.v; drawPills(); draw();
    });
    document.getElementById('koleksiPills').addEventListener('click', e => {
      const p = e.target.closest('.pill'); if (!p) return;
      state.koleksi = p.dataset.v; drawPills(); draw();
    });
    document.getElementById('searchInput').addEventListener('input', e => { state.q = e.target.value; draw(); });
    document.getElementById('sortSelect').addEventListener('change', e => { state.sort = e.target.value; draw(); });
    document.addEventListener('rb:likes-changed', draw);
    drawPills(); draw();
  });
})();
