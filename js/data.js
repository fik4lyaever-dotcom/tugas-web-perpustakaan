
/* ============================================================
   RUANG BACA — data.js
   Struktur data terpusat. Semua halaman membaca/menulis
   localStorage yang sama. Data hanya berlaku di browser ini.
============================================================ */

// ---------- Genre (satu sistem untuk digital & fisik) ----------
const GENRES = [
  { id: "alam",        nama: "Alam dan Kehidupan",     deskripsi: "Hewan, tumbuhan, laut, tubuh manusia, psikologi, dan fenomena alam." },
  { id: "sains",       nama: "Sains dan Semesta",      deskripsi: "Luar angkasa, planet, galaksi, teknologi, penemuan, dan ilmu pengetahuan." },
  { id: "sejarah",     nama: "Sejarah dan Peradaban",  deskripsi: "Sejarah tersembunyi, peradaban kuno, tokoh, peristiwa unik, dan budaya dunia." },
  { id: "misteri",     nama: "Misteri dan Fakta Unik", deskripsi: "Fenomena aneh, teka-teki, fakta mengejutkan, dan kejadian tidak biasa." },
];

// ---------- Data awal buku (disimpan ke localStorage bila belum ada) ----------
const SEED_BOOKS = [
  // ===== DIGITAL (10) =====
  {
    id: "RB-D01", judul: "Samudra yang Menyimpan Nama",
    deskripsi: "Perjalanan menyusuri kedalaman laut untuk mengenal makhluk-makhluk yang namanya lebih aneh daripada penampilannya.",
    genre: "alam", halaman: 86, koleksi: "digital", mood: "Menakjubkan", g: "g5",
    hook: "Ada ikan di palung terdalam dunia yang tidak pernah melihat cahaya, tetapi mampu melihat panas.",
    fakta: "Lebih dari 80 persen samudra dunia belum pernah dipetakan secara detail oleh manusia.",
    suka: 128, selesaiDibaca: 45, estimasi: "1j 40m",
    isi: [
      "Laut sering disebut sebagai peradaban terakhir yang belum kita kunjungi. Di bawah permukaan yang tampak tenang, terdapat pegunungan yang lebih tinggi dari Himalaya dan lembah yang lebih dalam dari Grand Canyon. Namun sebagian besar dari kita hanya mengenal sisi luarnya: pasir, ombak, dan matahari terbenam.\n\nBuku ini mengajakmu menyelam lebih dalam. Bukan dengan peralatan selam, melainkan melalui cerita-cerita tentang makhluk-makhluk yang hidup di tempat yang menurut logika manusia seharusnya mustahil dihuni.",
      "Di kedalaman lebih dari seribu meter, cahaya matahari tidak pernah sampai. Di sanalah para penghuni palung belajar hidup tanpa matahari. Beberapa ikan mengembangkan kantong cahaya di perutnya sendiri — seperti membawa lentera di tubuh. Ada juga cumi-cumi transparan yang tubuhnya hampir seluruhnya terlihat, seolah-olah ia setengah menjadi hantu.\n\nYang paling menarik: mereka tidak menganggap kegelapan itu musuh. Kegelapan justru menjadi rumah, tempat menyimpan nama-nama yang belum sempat manusia sebutkan.",
      "Ilmuwan memperkirakan jutaan spesies laut belum ditemukan dan belum bernama. Setiap ekspedisi menyelam hampir selalu pulang membawa satu makhluk baru. Artinya, setiap kali kita membaca tentang laut, kita sedang membaca berita yang setengahnya masih berupa tanda tanya.\n\nMungkin itulah alasan samudra selalu terasa menyimpan rahasia. Karena memang demikian adanya."
    ]
  },
  {
    id: "RB-D02", judul: "Tubuh Kita, Peta Ajaib",
    deskripsi: "Mengenal tubuh manusia lewat fakta-fakta kecil yang membuatmu menatap dirimu sendiri dengan cara berbeda.",
    genre: "alam", halaman: 74, koleksi: "digital", mood: "Penasaran", g: "g2",
    hook: "Tulangmu lebih kuat dari beton seukurannya — tetapi bisa patah karena jatuh dari ketinggian sepinggang.",
    fakta: "Sel darah merah menempuh sekitar 19.000 km perjalanan setiap harinya mengelilingi tubuh.",
    suka: 96, selesaiDibaca: 38, estimasi: "1j 30m",
    isi: [
      "Tubuhmu adalah hasil karya yang tidak pernah selesai. Setiap detik, jutaan sel mati dan jutaan sel baru lahir, tanpa kamu perlu memerintah apa pun. Kamu tidak pernah belajar cara mencerna makanan atau cara memompa darah — semua itu berjalan diam-diam di balik layar.\n\nBuku ini mengajakmu berjalan menyusuri 'peta' tubuh sendiri, berhenti di tempat-tempat yang biasanya tidak kita perhatikan.",
      "Tahukah kamu bahwa lambungmu melindungi dirinya sendiri dengan melapisi dindingnya lendir setiap beberapa hari? Tanpa lapisan itu, asam lambung yang cukup kuat untuk melarutkan logam akan melarutkan lambungmu sendiri.\n\nOtakmu juga ternyata sangat rakus. Hanya 2 persen dari berat tubuh, tetapi mengonsumsi sekitar 20 persen energi. Ia adalah kantor pusat yang tidak pernah tidur.",
      "Ada satu hal yang menyatukan semua fakta ini: tubuh bukanlah mesin yang sempurna, melainkan sistem yang terus-menerus bernegosiasi dengan dunia. Ia beradaptasi, mengingat, dan memperbaiki dirinya sendiri setiap hari.\n\nMaka lain kali kamu merasa lelah, ingatlah bahwa ada miliaran pekerja kecil di dalam dirimu yang bekerja tanpa lelah — untukmu."
    ]
  },
  {
    id: "RB-D03", judul: "Hutan Bicara dalam Sinyal",
    deskripsi: "Bagaimana pohon-pohon berkomunikasi lewat akar dan jamur di bawah tanah, jauh sebelum manusia mengenal internet.",
    genre: "alam", halaman: 92, koleksi: "digital", mood: "Santai", g: "g11",
    hook: "Di bawah hutan yang sunyi, ada jaringan pengirim pesan yang lebih tua dari peradaban manusia.",
    fakta: "Satu pohon dewasa dapat menyalurkan air hingga ratusan liter per hari dari akar ke daun.",
    suka: 84, selesaiDibaca: 29, estimasi: "1j 50m",
    isi: [
      "Kita sering membayangkan hutan sebagai kumpulan pohon yang berdiri sendiri-sendiri. Padahal, di bawah kaki kita, akar-akar mereka saling terhubung melalui jaringan jamur yang membentang luas. Para peneliti menyebutnya 'jaringan kayu' — jaringan serat mikroskopis yang menghubungkan satu pohon dengan pohon lain.\n\nLewat jaringan ini, pohon dapat saling mengirim gula, air, dan bahkan sinyal bahaya.",
      "Ketika serangga menyerang satu pohon, ia melepaskan zat kimia ke udara. Pohon-pohon di sekitarnya 'mencium' sinyal itu dan segera memproduksi zat pahit untuk mempersenjatai daun mereka.\n\nPohon tua yang sudah sangat besar bahkan terus 'menyuburkan' pohon muda di sekitarnya lewat jaringan akar, seolah kakek-nenek yang masih merawat cucu-cucunya.",
      "Hutan bukan sekumpulan individu. Hutan adalah komunitas — dengan sistem perawatan, peringatan, dan berbagi yang berjalan tanpa suara.\n\nMungkin karena itulah berjalan di hutan terasa menenangkan. Kita sedang berada di dalam percakapan yang sudah berlangsung jutaan tahun."
    ]
  },
  {
    id: "RB-D04", judul: "Orbit Kecil, Rumah Besar",
    deskripsi: "Mengenal Stasiun Luar Angkasa dan kehidupan manusia yang mengambang 400 km di atas kepala kita.",
    genre: "sains", halaman: 68, koleksi: "digital", mood: "Penasaran", g: "g7",
    hook: "Ada manusia yang sedang tidur mengambang saat kamu membaca kalimat ini.",
    fakta: "Astronot di stasiun luar angkasa menyaksikan matahari terbit 16 kali dalam sehari.",
    suka: 152, selesaiDibaca: 61, estimasi: "1j 20m",
    isi: [
      "Empat ratus kilometer di atas permukaan Bumi, sebuah laboratorium seukuran lapangan bola voli terus mengorbit planet kita setiap 90 menit. Di dalamnya, manusia bekerja, makan, tidur, dan meneliti — semua sambil mengambang.\n\nBuku ini mengajakmu berkunjung ke rumah paling mahal yang pernah dibangun umat manusia: Stasiun Luar Angkasa Internasional.",
      "Kehidupan di orbit penuh dengan kejutan kecil. Air tidak bisa dituang dari gelas; ia membentuk bola-bola yang melayang. Rambut tidak jatuh ke bawah; semua orang terlihat seperti baru bangun. Dan karena stasiun mengorbit begitu cepat, 'malam' dan 'siang' berganti setiap 45 menit.\n\nPara astronot belajar menyesuaikan jam tidur mereka dengan alarm, bukan dengan cahaya.",
      "Di balik semua kesulitannya, stasiun ini adalah simbol kerja sama. Negara-negara yang dulu saling bersaing dalam perlombaan antariksa kini duduk di meja yang sama, menulis penelitian bersama, dan saling mengevakuasi ketika ada masalah.\n\nMungkin ruang angkasa mengajarkan satu hal sederhana: dari jauh, semua batas negara hanya terlihat seperti garis tipis di atas planet yang indah."
    ]
  },
  {
    id: "RB-D05", judul: "Galaksi, Peta Harta Karun",
    deskripsi: "Petualangan membaca peta langit malam: dari Bima Sakti hingga galaksi yang cahayanya butuh jutaan tahun untuk sampai.",
    genre: "sains", halaman: 104, koleksi: "digital", mood: "Misterius", g: "g4",
    hook: "Cahaya bintang yang kamu lihat malam ini mungkin berasal dari bintang yang sudah lama padam.",
    fakta: "Diperkirakan ada lebih banyak bintang di alam semesta daripada butiran pasir di seluruh pantai Bumi.",
    suka: 137, selesaiDibaca: 52, estimasi: "2j 05m",
    isi: [
      "Langit malam yang tampak gelap sebenarnya sedang menyala oleh cahaya yang datang dari segala arah dan segala masa. Setiap titik yang kamu sebut bintang adalah matahari lain — dan kebanyakan dari mereka memiliki planet-planet pengiring yang tidak pernah kita lihat.\n\nBuku ini adalah peta untuk membaca harta karun itu.",
      "Cahaya membutuhkan waktu untuk bepergian. Ketika kamu melihat sebuah galaksi, kamu sebenarnya sedang melihat masa lalunya. Galaksi yang jaraknya jutaan tahun cahaya menampilkan dirinya apa adanya jutaan tahun yang lalu — seperti surat yang baru sampai setelah pengirimnya tiada.\n\nAstronom sering berkata teleskop adalah mesin waktu. Mereka tidak bercanda.",
      "Bima Sakti, rumah kita, adalah galaksi spiral yang tampak dari dalam seperti kabut memanjang di langit. Orang-orang zaman kuno menyebutnya 'jalan susu para dewa'.\n\nKetika kamu berikutnya melihat gumpalan cahaya pucat melintasi langit, ingatlah: kamu sedang melihat rumah sendiri, dari dalam rumah itu sendiri."
    ]
  },
  {
    id: "RB-D06", judul: "Mesin Kecil yang Mengubah Dunia",
    deskripsi: "Kisah chip komputer: benda seukuran kuku yang kini mengatur hampir semua hal di sekitarmu.",
    genre: "sains", halaman: 78, koleksi: "digital", mood: "Menakjubkan", g: "g1",
    hook: "Chip di ponselmu mengandung miliaran 'saklar' yang masing-masing lebih kecil dari virus.",
    fakta: "Kendaraan modern rata-rata mengandung lebih dari seratus chip komputer kecil.",
    suka: 118, selesaiDibaca: 47, estimasi: "1j 35m",
    isi: [
      "Ada benda seukiran kuku di saku, di pergelangan tangan, bahkan di rice cooker dapurmu — dan ia lebih pintar dari komputer pertama yang memenuhi satu ruangan. Chip komputer adalah salah satu penemuan paling penting yang paling jarang kita bayangkan.\n\nBuku ini menceritakan bagaimana benda sekecil itu menyusun ulang seluruh dunia.",
      "Semuanya bermula dari ide sederhana: buat semua komponen elektronik dalam satu potongan kecil silikon. Ide itu terdengar tidak masuk akal pada masanya — para insinyur senior bahkan mengejeknya. Tetapi ide 'sesederhana' itu berubah menjadi fondasi zaman modern.\n\nSekarang, chip di ponselmu mampu melakukan perhitungan yang dulu membutuhkan bangunan penuh mesin.",
      "Yang menarik, revolusi ini tidak selesai. Chip terus mengecil, terus masuk ke tempat-tempat baru: tanaman pertanian, alat pacu jantung, hingga pesawat kertas bervideo.\n\nBenda paling kecil sering kali yang diam-diam menopang kehidupan paling besar. Chip adalah contohnya."
    ]
  },
  {
    id: "RB-D07", judul: "Jejak Kota yang Hilang",
    deskripsi: "Menyusuri reruntuhan peradaban kuno yang pernah ramai, lalu lenyap ditelan waktu tanpa penjelasan yang pasti.",
    genre: "sejarah", halaman: 96, koleksi: "digital", mood: "Misterius", g: "g8",
    hook: "Ada kota yang dulu dihuni puluhan ribu orang — kini hanya burung-burung yang tinggal di sana.",
    fakta: "Beberapa kota kuno di dunia memiliki sistem drainase yang lebih rapi daripada kota modern abad ke-19.",
    suka: 111, selesaiDibaca: 43, estimasi: "1j 55m",
    isi: [
      "Setiap kota punya suara: pasar yang ramai, palu di bengkel, anak-anak di gang. Tetapi ada kota-kota yang suaranya perlahan hilang — bukan karena perang besar, bukan karena bencana yang tercatat, melainkan karena alasan yang sampai sekarang masih diperdebatkan para sejarawan.\n\nBuku ini mengajakmu berjalan menyusuri jejak mereka.",
      "Para arkeolog menemukan rumah-rumah yang pintunya masih mengarah ke jalan, tempayan yang masih utuh, dan tata kota yang menunjukkan perencanaan yang cerdas. Kota-kota itu tidak runtuh; mereka hanya... ditinggalkan.\n\nBeberapa teori mengatakan perubahan iklim. Yang lain menyebut gagal panen atau perpindahan jalur perdagangan. Yang jelas: kebesaran tidak menjamin keabadian.",
      "Yang membuat kota-kota hilang ini begitu memikat bukanlah kemegahannya, melainkan pertanyaannya. Bagaimana masyarakat yang mampu membangun jalan, saluran air, dan bangunan umum bisa pergi begitu saja?\n\nMungkin jawabannya adalah pengingat untuk kita semua: kota tidak hanya dibangun dari batu, tetapi dari alasan orang untuk tetap tinggal."
    ]
  },
  {
    id: "RB-D08", judul: "Surat-Surat dari Abad ke-15",
    deskripsi: "Kumpulan kisah nyata dari masa lalu: surat dagang, catatan pelaut, dan pesan yang tersimpan ratusan tahun.",
    genre: "sejarah", halaman: 88, koleksi: "digital", mood: "Santai", g: "g3",
    hook: "Sebuah surat cinta dari abad pertengahan memakai bahasa yang persis seperti pesan singkat zaman sekarang.",
    fakta: "Kertas bertahan ratusan tahun justru karena tinta zaman dulu mengandung zat yang membuat serat kertas kuat.",
    suka: 76, selesaiDibaca: 31, estimasi: "1j 45m",
    isi: [
      "Sebelum telepon, orang menulis. Dan tulisan mereka sering kali menyimpan kehidupan yang tidak tercatat di kitab sejarah resmi: harga rempah di pasar, keluhan seorang pegawai, atau kerinduan pelaut yang belum pulang bertahun-tahun.\n\nBuku ini adalah jendela ke abad ke-15, dibuka lewat surat-surat yang berhasil selamat dari waktu.",
      "Ada surat dari seorang pedagang yang mengeluh tentang gula yang basah dan harga yang naik — keluhan yang bisa dengan mudah kamu temukan di grup belanja hari ini. Ada pula catatan pelaut tentang burung yang dilihatnya di tengah lautan luas, tulisan yang penuh harap dan kecemasan.\n\nSejarah, ternyata, tidak hanya dibuat oleh raja dan jenderal. Ia juga dibuat oleh orang-orang yang duduk menulis surat di malam hari.",
      "Surat-surat ini mengajarkan satu hal: manusia zaman dulu dan kita tidak sesalah yang kita kira. Mereka juga bercanda, juga cemas, juga menunggu kabar dengan hati berdebar.\n\nPerbedaan teknologinya besar. Tetapi isi hatinya hampir selalu sama."
    ]
  },
  {
    id: "RB-D09", judul: "Kasur yang Menelan Waktu",
    deskripsi: "Kumpulan kasus tidur yang aneh: orang yang bangun tiba-tiba fasih berbahasa asing, hingga jam biologis yang rusak.",
    genre: "misteri", halaman: 72, koleksi: "digital", mood: "Misterius", g: "g12",
    hook: "Seorang gadis tertidur selama bertahun-tahun — dan tidak ada yang tahu persis mengapa.",
    fakta: "Manusia menghabiskan sepertiga hidupnya untuk tidur, dan sains masih belum sepenuhnya tahu alasannya.",
    suka: 143, selesaiDibaca: 58, estimasi: "1j 25m",
    isi: [
      "Tidur adalah kegiatan yang kita lakukan setiap hari, namun tetap menyimpan misteri. Kenapa kita bermimpi? Apa yang sebenarnya terjadi saat kita tidur? Dan kenapa beberapa orang mengalami hal yang sangat tidak biasa di antara selimut mereka?\n\nBuku ini mengumpulkan kisah-kisah paling aneh seputar tidur yang pernah tercatat.",
      "Ada kasus orang yang bangun dan tiba-tiba berbicara dengan logat atau bahasa yang tidak pernah ia pelajari — fenomena yang hingga kini masih diperdebatkan. Ada pula orang yang bermimpi sama persis selama bertahun-tahun, dengan detail yang membingungkan para peneliti.\n\nYang paling terkenal mungkin kasus 'tidur panjang': seseorang tertidur selama bertahun-tahun dan bangun tanpa ingatan yang jelas tentang apa yang terjadi.",
      "Ilmunya berkembang, tetapi banyak pertanyaan besar tetap terbuka. Yang jelas, otak kita tidak benar-benar 'tidur' — ia sedang sibuk merapikan, mengarsip, dan kadang-kadang membuat cerita yang sangat aneh.\n\nMungkin malam hari bukan jeda dari hidup. Mungkin ia babak tersendiri."
    ]
  },
  {
    id: "RB-D10", judul: "Suara di Balik Dinding",
    deskripsi: "Fenomena suara misterius di berbagai penjuru dunia: dentuman tak terlihat, nyanyian padang pasir, dan siulan gunung.",
    genre: "misteri", halaman: 80, koleksi: "digital", mood: "Misterius", g: "g6",
    hook: "Di beberapa kota di dunia, penduduknya mendengar dengung rendah bertahun-tahun — dan tidak ada yang tahu sumbernya.",
    fakta: "Ada fenomena alam bernama 'nyanyian pasir' di mana gurun bersiul seperti koor raksasa saat angin bertiup.",
    suka: 129, selesaiDibaca: 49, estimasi: "1j 30m",
    isi: [
      "Suara adalah hal yang paling sulit disembunyikan. Bau bisa hilang, jejak bisa terhapus hujan — tetapi suara merambat dan memantul, dan kadang sampai ke telinga orang yang tidak seharusnya mendengarnya.\n\nDi berbagai penjuru dunia, ada suara-suara yang asalnya tidak pernah ditemukan, meski pendengarnya ada ribuan.",
      "Ada kota-kota kecil di mana sebagian penduduk mendengar dengung rendah yang konstan, siang dan malam. Pemerintah turun tangan, tim ilmuwan datang dengan alat perekam — tetapi jawabannya tetap kabur. Yang paling aneh: tidak semua orang mendengarnya.\n\nDi padang pasir, ada fenomena 'nyanyian pasir': ketika sebidang pasir meluncur, ia mengeluarkan nada yang jernih dan panjang, seolah gurun sedang bernyanyi.",
      "Apakah semua ini punya penjelasan ilmiah? Sebagian besar mungkin iya — getaran bumi, angin di lembah, atau pantulan gelombang yang rumit.\n\nTetapi ada kenikmatan tersendiri dari misteri yang belum selesai. Suara di balik dinding mengingatkan kita bahwa dunia masih menyimpan banyak yang belum kita dengar."
    ]
  },

  // ===== FISIK (5) =====
  {
    id: "RB-F01", judul: "Atlas Awan Nusantara",
    deskripsi: "Panduan mengenal awan-awan khas Indonesia beserta makna cuaca yang mereka bawa.",
    genre: "alam", halaman: 120, koleksi: "fisik", mood: "Santai", g: "g13",
    hook: "Orang nelayan zaman dulu bisa memprediksi hujan hanya dengan membentuk awan di langit.",
    fakta: "Indonesia adalah rumah bagi awan cumulonimbus, awan paling tinggi yang berkembang di wilayah tropis.",
    suka: 67, selesaiDibaca: 22, estimasi: "2j 10m", eksemplar: 4, dipinjam: 1, isi: []
  },
  {
    id: "RB-F02", judul: "Planetarium Saku",
    deskripsi: "Buku panduan beratap langit: mengenal konstelasi dan pergerakan benda langit dari halaman demi halaman.",
    genre: "sains", halaman: 96, koleksi: "fisik", mood: "Penasaran", g: "g14",
    hook: "Konstelasi yang kamu lihat malam ini akan terlihat terbalik jika kamu berpindah ke belahan bumi selatan.",
    fakta: "Planet Saturnus bisa mengapung di air jika ada kolam yang cukup besar untuk menampungnya.",
    suka: 89, selesaiDibaca: 35, estimasi: "1j 50m", eksemplar: 3, dipinjam: 0, isi: []
  },
  {
    id: "RB-F03", judul: "Lorong Sejarah Maluku",
    deskripsi: "Catatan perjalanan menyusuri jejak rempah, pelabuhan kuno, dan kota-kota tua di kepulauan Maluku.",
    genre: "sejarah", halaman: 150, koleksi: "fisik", mood: "Santai", g: "g10",
    hook: "Ada benteng di Maluku yang berganti pemilik tiga kali hanya dalam satu abad.",
    fakta: "Pada abad ke-16, satu kilogram pala di Eropa bernilai lebih mahal dari beratnya perak.",
    suka: 54, selesaiDibaca: 18, estimasi: "2j 40m", eksemplar: 5, dipinjam: 2, isi: []
  },
  {
    id: "RB-F04", judul: "Arsip Fenomena Aneh",
    deskripsi: "Kompilasi kasus-kasus aneh dari arsip dunia: hujan ikan, cahaya bola, dan benda-benda jatuh misterius.",
    genre: "misteri", halaman: 110, koleksi: "fisik", mood: "Menakjubkan", g: "g9",
    hook: "Pernah tercatat hujan ikan kecil yang masih hidup di sebuah kota — dan para ilmuwan masih memperdebatkan sebabnya.",
    fakta: "Fenomena 'cahaya bola' telah dilaporkan di banyak negara selama berabad-abad tanpa penjelasan final.",
    suka: 98, selesaiDibaca: 40, estimasi: "2j 00m", eksemplar: 2, dipinjam: 1, isi: []
  },
  {
    id: "RB-F05", judul: "Ensiklopedia Rempah",
    deskripsi: "Mengenal cengkih, pala, kayu manis, dan vanili: rempah kecil yang mengubah peta perdagangan dunia.",
    genre: "sejarah", halaman: 132, koleksi: "fisik", mood: "Menakjubkan", g: "g15",
    hook: "Vanili hari ini adalah hasil penyerbukan buatan, karena satu-satunya penyerbuk alaminya tidak ada di kebanyakan negara penghasil.",
    fakta: "Sebagian besar vanili dunia dipanen di Madagaskar, meski tanamannya berasal dari Meksiko.",
    suka: 71, selesaiDibaca: 25, estimasi: "2j 15m", eksemplar: 3, dipinjam: 0, isi: []
  },
];

