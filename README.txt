KAZHH AI V2

FITUR
- Chat AI dengan backend server.
- Analisis gambar yang diunggah.
- Membuat gambar dari teks (awali instruksi dengan "Buatkan gambar:").
- Mengedit gambar yang diunggah (gunakan kata seperti "edit", "ubah", "hapus", "tambahkan", atau "ganti").

PENTING
File HTML saja tidak menjalankan AI sungguhan. Backend Node.js harus dijalankan atau di-host.
Jangan pernah menaruh OPENAI_API_KEY di HTML atau membagikannya ke orang lain.
Pemakaian API dapat dikenakan biaya dan model gambar mungkin memerlukan verifikasi organisasi.

MENJALANKAN DI KOMPUTER
1. Pasang Node.js 20 atau lebih baru.
2. Ekstrak ZIP ini.
3. Salin .env.example menjadi .env.
4. Isi OPENAI_API_KEY di .env.
5. Buka terminal di folder proyek, jalankan: npm install
6. Jalankan: npm start
7. Buka http://localhost:3000

UNTUK ANDROID
Membuka index.html langsung dari file manager tidak cukup. Backend harus tetap berjalan di server/hosting yang aman, lalu frontend diakses melalui alamat server tersebut. Jangan masukkan API key ke dalam HTML.
