# workflow.md — Alur Fitur, Rekonsiliasi Data, dan Gate Commit

> **Trigger:** baca saat memulai fitur/perubahan, menulis kode data, menyiapkan
> commit, atau uji manual. Ini satu-satunya sumber alur fitur, aturan
> rekonsiliasi brief↔backend, konvensi test, dan checklist commit.

---

## 1. Alur Kerja Fitur

```
┌─────────────────────────────────────────────────┐
│ 1. PAHAMI REPO & KONTEKS                        │
│  - progress.md, .idea/big-refactor.md           │
│  - structure.md (Pre-Coding Gate §9)            │
│  - cocokkan src/ vs target tree, catat gap      │
└──────────────────────┬──────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────┐
│ 2. PAHAMI KEBUTUHAN                             │
│  - brief user / screenshot / perilaku harapan   │
│  - state loading/empty/error                    │
│  - field data yang dibutuhkan tiap layar        │
└──────────────────────┬──────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────┐
│ 3. API FIRST                                    │
│  - endpoint + mapping response di src/api       │
│  - jangan tulis UI sebelum kontrak data jelas   │
└──────────────────────┬──────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────┐
│ 4. CEK & REUSE                                  │
│  - components/common, layout, <fitur> lain      │
│  - hooks, utils, constants                      │
│  - pakai ulang / perluas / buat baru            │
└──────────────────────┬──────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────┐
│ 5. ANALISIS GAP KEBUTUHAN ↔ BACKEND             │
│  - cocokkan field dengan endpoint/response      │
│  - klasifikasi + keputusan (§2)                 │
└──────────────────────┬──────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────┐
│ 6. BUAT LAYER DATA                              │
│  - utils (murni) → hooks → components           │
└──────────────────────┬──────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────┐
│ 7. COMPOSE PAGE                                 │
│  - pages tipis (page-composition.md)            │
│  - styling token + a11y (typography.md)         │
│  - file lama yang disentuh → migrasi ke target  │
└──────────────────────┬──────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────┐
│ 8. UPDATE ROUTES                                │
│  - routes.jsx + ProtectRoute/guard              │
└──────────────────────┬──────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────┐
│ 9. VERIFIKASI                                   │
│  - lint, build, uji manual (§5)                 │
│  - audit-code.md, kepatuhan struktur            │
└─────────────────────────────────────────────────┘
```

**Sumber acuan:**

- **Kebutuhan/UX** — brief user, screenshot, atau mockup. Repo ini belum memakai
  Figma; jangan mengarang link desain.
- **Kontrak data** — backend B03 (sedang disiapkan berjalan lokal; port/path
  menyusul) dan `docs/AUTHENTICATION.md`. Selama backend lokal belum aktif,
  dev proxy `vite.config.js` masih menunjuk host alwaysdata lama — **jangan
  mengubah proxy tanpa konfirmasi**.

**Catatan langkah:**

- Langkah 1 dan `structure.md` adalah gate: jangan menulis kode sebelum gap
  `src/` vs target tree dicatat.
- Langkah 3 non-negotiable untuk fitur berdata.
- Langkah 4 sebelum 5: ketahui dulu komponen/hook yang bisa dipakai ulang.
- Langkah 5 wajib. Gap yang belum diputuskan = fitur tidak diimplementasikan
  setengah jadi.
- Langkah 7: file lama yang disentuh wajib dipindah ke lokasi target; jangan
  menambah kode baru ke pola lama.
- Pengecekan akhir memakai `audit-code.md`.

---

## 2. Rekonsiliasi Kebutuhan ↔ Backend

Prinsip: **backend = sumber kebenaran kontrak data; brief/desain = sumber
kebenaran UX.** Jangan menebak atau mengarang data di komponen.

| Temuan | Tindakan default |
| --- | --- |
| Design butuh field yang backend tidak punya | Jangan fabricate. Tampilkan empty/hide/disable; catat sebagai blocker backend. Perlu keputusan user: tunda fitur / placeholder / sesuaikan desain |
| Backend punya field yang tidak dipakai design | Abaikan di UI; jangan paksa tampil |
| Endpoint belum ada | Fitur ditandai **blocked**; jangan bikin mock service diam-diam |
| Nama/tipe field beda | Map di `src/api/`; jangan di komponen |
| Auth/role/error beda | Ikuti backend; normalisasi error di layer api |
| Design mengharapkan data turunan | Hitung di `utils/` dari data yang tersedia |

Catat keputusan sebagai tabel di `progress.md` (§4 temuan terbuka) — tidak perlu
dokumen baru:

```markdown
| Layar | Kebutuhan | Backend (endpoint/field) | Status | Keputusan |
|-------|-----------|--------------------------|--------|-----------|
| Login | email, password | POST /api/auth/login | cocok | — |
| Profil | foto, bio | GET /api/userPublic/users/:hashedId (bio saja) | field-kurang | foto: hide + blocker |
```

Status: `cocok` · `field-kurang` · `field-lebih` · `endpoint-kurang` ·
`beda-tipe`.