// ---------- Fun Fact bergantian ----------
const FUN_FACTS = [
  "Gurita memiliki tiga jantung dan darahnya berwarna biru.",
  "Madau yang tersimpan di dalam piramida Mesir kuno tetap layak makan setelah ribuan tahun.",
  "Satu-satunya huruf yang tidak muncul dalam nama-nama bulan (Januari–Desember) adalah huruf 'd'.",
  "Pisang secara botani termasuk buah beri, sedangkan stroberi bukan.",
  "Ada lebih banyak kemungkinan susunan satu tumpukan kartu remi daripada jumlah atom di Bumi.",
  "Kelelawar adalah satu-satunya mamalia yang benar-benar bisa terbang.",
  "Cermin ternyata memantulkan cahaya dengan urutan terbalik kiri-kanan, bukan atas-bawah.",
  "Air panas bisa membeku lebih cepat daripada air dingin pada kondisi tertentu — fenomena yang disebut efek Mpemba.",
  "Lebah bisa mengenali wajah manusia dengan cara yang mirip cara manusia mengenali wajah.",
  "Tahun di Venus lebih pendek dari harinya: satu hari Venus lebih lama dari satu tahun Venus.",
];

// ---------- Kutipan penutup setelah selesai membaca ----------
const DONE_QUOTES = [
  "Selesai membaca satu buku berarti baru saja menemukan sepuluh pertanyaan baru. Selamat membaca lebih lanjut.",
  "Buku yang kamu tutup hari ini sedang membuka jendela di kepalamu. Dunia menyimpan lebih banyak rahasia.",
  "Membaca adalah satu-satunya perjalanan di mana kamu pulang membawa lebih banyak hal daripada saat berangkat.",
  "Satu buku selesai. Seribu rahasia menunggu. Terima kasih sudah membaca sampai halaman terakhir.",
  "Pengetahuan tidak pernah benar-benar selesai; ia hanya pindah ke halaman berikutnya.",
];

