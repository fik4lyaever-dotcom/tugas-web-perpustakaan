
/* RUANG BACA — home.js (index.html) */
(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const books = RB.books();
    const digital = books.filter(b => b.koleksi === 'digital');

    // Buku pilihan: 4 buku dengan hook terbaik (urutan acak stabil per hari)
    const day = Math.floor(Date.now() / 864e5);
    const pilihan = [...digital].sort((a, b) => ((a.id.charCodeAt(5) * day) % 97) - ((b.id.charCodeAt(5) * day) % 97)).slice(0, 4);
    document.getElementById('bukuPilihan').innerHTML = pilihan.map(b => RBApp.bookCardHTML(b)).join('');

    // Buku populer: terbanyak suka
    const populer = [...digital].sort((a, b) => b.suka - a.suka).slice(0, 4);
    document.getElementById('bukuPopuler').innerHTML = populer.map(b => RBApp.bookCardHTML(b)).join('');

    // Kategori utama
    const genres = RB.store.get('rb_genres', GENRES);
    const countByGenre = id => books.filter(b => b.genre === id).length;
    document.getElementById('genreGrid').innerHTML = genres.map((g, i) => `
      <a class="genre-card" href="katalog.html?genre=${g.id}">
        <div class="num">0${i + 1}</div>
        <h3>${RB.esc(g.nama)}</h3>
        <p>${RB.esc(g.deskripsi)}</p>
        <p style="margin-top:.6rem"><b>${countByGenre(g.id)}</b> koleksi tersedia →</p>
      </a>`).join('');

    // Koleksi fisik ringkas
    const fisik = books.filter(b => b.koleksi === 'fisik').slice(0, 3);
    document.getElementById('fisikRingkas').innerHTML = fisik.map(b => RBApp.bookCardHTML(b)).join('');

    RBApp.renderDiscovery('discovery');
    RBApp.renderFunFact('funFact');
  });
})();
