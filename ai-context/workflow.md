# workflow.md — Alur Kerja

> **Baca saat:** mulai mengerjakan perubahan, sebelum commit, atau saat menyiapkan PR.

## 1. Alur satu perubahan

1. **Baca konteks** — `ai-context/structure.md` untuk lokasi file, `ai-context/progress.md` untuk urutan kerja.
2. **Tentukan lapisan** — page, component, hook, api, atau util. Jangan mencampur.
3. **Ubah sesedikit mungkin** — satu tujuan per perubahan.
4. **Jalankan `npm run lint`** — wajib 0 error sebelum commit.
5. **Uji manual** halaman yang tersentuh (lihat §3).
6. **Commit** dengan prefix yang sesuai (lihat §4).
7. **Update `ai-context/progress.md`** bila langkah roadmap selesai atau temuan baru muncul.

## 2. Gate kualitas

| Gate | Status sekarang | Syarat lulus |
| --- | --- | --- |
| `npm run lint` | **merah** (22 error, 6 warning) | 0 error |
| `npm run build` | hijau | build sukses |
| Test otomatis | tidak ada | — |

Aturan: perubahan tidak boleh menambah error lint baru. Setelah P0, gate-nya
mutlak 0 error.

## 3. Checklist uji manual

Jalankan `npm run dev`, lalu cek yang relevan dengan perubahan:

- **Auth**: `/login` (sukses + gagal), logout, refresh halaman setelah login.
- **Dashboard**: `/dashboard` — statistik dan proyek terbaru termuat.
- **Proyek**: `/project`, detail proyek, `/create-project` (upload gambar/thumbnail).
- **People**: `/people`, detail member.
- **Admin**: `/settings`, `/member-management/*` (butuh akun admin) — buka juga
  dengan akun non-admin untuk memastikan tidak bocor (lihat utang role guard).
- **Publik**: `/`, `/about`, `/contact`, `/register`, `/reset-password`.
- **Error**: buka route privat tanpa token → harus ke `/error` dengan CTA login.

## 4. Commit

Format: `<prefix>: <ringkasan singkat>` — `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`.

- Satu langkah refactor = satu commit. Jangan campur rename massal dengan perubahan logika.
- Riwayat lama tidak konsisten (`APi`, `fix  bet`, `Fix: Text and icon`). Ikuti format baru untuk commit berikutnya.
- Jangan commit `dist/`, `node_modules/`, `.env*`, `.idea/`, `.vercel/`.

## 5. Branch & PR

Repo memakai PR ke `main` (terlihat dari riwayat merge). Pola branch:

- `feat/<topik>`, `fix/<topik>`, `refactor/<topik>`, `docs/<topik>`.

Checklist PR kecil:
- [ ] `npm run lint` hijau
- [ ] `npm run build` sukses
- [ ] checklist uji manual §3 dijalankan, hasilnya ditulis di deskripsi PR
- [ ] `ai-context/progress.md` diperbarui bila menyelesaikan item roadmap

## 6. Menambah dependency

Urutan keputusan: browser API → stdlib JS → package yang sudah terpasang →
dependency baru. Dependency baru harus disebut alasannya di deskripsi PR.
TanStack Query sudah terpasang tetapi belum dipakai — jangan tambah library
data-fetching lain.
