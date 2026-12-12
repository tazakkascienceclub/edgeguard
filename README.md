# Edge Guard (edgeguard.scientaz.id)

Situs tiga bahasa (Indonesia, Inggris, Arab) untuk artikel penelitian "Sistem Deteksi Dini Anomali pada Sistem Kelistrikan Tiga Fasa Menggunakan Mikrokontroler ESP32 dan Komunikasi LoRa", KMI Pondok Modern Tazakka. Berisi Beranda, Artikel (17 halaman + PDF), Tim Peneliti, Institusi, Galeri, Dashboard (grafik dan kalkulator), dan Testimoni.

Situs statis (HTML, CSS, JavaScript) tanpa proses build. Dipublikasikan dengan GitHub Pages (branch `main`, folder root) di domain `edgeguard.scientaz.id` (lihat `CNAME`).

## Backend (Supabase)

Proyek Supabase: **Website science** (`rxfmwgubbmwlyxeefbdk`). Skema ada di `supabase/edgeguard.sql`. Situs memanggil REST API Supabase langsung dari `js/backend.js` memakai kunci *publishable* (publik, aman di browser). Jangan pernah memasukkan service_role / secret key ke repo ini.

| Tabel | Isi | Aturan akses publik |
|---|---|---|
| `edgeguard_testimoni` | Testimoni pengunjung | Kirim: boleh (status otomatis `menunggu`). Baca: hanya yang `disetujui`. Ubah/hapus: tidak. |
| `edgeguard_cek` | Hasil kalkulator ketidakseimbangan fasa (R, S, T, %unbalance, status) yang dibagikan pengunjung | Kirim: boleh. Baca: hanya yang `tampil = true`. Ubah/hapus: tidak. |

Keduanya dibatasi maksimal 20 kiriman per 10 menit.

### Moderasi

- **Menyetujui testimoni:** Supabase -> Table Editor -> `edgeguard_testimoni` -> ubah kolom `status` dari `menunggu` ke `disetujui` (atau `ditolak`).
- **Menyembunyikan hasil cek:** Table Editor -> `edgeguard_cek` -> ubah `tampil` menjadi `false`, atau hapus barisnya.

## Mencoba di komputer

Jalankan `python3 -m http.server` di folder ini, lalu buka `http://localhost:8000`.