Contoh nyata: `GET /api/projectPublic/projects/stats` mengembalikan 404 → halaman
tetap menampilkan state kosong, bukan angka karangan.

---

## 3. Konvensi Test

**Status P3: Vitest sudah terpasang** (`npm test` / `npm run test:watch`,
`environment: 'node'`, `tests/unit/` mirror `src/`); CI `.github/workflows/ci.yml`
menjalankan lint, test, build.

| Aspek | Aturan |
| --- | --- |
| Runner | Vitest, `environment: node` |
| Lokasi | `tests/unit/` mirror `src/` → `tests/unit/utils/<nama>.test.js` |
| Tanpa jsdom | Jangan menambah jsdom/testing-library tanpa persetujuan |
| Waktu | `vi.useFakeTimers` untuk dependensi waktu |
| API | Mock `axios`/instance; uji mapping sukses + error |
| Nama | `describe`/`it` ringkas Bahasa Indonesia |

Wajib menulis test: fungsi murni dengan logika bercabang/loop/
parsing, mapping response/error di `src/api/`, kalkulasi status/tanggal.
Tidak perlu: satu baris trivial, komponen UI (diverifikasi lewat build + uji
manual).

---

## 4. Multi-Session

Detail rencana P0–P4 ada di `.idea/big-refactor.md` — **lokal, gitignored, bukan
aturan**. Yang ter-track hanya `ai-context/progress.md` (status + temuan).
Tidak ada folder handoff fase (`.agent/work/`) di repo ini; jangan membuatnya
tanpa persetujuan.

---

## 5. Checklist Uji Manual

Jalankan `npm run dev`, lalu cek yang relevan dengan perubahan:

- **Auth**: `/login` (sukses + gagal), logout, refresh halaman setelah login.
- **Dashboard**: `/dashboard` — statistik dan proyek terbaru termuat.
- **Proyek**: `/project`, detail proyek, `/create-project` (upload gambar/thumbnail).
- **People**: `/people`, detail member.
- **Admin**: `/settings`, `/member-management/*` (butuh akun admin) — buka juga
  dengan akun non-admin untuk memastikan tidak bocor (utang role guard P2).
- **Publik**: `/`, `/about`, `/contact`, `/register`, `/reset-password`.
- **Error**: buka route privat tanpa token → harus ke `/error` dengan CTA login.

Catat hasil di deskripsi commit/PR bila ada yang belum teruji. Jangan klaim
"lolos" tanpa menjalankannya.

---

## 6. Checklist Aksesibilitas

- [ ] Satu `h1` per halaman.
- [ ] `aria-label` untuk kontrol ikon.
- [ ] `alt` untuk gambar (deskriptif; `alt=""` untuk dekoratif).
- [ ] Input form punya `label`.
- [ ] Elemen interaktif memakai `button`/`a`, bukan `div onClick`.
- [ ] Fokus keyboard terlihat; jangan hapus `outline` tanpa pengganti.
- [ ] `title` + meta description halaman diatur di `index.html`/route.
- [ ] Bahasa dokumen sesuai UI (`index.html` saat ini `lang="en"` — target `id`).

---

## 7. Checklist Commit

- [ ] `npm run lint` 0 error (warning dipertanggungjawabkan).
- [ ] `npm test` lulus.
- [ ] `npm run build` sukses.
- [ ] Tidak ada `console.log` dan kode mati.
- [ ] File baru berada di lokasi target (`structure.md`); page memenuhi ambang
      `page-composition.md`.
- [ ] Tidak ada keranjang `text-sm/xs` baru sebagai peran (lihat `typography.md`).
- [ ] Gap kebutuhan↔backend yang relevan sudah diputuskan/ditandai.
- [ ] Halaman tersentuh diuji manual atau dicatat belum teruji.
- [ ] Tidak commit `dist/`, `node_modules/`, `.env*` (kecuali `.env.production`),
      `.idea/`, `.vercel/`, `.opencode`.
- [ ] `ai-context/progress.md` diperbarui bila menyelesaikan item roadmap atau
      menemukan utang baru.

Format pesan: `<prefix>: <ringkasan>` — `feat:`, `fix:`, `refactor:`, `docs:`,
`chore:`. Satu langkah refactor = satu commit; jangan campur rename massal dengan
logika.

**Branch & PR:** kerja di branch topik (`feat/…`, `fix/…`, `refactor/…`,
`docs/…`), bukan langsung `main`. Jangan buat PR, push, atau merge kecuali
diminta eksplisit.

---

## 8. Menambah Dependency

Urutan keputusan: browser API → stdlib JS → package yang sudah terpasang →
dependency baru. Dependency baru butuh persetujuan user dan dicatat di
`progress.md`.

- TanStack Query sudah terpasang tetapi belum dipakai — jangan tambah library
  data-fetching lain.
- Debounce input pencarian: **pakai `hooks/useDebouncedValue.js`** yang sudah
  ada (default 500 ms). Jangan menambah `use-debounce`.
