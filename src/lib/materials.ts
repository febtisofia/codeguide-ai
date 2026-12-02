import type { Material } from "./types";

/* =====================================================================
 * Daftar materi CSS untuk tampilan siswa.
 * Tiap materi punya kode awal (starter) yang SENGAJA mengandung beberapa
 * error umum, supaya siswa berlatih men-debug-nya dengan bantuan hint.
 * ===================================================================== */
export const MATERIALS: Material[] = [
  {
    id: "property-value",
    title: "Property & Value",
    subtitle: "Dasar penulisan aturan CSS",
    icon: "🎨",
    description:
      "Setiap aturan CSS ditulis sebagai pasangan property dan value, mis. color: red;. Di sini kamu belajar menulisnya dengan benar.",
    objectives: [
      "Memahami format property: value;",
      "Menulis warna, ukuran, dan jarak (margin/padding)",
      "Mengenali kesalahan titik dua & titik koma",
    ],
    lesson: {
      // Tempel link video YouTube tentang Property & Value di sini (kosongkan "" jika belum ada)
      videoUrl: "https://youtu.be/Rq3nfH934p4?si=cbG0PBn7rUhTl3Ea",
      intro:
        "CSS terdiri dari aturan. Setiap aturan punya selector, lalu di dalam kurung kurawal ada pasangan property dan value yang menjelaskan bagaimana elemen ditampilkan.",
      points: [
        {
          title: "Format dasar",
          text: "Tulis property, titik dua (:), value, lalu akhiri dengan titik koma (;).",
        },
        {
          title: "Value butuh satuan",
          text: "Ukuran seperti padding atau font-size memakai satuan, misalnya 16px, 1.5rem, atau 50%.",
        },
        {
          title: "Nama property harus tepat",
          text: "Salah satu huruf saja (colr, bakground) membuat browser mengabaikan aturannya.",
        },
      ],
      example: `p {
  color: red;
  font-size: 16px;
  padding: 12px;
}`,
      tip: "Kalau gaya tidak muncul, cek dulu ejaan property dan pastikan tiap baris berakhir dengan titik koma.",
    },
    starterHtml: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="style.css">
  <title>Latihan Property & Value</title>
</head>
<body>
  <h1>Halo CodeGuide!</h1>
  <p class="kartu">Perbaiki CSS di sebelah agar tampil rapi.</p>
</body>
</html>`,
    // Error yang disisipkan: 'colr' salah ketik, 'font-size' lupa titik koma
    starterCss: `h1 {
  colr: #1f46f5;
  text-align: center;
}

.kartu {
  background-color: #eef4ff;
  padding: 16px
  border-radius: 8px;
  color: #192db6;
}`,
  },
  {
    id: "selector",
    title: "Selector",
    subtitle: "Memilih elemen yang ingin diberi gaya",
    icon: "🎯",
    description:
      "Selector menentukan elemen HTML mana yang terkena aturan CSS: lewat tag, class (.), atau id (#). Pelajari cara menargetkan elemen dengan tepat.",
    objectives: [
      "Membedakan selector tag, class, dan id",
      "Menggunakan tanda . untuk class dan # untuk id",
      "Menghindari selector kosong",
    ],
    lesson: {
      // Tempel link video YouTube tentang Selector (tag, class, id) di sini (kosongkan "" jika belum ada)
      videoUrl: "https://youtu.be/MiIo71YFvPg?si=GsZ4U0diOHjM2pWz",
      intro:
        "Selector adalah bagian di depan { } yang menentukan elemen HTML mana yang akan diberi gaya.",
      points: [
        {
          title: "Tag",
          text: "Ditulis langsung dengan nama tag, mis. h1 { } untuk semua judul h1.",
        },
        {
          title: "Class (.)",
          text: "Diawali titik, mis. .item { } untuk elemen ber-class=\"item\". Boleh dipakai banyak elemen.",
        },
        {
          title: "Id (#)",
          text: "Diawali pagar, mis. #judul { } untuk elemen ber-id=\"judul\". Id hanya untuk satu elemen.",
        },
      ],
      example: `h2 { color: navy; }
.item { color: #333; }
#judul { font-size: 28px; }`,
      tip: "Lupa tanda . atau # adalah error paling sering: selector 'judul' akan mencari tag <judul>, bukan id.",
    },
    starterHtml: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="style.css">
  <title>Latihan Selector</title>
</head>
<body>
  <h2 id="judul">Daftar Tugas</h2>
  <ul>
    <li class="item">Belajar selector</li>
    <li class="item">Latihan debugging</li>
  </ul>
</body>
</html>`,
    // Error: selector id lupa '#', dan blok tanpa selector
    starterCss: `judul {
  color: #1735e1;
}

.item {
  list-style: square;
  color: #333;
}

{
  margin: 0;
}`,
  },
  {
    id: "link-html-css",
    title: "Menghubungkan HTML & CSS",
    subtitle: "Agar file CSS terbaca oleh HTML",
    icon: "🔗",
    description:
      "Supaya gaya CSS muncul, file HTML harus menautkan file CSS lewat tag <link rel=\"stylesheet\" href=\"...\">. Pelajari cara menautkannya dengan benar.",
    objectives: [
      "Menulis tag <link> di dalam <head>",
      "Memakai rel=\"stylesheet\" dan href yang benar",
      "Mengecek kenapa CSS tidak muncul",
    ],
    lesson: {
      // Tempel link video YouTube tentang menghubungkan HTML & CSS di sini (kosongkan "" jika belum ada)
      videoUrl: "https://youtu.be/yJOCZ2kSXQ4?si=C6woycjMDHR0mR2q",
      intro:
        "File CSS tidak otomatis terbaca oleh HTML. Kamu harus menautkannya lewat tag <link> di dalam <head>.",
      points: [
        {
          title: "Letaknya di <head>",
          text: "Tag <link> ditaruh di antara <head> dan </head>, bukan di <body>.",
        },
        {
          title: "rel=\"stylesheet\"",
          text: "Memberi tahu browser bahwa file yang ditautkan adalah file CSS.",
        },
        {
          title: "href = lokasi file",
          text: "Isi href dengan nama atau path file CSS, mis. style.css. Nama harus sama persis, termasuk huruf besar/kecil.",
        },
      ],
      example: `<head>
  <link rel="stylesheet" href="style.css">
</head>`,
      tip: "Kalau CSS tidak berpengaruh sama sekali, cek dulu apakah href ada dan namanya cocok dengan file CSS-nya.",
    },
    // Error: <link> tanpa href
    starterHtml: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet">
  <title>Latihan Menghubungkan File</title>
</head>
<body>
  <h1>Kenapa warnanya tidak muncul?</h1>
  <p>Perbaiki tautan ke file CSS di bagian head.</p>
</body>
</html>`,
    starterCss: `h1 {
  color: #3366ff;
}

p {
  font-size: 18px;
  color: #555;
}`,
  },
  {
    id: "latihan-bebas",
    title: "Latihan Bebas",
    subtitle: "Hias kartu biodata sesukamu",
    icon: "🧑‍🎨",
    description:
      "Kanvas bebas untuk bereksperimen. Ada kartu biodata siswa yang bisa kamu hias dengan CSS apa pun. Ada sedikit error untuk dibenahi dulu sebagai pemanasan.",
    objectives: [
      "Bereksperimen dengan berbagai property CSS",
      "Melatih menemukan error sendiri",
      "Menata tampilan kartu biodata",
    ],
    lesson: {
      // Tempel link video YouTube untuk Latihan Bebas di sini (boleh dikosongkan) (kosongkan "" jika belum ada)
      videoUrl: "https://youtu.be/ZXpz6G690cg?si=JuVfXLuYAnfRVtwu",
      intro:
        "Di sini kamu bebas bereksperimen. Gabungkan semua yang sudah dipelajari untuk menghias kartu biodata.",
      points: [
        {
          title: "Warna & latar",
          text: "Coba color, background-color, dan border untuk memberi karakter pada kartu.",
        },
        {
          title: "Jarak & bentuk",
          text: "Atur padding, margin, dan border-radius supaya kartu terasa lega dan rapi.",
        },
        {
          title: "Teks",
          text: "Ubah font-family, font-size, dan text-align untuk mengatur tampilan tulisan.",
        },
      ],
      example: `.kartu {
  background: #ffffff;
  padding: 20px;
  border-radius: 12px;
  border: 2px solid #3366ff;
}`,
      tip: "Ubah satu hal dalam satu waktu lalu lihat live preview-nya. Kalau tampilan rusak, panel error dan chatbot siap memberi petunjuk.",
    },
    starterHtml: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="style.css">
  <title>Biodata Siswa</title>
</head>
<body>
  <div class="kartu">
    <h1>Biodata Siswa</h1>
    <p><span>Nama</span>: Nama Kamu</p>
    <p><span>Kelas</span>: XII RPL 1</p>
    <p><span>Tanggal Lahir</span>: 1 Januari 2008</p>
    <p><span>Hobi</span>: Coding</p>
    <p><span>Cita-cita</span>: Web Developer</p>
  </div>
</body>
</html>`,
    // Error ringan untuk pemanasan: hex salah (#3366f) & lupa satuan (padding: 20)
    starterCss: `body {
  font-family: Arial, sans-serif;
  background-color: #eef4ff;
}

.kartu {
  background-color: #ffffff;
  width: 320px;
  padding: 20;
  margin: 40px auto;
  border-radius: 12px;
  border: 2px solid #3366f;
}

.kartu h1 {
  color: #1f46f5;
  text-align: center;
}

.kartu span {
  font-weight: bold;
  color: #192db6;
}`,
  },
];

export function getMaterial(id: string): Material | undefined {
  return MATERIALS.find((m) => m.id === id);
}