/* ============================================================
   SEEDING — hanya mengisi localStorage jika data belum ada.
============================================================ */
(function seedData() {
  if (!localStorage.getItem('rb_books')) {
    localStorage.setItem('rb_books', JSON.stringify(SEED_BOOKS));
  }
  if (!localStorage.getItem('rb_genres')) {
    localStorage.setItem('rb_genres', JSON.stringify(GENRES));
  }
  if (!localStorage.getItem('rb_users')) localStorage.setItem('rb_users', '[]');
  if (!localStorage.getItem('rb_comments')) localStorage.setItem('rb_comments', '[]');
  if (!localStorage.getItem('rb_likes')) localStorage.setItem('rb_likes', '{}');
  if (!localStorage.getItem('rb_progress')) localStorage.setItem('rb_progress', '{}');
  if (!localStorage.getItem('rb_loans')) localStorage.setItem('rb_loans', '[]');
  if (!localStorage.getItem('rb_queue')) localStorage.setItem('rb_queue', '[]');
  if (!localStorage.getItem('rb_activity')) localStorage.setItem('rb_activity', '[]');
  if (!localStorage.getItem('rb_copies')) {
    // Eksemplar fisik: ID unik per eksemplar, status awal dari seed
    const copies = {};
    SEED_BOOKS.filter(b => b.koleksi === 'fisik').forEach(b => {
      copies[b.id] = Array.from({ length: b.eksemplar }, (_, i) => ({
        id: b.id + '-E' + String(i + 1).padStart(2, '0'),
        status: i < b.dipinjam ? 'dipinjam' : 'tersedia',
      }));
    });
    localStorage.setItem('rb_copies', JSON.stringify(copies));
  }
  if (!localStorage.getItem('rb_admin')) {
    // Akun admin demo. Hanya simulasi — bukan keamanan sungguhan.
    localStorage.setItem('rb_admin', JSON.stringify({ user: 'admin', pass: RB.hash('admin123'), created: new Date().toISOString() }));
  }
  if (!localStorage.getItem('rb_theme')) localStorage.setItem('rb_theme', 'light');
})();
